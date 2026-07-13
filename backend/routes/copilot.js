const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Asset = require('../models/Asset');
const Incident = require('../models/Incident');
const LogEvent = require('../models/LogEvent');
const memoryStore = require('../config/memoryStore');
const geminiService = require('../services/geminiService');

// Helper to check DB connection
const isDbConnected = () => mongoose.connection.readyState === 1;

// POST query the security copilot
router.post('/query', async (req, res) => {
  try {
    const { query, history } = req.body;
    if (!query) {
      return res.status(400).json({ error: 'Query parameter is required' });
    }

    // Gather system state context for Gemini
    let assets = [];
    let incidents = [];
    let recentLogs = [];

    if (isDbConnected()) {
      assets = await Asset.find();
      incidents = await Incident.find({ status: { $ne: 'Resolved' } });
      recentLogs = await LogEvent.find().sort({ timestamp: -1 }).limit(10);
    } else {
      assets = memoryStore.assets;
      incidents = memoryStore.incidents.filter(i => i.status !== 'Resolved');
      recentLogs = [...memoryStore.logs].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)).slice(0, 10);
    }

    const systemStateContext = {
      totalAssetsCount: assets.length,
      compromisedAssetsCount: assets.filter(a => a.status === 'Compromised').length,
      vulnerableAssetsCount: assets.filter(a => a.status === 'Vulnerable').length,
      openIncidentsCount: incidents.length,
      activeIncidents: incidents.map(i => ({
        title: i.title,
        severity: i.severity,
        status: i.status,
        threatActor: i.threatActor,
        mitreTtps: i.mitreTtps
      })),
      recentLogsSummary: recentLogs.map(l => ({
        timestamp: l.timestamp,
        eventType: l.eventType,
        assetName: l.assetName,
        anomalyScore: l.anomalyScore,
        description: l.description
      }))
    };

    // Forward to Gemini service
    const copilotResponse = await geminiService.queryCopilot(query, history || [], systemStateContext);
    
    return res.json(copilotResponse);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
