const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const LogEvent = require('../models/LogEvent');
const Incident = require('../models/Incident');
const Asset = require('../models/Asset');
const memoryStore = require('../config/memoryStore');
const geminiService = require('../services/geminiService');

const appendFirewallRule = (title, sourceIp) => {
  try {
    const filePath = path.join(__dirname, '..', 'firewall.rules');
    const ruleText = `\n# Incident: ${title}\nBLOCK ${sourceIp || '194.26.29.84'}\nALLOW CERT-IN VPN\nDENY PORT 22\n`;
    fs.appendFileSync(filePath, ruleText);
    console.log(`SOAR Engine: Written manual rule for IP ${sourceIp || '194.26.29.84'} to firewall.rules`);
  } catch (err) {
    console.error('Error writing firewall rules:', err);
  }
};

// Helper to check DB connection
const isDbConnected = () => mongoose.connection.readyState === 1;

// Dynamic Anomaly Engine calculating deviations from baselines
const calculateAnomaly = (log, recentLogs) => {
  let score = 10;
  const reasons = [];

  // 1. IP Zone & Subnet check
  const isTrustedInternal = log.sourceIp.startsWith('10.0.') || log.sourceIp.startsWith('192.168.');
  if (!isTrustedInternal) {
    score += 30;
    reasons.push("External ingress from untrusted public IP subnet (T1090).");
  }

  // 2. Authentication Retry Failure sequences
  if (log.eventType === 'auth_failure') {
    const attempts = log.metadata?.attemptCount || 1;
    if (attempts > 50) {
      score += 40;
      reasons.push(`Extreme credential retry frequency: ${attempts} login failures (T1110).`);
    } else if (attempts > 10) {
      score += 20;
      reasons.push(`Elevated failed authentication attempts: ${attempts} retries.`);
    } else {
      score += 10;
      reasons.push("Authentication password check mismatch.");
    }
  }

  // 3. Traffic volume spikes per CNI host in past 5 minutes
  const windowStart = new Date(Date.now() - 300000);
  const recentCount = recentLogs.filter(l => 
    l.assetId === log.assetId && 
    new Date(l.timestamp) >= windowStart
  ).length;

  let baselineThreshold = 3;
  if (log.assetName && log.assetName.includes('PORTAL')) {
    baselineThreshold = 8;
  }

  if (recentCount > baselineThreshold * 4) {
    score += 25;
    reasons.push(`Subnet flow volume spike: ${recentCount} queries in 5m (baseline threshold: ${baselineThreshold}).`);
  } else if (recentCount > baselineThreshold * 2) {
    score += 10;
    reasons.push(`Subnet traffic deviation: ${recentCount} logs (baseline threshold: ${baselineThreshold}).`);
  }

  // 4. Unusual Target parameters
  if (log.metadata?.username && !['sa_results', 'sa_backup', 'analyst_01', 'admin_portal'].includes(log.metadata.username)) {
    score += 15;
    reasons.push(`Unrecognized administrative user ID '${log.metadata.username}' (T1078).`);
  }

  score = Math.min(100, score);
  const isAnomaly = score >= 60;

  // Multi-Agent profiler logging comments
  let userProfilerLogs = "User Profiler Agent: Active session checked. User activity conforms to standard baseline.";
  let deviceProfilerLogs = "Device Telemetry Agent: Host processes and parameters are executing within safe margins.";
  let networkProfilerLogs = "Subnet Flow Agent: Segment bandwidth and packet sizes within normal standard parameters.";

  if (isAnomaly) {
    if (log.eventType === 'auth_failure') {
      const username = log.metadata?.username || 'sa_results';
      userProfilerLogs = `User Profiler Agent: CRITICAL DEVIATION. Username '${username}' has triggered a rapid failed login loop. Normal baseline is < 3 failures/hr. Observed spike is a clear credential brute force attack.`;
    } else {
      userProfilerLogs = `User Profiler Agent: WARNING. Account accessing server from public zones, deviating from expected CNI workspace subnets.`;
    }

    if (recentCount > baselineThreshold * 2) {
      networkProfilerLogs = `Subnet Flow Agent: ALERT. Traffic volume spike detected on destination host segment. Ingested ${recentCount} flow requests, exceeding standard baselines by ${Math.round((recentCount/baselineThreshold)*100)}%. Potential lateral mapping / DDoS route.`;
    } else {
      networkProfilerLogs = `Subnet Flow Agent: WARNING. Outbound packet routes bypass default management switches.`;
    }

    deviceProfilerLogs = `Device Telemetry Agent: CRITICAL. Device processes flagged anomalous administrative authentication request logs. Baseline process index compromised. Recommend containment.`;
  }

  return {
    anomalyScore: score,
    isAnomaly,
    reasons,
    userProfilerLogs,
    deviceProfilerLogs,
    networkProfilerLogs
  };
};

// GET all log events
router.get('/', async (req, res) => {
  try {
    if (isDbConnected()) {
      const logs = await LogEvent.find().sort({ timestamp: -1 }).limit(100);
      return res.json(logs);
    } else {
      // Sort in-memory logs descending
      const logs = [...memoryStore.logs].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
      return res.json(logs.slice(0, 100));
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST ingest a single log event (calls Gemini if anomaly is flagged)
router.post('/', async (req, res) => {
  try {
    let recentLogs = [];
    const dbConnected = isDbConnected();
    if (dbConnected) {
      recentLogs = await LogEvent.find().sort({ timestamp: -1 }).limit(100);
    } else {
      recentLogs = [...memoryStore.logs].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    }

    // Dynamic calculations
    const calculations = calculateAnomaly(req.body, recentLogs);

    const logData = { 
      ...req.body, 
      timestamp: req.body.timestamp || new Date(),
      anomalyScore: calculations.anomalyScore,
      isAnomaly: calculations.isAnomaly,
      anomalyReasons: calculations.reasons,
      userProfilerLogs: calculations.userProfilerLogs,
      deviceProfilerLogs: calculations.deviceProfilerLogs,
      networkProfilerLogs: calculations.networkProfilerLogs
    };
    let savedLog;

    if (dbConnected) {
      savedLog = await new LogEvent(logData).save();
    } else {
      logData._id = new mongoose.Types.ObjectId().toString();
      memoryStore.logs.push(logData);
      savedLog = logData;
    }

    // Broadcast log to websocket
    if (req.app.get('wss')) {
      req.app.get('wss').broadcast(JSON.stringify({ type: 'NEW_LOG', data: savedLog }));
    }

    // If log is marked as high-anomaly, trigger Gemini Analysis and create Incident
    if (savedLog.isAnomaly && savedLog.anomalyScore >= 60) {
      console.log(`Triggering Gemini Analysis for anomaly score: ${savedLog.anomalyScore}%`);
      
      // Get asset context
      let assetContext = null;
      if (dbConnected) {
        assetContext = await Asset.findById(savedLog.assetId) || await Asset.findOne({ ipAddress: savedLog.sourceIp });
      } else {
        assetContext = memoryStore.assets.find(a => a._id === savedLog.assetId) || memoryStore.assets.find(a => a.ipAddress === savedLog.sourceIp);
      }

      if (!assetContext) {
        assetContext = { name: savedLog.assetName || "Unknown CNI Server", importance: "High", ipAddress: savedLog.destinationIp };
      }

      // Call Gemini API to classify the threat, extract MITRE TTPs, and generate SOAR actions
      const aiReport = await geminiService.analyzeThreatLogs([savedLog], assetContext);

      // Determine playbook details dynamically based on attack characteristics
      let action = aiReport.recommendedPlaybook?.action || "block_ip";
      const descLower = (aiReport.description || "").toLowerCase();
      const titleLower = (aiReport.title || "").toLowerCase();
      
      if (descLower.includes("brute") || descLower.includes("credential") || titleLower.includes("brute") || titleLower.includes("credential") || savedLog.eventType === "auth_failure") {
        action = "revoke_credentials";
      } else if (descLower.includes("malware") || descLower.includes("powershell") || descLower.includes("trojan") || titleLower.includes("malware") || titleLower.includes("powershell")) {
        action = "isolate_host";
      } else if (descLower.includes("lateral") || descLower.includes("pivot") || titleLower.includes("lateral") || titleLower.includes("pivot")) {
        action = "vlan_isolation";
      } else if (descLower.includes("ransom") || descLower.includes("crypto") || titleLower.includes("ransom") || titleLower.includes("crypto")) {
        action = "vm_snapshot";
      }

      // Assign playbook steps & events based on action
      let steps = [];
      let timelineEvent = "";
      if (action === "revoke_credentials") {
        steps = [
          "Identify compromised user accounts from logs.",
          "Force administrative password resets & revoke active sessions.",
          "Write firewall block rules for attacker source IP."
        ];
        timelineEvent = "Credential Revocation Action Triggered";
      } else if (action === "isolate_host") {
        steps = [
          "Sever active network segments for infected host.",
          "Trigger isolated forensic logging environment.",
          "Initiate local vulnerability patches."
        ];
        timelineEvent = "Endpoint Isolation Initiated";
      } else if (action === "vlan_isolation") {
        steps = [
          "Trigger network segmentation policy on routing switch.",
          "Create isolated VLAN boundary for database layer.",
          "Block all lateral traffic routes."
        ];
        timelineEvent = "VLAN Logical Isolation Script Created";
      } else if (action === "vm_snapshot") {
        steps = [
          "Suspend VM executions on CBSE cluster manager.",
          "Generate instant cryptographic partition snapshot.",
          "Move snapshot directory to isolated forensic backup NAS."
        ];
        timelineEvent = "Cryptographic partition snapshot saved";
      } else {
        action = "block_ip";
        steps = [
          "Create iptables BLOCK rule targeting attacker source IP.",
          "Notify network operations boundary control nodes."
        ];
        timelineEvent = "Source Network IP blocked";
      }

      const blastRadius = aiReport.recommendedPlaybook?.blastRadiusScore || (action === "revoke_credentials" ? 35 : 65);
      const isAuto = blastRadius < 50;

      const incidentData = {
        title: aiReport.title || "Unclassified Security Deviation Alert",
        severity: aiReport.severity || "High",
        threatActor: aiReport.threatActor || "Unknown Campaign Group",
        attributionConfidence: aiReport.attributionConfidence || 75,
        mitreTtps: aiReport.mitreTtps || ["T1078 - Valid Accounts"],
        description: aiReport.description || "Anomalous telemetry log signature matches generic network attack behaviors.",
        status: isAuto ? "Resolved" : "Pending Approval",
        assetId: assetContext._id,
        assetName: assetContext.name,
        blastRadius: blastRadius,
        blastRadiusReasoning: aiReport.recommendedPlaybook?.blastRadiusReasoning || "Calculated based on asset priority indices and service dependency constraints.",
        playbook: {
          action: action,
          steps: steps
        },
        timeline: [
          { time: new Date(Date.now() - 30000), event: "Threat logs parsed by telemetry receiver nodes" },
          { time: new Date(Date.now() - 20000), event: `AI classified threat profile as ${aiReport.title || 'Security Anomaly'}` },
          { time: new Date(Date.now() - 10000), event: `Automated playbook '${action}' selected by SOAR` },
          { time: new Date(), event: isAuto ? `SOAR Programmatic playbooks executed: ${timelineEvent}` : `Escalated: pending human authorization gateway approval` }
        ],
        threatIntelCard: {
          country: aiReport.threatIntelCard?.country || "Unknown Country",
          knownTargets: aiReport.threatIntelCard?.knownTargets || "N/A",
          campaignType: aiReport.threatIntelCard?.campaignType || "Cyber reconnaissance and network intrusion"
        },
        confidenceBreakdown: {
          networkBehaviour: aiReport.confidenceBreakdown?.networkBehaviour || 30,
          mitreMatch: aiReport.confidenceBreakdown?.mitreMatch || 20,
          historicalPattern: aiReport.confidenceBreakdown?.historicalPattern || 15,
          threatIntelMatch: aiReport.confidenceBreakdown?.threatIntelMatch || 15,
          assetContext: aiReport.confidenceBreakdown?.assetContext || 20
        },
        predictedAttack: {
          prediction: aiReport.predictedAttack?.prediction || "Lateral Movement",
          confidence: aiReport.predictedAttack?.confidence || 80,
          reasoning: aiReport.predictedAttack?.reasoning || "Active attacks on gateway devices historically lead to credentials harvest checks.",
          expectedTimeWindow: aiReport.predictedAttack?.expectedTimeWindow || "T+30 mins to T+2 Hours"
        },
        explainability: {
          whyActorSelected: aiReport.explainability?.whyActorSelected || "N/A",
          whyMitigationRecommended: aiReport.explainability?.whyMitigationRecommended || "N/A",
          whyAttackLikely: aiReport.explainability?.whyAttackLikely || "N/A",
          whyConfidenceScore: aiReport.explainability?.whyConfidenceScore || "N/A"
        },
        createdAt: new Date()
      };

      let savedIncident;
      if (dbConnected) {
        savedIncident = await new Incident(incidentData).save();
      } else {
        incidentData._id = new mongoose.Types.ObjectId().toString();
        memoryStore.incidents.push(incidentData);
        savedIncident = incidentData;
      }

      // Update asset based on SOAR decision type
      let updatedAsset = null;
      if (assetContext._id) {
        const finalStatus = isAuto ? "Secure" : "Compromised";
        const finalRisk = isAuto ? 15 : 90;
        
        if (dbConnected) {
          updatedAsset = await Asset.findByIdAndUpdate(assetContext._id, { status: finalStatus, riskScore: finalRisk }, { new: true });
        } else {
          const idx = memoryStore.assets.findIndex(a => a._id === assetContext._id.toString());
          if (idx !== -1) {
            memoryStore.assets[idx].status = finalStatus;
            memoryStore.assets[idx].riskScore = finalRisk;
            updatedAsset = memoryStore.assets[idx];
          }
        }
      }

      // If auto-contained, immediately trigger programmatic orchestration rule append
      if (isAuto) {
        appendFirewallRule(incidentData.title, savedLog.sourceIp);
      }

      // Broadcast updates via websocket
      if (req.app.get('wss')) {
        req.app.get('wss').broadcast(JSON.stringify({ type: isAuto ? 'INCIDENT_CONTAINED' : 'NEW_INCIDENT', data: savedIncident }));
        if (updatedAsset) {
          req.app.get('wss').broadcast(JSON.stringify({ type: 'ASSET_UPDATE', data: updatedAsset }));
        }
      }
    }

    return res.status(201).json(savedLog);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST simulate dynamic brute force scenario sequence for the demo
router.post('/simulate', async (req, res) => {
  try {
    const assetId = "60c72b2f9b1d8a001f8d4e02";
    const assetName = "CBSE-Results-Database (CBSE-RES-DB)";
    const dbConnected = isDbConnected();
    const wss = req.app.get('wss');

    console.log("Simulating dynamic baseline telemetry flows...");
    
    // 1. Ingest 4 standard connection baseline logs
    for (let i = 0; i < 4; i++) {
      const normalLog = {
        timestamp: new Date(Date.now() - (4 - i) * 15000),
        sourceIp: "10.0.4.15", // internal Active Directory
        destinationIp: "10.0.5.22",
        assetId: assetId,
        assetName: assetName,
        eventType: "connection_attempt",
        metadata: { status: "Success", bytesTransferred: 480 + i * 40 },
        description: "Standard database query request routed from internal domain authentication controller."
      };

      const recentLogs = dbConnected 
        ? await LogEvent.find().sort({ timestamp: -1 }).limit(100)
        : [...memoryStore.logs].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

      const calculations = calculateAnomaly(normalLog, recentLogs);
      Object.assign(normalLog, calculations);

      if (dbConnected) {
        await new LogEvent(normalLog).save();
      } else {
        normalLog._id = new mongoose.Types.ObjectId().toString();
        memoryStore.logs.push(normalLog);
      }

      if (wss) {
        wss.broadcast(JSON.stringify({ type: 'NEW_LOG', data: normalLog }));
      }
    }

    // 2. Ingest the final critical brute-force intrusion log triggering baseline deviation checks
    const simulatedLog = {
      timestamp: new Date(),
      sourceIp: "194.26.29.84", // public untrusted
      destinationIp: "10.0.5.22",
      assetId: assetId,
      assetName: assetName,
      eventType: "auth_failure",
      metadata: { username: "sa_results", attemptCount: 88, reason: "SSH Private Key mismatch" },
      description: "Coordinated brute force attempts on CBSE Marks DB Server administration gate from unauthorized IP 194.26.29.84."
    };

    req.body = simulatedLog;
    
    const handler = router.stack.find(s => s.route && s.route.path === '/' && s.route.methods.post);
    return await handler.route.stack[0].handle(req, res);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
