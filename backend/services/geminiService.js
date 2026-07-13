const { GoogleGenerativeAI } = require('@google/generative-ai');
const threatIntelDb = require('../config/threatIntelDb');

// Initialize Gemini API
const apiKey = process.env.GEMINI_API_KEY;
let genAI = null;
if (apiKey) {
  genAI = new GoogleGenerativeAI(apiKey);
} else {
  console.warn('GEMINI_API_KEY not found in environment. Running Gemini Service in demo/mock fallback mode.');
}

/**
 * Helper to call Gemini model with JSON response constraint and fallbacks
 */
const callGeminiJSON = async (prompt, systemInstruction = '', modelName = 'gemini-3.1-flash-lite') => {
  if (!genAI) {
    return null; // Force fallback
  }

  try {
    const model = genAI.getGenerativeModel({
      model: modelName,
      systemInstruction: systemInstruction
    });

    console.log("REAL GEMINI REQUEST");
    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: 'application/json'
      }
    });
    console.log("REAL GEMINI RESPONSE RECEIVED");

    const response = await result.response;
    const text = response.text();
    return JSON.parse(text);
  } catch (error) {
    console.error('Error calling Gemini API:', error.message);
    return null; // Triggers fallback
  }
};

/**
 * 1. Analyze Threat Logs (Behavioral Anomaly & MITRE Mapping)
 */
exports.analyzeThreatLogs = async (logs, assetContext) => {
  const systemInstruction = 'You are an advanced CNI Security multi-agent system coordinator. Analyze the log stream and output structured security alert/incident details conforming exactly to the requested JSON format.';
  
  // Look up threat intel profiles (RAG Context Injection)
  let matchingIntelContext = "";
  const logStr = JSON.stringify(logs).toLowerCase();
  
  let detectedActorKey = "Lazarus Group"; // Default if brute force
  if (logStr.includes("ssh") || logStr.includes("rdp") || logStr.includes("auth_failure")) {
    detectedActorKey = "Lazarus Group";
  } else if (logStr.includes("powershell") || logStr.includes("citrix")) {
    detectedActorKey = "APT41";
  } else if (logStr.includes("hvac") || logStr.includes("ot") || logStr.includes("modbus")) {
    detectedActorKey = "Sandworm";
  } else if (logStr.includes("persist") || logStr.includes("living")) {
    detectedActorKey = "Volt Typhoon";
  } else if (logStr.includes("sql") || logStr.includes("db") || logStr.includes("ransom")) {
    detectedActorKey = "FIN7";
  }

  const profile = threatIntelDb[detectedActorKey];
  if (profile) {
    matchingIntelContext = `
    MATCHING THREAT INTELLIGENCE PROFILE (RAG CORPUS LOOKUP):
    - Actor Name: ${profile.name}
    - Origin: ${profile.country}
    - Description: ${profile.description}
    - MITRE Techniques: ${profile.mitreTechniques.join(", ")}
    - Targets: ${profile.typicalTargets}
    - Behavior Pattern: ${profile.commonBehavior}
    - Defensive Advice: ${profile.defensiveRecommendations}
    `;
  }

  const prompt = `
  Analyze this log stream of security events on a CNI asset.
  
  LOG STREAM:
  ${JSON.stringify(logs, null, 2)}
  
  ASSET CONTEXT:
  ${JSON.stringify(assetContext, null, 2)}
  
  ${matchingIntelContext}
  
  Evaluate if there is an ongoing coordinated cyberattack.
  Simulate a multi-agent validation pipeline consisting of:
  - Telemetry Agent (log parser)
  - Threat Attribution Agent (actor mapping)
  - Threat Prediction Agent (next steps)
  - Risk Assessment Agent (impact calculator)
  - SOAR Decision Agent (playbook selector)
  - Compliance Agent (national safety frameworks checks)

  Return a JSON object exactly matching this schema:
  {
    "detected": true,
    "title": "Name of the security alert/incident",
    "severity": "Critical" | "High" | "Medium" | "Low",
    "threatActor": "Name of likely APT group",
    "attributionConfidence": 0-100,
    "mitreTtps": ["TXXXX - Technique Name"],
    "description": "Thorough summary of how the attack pattern is progressing",
    "recommendedPlaybook": {
      "action": "isolate_host" | "block_ip" | "revoke_credentials" | "vm_snapshot" | "vlan_isolation",
      "steps": ["Step 1", "Step 2", "Step 3"],
      "blastRadiusScore": 0-100,
      "blastRadiusReasoning": "CNI business impact justification for this action"
    },
    "threatIntelCard": {
      "country": "Origin country of threat actor",
      "knownTargets": "Typical target industries",
      "campaignType": "Campaign description"
    },
    "confidenceBreakdown": {
      "networkBehaviour": 0-100,
      "mitreMatch": 0-100,
      "historicalPattern": 0-100,
      "threatIntelMatch": 0-100,
      "assetContext": 0-100
    },
    "predictedAttack": {
      "prediction": "Name of likely next step (e.g. Credential Dumping, Lateral Movement)",
      "confidence": 0-100,
      "reasoning": "Reasoning for the prediction",
      "expectedTimeWindow": "Expected time window"
    },
    "explainability": {
      "whyActorSelected": "Detailed reason why this threat actor was matched",
      "whyMitigationRecommended": "Why the selected playbook matches the threat signature",
      "whyAttackLikely": "Why the next stage attack is expected to happen",
      "whyConfidenceScore": "Breakdown analysis justification of overall confidence score"
    },
    "timelinePrediction": {
      "recon": "Completed",
      "credentialAttack": "Completed" | "Current",
      "privilegeEscalation": "Current" | "Predicted",
      "lateralMovement": "Predicted" | "Likely Future",
      "databaseAccess": "Likely Future"
    },
    "agentReasoning": {
      "telemetryAgent": "Telemetry parsing notes",
      "attributionAgent": "Attribution analysis notes",
      "predictionAgent": "Attacking next-stage prediction notes",
      "riskAgent": "Operational threat assessment notes",
      "soarAgent": "Automated containment playbook justification",
      "complianceAgent": "CNI regulatory policy check notes"
    }
  }
  `;

  const result = await callGeminiJSON(prompt, systemInstruction);
  if (result) return result;

  // Fallback Mock Data for demo reliability
  console.log('Gemini: Using fallback data for threat logs analysis.');
  const isBruteForce = JSON.stringify(logs).includes('auth_failure');
  if (isBruteForce) {
    return {
      detected: true,
      title: "Coordinated Active Directory Brute-Force & Privilege Escalation",
      severity: "Critical",
      threatActor: "Lazarus Group",
      attributionConfidence: 88,
      mitreTtps: ["T1110 - Brute Force", "T1078 - Valid Accounts", "T1068 - Exploitation for Privilege Escalation"],
      description: "Multiple failed authentication attempts followed by a successful login using administrative credentials from a known VPN exit node. Threat actor is attempting to dump Active Directory credentials.",
      recommendedPlaybook: {
        action: "revoke_credentials",
        steps: [
          "Identify compromised user accounts from logs.",
          "Force administrative password resets & revoke active sessions.",
          "Write firewall block rules for attacker source IP."
        ],
        blastRadiusScore: 35,
        blastRadiusReasoning: "Enforcing credential resets and blocking external boundary management IPs has low impact on standard network throughput."
      },
      threatIntelCard: {
        country: "North Korea",
        knownTargets: "Financial institutions, cryptocurrency networks, defense grids, government active directories",
        campaignType: "State-sponsored financial theft & infrastructure sabotage"
      },
      confidenceBreakdown: {
        networkBehaviour: 35,
        mitreMatch: 25,
        historicalPattern: 18,
        threatIntelMatch: 10,
        assetContext: 12
      },
      predictedAttack: {
        prediction: "Credential Dumping",
        confidence: 92,
        reasoning: "Following successful Active Directory credential access, Lazarus operators typically use LSASS dumping tools to harvest enterprise-wide credentials.",
        expectedTimeWindow: "T+15 Minutes to T+1 Hour"
      },
      explainability: {
        whyActorSelected: "Log telemetry displays rapid dictionary sprays targeting domain directories from North Korean associated proxies.",
        whyMitigationRecommended: "Revoking active session tokens and forcing credentials refresh prevents further directory mapping.",
        whyAttackLikely: "Brute force succeeded in authenticated gates, meaning threat actor holds active keys. Next logical move is credential harvest.",
        whyConfidenceScore: "High overlap score derived from verified Lazarus technique registry match and CNI topology telemetry mapping."
      },
      timelinePrediction: {
        recon: "Completed",
        credentialAttack: "Completed",
        privilegeEscalation: "Current",
        lateralMovement: "Predicted",
        databaseAccess: "Likely Future"
      },
      agentReasoning: {
        telemetryAgent: "Ingested brute-force SSH sequence (88 failures) targeting CBSE administrative user groups.",
        attributionAgent: "Mapped MITRE techniques (T1110/T1078) to Lazarus Group threat index profiles.",
        predictionAgent: "Projects privilege escalation to credentials harvest in 15-30 minutes.",
        riskAgent: "Assessed moderate risk. Domain compromise allows broad access, requiring quick session revokes.",
        soarAgent: "Selected Playbook: revoke_credentials. Blast radius 35% permits automated execution path.",
        complianceAgent: "Checked compliance parameters. Aligns with CERT-In guideline indices for directory security."
      }
    };
  } else {
    return {
      detected: true,
      title: "Suspicious PowerShell Network Activity",
      severity: "High",
      threatActor: "APT41",
      attributionConfidence: 74,
      mitreTtps: ["T1059.001 - PowerShell", "T1105 - Ingress Tool Transfer"],
      description: "Asset initiated an outbound connection using PowerShell to retrieve an executable from an unverified external source.",
      recommendedPlaybook: {
        action: "isolate_host",
        steps: [
          "Sever active network segments for infected host.",
          "Trigger isolated forensic logging environment.",
          "Initiate local vulnerability patches."
        ],
        blastRadiusScore: 65,
        blastRadiusReasoning: "Isolating the primary student portal web server will trigger brief operational login outages, requiring a human validation gateway."
      },
      threatIntelCard: {
        country: "China",
        knownTargets: "Telecommunication systems, software supply chains, citizen registry databases",
        campaignType: "State-sponsored cyber espionage & data exfiltration"
      },
      confidenceBreakdown: {
        networkBehaviour: 40,
        mitreMatch: 20,
        historicalPattern: 15,
        threatIntelMatch: 13,
        assetContext: 12
      },
      predictedAttack: {
        prediction: "Lateral Movement",
        confidence: 85,
        reasoning: "PowerShell scripts download command beacons to enable remote network mapping and lateral privilege scan passes.",
        expectedTimeWindow: "T+1 to T+2 Hours"
      },
      explainability: {
        whyActorSelected: "The PowerShell payload string matches APT41's signature ingress downloads used in initial access campaigns.",
        whyMitigationRecommended: "Quarantining the server shuts down the C2 callback channel, halting further lateral exploration.",
        whyAttackLikely: "Beacon connection established externally. Attacker has interactive shell, lateral scan is imminent.",
        whyConfidenceScore: "Score calculated from direct command interpreter profiling and signature threat intel mappings."
      },
      timelinePrediction: {
        recon: "Completed",
        credentialAttack: "Completed",
        privilegeEscalation: "Completed",
        lateralMovement: "Current",
        databaseAccess: "Predicted"
      },
      agentReasoning: {
        telemetryAgent: "Flagged outbound payload transfer downloads using native cmdline PowerShell.",
        attributionAgent: "Correlated beacon syntax download pattern to APT41 cyber-espionage techniques.",
        predictionAgent: "Projects lateral movement scanning across CBSE subnet ranges.",
        riskAgent: "High threat score. Outbound beacon connection permits remote command ingestion, requiring isolation.",
        soarAgent: "Selected Playbook: isolate_host. High blast radius score (65%) routes to human validation slider.",
        complianceAgent: "Audited actions list. Satisfies CNI security isolation guidelines."
      }
    };
  }
};

/**
 * 2. Vulnerability Dynamic Prioritization
 */
exports.prioritizeVulnerability = async (cve, assetContext) => {
  const systemInstruction = 'You are a CNI Risk-Based Vulnerability Management specialist. Prioritize vulnerabilities by calculating a Sentinel Priority Score (0-100) combining CVSS, network topology exposure, and active threat campaigns.';
  
  const prompt = `
  Determine the prioritized Sentinel Priority Score (0-100) for this CVE vulnerability based on asset exposure, network topology, and active threat actor activity.
  
  CVE INFO:
  ${JSON.stringify(cve, null, 2)}
  
  ASSET CONTEXT:
  ${JSON.stringify(assetContext, null, 2)}
  
  Please calculate the Sentinel Priority Score using this structured formula:
  Sentinel Priority Score = (CVSS * 5) + (Asset Criticality Weight) + (Threat Multiplier) + (Topology Risk) [Capped at 100]

  Asset Criticality Weight: Critical=20, High=15, Medium=10, Low=5.
  Threat Multiplier: Active target APT overlapping technology (e.g. Lazarus active + AD/DB target) adds 15.
  Topology Risk: Internet facing adds 10, Lateral exposure High adds 6, Segmented/Protected subtracts 10.

  Return a JSON object exactly matching this schema:
  {
    "sentinelScore": 0-100,
    "scoreExplanation": "Step-by-step formula math explanation",
    "businessCriticality": "Critical" | "High" | "Medium" | "Low",
    "governmentService": "Name of government service mapping",
    "internetFacing": true/false,
    "internalOnly": true/false,
    "segmented": true/false,
    "protected": true/false,
    "criticalPath": true/false,
    "lateralExposure": "High" | "Medium" | "Low",
    "threatActorContext": {
      "activeActor": "Name of matching active actor or 'None'",
      "priorityMultiplier": 1.0-1.5,
      "justification": "Threat actor alignment justification"
    },
    "whyRankedFirst": "Explain why this vulnerability is highly critical to fix first",
    "whyMoreDangerous": "Explain how it poses severe operational threat",
    "whyFixedFirst": "Justify remediation speed precedence",
    "whyScoreIncreased": "Explain how asset and threat context increased score compared to CVSS",
    "estimatedDowntime": "Estimated downtime (e.g. 8 Hours)",
    "remediationTime": "Remediation implementation timeframe",
    "securityGain": "Estimated security gain (e.g. 95%)",
    "financialRisk": "Estimated financial exposure risk",
    "citizenImpact": "Critical" | "High" | "Medium" | "Low",
    "nationalImpact": "Critical" | "High" | "Medium" | "Low",
    "remediation": "Concise step-by-step remediation recommendation"
  }
  `;

  const result = await callGeminiJSON(prompt, systemInstruction);
  if (result) return result;

  // Fallback Mock Data
  console.log('Gemini: Using fallback data for vulnerability prioritization.');
  const baseCVSS = cve.cvssScore || 7.5;
  const isDB = cve.cveId === 'CVE-2024-38077';
  const isCitrix = cve.cveId === 'CVE-2023-3519';
  const isLog4j = cve.cveId === 'CVE-2021-44228';

  let sentinelScore = 0;
  let scoreExplanation = "";
  let businessCriticality = "Medium";
  let governmentService = "Internal Network Services";
  let internetFacing = false;
  let internalOnly = true;
  let segmented = false;
  let protectedAsset = false;
  let criticalPath = false;
  let lateralExposure = "Medium";

  let activeActor = "None";
  let multiplier = 1;
  let actorJustification = "No active campaign matches this technology group.";
  
  let whyRankedFirst = "N/A";
  let whyMoreDangerous = "N/A";
  let whyFixedFirst = "N/A";
  let whyScoreIncreased = "N/A";

  let estimatedDowntime = "2 Hours";
  let remediationTime = "1 Hour";
  let securityGain = "80%";
  let financialRisk = "$50,000";
  let citizenImpact = "Medium";
  let nationalImpact = "Low";
  let remediationText = cve.remediation || "Restrict unauthorized port access.";

  if (isDB) {
    businessCriticality = "Critical";
    governmentService = "CBSE Results Database Service";
    internetFacing = false;
    internalOnly = true;
    segmented = true;
    protectedAsset = true;
    criticalPath = true;
    lateralExposure = "High";
    activeActor = "Lazarus Group";
    multiplier = 1.3;
    actorJustification = "Lazarus Group is actively targeting directory nodes; RCE on database licensing service opens critical path lateral compromises.";

    sentinelScore = 95;
    scoreExplanation = "Score Calculation: [CVSS (9.8 * 5) = 49] + [Criticality (Database: Critical) = 20] + [Threat Context (Lazarus Active + AD targets) = 15] + [Topology Context (Segmented/Protected: -10, Lateral High: +11, Critical Path: +10) = 11] = 95 / 100.";

    whyRankedFirst = "Resides on the CBSE Results Database. High exploitation probability bypasses network boundary access controls.";
    whyMoreDangerous = "Active Directory credentials are compromised. Database RCE enables instant credential dumps.";
    whyFixedFirst = "Applying RDP licensing restrictions blocks the threat actor's direct access path from the directory host.";
    whyScoreIncreased = "Increased from CVSS 9.8 (98%) to Sentinel 95/100 due to Lazarus active target overlaps and high database criticality.";

    estimatedDowntime = "8 Hours";
    remediationTime = "4 Hours";
    securityGain = "95%";
    financialRisk = "$500,000";
    citizenImpact = "Critical";
    nationalImpact = "Critical";
    remediationText = "Disable Remote Desktop Licensing Service if unused, or restrict RDP access (port 3389) via external firewall configuration.";
  } else if (isCitrix) {
    businessCriticality = "High";
    governmentService = "Student Registry Portal Gateway";
    internetFacing = true;
    internalOnly = false;
    segmented = false;
    protectedAsset = false;
    criticalPath = true;
    lateralExposure = "High";
    activeActor = "APT41";
    multiplier = 1.25;
    actorJustification = "APT41 focuses on public Citirx Web application RCEs to deploy Cobalt Strike beacons and establish ingress controls.";

    sentinelScore = 88;
    scoreExplanation = "Score Calculation: [CVSS (9.8 * 5) = 49] + [Criticality (Portal: High) = 15] + [Threat Context (APT41 Citrix TTPs match) = 15] + [Topology Context (Internet Facing: +10, Lateral High: +6, Critical Path: +3) = 9] = 88 / 100.";

    whyRankedFirst = "Internet-facing web app enables unauthenticated external attackers to bypass directory check boundaries.";
    whyMoreDangerous = "Exposes the entry gateway to the CBSE network, risking downstream lateral sprays.";
    whyFixedFirst = "Applying virtual gateway patches seals the primary perimeter security gap.";
    whyScoreIncreased = "Prioritized at 88/100 due to active Citrix application exploits mapped to Chinese APT41 campaign telemetry.";

    estimatedDowntime = "4 Hours";
    remediationTime = "2 Hours";
    securityGain = "90%";
    financialRisk = "$250,000";
    citizenImpact = "High";
    nationalImpact = "High";
    remediationText = "Upgrade Citrix Gateway virtual appliance to version 13.1-49.13 or newer immediately.";
  } else {
    businessCriticality = "Medium";
    governmentService = "Board Internal Storage Backup Archive";
    internetFacing = false;
    internalOnly = true;
    segmented = true;
    protectedAsset = true;
    criticalPath = false;
    lateralExposure = "Low";
    activeActor = "Volt Typhoon";
    multiplier = 1.1;
    actorJustification = "Volt Typhoon typically targets network devices and router interfaces; backup servers represent low priority targets.";

    sentinelScore = 45;
    scoreExplanation = "Score Calculation: [CVSS (10.0 * 5) = 50] + [Criticality (NAS: Medium) = 10] + [Threat Context (Volt Typhoon secondary) = 5] + [Topology Context (Segmented/Protected: -10, Internal Only: -5, Lateral Low: -5) = -20] = 45 / 100.";

    whyRankedFirst = "Located on a shielded, non-internet backup server, isolated from critical directory lines.";
    whyMoreDangerous = "RCE is severe, but the host sits behind segmented management zones with no egress channels.";
    whyFixedFirst = "Fixing can be deferred since it does not block active administrative services or compromise user sessions.";
    whyScoreIncreased = "Sentinel score decreased to 45/100 because the backup NAS is shielded from public zones, reducing exploit likelihood.";

    estimatedDowntime = "2 Hours";
    remediationTime = "1 Hour";
    securityGain = "45%";
    financialRisk = "$20,000";
    citizenImpact = "Low";
    nationalImpact = "Low";
    remediationText = "Apply system update replacing log4j core packages with version 2.17.1. Set JVM flag -Dlog4j2.formatMsgNoLookups=true as temporary mitigation.";
  }

  return {
    sentinelScore,
    scoreExplanation,
    businessCriticality,
    governmentService,
    internetFacing,
    internalOnly,
    segmented,
    protected: protectedAsset,
    criticalPath,
    lateralExposure,
    threatActorContext: {
      activeActor,
      priorityMultiplier: multiplier,
      justification: actorJustification
    },
    whyRankedFirst,
    whyMoreDangerous,
    whyFixedFirst,
    whyScoreIncreased,
    estimatedDowntime,
    remediationTime,
    securityGain,
    financialRisk,
    citizenImpact,
    nationalImpact,
    remediation: remediationText
  };
};

/**
 * 3. Security Copilot Chat Answer
 */
exports.queryCopilot = async (query, history = [], systemState = {}) => {
  if (!genAI) {
    // Basic text mock response
    return {
      answer: `Hello! I am running in local offline mode because no GEMINI_API_KEY was found in the environment. Here is what I can tell you about:
- **Active Alerts**: There is a critical AD brute-force attack from IP \`194.26.29.84\`.
- **System Status**: 1 of your CNI assets (Active Directory) is currently in a vulnerable status.
- **Recommended Action**: You should run the SOAR playbook to isolate the host.

*How can I assist you further in offline mode?*`
    };
  }

  try {
    const model = genAI.getGenerativeModel({
      model: 'gemini-3.1-flash-lite',
      systemInstruction: 'You are the SentinelAI Security Copilot. Answer the analyst\'s questions professionally. Keep answers clear, technical, and actionable. Use markdown. You have access to the current system state: ' + JSON.stringify(systemState)
    });

    // Format chat history
    const contents = history.map(msg => ({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: [{ text: msg.content }]
    }));

    contents.push({ role: 'user', parts: [{ text: query }] });

    console.log("REAL GEMINI REQUEST");
    const result = await model.generateContent({ contents });
    console.log("REAL GEMINI RESPONSE RECEIVED");
    const response = await result.response;
    return {
      answer: response.text()
    };
  } catch (error) {
    console.error('Error in Copilot query:', error.message);
    return {
      answer: `I apologize, but I encountered an error while processing your request: **${error.message}**. Let me know if you would like me to retrieve the offline database status instead.`
    };
  }
};
