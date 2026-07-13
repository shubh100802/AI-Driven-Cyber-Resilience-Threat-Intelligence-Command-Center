require('dotenv').config();
const geminiService = require('./services/geminiService');

async function testServices() {
  console.log("=== INTEGRATION TESTS WITH GEMINI-3.1-FLASH-LITE ===\n");

  // 1. Test Copilot query
  try {
    console.log("Testing Copilot Query...");
    const copilotResult = await geminiService.queryCopilot(
      "Why is it important to isolate a compromised Active Directory server? Keep it under 20 words.",
      [],
      { compromisedAssetsCount: 1 }
    );
    console.log("✅ Copilot Live Response:");
    console.log(copilotResult.answer.trim());
    console.log("\n-------------------------------------------------\n");
  } catch (err) {
    console.error("❌ Copilot Query Failed:", err.message);
  }

  // 2. Test Anomaly Threat Analysis
  try {
    console.log("Testing Threat Anomaly Logs Analysis...");
    const mockLogs = [
      { timestamp: new Date(), sourceIp: "194.26.29.84", eventType: "auth_failure", anomalyScore: 95 }
    ];
    const mockAsset = { name: "CBSE-Active-Directory-Server", importance: "Critical" };
    const threatResult = await geminiService.analyzeThreatLogs(mockLogs, mockAsset);
    console.log("✅ Threat Logs Live Response:");
    console.log(JSON.stringify(threatResult, null, 2));
    console.log("\n-------------------------------------------------\n");
  } catch (err) {
    console.error("❌ Threat Analysis Failed:", err.message);
  }

  // 3. Test Vulnerability Prioritization
  try {
    console.log("Testing Vulnerability Context Prioritization...");
    const mockCve = { cveId: "CVE-2024-38077", cvssScore: 9.8 };
    const mockAsset = { name: "CBSE-Results-Database", importance: "Critical" };
    const priorityResult = await geminiService.prioritizeVulnerability(mockCve, mockAsset);
    console.log("✅ Vulnerability Prioritize Live Response:");
    console.log(JSON.stringify(priorityResult, null, 2));
    console.log("\n-------------------------------------------------\n");
  } catch (err) {
    console.error("❌ Vulnerability Prioritization Failed:", err.message);
  }
}

testServices();
