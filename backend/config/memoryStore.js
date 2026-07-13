const initialAssets = [
  {
    _id: "60c72b2f9b1d8a001f8d4e01",
    name: "CBSE-Active-Directory-Server (CBSE-AD-01)",
    ipAddress: "10.0.4.15",
    category: "IT",
    importance: "Critical",
    operatingSystem: "Windows Server 2019",
    status: "Secure",
    riskScore: 35,
    lastScan: new Date("2026-06-22T10:00:00Z")
  },
  {
    _id: "60c72b2f9b1d8a001f8d4e02",
    name: "CBSE-Results-Database (CBSE-RES-DB)",
    ipAddress: "10.0.5.22",
    category: "IT",
    importance: "Critical",
    operatingSystem: "Windows Server 2016 (EOL)",
    status: "Vulnerable",
    riskScore: 78,
    lastScan: new Date("2026-06-22T10:15:00Z")
  },
  {
    _id: "60c72b2f9b1d8a001f8d4e03",
    name: "Student-Registry-Portal (CBSE-PORTAL-WEB)",
    ipAddress: "10.0.1.10",
    category: "IT",
    importance: "High",
    operatingSystem: "Ubuntu 22.04 LTS",
    status: "Secure",
    riskScore: 45,
    lastScan: new Date("2026-06-22T09:30:00Z")
  },
  {
    _id: "60c72b2f9b1d8a001f8d4e04",
    name: "Board-Internal-Backup-NAS",
    ipAddress: "10.0.8.100",
    category: "Network",
    importance: "Medium",
    operatingSystem: "FreeBSD / Custom Storage",
    status: "Secure",
    riskScore: 15,
    lastScan: new Date("2026-06-22T08:00:00Z")
  },
  {
    _id: "60c72b2f9b1d8a001f8d4e05",
    name: "Board-Office-Smart-HVAC-Controller (OT-HVAC-01)",
    ipAddress: "192.168.90.12",
    category: "OT",
    importance: "Low",
    operatingSystem: "Embedded RTOS",
    status: "Secure",
    riskScore: 10,
    lastScan: new Date("2026-06-22T07:45:00Z")
  }
];

const initialVulnerabilities = [
  {
    _id: "60c72c2f9b1d8a001f8d4f01",
    cveId: "CVE-2024-38077",
    title: "Windows Remote Desktop Licensing Service Remote Code Execution Vulnerability",
    cvssScore: 9.8,
    sentinelScore: 95,
    affectedPackage: "Windows Server RDP Licensing Service",
    assetId: "60c72b2f9b1d8a001f8d4e02",
    assetName: "CBSE-Results-Database (CBSE-RES-DB)",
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
    nationalImpact: "Critical",
    createdAt: new Date("2026-05-15T00:00:00Z")
  },
  {
    _id: "60c72c2f9b1d8a001f8d4f02",
    cveId: "CVE-2023-3519",
    title: "Citrix ADC and Gateway Remote Code Execution",
    cvssScore: 9.8,
    sentinelScore: 88,
    affectedPackage: "Citrix ADC (deprecated version)",
    assetId: "60c72b2f9b1d8a001f8d4e03",
    assetName: "Student-Registry-Portal (CBSE-PORTAL-WEB)",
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
    financialRisk: "$250,005",
    citizenImpact: "High",
    nationalImpact: "High",
    createdAt: new Date("2026-05-20T00:00:00Z")
  },
  {
    _id: "60c72c2f9b1d8a001f8d4f03",
    cveId: "CVE-2021-44228",
    title: "Apache Log4j2 Remote Code Execution Vulnerability (Log4Shell)",
    cvssScore: 10.0,
    sentinelScore: 45,
    affectedPackage: "Log4j Core 2.14",
    assetId: "60c72b2f9b1d8a001f8d4e04",
    assetName: "Board-Internal-Backup-NAS",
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
    financialRisk: "$20,001",
    citizenImpact: "Low",
    nationalImpact: "Low",
    createdAt: new Date("2026-06-01T00:00:00Z")
  }
];

const initialLogs = [
  {
    _id: "60c72d2f9b1d8a001f8d5001",
    timestamp: new Date("2026-06-22T20:50:00Z"),
    sourceIp: "194.26.29.84",
    destinationIp: "10.0.4.15",
    assetId: "60c72b2f9b1d8a001f8d4e01",
    assetName: "CBSE-Active-Directory-Server (CBSE-AD-01)",
    eventType: "auth_failure",
    metadata: { username: "admin_temp", attemptCount: 1, reason: "Wrong Password" },
    isAnomaly: false,
    anomalyScore: 12,
    description: "Single failed login attempt from external IP 194.26.29.84 for account admin_temp"
  },
  {
    _id: "60c72d2f9b1d8a001f8d5002",
    timestamp: new Date("2026-06-22T20:55:00Z"),
    sourceIp: "194.26.29.84",
    destinationIp: "10.0.4.15",
    assetId: "60c72b2f9b1d8a001f8d4e01",
    assetName: "CBSE-Active-Directory-Server (CBSE-AD-01)",
    eventType: "auth_failure",
    metadata: { username: "admin_temp", attemptCount: 15, reason: "Account Locked" },
    isAnomaly: true,
    anomalyScore: 68,
    description: "Rapid sequence of 15 failed logins for username admin_temp from IP 194.26.29.84."
  }
];

const initialIncidents = [
  {
    _id: "60c72e2f9b1d8a001f8d5101",
    title: "Suspicious Administrative Credential Scanning",
    severity: "High",
    status: "Under Investigation",
    threatActor: "Lazarus Group",
    attributionConfidence: 88,
    mitreTtps: ["T1110 - Brute Force", "T1078 - Valid Accounts"],
    description: "Detected repeating authorization failures against CBSE Active Directory (CBSE-AD-01) originating from unverified external IP 194.26.29.84. Behavior mimics active dictionary scanning against system administrative access gates.",
    affectedAsset: "60c72b2f9b1d8a001f8d4e01",
    anomalyLogs: ["60c72d2f9b1d8a001f8d5002"],
    recommendedPlaybook: {
      action: "isolate_host",
      steps: [
        "Revoke credentials for user account admin_temp.",
        "Block remote source IP 194.26.29.84 on gateway firewalls.",
        "Isolate host CBSE-AD-01 to prevent further credential spraying."
      ],
      blastRadiusScore: 50,
      blastRadiusReasoning: "Temporary active directory service outage during host isolation may affect portal logins."
    },
    soarDecisionType: "Human Approval Required",
    soarDecisionReason: "Human approval required because isolating CBSE-Active-Directory-Server (CBSE-AD-01) has a high blast radius of 50%.",
    soarExecutionLogs: [
      { timestamp: "20:55:00", event: "Threat Confirmed", status: "Completed" },
      { timestamp: "20:55:01", event: "AI Selected Playbook: isolate_host", status: "Completed" },
      { timestamp: "20:55:02", event: "Endpoint Isolation Initiated", status: "Pending" },
      { timestamp: "", event: "Playbook Execution Pending Human Approval", status: "Pending" }
    ],
    threatIntelCard: {
      country: "North Korea",
      knownTargets: "Financial targets, defense structures, government directory systems",
      campaignType: "State-sponsored financial extraction & infrastructure reconnaissance"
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
      reasoning: "Lazarus threats typically run administrative directory scans to stage privilege attacks, followed by dumping AD credentials using LSASS manipulation tools.",
      expectedTimeWindow: "T+15 Minutes to T+1 Hour"
    },
    explainability: {
      whyActorSelected: "The attack signature overlapping MITRE technique T1110 (Brute Force) originating from North Korean VPN blocks heavily matches Lazarus profiles.",
      whyMitigationRecommended: "Enforcing session refreshes and isolating endpoints shuts down Active Directory lateral sprays.",
      whyAttackLikely: "Authentication logs show sequential administrative sprays, meaning target directory access is actively threatened.",
      whyConfidenceScore: "Confidence calculated from overlapping log anomalies, known Lazarus IP matches, and AD importance level."
    },
    timelinePrediction: {
      recon: "Completed",
      credentialAttack: "Completed",
      privilegeEscalation: "Current",
      lateralMovement: "Predicted",
      databaseAccess: "Likely Future"
    },
    agentReasoning: {
      telemetryAgent: "Detected repeating authorization failures (88 attempts) from unverified external IP 194.26.29.84.",
      attributionAgent: "Correlated credential sprays to Lazarus Group threat actor indicators.",
      predictionAgent: "Predicts LSASS credential harvesting and database takeover attempts within 15-30 minutes.",
      riskAgent: "Active Directory compromise holds Critical CNI risk; isolates target host to mitigate exposure.",
      soarAgent: "Triggered Playbook: isolate_host. Enforcing AD security limits session reuse.",
      complianceAgent: "Logged compliance report and verified containment checklist meets national safety rules."
    },
    createdAt: new Date("2026-06-22T20:55:00Z")
  }
];

// Global Memory State Variables
const memoryStore = {
  assets: [...initialAssets],
  vulnerabilities: [...initialVulnerabilities],
  logs: [...initialLogs],
  incidents: [...initialIncidents]
};

module.exports = memoryStore;
