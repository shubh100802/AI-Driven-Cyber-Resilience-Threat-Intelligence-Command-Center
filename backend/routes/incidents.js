const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const Incident = require('../models/Incident');
const Asset = require('../models/Asset');
const memoryStore = require('../config/memoryStore');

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

// GET all incidents
router.get('/', async (req, res) => {
  try {
    if (isDbConnected()) {
      const incidents = await Incident.find().populate('affectedAsset').sort({ createdAt: -1 });
      return res.json(incidents);
    } else {
      // Map in-memory incident asset details
      const incidents = memoryStore.incidents.map(inc => {
        const asset = memoryStore.assets.find(a => a._id === inc.affectedAsset);
        return { ...inc, affectedAsset: asset };
      });
      return res.json(incidents.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET incident by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (isDbConnected()) {
      const incident = await Incident.findById(id).populate('affectedAsset');
      if (!incident) return res.status(404).json({ message: 'Incident not found' });
      return res.json(incident);
    } else {
      const incident = memoryStore.incidents.find(i => i._id === id);
      if (!incident) return res.status(404).json({ message: 'Incident not found' });
      const asset = memoryStore.assets.find(a => a._id === incident.affectedAsset);
      return res.json({ ...incident, affectedAsset: asset });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST execute containment playbook action (SOAR Action)
router.post('/:id/contain', async (req, res) => {
  try {
    const { id } = req.params;
    let incident;
    let assetId;
    const timeNow = new Date().toLocaleTimeString('en-US', { hour12: false });

    if (isDbConnected()) {
      incident = await Incident.findById(id);
      if (!incident) return res.status(404).json({ message: 'Incident not found' });
      
      incident.status = 'Contained';
      
      // Update execution timeline logs
      incident.soarExecutionLogs = (incident.soarExecutionLogs || []).map(log => {
        if (log.status === 'Pending') {
          return {
            timestamp: log.timestamp || timeNow,
            event: log.event === 'Playbook Execution Pending Human Approval' ? 'Playbook Execution Successful' : log.event,
            status: 'Completed'
          };
        }
        return log;
      });

      // Add final containment log if not already present
      if (!incident.soarExecutionLogs.find(l => l.event === "Incident Contained")) {
        incident.soarExecutionLogs.push({
          timestamp: timeNow,
          event: "Incident Contained",
          status: "Completed"
        });
      }

      await incident.save();
      assetId = incident.affectedAsset;
    } else {
      const index = memoryStore.incidents.findIndex(i => i._id === id);
      if (index === -1) return res.status(404).json({ message: 'Incident not found' });
      
      const inMemIncident = memoryStore.incidents[index];
      inMemIncident.status = 'Contained';
      
      // Update execution timeline logs
      inMemIncident.soarExecutionLogs = (inMemIncident.soarExecutionLogs || []).map(log => {
        if (log.status === 'Pending') {
          return {
            timestamp: log.timestamp || timeNow,
            event: log.event === 'Playbook Execution Pending Human Approval' ? 'Playbook Execution Successful' : log.event,
            status: 'Completed'
          };
        }
        return log;
      });

      if (!inMemIncident.soarExecutionLogs.find(l => l.event === "Incident Contained")) {
        inMemIncident.soarExecutionLogs.push({
          timestamp: timeNow,
          event: "Incident Contained",
          status: "Completed"
        });
      }

      incident = inMemIncident;
      assetId = incident.affectedAsset;
    }

    // Secure the asset since it's contained
    let updatedAsset;
    if (assetId) {
      if (isDbConnected()) {
        updatedAsset = await Asset.findByIdAndUpdate(assetId, { 
          status: 'Secure', 
          riskScore: 15 // Drops from 90 to 15
        }, { new: true });
      } else {
        const assetIndex = memoryStore.assets.findIndex(a => a._id === assetId.toString());
        if (assetIndex !== -1) {
          memoryStore.assets[assetIndex].status = 'Secure';
          memoryStore.assets[assetIndex].riskScore = 15;
          updatedAsset = memoryStore.assets[assetIndex];
        }
      }
    }

    // Call simulated programmatic orchestration rule append
    appendFirewallRule(incident.title, "194.26.29.84");

    // Broadcast WebSocket containment updates
    if (req.app.get('wss')) {
      req.app.get('wss').broadcast(JSON.stringify({ type: 'INCIDENT_CONTAINED', data: incident }));
      if (updatedAsset) {
        req.app.get('wss').broadcast(JSON.stringify({ type: 'ASSET_UPDATE', data: updatedAsset }));
      }
    }

    return res.json({ 
      success: true, 
      message: `SOAR Playbook executed successfully. Action: ${incident.recommendedPlaybook?.action || 'Isolate host'}. Target contained.`,
      incident,
      asset: updatedAsset
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
