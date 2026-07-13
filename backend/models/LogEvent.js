const mongoose = require('mongoose');

const LogEventSchema = new mongoose.Schema({
  timestamp: { type: Date, default: Date.now },
  sourceIp: { type: String, required: true },
  destinationIp: { type: String, required: true },
  assetId: { type: String },
  assetName: { type: String },
  eventType: { type: String, required: true }, // e.g., 'auth_failure', 'connection_attempt', 'file_access', 'privilege_escalation'
  metadata: { type: mongoose.Schema.Types.Mixed },
  isAnomaly: { type: Boolean, default: false },
  anomalyScore: { type: Number, min: 0, max: 100, default: 0 },
  description: { type: String },
  anomalyReasons: [{ type: String }],
  userProfilerLogs: { type: String },
  deviceProfilerLogs: { type: String },
  networkProfilerLogs: { type: String }
});

module.exports = mongoose.model('LogEvent', LogEventSchema);
