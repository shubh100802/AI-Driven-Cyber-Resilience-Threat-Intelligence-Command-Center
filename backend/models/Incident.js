const mongoose = require('mongoose');

const IncidentSchema = new mongoose.Schema({
  title: { type: String, required: true },
  severity: { type: String, enum: ['Critical', 'High', 'Medium', 'Low'], required: true },
  status: { type: String, enum: ['Open', 'Under Investigation', 'Contained', 'Resolved'], default: 'Open' },
  threatActor: { type: String, default: 'Unknown' },
  attributionConfidence: { type: Number, default: 0 },
  mitreTtps: [{ type: String }],
  description: { type: String },
  affectedAsset: { type: mongoose.Schema.Types.ObjectId, ref: 'Asset' },
  anomalyLogs: [{ type: mongoose.Schema.Types.ObjectId, ref: 'LogEvent' }],
  recommendedPlaybook: {
    action: { type: String }, // 'isolate_host', 'block_ip', 'revoke_credentials', 'vm_snapshot', 'vlan_isolation', 'monitor'
    steps: [{ type: String }],
    blastRadiusScore: { type: Number, default: 0 },
    blastRadiusReasoning: { type: String }
  },
  soarDecisionType: { type: String, enum: ['Automatic', 'Human Approval Required'], default: 'Human Approval Required' },
  soarDecisionReason: { type: String },
  soarExecutionLogs: [{
    timestamp: { type: String },
    event: { type: String },
    status: { type: String }
  }],
  threatIntelCard: {
    country: { type: String },
    knownTargets: { type: String },
    campaignType: { type: String }
  },
  confidenceBreakdown: {
    networkBehaviour: { type: Number },
    mitreMatch: { type: Number },
    historicalPattern: { type: Number },
    threatIntelMatch: { type: Number },
    assetContext: { type: Number }
  },
  predictedAttack: {
    prediction: { type: String },
    confidence: { type: Number },
    reasoning: { type: String },
    expectedTimeWindow: { type: String }
  },
  explainability: {
    whyActorSelected: { type: String },
    whyMitigationRecommended: { type: String },
    whyAttackLikely: { type: String },
    whyConfidenceScore: { type: String }
  },
  timelinePrediction: {
    recon: { type: String },
    credentialAttack: { type: String },
    privilegeEscalation: { type: String },
    lateralMovement: { type: String },
    databaseAccess: { type: String }
  },
  agentReasoning: {
    telemetryAgent: { type: String },
    attributionAgent: { type: String },
    predictionAgent: { type: String },
    riskAgent: { type: String },
    soarAgent: { type: String },
    complianceAgent: { type: String }
  },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Incident', IncidentSchema);
