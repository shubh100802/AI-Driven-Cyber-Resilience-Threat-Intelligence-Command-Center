const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Asset = require('../models/Asset');
const memoryStore = require('../config/memoryStore');

// Helper to check DB connection
const isDbConnected = () => mongoose.connection.readyState === 1;

// GET all assets
router.get('/', async (req, res) => {
  try {
    if (isDbConnected()) {
      const assets = await Asset.find();
      return res.json(assets);
    } else {
      return res.json(memoryStore.assets);
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET asset by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (isDbConnected()) {
      const asset = await Asset.findById(id);
      if (!asset) return res.status(404).json({ message: 'Asset not found' });
      return res.json(asset);
    } else {
      const asset = memoryStore.assets.find(a => a._id === id);
      if (!asset) return res.status(404).json({ message: 'Asset not found' });
      return res.json(asset);
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH update asset status or risk
router.patch('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (isDbConnected()) {
      const asset = await Asset.findByIdAndUpdate(id, req.body, { new: true });
      if (!asset) return res.status(404).json({ message: 'Asset not found' });
      return res.json(asset);
    } else {
      const index = memoryStore.assets.findIndex(a => a._id === id);
      if (index === -1) return res.status(404).json({ message: 'Asset not found' });
      
      memoryStore.assets[index] = { ...memoryStore.assets[index], ...req.body };
      return res.json(memoryStore.assets[index]);
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
