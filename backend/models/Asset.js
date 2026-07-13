const mongoose = require('mongoose');

const AssetSchema = new mongoose.Schema({
  name: { type: String, required: true },
  ipAddress: { type: String, required: true, unique: true },
  category: { type: String, enum: ['IT', 'OT', 'Network'], required: true },
  importance: { type: String, enum: ['Critical', 'High', 'Medium', 'Low'], required: true },
  operatingSystem: { type: String, required: true },
  status: { type: String, enum: ['Secure', 'Vulnerable', 'Compromised'], default: 'Secure' },
  riskScore: { type: Number, min: 0, max: 100, default: 0 },
  lastScan: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Asset', AssetSchema);
