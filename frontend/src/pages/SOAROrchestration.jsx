import React, { useState } from 'react';
import { 
  AlertOctagon, 
  ShieldAlert, 
  Settings, 
  Play, 
  CheckCircle, 
  ShieldCheck, 
  HelpCircle,
  Shield,
  Globe,
  TrendingUp,
  BarChart2,
  Cpu,
  BookOpen
} from 'lucide-react';

function SOAROrchestration({ incidents, onAction }) {
  const [selectedIncident, setSelectedIncident] = useState(null);
  const [isExecuting, setIsExecuting] = useState(false);
  const [executionSuccess, setExecutionSuccess] = useState(false);
  const [sliderVal, setSliderVal] = useState(0);

  const activeIncidents = incidents.filter(i => i.status !== 'Resolved');

  const executeContainment = async (incidentId) => {
    setIsExecuting(true);
    try {
      const res = await fetch(`/api/incidents/${incidentId}/contain`, { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        setExecutionSuccess(true);
        // Sync states back on App.jsx
        await onAction();
        // Update local selection state immediately with fresh server data
        if (data.success && data.incident) {
          setSelectedIncident(data.incident);
        }
      }
    } catch (err) {
      console.error('Error executing SOAR playbook:', err);
    } finally {
      setIsExecuting(false);
      setSliderVal(0);
      setTimeout(() => setExecutionSuccess(false), 3000);
    }
  };

  const handleSliderChange = (e, incidentId) => {
    const val = parseInt(e.target.value);
    setSliderVal(val);
    if (val >= 100) {
      executeContainment(incidentId);
    }
  };

  const handleSliderRelease = () => {
    if (sliderVal < 100) {
      let currentVal = sliderVal;
      const interval = setInterval(() => {
        currentVal = Math.max(0, currentVal - 8);
        setSliderVal(currentVal);
        if (currentVal === 0) {
          clearInterval(interval);
        }
      }, 15);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Title */}
      <div>
        <h2 className="text-2xl font-bold text-white tracking-wide">Incident Response Operations</h2>
        <p className="text-sm text-gray-400 mt-1">Autonomous SOAR containment playbook coordinator & MITRE ATT&CK mapping.</p>
      </div>

      {/* Main Splits */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Side: Incidents Queue */}
        <div className="lg:col-span-1 space-y-4">
          <h3 className="text-xs font-bold font-mono text-gray-400 uppercase tracking-wider mb-2">Active Incidents Queue</h3>
          
          {activeIncidents.length === 0 ? (
            <div className="bg-cardBg border border-gray-800 rounded-xl p-8 text-center text-gray-500">
              <ShieldCheck className="w-8 h-8 text-emerald-500/80 mx-auto mb-2" />
              <span className="text-xs font-semibold block">All active threats mitigated.</span>
            </div>
          ) : (
            activeIncidents.map(inc => (
              <div
                key={inc._id}
                onClick={() => setSelectedIncident(inc)}
                className={`bg-cardBg border rounded-xl p-5 shadow-xl cursor-pointer transition-all ${
                  selectedIncident?._id === inc._id ? 'border-red-500 ring-1 ring-red-500' : 'border-gray-800'
                }`}
              >
                <div className="flex justify-between items-start">
                  <span className={`px-2 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider ${
                    inc.severity === 'Critical' ? 'bg-red-500/20 text-red-400' : 'bg-amber-500/20 text-amber-400'
                  }`}>
                    {inc.severity} Severity
                  </span>
                  <span className="text-xs text-gray-500 font-mono uppercase font-bold">{inc.status}</span>
                </div>

                <h4 className="font-bold text-sm text-white mt-3 truncate">{inc.title}</h4>
                <p className="text-xs text-gray-400 leading-relaxed mt-1 line-clamp-2">{inc.description}</p>
                
                {/* Visual indicator of decision routing */}
                <div className="flex justify-between items-center mt-3 pt-3 border-t border-gray-900/60 text-[10px] font-mono">
                  <span className="text-gray-500">Decision:</span>
                  <span className={inc.soarDecisionType === 'Automatic' ? 'text-emerald-400 font-bold' : 'text-purple-400 font-bold'}>
                    {inc.soarDecisionType || 'Human approval'}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Right Side: SOAR Actions & Playbook */}
        <div className="lg:col-span-2 bg-cardBg border border-gray-800 rounded-xl p-6 shadow-xl h-fit">
          <div className="flex items-center gap-2 mb-6 pb-4 border-b border-gray-800/60">
            <Settings className="w-4 h-4 text-blue-400" />
            <h3 className="text-sm font-bold text-white uppercase font-mono">SOAR Playbook Execution Center</h3>
          </div>

          {selectedIncident ? (
            <div className="space-y-6">
              
              {/* Threat Actor & MITRE TTPs */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-gray-900/60 p-4 border border-gray-800/60 rounded-lg text-xs font-mono">
                <div>
                  <span className="text-[10px] text-gray-500 block uppercase font-mono">Attributed Threat Actor</span>
                  <span className="text-red-400 font-bold mt-1 block break-words">
                    {selectedIncident.threatActor || 'Unknown'} ({selectedIncident.attributionConfidence || 50}% confidence)
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-gray-500 block uppercase font-mono">MITRE ATT&CK TTPs</span>
                  <div className="flex flex-wrap gap-1.5 mt-1.5">
                    {selectedIncident.mitreTtps?.map((ttp, idx) => (
                      <span key={idx} className="bg-gray-800 text-gray-300 px-1.5 py-0.5 rounded text-[9px] break-all">
                        {ttp}
                      </span>
                    )) || <span className="text-gray-500">None detected</span>}
                  </div>
                </div>
              </div>

              {/* SOAR Decision Engine Panel */}
              <div className={`p-4 rounded-lg border text-xs leading-relaxed ${
                selectedIncident.soarDecisionType === 'Automatic' 
                  ? 'bg-emerald-950/15 border-emerald-900/30 text-emerald-300' 
                  : 'bg-purple-950/15 border-purple-900/30 text-purple-300'
              }`}>
                <div className="flex justify-between items-center mb-2 font-mono">
                  <span className="text-[10px] uppercase text-gray-500 font-bold">SOAR Decision Engine routing</span>
                  <span className={`px-2 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider ${
                    selectedIncident.soarDecisionType === 'Automatic' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-purple-500/20 text-purple-400'
                  }`}>
                    {selectedIncident.soarDecisionType || 'Human Approval Required'}
                  </span>
                </div>
                <p className="font-sans font-medium break-words">
                  {selectedIncident.soarDecisionReason || `Human validation gateway triggered due to lack of baseline automation profiles.`}
                </p>
              </div>

              {/* Threat Intelligence & Attribution Profile */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border border-gray-800 bg-gray-900/30 rounded-xl p-4">
                <div className="md:col-span-2 space-y-3">
                  <div className="flex items-center gap-2 text-blue-400 font-mono text-xs font-bold uppercase tracking-wider">
                    <Globe className="w-4 h-4" />
                    Threat Intel Profile: {selectedIncident.threatActor || 'Unknown'}
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-xs font-mono">
                    <div>
                      <span className="text-gray-500 block uppercase text-[10px]">Country of Origin</span>
                      <span className="text-white font-semibold mt-0.5 block">{selectedIncident.threatIntelCard?.country || 'Unknown'}</span>
                    </div>
                    <div>
                      <span className="text-gray-500 block uppercase text-[10px]">Campaign Type</span>
                      <span className="text-white font-semibold mt-0.5 block">{selectedIncident.threatIntelCard?.campaignType || 'Espionage'}</span>
                    </div>
                  </div>
                  <div>
                    <span className="text-gray-500 block uppercase text-[10px] font-mono">Typical Target Profile</span>
                    <span className="text-gray-300 text-xs block mt-0.5 font-sans leading-relaxed">{selectedIncident.threatIntelCard?.knownTargets || 'N/A'}</span>
                  </div>
                </div>
                {/* Confidence Breakdown */}
                <div className="border-t md:border-t-0 md:border-l border-gray-850 pt-3 md:pt-0 md:pl-4 space-y-2">
                  <div className="flex items-center gap-2 text-purple-400 font-mono text-xs font-bold uppercase tracking-wider">
                    <BarChart2 className="w-4 h-4" />
                    Attribution Breakdown
                  </div>
                  <div className="space-y-1.5 text-[10px] font-mono text-gray-400">
                    <div className="flex justify-between border-b border-gray-900 pb-1">
                      <span>Network Behaviour:</span>
                      <span className="text-white font-bold">{selectedIncident.confidenceBreakdown?.networkBehaviour || 20}%</span>
                    </div>
                    <div className="flex justify-between border-b border-gray-900 pb-1">
                      <span>MITRE Match:</span>
                      <span className="text-white font-bold">{selectedIncident.confidenceBreakdown?.mitreMatch || 20}%</span>
                    </div>
                    <div className="flex justify-between border-b border-gray-900 pb-1">
                      <span>Historical Pattern:</span>
                      <span className="text-white font-bold">{selectedIncident.confidenceBreakdown?.historicalPattern || 20}%</span>
                    </div>
                    <div className="flex justify-between border-b border-gray-900 pb-1">
                      <span>Threat Intel Match:</span>
                      <span className="text-white font-bold">{selectedIncident.confidenceBreakdown?.threatIntelMatch || 20}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Asset Context:</span>
                      <span className="text-white font-bold">{selectedIncident.confidenceBreakdown?.assetContext || 20}%</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Attack Progression & Predicted Target */}
              <div className="border border-gray-800 bg-gray-900/30 rounded-xl p-4 space-y-4">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 text-xs font-mono">
                  <span className="text-amber-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
                    <TrendingUp className="w-4 h-4" />
                    Attack Progression Target
                  </span>
                  <span className="bg-red-500/10 text-red-400 px-2 py-0.5 rounded text-[10px] font-bold">
                    Next Move: {selectedIncident.predictedAttack?.prediction || 'Unknown'} ({selectedIncident.predictedAttack?.confidence || 0}% Confidence)
                  </span>
                </div>
                
                {/* Visual progression pipeline */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center text-[10px] font-mono">
                  {(() => {
                    const steps = [
                      { label: 'Reconnaissance', val: selectedIncident.timelinePrediction?.recon || 'Completed' },
                      { label: 'Credential Attack', val: selectedIncident.timelinePrediction?.credentialAttack || 'Completed' },
                      { label: 'Privilege Escalation', val: selectedIncident.timelinePrediction?.privilegeEscalation || 'Current' },
                      { label: 'Lateral Movement', val: selectedIncident.timelinePrediction?.lateralMovement || 'Predicted' },
                      { label: 'Database Access', val: selectedIncident.timelinePrediction?.databaseAccess || 'Likely Future' }
                    ];
                    return steps.map((s, idx) => {
                      let color = 'bg-gray-800/10 text-gray-500 border-gray-850';
                      if (s.val === 'Completed') color = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 font-bold';
                      else if (s.val === 'Current') color = 'bg-amber-500/10 text-amber-400 border-amber-500/30 font-bold animate-pulse';
                      else if (s.val === 'Predicted') color = 'bg-purple-500/10 text-purple-400 border-purple-500/20 font-bold';
                      else if (s.val === 'Likely Future') color = 'bg-gray-950 text-gray-400 border-gray-900';

                      return (
                        <div key={idx} className={`p-2.5 rounded-lg border flex flex-col justify-between items-center gap-1.5 ${color}`}>
                          <span className="uppercase text-[8px] tracking-wider block text-gray-500 font-bold">{s.label}</span>
                          <span className="font-bold text-[9px] truncate w-full block">{s.val}</span>
                        </div>
                      );
                    });
                  })()}
                </div>
                
                <p className="text-xs text-gray-400 font-sans leading-relaxed break-words pt-1">
                  <span className="font-bold text-gray-300 font-mono">Prediction Reasoning:</span> {selectedIncident.predictedAttack?.reasoning} (Time Window: {selectedIncident.predictedAttack?.expectedTimeWindow || 'T+30 Mins'})
                </p>
              </div>

              {/* Multi-Agent Consensus Pipeline */}
              <div className="border border-gray-800 bg-gray-900/30 rounded-xl p-4 space-y-3">
                <div className="flex items-center gap-2 text-emerald-400 font-mono text-xs font-bold uppercase tracking-wider">
                  <Cpu className="w-4 h-4" />
                  Multi-Agent Consensus Pipeline
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2 text-center text-[10px] font-mono">
                  <div className="bg-gray-900/80 border border-gray-850 rounded-lg p-2.5 flex flex-col justify-between items-start gap-1">
                    <span className="text-gray-500 block uppercase font-bold text-[8px]">1. Telemetry Agent</span>
                    <p className="text-[9px] text-gray-300 text-left leading-relaxed line-clamp-4">{selectedIncident.agentReasoning?.telemetryAgent || 'N/A'}</p>
                  </div>
                  <div className="bg-gray-900/80 border border-gray-850 rounded-lg p-2.5 flex flex-col justify-between items-start gap-1">
                    <span className="text-gray-500 block uppercase font-bold text-[8px]">2. Attribution Agent</span>
                    <p className="text-[9px] text-gray-300 text-left leading-relaxed line-clamp-4">{selectedIncident.agentReasoning?.attributionAgent || 'N/A'}</p>
                  </div>
                  <div className="bg-gray-900/80 border border-gray-850 rounded-lg p-2.5 flex flex-col justify-between items-start gap-1">
                    <span className="text-gray-500 block uppercase font-bold text-[8px]">3. Prediction Agent</span>
                    <p className="text-[9px] text-gray-300 text-left leading-relaxed line-clamp-4">{selectedIncident.agentReasoning?.predictionAgent || 'N/A'}</p>
                  </div>
                  <div className="bg-gray-900/80 border border-gray-850 rounded-lg p-2.5 flex flex-col justify-between items-start gap-1">
                    <span className="text-gray-500 block uppercase font-bold text-[8px]">4. Risk Agent</span>
                    <p className="text-[9px] text-gray-300 text-left leading-relaxed line-clamp-4">{selectedIncident.agentReasoning?.riskAgent || 'N/A'}</p>
                  </div>
                  <div className="bg-gray-900/80 border border-gray-850 rounded-lg p-2.5 flex flex-col justify-between items-start gap-1">
                    <span className="text-gray-500 block uppercase font-bold text-[8px]">5. SOAR Agent</span>
                    <p className="text-[9px] text-gray-300 text-left leading-relaxed line-clamp-4">{selectedIncident.agentReasoning?.soarAgent || 'N/A'}</p>
                  </div>
                  <div className="bg-gray-900/80 border border-gray-850 rounded-lg p-2.5 flex flex-col justify-between items-start gap-1">
                    <span className="text-gray-500 block uppercase font-bold text-[8px]">6. Compliance Agent</span>
                    <p className="text-[9px] text-gray-300 text-left leading-relaxed line-clamp-4">{selectedIncident.agentReasoning?.complianceAgent || 'N/A'}</p>
                  </div>
                </div>
              </div>

              {/* AI Explainability Panel */}
              <div className="border border-gray-800 bg-gray-900/30 rounded-xl p-4 space-y-3">
                <div className="flex items-center gap-2 text-blue-400 font-mono text-xs font-bold uppercase tracking-wider">
                  <BookOpen className="w-4 h-4" />
                  AI Explainability Panel
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
                  <div className="space-y-1 bg-gray-900/40 p-2.5 border border-gray-850 rounded-lg">
                    <span className="text-gray-500 block uppercase text-[9px] font-bold">Why was this threat actor selected?</span>
                    <p className="text-gray-300 font-sans leading-relaxed text-[11px]">{selectedIncident.explainability?.whyActorSelected || 'N/A'}</p>
                  </div>
                  <div className="space-y-1 bg-gray-900/40 p-2.5 border border-gray-850 rounded-lg">
                    <span className="text-gray-500 block uppercase text-[9px] font-bold">Why is this mitigation recommended?</span>
                    <p className="text-gray-300 font-sans leading-relaxed text-[11px]">{selectedIncident.explainability?.whyMitigationRecommended || 'N/A'}</p>
                  </div>
                  <div className="space-y-1 bg-gray-900/40 p-2.5 border border-gray-850 rounded-lg">
                    <span className="text-gray-500 block uppercase text-[9px] font-bold">Why is this attack likely?</span>
                    <p className="text-gray-300 font-sans leading-relaxed text-[11px]">{selectedIncident.explainability?.whyAttackLikely || 'N/A'}</p>
                  </div>
                  <div className="space-y-1 bg-gray-900/40 p-2.5 border border-gray-850 rounded-lg">
                    <span className="text-gray-500 block uppercase text-[9px] font-bold">Why is the overall confidence {selectedIncident.attributionConfidence || 0}%?</span>
                    <p className="text-gray-300 font-sans leading-relaxed text-[11px]">{selectedIncident.explainability?.whyConfidenceScore || 'N/A'}</p>
                  </div>
                </div>
              </div>

              {/* Incident Description */}
              <div>
                <span className="text-[10px] text-gray-500 block uppercase font-mono">Attack Vector Description</span>
                <p className="text-xs text-gray-300 leading-relaxed font-sans mt-1 break-words">
                  {selectedIncident.description}
                </p>
              </div>

              {/* Recommended Playbook */}
              <div className="border-t border-gray-800/60 pt-4 space-y-4">
                <span className="text-[10px] text-gray-500 block uppercase font-mono">Recommended Containment Playbook</span>
                
                {/* Playbook Steps */}
                <ul className="space-y-2 text-xs font-mono text-gray-300">
                  {selectedIncident.recommendedPlaybook?.steps?.map((step, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-blue-400 font-bold flex-shrink-0">{idx + 1}.</span>
                      <span className="break-words">{step}</span>
                    </li>
                  )) || <li>No containment playbooks generated.</li>}
                </ul>

                {/* Blast Radius Assessment */}
                <div className="bg-red-500/5 border border-red-500/10 rounded-lg p-4 grid grid-cols-1 md:grid-cols-4 gap-4 text-xs items-center">
                  <div className="md:col-span-1 text-center md:border-r border-b md:border-b-0 border-gray-800/60 pb-2 md:pb-0 pr-0 md:pr-2">
                    <span className="text-[10px] text-gray-500 block uppercase font-mono mb-1">Blast Radius</span>
                    <span className="text-xl font-bold font-mono text-red-400">
                      {selectedIncident.recommendedPlaybook?.blastRadiusScore || 50}%
                    </span>
                  </div>
                  <div className="md:col-span-3 text-gray-400 leading-relaxed font-sans break-words">
                    {selectedIncident.recommendedPlaybook?.blastRadiusReasoning || "Assessment loading..."}
                  </div>
                </div>

                {/* SOAR Timeline Execution Log Panel */}
                <div className="bg-gray-900/40 p-4 border border-gray-800 rounded-lg space-y-3 font-mono">
                  <span className="text-[10px] text-gray-500 block uppercase font-bold">SOAR Execution Timeline Log</span>
                  <div className="space-y-3 relative before:absolute before:left-2 before:top-2 before:bottom-2 before:w-[1px] before:bg-gray-800">
                    {selectedIncident.soarExecutionLogs?.map((log, idx) => (
                      <div key={idx} className="flex gap-4 items-start text-xs relative pl-6">
                        {/* Timeline dot status indicator */}
                        <span className={`absolute left-0.5 top-1.5 w-3 h-3 rounded-full border ${
                          log.status === 'Completed'
                            ? 'bg-emerald-500 border-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.5)]'
                            : 'bg-purple-500/20 border-purple-400/50 animate-pulse'
                        }`} />
                        
                        <div className="flex-1 flex flex-col sm:flex-row justify-between gap-1">
                          <span className={`font-semibold ${log.status === 'Completed' ? 'text-gray-200' : 'text-gray-500'}`}>
                            {log.event}
                          </span>
                          <span className="text-[10px] text-gray-500">
                            {log.timestamp ? log.timestamp : log.status === 'Pending' ? '[PENDING GATEWAY]' : ''}
                          </span>
                        </div>
                      </div>
                    )) || (
                      <span className="text-xs text-gray-500">No execution logs generated.</span>
                    )}
                  </div>
                </div>

                {/* Simulated Programmatic Containment Badges */}
                {selectedIncident.status === 'Contained' && (
                  <div className="space-y-2 pt-2">
                    <span className="text-[10px] text-gray-500 block uppercase font-mono">Orchestration Action Verification</span>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                      <div className="bg-emerald-950/10 border border-emerald-900/20 rounded-lg p-2 text-center flex flex-col items-center justify-center gap-0.5 shadow-md">
                        <span className="text-emerald-400 text-xs font-mono font-bold">✓ Playbook</span>
                        <span className="text-[8px] text-emerald-500 uppercase font-mono">Executed</span>
                      </div>
                      <div className="bg-emerald-950/10 border border-emerald-900/20 rounded-lg p-2 text-center flex flex-col items-center justify-center gap-0.5 shadow-md">
                        <span className="text-emerald-400 text-xs font-mono font-bold">✓ Firewall</span>
                        <span className="text-[8px] text-emerald-500 uppercase font-mono">Updated</span>
                      </div>
                      <div className="bg-emerald-950/10 border border-emerald-900/20 rounded-lg p-2 text-center flex flex-col items-center justify-center gap-0.5 shadow-md">
                        <span className="text-emerald-400 text-xs font-mono font-bold">✓ Endpoint</span>
                        <span className="text-[8px] text-emerald-500 uppercase font-mono">Isolated</span>
                      </div>
                      <div className="bg-emerald-950/10 border border-emerald-900/20 rounded-lg p-2 text-center flex flex-col items-center justify-center gap-0.5 shadow-md">
                        <span className="text-emerald-400 text-xs font-mono font-bold">✓ Credential</span>
                        <span className="text-[8px] text-emerald-500 uppercase font-mono">Revoked</span>
                      </div>
                      <div className="bg-emerald-950/10 border border-emerald-900/20 rounded-lg p-2 text-center flex flex-col items-center justify-center gap-0.5 shadow-md">
                        <span className="text-emerald-400 text-xs font-mono font-bold">✓ Snapshot</span>
                        <span className="text-[8px] text-emerald-500 uppercase font-mono">Completed</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Execution controls (Slider vs. Auto status) */}
                <div className="pt-4 border-t border-gray-800/60">
                  {selectedIncident.status === 'Contained' ? (
                    <div className="flex items-center gap-2 text-emerald-400 bg-emerald-500/5 p-4 border border-emerald-500/10 rounded-lg text-center justify-center font-mono text-xs">
                      <CheckCircle className="w-5 h-5 flex-shrink-0" />
                      <span className="font-bold break-words">
                        {selectedIncident.soarDecisionType === 'Automatic' 
                          ? 'Playbook executed automatically via AI policy authorization.' 
                          : 'Playbook executed successfully via analyst manual authorization.'
                        }
                      </span>
                    </div>
                  ) : executionSuccess ? (
                    <div className="flex items-center gap-2 text-emerald-400 bg-emerald-500/5 p-4 border border-emerald-500/10 rounded-lg text-center justify-center font-mono text-xs animate-bounce">
                      <CheckCircle className="w-5 h-5 flex-shrink-0" />
                      <span className="font-bold break-words">Containment deployed successfully!</span>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-purple-400 font-semibold break-words flex items-center gap-1.5">
                          <AlertOctagon className="w-4 h-4 text-purple-400 animate-pulse" />
                          Escalation approval required for this target
                        </span>
                        <span className="text-[10px] text-gray-500 font-mono whitespace-nowrap">Slide 100% to confirm</span>
                      </div>
                      
                      <div className="relative flex items-center bg-gray-900 rounded-lg h-10 border border-gray-800 px-1">
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={sliderVal}
                          onChange={(e) => handleSliderChange(e, selectedIncident._id)}
                          onMouseUp={handleSliderRelease}
                          onTouchEnd={handleSliderRelease}
                          disabled={isExecuting}
                          className="w-full h-1 bg-transparent rounded-lg appearance-none cursor-pointer accent-red-655 focus:outline-none"
                        />
                        <div 
                          className="absolute inset-y-0 left-0 bg-red-600/15 rounded-lg pointer-events-none"
                          style={{ width: `${sliderVal}%` }}
                        ></div>
                        <span className="absolute right-4 text-[9px] font-bold font-mono text-gray-600 select-none uppercase pointer-events-none">
                          {isExecuting ? 'Isolating...' : 'Slide to Contain Server'}
                        </span>
                      </div>
                    </div>
                  )}
                </div>

              </div>

            </div>
          ) : (
            <div className="py-32 text-center text-gray-500">
              <span className="text-xs block">Select an incident from the security queue to review playbooks and trigger play containment.</span>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}

export default SOAROrchestration;
