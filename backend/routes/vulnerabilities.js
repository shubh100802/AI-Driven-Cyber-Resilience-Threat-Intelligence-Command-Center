const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Vulnerability = require('../models/Vulnerability');
const Asset = require('../models/Asset');
const memoryStore = require('../config/memoryStore');
const geminiService = require('../services/geminiService');

// Helper to check DB connection
const isDbConnected = () => mongoose.connection.readyState === 1;

// Helper to generate dynamic simulated CNI CVEs
const generateSimulatedCVE = async (wss) => {
  try {
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const cveId = `CVE-2026-${randomSuffix}`;
    const titles = [
      "OpenSSH Remote Code Execution Vulnerability (regreSSHion)",
      "Linux Kernel Local Privilege Escalation in Netfilter",
      "Citrix Gateway Session Hijacking and Bypass",
      "VMware ESXi Directory Traversal Exploit",
      "F5 BIG-IP Remote Command Execution Bypass"
    ];
    const packages = [
      "openssh-server 9.2p1",
      "linux-image-6.1.0-generic",
      "citrix-gateway-appliance",
      "vmware-esxi-7.0",
      "f5-bigip-core"
    ];
    const idx = Math.floor(Math.random() * titles.length);
    
    let asset;
    const dbConnected = isDbConnected();
    if (dbConnected) {
      const assets = await Asset.find();
      if (assets.length > 0) asset = assets[Math.floor(Math.random() * assets.length)];
    } else {
      if (memoryStore.assets.length > 0) asset = memoryStore.assets[Math.floor(Math.random() * memoryStore.assets.length)];
    }
    
    if (!asset) return null;

    const rawCve = {
      cveId,
      title: titles[idx],
      cvssScore: parseFloat((7.0 + Math.random() * 3.0).toFixed(1)),
      affectedPackage: packages[idx],
      assetId: asset._id,
      assetName: asset.name,
      status: "Open"
    };

    const priorityInfo = await geminiService.prioritizeVulnerability(rawCve, asset);
    const newVuln = {
      ...rawCve,
      ...priorityInfo,
      createdAt: new Date()
    };

    if (dbConnected) {
      await new Vulnerability(newVuln).save();
    } else {
      newVuln._id = new mongoose.Types.ObjectId().toString();
      memoryStore.vulnerabilities.push(newVuln);
    }

    console.log(`Vulnerability Feed: Ingested dynamic CNI CVE: ${cveId} targeting ${asset.name}`);

    let allVulns = [];
    if (dbConnected) {
      allVulns = await Vulnerability.find().sort({ sentinelScore: -1 });
    } else {
      allVulns = [...memoryStore.vulnerabilities].sort((a, b) => b.sentinelScore - a.sentinelScore);
    }

    if (wss) {
      wss.broadcast(JSON.stringify({ type: 'VULNERABILITY_UPDATE', data: allVulns }));
    }
    return newVuln;
  } catch (err) {
    console.error('Error generating simulated CVE:', err);
    return null;
  }
};

let simulatedFeedStarted = false;
const initSimulatedFeed = (req) => {
  if (simulatedFeedStarted) return;
  simulatedFeedStarted = true;
  const wss = req.app.get('wss');

  // Trigger initial prioritization in background to compute base scores (Sentinel Priority 0-100)
  setTimeout(async () => {
    try {
      console.log("Vulnerability Feed: Performing initial Sentinel score calculation...");
      let vulns = [];
      const dbConnected = isDbConnected();
      if (dbConnected) {
        vulns = await Vulnerability.find({ status: 'Open' });
      } else {
        vulns = memoryStore.vulnerabilities.filter(v => v.status === 'Open');
      }

      for (let v of vulns) {
        let assetContext = dbConnected 
          ? await Asset.findById(v.assetId)
          : memoryStore.assets.find(a => a._id === v.assetId.toString());
        if (assetContext) {
          const priorityInfo = await geminiService.prioritizeVulnerability(v, assetContext);
          Object.assign(v, priorityInfo);
          if (dbConnected) await v.save();
        }
      }

      if (wss) {
        let allVulns = dbConnected 
          ? await Vulnerability.find().sort({ sentinelScore: -1 })
          : [...memoryStore.vulnerabilities].sort((a, b) => b.sentinelScore - a.sentinelScore);
        wss.broadcast(JSON.stringify({ type: 'VULNERABILITY_UPDATE', data: allVulns }));
      }
    } catch (err) {
      console.error("Initial vulnerability score mapping error:", err);
    }
  }, 1500);

  // Set periodic background feed pushes
  setInterval(() => {
    generateSimulatedCVE(req.app.get('wss'));
  }, 45000);
};

// GET all vulnerabilities
router.get('/', async (req, res) => {
  try {
    initSimulatedFeed(req);
    if (isDbConnected()) {
      const vulns = await Vulnerability.find().sort({ sentinelScore: -1 });
      return res.json(vulns);
    } else {
      return res.json([...memoryStore.vulnerabilities].sort((a, b) => b.sentinelScore - a.sentinelScore));
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST prioritize vulnerabilities using Gemini AI
router.post('/prioritize', async (req, res) => {
  try {
    let vulns = [];
    const dbConnected = isDbConnected();
    if (dbConnected) {
      vulns = await Vulnerability.find({ status: 'Open' });
    } else {
      vulns = memoryStore.vulnerabilities.filter(v => v.status === 'Open');
    }

    console.log(`Requesting Gemini to prioritize ${vulns.length} vulnerabilities...`);
    const updatedVulns = [];

    for (let vuln of vulns) {
      let assetContext = null;
      if (dbConnected) {
        assetContext = await Asset.findById(vuln.assetId);
      } else {
        assetContext = memoryStore.assets.find(a => a._id === vuln.assetId.toString());
      }

      if (!assetContext) continue;

      const priorityInfo = await geminiService.prioritizeVulnerability(vuln, assetContext);
      
      if (dbConnected) {
        Object.assign(vuln, priorityInfo);
        await vuln.save();
        updatedVulns.push(vuln);
      } else {
        const idx = memoryStore.vulnerabilities.findIndex(v => v._id === vuln._id);
        if (idx !== -1) {
          Object.assign(memoryStore.vulnerabilities[idx], priorityInfo);
          updatedVulns.push(memoryStore.vulnerabilities[idx]);
        }
      }
    }

    let allVulns = [];
    if (dbConnected) {
      allVulns = await Vulnerability.find().sort({ sentinelScore: -1 });
    } else {
      allVulns = [...memoryStore.vulnerabilities].sort((a, b) => b.sentinelScore - a.sentinelScore);
    }

    if (req.app.get('wss')) {
      req.app.get('wss').broadcast(JSON.stringify({ type: 'VULNERABILITY_UPDATE', data: allVulns }));
    }

    return res.json({ 
      success: true, 
      message: `Successfully re-prioritized ${allVulns.length} vulnerabilities using Gemini.`,
      vulnerabilities: allVulns
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST simulate single CVE feed ingestion immediately
router.post('/simulate', async (req, res) => {
  try {
    const wss = req.app.get('wss');
    const newVuln = await generateSimulatedCVE(wss);
    if (!newVuln) return res.status(500).json({ error: "Failed to generate vulnerability simulated feed." });
    
    return res.json({ success: true, vulnerability: newVuln });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
