/**
 * Mock Threat Intelligence Database
 * Simulates a local threat intel corpus for RAG-based context injection.
 */
const threatIntelDb = {
  "Lazarus Group": {
    name: "Lazarus Group",
    country: "North Korea",
    description: "State-sponsored cyber warfare group active since at least 2009. Specializes in financial theft, espionage, and CNI sabotage.",
    mitreTechniques: ["T1110 - Brute Force", "T1078 - Valid Accounts", "T1566 - Phishing", "T1486 - Data Encrypted for Impact"],
    typicalTargets: "Financial institutions, cryptocurrency exchanges, critical defense grids, government directory services.",
    commonBehavior: "Credential harvesting, dictionary sprays, custom backdoor deployments, and immediate execution of exfiltration or destructive wipers.",
    defensiveRecommendations: "Enforce multi-factor authentication (MFA) universally. Implement strict credential hygiene and block external SSH/RDP ports from unverified IP ranges."
  },
  "APT41": {
    name: "APT41",
    country: "China",
    description: "State-sponsored espionage group that also conducts financially motivated operations. Famous for supply chain attacks and software deployment manipulation.",
    mitreTechniques: ["T1195 - Supply Chain Compromise", "T1105 - Ingress Tool Transfer", "T1059.001 - PowerShell"],
    typicalTargets: "Telecommunication providers, student and citizen registry portals, government administrative networks.",
    commonBehavior: "Exploiting public-facing applications (e.g. Citrix/Log4j), process hollowing, custom Cobalt Strike beacons, and lateral movement via trust relationships.",
    defensiveRecommendations: "Configure perimeter network boundaries. Keep virtualization control planes updated. Constrain script interpreters like PowerShell."
  },
  "Sandworm": {
    name: "Sandworm",
    country: "Russia",
    description: "Highly destructive cyber warfare group active in energy grids, transport infrastructure, and elections sabotage.",
    mitreTechniques: ["T1490 - Inhibit System Recovery", "T1489 - Service Stop", "T1059.003 - Windows Command Shell"],
    typicalTargets: "OT electrical substations, HVAC environmental controls, backup NAS storage arrays.",
    commonBehavior: "Deploying disk-wiping malware, terminating critical services, altering telemetry registers, and cutting control plane communications.",
    defensiveRecommendations: "Deploy VLAN logical segment isolation. Perform continuous air-gapping simulations for OT HVAC interfaces."
  },
  "Volt Typhoon": {
    name: "Volt Typhoon",
    country: "China",
    description: "State-sponsored actor focused on stealthy persistence inside CNI networks. Known for living-off-the-land techniques.",
    mitreTechniques: ["T1078.002 - Domain Accounts", "T1021.001 - Remote Desktop", "T1046 - Network Service Discovery"],
    typicalTargets: "Water treatment facilities, CNI communications networks, power distribution grids.",
    commonBehavior: "Stealing legitimate domain credentials, using native operating system commands to map network topology, avoiding malware files to bypass local AV detection.",
    defensiveRecommendations: "Monitor administrative logins for abnormal geographical or IP deviations. Enforce baseline behavioural profiling for all administrative hosts."
  },
  "FIN7": {
    name: "FIN7",
    country: "Eastern Europe",
    description: "Highly organized, financially motivated cybercrime syndicate specializing in retail, hospitality, and public sector network compromises.",
    mitreTechniques: ["T1566.001 - Spearphishing Attachment", "T1059.005 - VBScript", "T1486 - Data Encrypted for Impact"],
    typicalTargets: "E-commerce transactional databases, administrative payroll systems, public records storage.",
    commonBehavior: "Deploying banking trojans, executing custom macros, lateral movement via SQL administration pathways, and double-extortion ransomware campaigns.",
    defensiveRecommendations: "Conduct continuous vulnerability scans on public database interfaces. Restrict administrative execution profiles on SQL databases."
  }
};

module.exports = threatIntelDb;
