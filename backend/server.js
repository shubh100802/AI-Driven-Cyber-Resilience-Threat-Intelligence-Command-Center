require('dotenv').config();
const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const cors = require('cors');
const connectDB = require('./config/db');
const memoryStore = require('./config/memoryStore');

// Models (for seeding)
const Asset = require('./models/Asset');
const Vulnerability = require('./models/Vulnerability');
const LogEvent = require('./models/LogEvent');
const Incident = require('./models/Incident');

// Express App setup
const app = express();
app.use(cors());
app.use(express.json());

// Connect Database
connectDB().then(() => {
  seedDatabase();
});

// Import Routes
const assetRoutes = require('./routes/assets');
const logRoutes = require('./routes/logs');
const incidentRoutes = require('./routes/incidents');
const vulnerabilityRoutes = require('./routes/vulnerabilities');
const copilotRoutes = require('./routes/copilot');

// Wire Routes
app.use('/api/assets', assetRoutes);
app.use('/api/logs', logRoutes);
app.use('/api/incidents', incidentRoutes);
app.use('/api/vulnerabilities', vulnerabilityRoutes);
app.use('/api/copilot', copilotRoutes);

// Base Route
app.get('/', (req, res) => {
  res.json({ message: 'SentinelAI Cyber Resilience API is running.' });
});

// Create HTTP Server
const server = http.createServer(app);

// Setup WebSockets for Real-time Dashboard Updates
const wss = new WebSocket.Server({ server });

wss.broadcast = function broadcast(data) {
  wss.clients.forEach(function each(client) {
    if (client.readyState === WebSocket.OPEN) {
      client.send(data);
    }
  });
};

wss.on('connection', (ws) => {
  console.log('WS Client connected to Security Operations Center stream.');
  ws.send(JSON.stringify({ type: 'INFO', message: 'Connected to SentinelAI SOC feed.' }));
  
  ws.on('close', () => {
    console.log('WS Client disconnected from stream.');
  });
});

// Attach WebSocket server to express app context for route access
app.set('wss', wss);

// Database Seeding Logic (runs on MongoDB connection if empty)
async function seedDatabase() {
  try {
    const mongoose = require('mongoose');
    if (mongoose.connection.readyState !== 1) return;

    const assetsCount = await Asset.countDocuments();
    if (assetsCount === 0) {
      console.log('Database empty. Inserting initial seed data for CBSE infrastructure...');
      
      const seededAssets = await Asset.insertMany(
        memoryStore.assets.map(({ _id, ...rest }) => rest)
      );

      // Re-map IDs for foreign key consistency
      const adAsset = seededAssets.find(a => a.ipAddress === '10.0.4.15');
      const dbAsset = seededAssets.find(a => a.ipAddress === '10.0.5.22');
      const webAsset = seededAssets.find(a => a.ipAddress === '10.0.1.10');
      const nasAsset = seededAssets.find(a => a.ipAddress === '10.0.8.100');

      // Seed Vulnerabilities
      const mockVulns = [
        {
          cveId: "CVE-2024-38077",
          title: "Windows Remote Desktop Licensing Service Remote Code Execution Vulnerability",
          cvssScore: 9.8,
          sentinelScore: 95,
          affectedPackage: "Windows Server RDP Licensing Service",
          assetId: dbAsset._id,
          assetName: dbAsset.name,
          remediation: "Disable Remote Desktop Licensing Service if unused, or restrict RDP access (port 3389) via external firewall configuration.",
          status: "Open",
          businessCriticality: "Critical",
          governmentService: "CBSE Results Database Service",
          internetFacing: false,
          internalOnly: true,
          segmented: true,
          protected: true,
          criticalPath: true,
          lateralExposure: "High",
          threatActorContext: {
            activeActor: "Lazarus Group",
            priorityMultiplier: 1.3,
            justification: "Lazarus active Directory target campaign overlaps."
          },
          scoreExplanation: "Score Calculation: [CVSS (9.8 * 5) = 49] + [Criticality (Database: Critical) = 20] + [Threat Context (Lazarus Active + AD targets) = 15] + [Topology Context (Segmented/Protected: -10, Lateral High: +11, Critical Path: +10) = 11] = 95 / 100.",
          whyRankedFirst: "Resides on the CBSE Results Database. High exploitation probability bypasses network boundary access controls.",
          whyMoreDangerous: "Active Directory credentials are compromised. Database RCE enables instant credential dumps.",
          whyFixedFirst: "Applying RDP licensing restrictions blocks the threat actor's direct access path from the directory host.",
          whyScoreIncreased: "Increased from CVSS 9.8 (98%) to Sentinel 95/100 due to Lazarus active target overlaps and high database criticality.",
          estimatedDowntime: "8 Hours",
          remediationTime: "4 Hours",
          securityGain: "95%",
          financialRisk: "$500,000",
          citizenImpact: "Critical",
          nationalImpact: "Critical"
        },
        {
          cveId: "CVE-2023-3519",
          title: "Citrix ADC and Gateway Remote Code Execution",
          cvssScore: 9.8,
          sentinelScore: 88,
          affectedPackage: "Citrix ADC (deprecated version)",
          assetId: webAsset._id,
          assetName: webAsset.name,
          remediation: "Upgrade Citrix Gateway virtual appliance to version 13.1-49.13 or newer immediately.",
          status: "Open",
          businessCriticality: "High",
          governmentService: "Student Registry Portal Gateway",
          internetFacing: true,
          internalOnly: false,
          segmented: false,
          protected: false,
          criticalPath: true,
          lateralExposure: "High",
          threatActorContext: {
            activeActor: "APT41",
            priorityMultiplier: 1.25,
            justification: "APT41 targets public Citrix applications."
          },
          scoreExplanation: "Score Calculation: [CVSS (9.8 * 5) = 49] + [Criticality (Portal: High) = 15] + [Threat Context (APT41 Citrix TTPs match) = 15] + [Topology Context (Internet Facing: +10, Lateral High: +6, Critical Path: +3) = 9] = 88 / 100.",
          whyRankedFirst: "Internet-facing web app enables unauthenticated external attackers to bypass directory check boundaries.",
          whyMoreDangerous: "Exposes the entry gateway to the CBSE network, risking downstream lateral sprays.",
          whyFixedFirst: "Applying virtual gateway patches seals the primary perimeter security gap.",
          whyScoreIncreased: "Prioritized at 88/100 due to active Citrix application exploits mapped to Chinese APT41 campaign telemetry.",
          estimatedDowntime: "4 Hours",
          remediationTime: "2 Hours",
          securityGain: "90%",
          financialRisk: "$250,000",
          citizenImpact: "High",
          nationalImpact: "High"
        },
        {
          cveId: "CVE-2021-44228",
          title: "Apache Log4j2 Remote Code Execution Vulnerability (Log4Shell)",
          cvssScore: 10.0,
          sentinelScore: 45,
          affectedPackage: "Log4j Core 2.14",
          assetId: nasAsset._id,
          assetName: nasAsset.name,
          remediation: "Apply system update replacing log4j core packages with version 2.17.1. Set JVM flag -Dlog4j2.formatMsgNoLookups=true as temporary mitigation.",
          status: "Open",
          businessCriticality: "Medium",
          governmentService: "Board Internal Storage Backup Archive",
          internetFacing: false,
          internalOnly: true,
          segmented: true,
          protected: true,
          criticalPath: false,
          lateralExposure: "Low",
          threatActorContext: {
            activeActor: "Volt Typhoon",
            priorityMultiplier: 1.1,
            justification: "Volt Typhoon targets router firmware and management interfaces."
          },
          scoreExplanation: "Score Calculation: [CVSS (10.0 * 5) = 50] + [Criticality (NAS: Medium) = 10] + [Threat Context (Volt Typhoon secondary) = 5] + [Topology Context (Segmented/Protected: -10, Internal Only: -5, Lateral Low: -5) = -20] = 45 / 100.",
          whyRankedFirst: "Located on a shielded, non-internet backup server, isolated from critical directory lines.",
          whyMoreDangerous: "RCE is severe, but the host sits behind segmented management zones with no egress channels.",
          whyFixedFirst: "Fixing can be deferred since it does not block active administrative services or compromise user sessions.",
          whyScoreIncreased: "Sentinel score decreased to 45/100 because the backup NAS is shielded from public zones, reducing exploit likelihood.",
          estimatedDowntime: "2 Hours",
          remediationTime: "1 Hour",
          securityGain: "45%",
          financialRisk: "$20,000",
          citizenImpact: "Low",
          nationalImpact: "Low"
        }
      ];
      await Vulnerability.insertMany(mockVulns);

      // Seed Logs
      const mockLogs = [
        {
          timestamp: new Date(Date.now() - 600000), // 10m ago
          sourceIp: "194.26.29.84",
          destinationIp: "10.0.4.15",
          assetId: adAsset._id,
          assetName: adAsset.name,
          eventType: "auth_failure",
          metadata: { username: "admin_temp", attemptCount: 1, reason: "Wrong Password" },
          isAnomaly: false,
          anomalyScore: 12,
          description: "Single failed login attempt from external IP 194.26.29.84 for account admin_temp"
        },
        {
          timestamp: new Date(Date.now() - 300000), // 5m ago
          sourceIp: "194.26.29.84",
          destinationIp: "10.0.4.15",
          assetId: adAsset._id,
          assetName: adAsset.name,
          eventType: "auth_failure",
          metadata: { username: "admin_temp", attemptCount: 15, reason: "Account Locked" },
          isAnomaly: true,
          anomalyScore: 68,
          description: "Rapid sequence of 15 failed logins for username admin_temp from IP 194.26.29.84."
        }
      ];
      const seededLogs = await LogEvent.insertMany(mockLogs);

      // Seed Incident
      const mockIncidents = [
        {
          title: "Suspicious Administrative Credential Scanning",
          severity: "High",
          status: "Under Investigation",
          threatActor: "Lazarus Group (Attributed)",
          attributionConfidence: 70,
          mitreTtps: ["T1110 - Brute Force", "T1078 - Valid Accounts"],
          description: "Detected repeating authorization failures against CBSE Active Directory (CBSE-AD-01) originating from unverified external IP 194.26.29.84. Behavior mimics active dictionary scanning against system administrative access gates.",
          affectedAsset: adAsset._id,
          anomalyLogs: [seededLogs[1]._id],
          recommendedPlaybook: {
            action: "isolate_host",
            steps: [
              "Revoke credentials for user account admin_temp.",
              "Block remote source IP 194.26.29.84 on gateway firewalls.",
              "Isolate host CBSE-AD-01 to prevent further credential spraying."
            ],
            blastRadiusScore: 50,
            blastRadiusReasoning: "Temporary active directory service outage during host isolation may affect portal logins."
          }
        }
      ];
      await Incident.insertMany(mockIncidents);
      console.log('Database seeded successfully.');
    }
  } catch (err) {
    console.error('Error seeding database:', err.message);
  }
}

// Start Server listener
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`SentinelAI Security Gateway Server active on port: ${PORT}`);
});
