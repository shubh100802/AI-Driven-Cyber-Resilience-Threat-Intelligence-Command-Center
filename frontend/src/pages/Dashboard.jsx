import React, { useState } from 'react';
import { 
  ShieldAlert, 
  Activity, 
  Server, 
  Radio, 
  CheckCircle,
  AlertTriangle,
  Play,
  Shield
} from 'lucide-react';

function Dashboard({ assets, incidents, logs, riskIndex }) {
  const [activeMode, setActiveMode] = useState('live'); // 'live' or 'simulator'
  const [investments, setInvestments] = useState({
    mfaOnAd: false,
    vlanIsolated: false,
    sshRestricted: false,
    patchingDone: false
  });

  const activeAlerts = incidents.filter(i => i.status !== 'Resolved');
  const vulnerableCount = assets.filter(a => a.status === 'Vulnerable').length;
  const compromisedCount = assets.filter(a => a.status === 'Compromised').length;

  // Simulator Calculations
  const entryProb = investments.sshRestricted ? 0.25 : 0.85;
  const lateralAD = investments.mfaOnAd ? 0.15 : 0.80;
  const lateralDB = (investments.patchingDone && investments.vlanIsolated) 
    ? 0.05 
    : investments.vlanIsolated 
    ? 0.10 
    : investments.patchingDone 
    ? 0.20 
    : 0.90;
  
  const cumulativeSuccess = Math.round(entryProb * lateralAD * lateralDB * 100);
  
  const simulatedRisk = Math.max(
    10,
    88 - 
    (investments.sshRestricted ? 20 : 0) - 
    (investments.mfaOnAd ? 25 : 0) - 
    (investments.vlanIsolated ? 25 : 0) - 
    (investments.patchingDone ? 18 : 0)
  );

  // Dynamic values based on active dashboard mode
  const displayRiskIndex = activeMode === 'simulator' ? simulatedRisk : riskIndex;
  const displayVulnerableCount = activeMode === 'simulator' 
    ? (investments.patchingDone ? 0 : vulnerableCount) 
    : vulnerableCount;
  const displayActiveAlertsCount = activeMode === 'simulator' 
    ? (cumulativeSuccess > 30 ? 1 : 0) 
    : activeAlerts.length;

  return (
    <div className="space-y-8 animate-fadeIn">
      
      {/* Page Title & Intro */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-wide">Security Operations Center Dashboard</h2>
          <p className="text-sm text-gray-400 mt-1">Real-time AI behavioral anomaly profiling & CNI defensive posture.</p>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Risk Level Card */}
        <div className="bg-cardBg border border-gray-800 rounded-xl p-6 flex items-center justify-between shadow-xl">
          <div>
            <span className="text-xs text-gray-400 font-medium font-mono uppercase">System Risk Index</span>
            <h3 className="text-3xl font-bold text-white mt-1 font-mono">{displayRiskIndex}%</h3>
            <span className="text-xs text-gray-500 mt-2 block font-medium">
              {displayRiskIndex >= 70 ? '🚨 HIGH ALERT' : displayRiskIndex >= 40 ? '⚠️ ELEVATED THREAT' : '🛡️ NORMAL STATE'}
            </span>
          </div>
          <div className={`p-4 rounded-lg ${
            displayRiskIndex >= 70 ? 'bg-red-500/10 border border-red-500/20 text-red-400' : 'bg-blue-500/10 border border-blue-500/20 text-blue-400'
          }`}>
            <Activity className="w-6 h-6 animate-pulse" />
          </div>
        </div>

        {/* Vulnerable Nodes Card */}
        <div className="bg-cardBg border border-gray-800 rounded-xl p-6 flex items-center justify-between shadow-xl">
          <div>
            <span className="text-xs text-gray-400 font-medium font-mono uppercase">Vulnerable Assets</span>
            <h3 className="text-3xl font-bold text-amber-400 mt-1 font-mono">{displayVulnerableCount}</h3>
            <span className="text-xs text-gray-500 mt-2 block">
              {activeMode === 'simulator' && investments.patchingDone ? 'Remediation Applied' : 'CVE mitigation pending'}
            </span>
          </div>
          <div className="p-4 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400">
            <Server className="w-6 h-6" />
          </div>
        </div>

        {/* Active Incidents Card */}
        <div className="bg-cardBg border border-gray-800 rounded-xl p-6 flex items-center justify-between shadow-xl">
          <div>
            <span className="text-xs text-gray-400 font-medium font-mono uppercase">Open Incidents</span>
            <h3 className="text-3xl font-bold text-red-500 mt-1 font-mono">{displayActiveAlertsCount}</h3>
            <span className="text-xs text-gray-500 mt-2 block">Under active AI profiling</span>
          </div>
          <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400">
            <ShieldAlert className="w-6 h-6" />
          </div>
        </div>

        {/* Logs Ingested Card */}
        <div className="bg-cardBg border border-gray-800 rounded-xl p-6 flex items-center justify-between shadow-xl">
          <div>
            <span className="text-xs text-gray-400 font-medium font-mono uppercase">Logs Analysed Today</span>
            <h3 className="text-3xl font-bold text-emerald-400 mt-1 font-mono">{logs.length}</h3>
            <span className="text-xs text-gray-500 mt-2 block">Continuous log ingestion</span>
          </div>
          <div className="p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
            <Radio className="w-6 h-6 animate-ping" style={{ animationDuration: '3s' }} />
          </div>
        </div>

      </div>

      {/* Main Grid: SVG Topology Grid & Recent Alerts Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left/Center columns: Visual SVG Network Topology */}
        <div className="lg:col-span-2 bg-cardBg border border-gray-800 rounded-xl p-6 shadow-xl flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4 pb-4 border-b border-gray-800/40">
            <div>
              <h3 className="text-lg font-bold text-white">Visual CNI Asset Topology</h3>
              <p className="text-xs text-gray-400 mt-1">Live status representing isolated segments, DMZs, and OT HVAC controller links.</p>
            </div>
            
            {/* View Mode Toggle Controls */}
            <div className="flex bg-gray-900 p-1 rounded-lg border border-gray-800 self-stretch sm:self-auto">
              <button
                onClick={() => setActiveMode('live')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold font-mono transition-all ${
                  activeMode === 'live'
                    ? 'bg-blue-600/20 border border-blue-500/30 text-blue-400 shadow-lg'
                    : 'text-gray-400 hover:text-gray-200'
                }`}
              >
                Live SOC Feed
              </button>
              <button
                onClick={() => setActiveMode('simulator')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold font-mono transition-all ${
                  activeMode === 'simulator'
                    ? 'bg-purple-600/20 border border-purple-500/30 text-purple-400 shadow-lg'
                    : 'text-gray-400 hover:text-gray-200'
                }`}
              >
                Digital Twin Simulator
              </button>
            </div>
          </div>

          {/* SVG Canvas Map */}
          <div className="bg-[#0D1524] rounded-lg p-4 sm:p-6 border border-gray-900 flex justify-start sm:justify-center items-center min-h-[300px] sm:min-h-[420px] overflow-x-auto">
            <svg viewBox="0 0 800 380" className="w-full min-w-[650px] sm:min-w-0 h-auto">
              <style>
                {`
                  @keyframes attackPulse {
                    0% { stroke-dashoffset: 24; }
                    100% { stroke-dashoffset: 0; }
                  }
                  .attack-path {
                    stroke: #EF4444;
                    stroke-width: 3.5;
                    stroke-dasharray: 8, 4;
                    animation: attackPulse 0.9s linear infinite;
                  }
                  @keyframes nodeGlow {
                    0%, 100% { filter: drop-shadow(0 0 4px rgba(239, 68, 68, 0.4)); }
                    50% { filter: drop-shadow(0 0 16px rgba(239, 68, 68, 0.8)); }
                  }
                  .compromised-glow {
                    animation: nodeGlow 1.5s ease-in-out infinite;
                  }
                `}
              </style>

              {activeMode === 'live' ? (
                <>
                  {/* Grid Connective Bus Lines */}
                  <line x1="100" y1="190" x2="700" y2="190" stroke="#1E293B" strokeWidth="3" strokeDasharray="5" />
                  <line x1="400" y1="80" x2="400" y2="300" stroke="#1E293B" strokeWidth="3" strokeDasharray="5" />
                  <line x1="100" y1="190" x2="200" y2="80" stroke="#1E293B" strokeWidth="2" />
                  <line x1="700" y1="190" x2="600" y2="80" stroke="#1E293B" strokeWidth="2" />

                  {/* Animated Attack Paths when compromise is active */}
                  {assets.find(a => a.ipAddress === "10.0.4.15")?.status === "Compromised" && (
                    <line x1="100" y1="190" x2="200" y2="80" className="attack-path" />
                  )}
                  {assets.find(a => a.ipAddress === "10.0.5.22")?.status === "Compromised" && (
                    <path d="M 100 190 L 400 190 L 600 80" fill="none" className="attack-path" />
                  )}
                  {assets.find(a => a.ipAddress === "192.168.90.12")?.status === "Compromised" && (
                    <path d="M 100 190 L 400 190 L 400 300" fill="none" className="attack-path" />
                  )}
                </>
              ) : (
                <>
                  {/* Digital Twin Simulation Connective Lines */}
                  
                  {/* Entry Link (WAN-GATEWAY to PORTAL-WEB) */}
                  <line 
                    x1="200" y1="300" x2="100" y2="190" 
                    stroke={investments.sshRestricted ? "#3B82F6" : "#EF4444"} 
                    strokeWidth={investments.sshRestricted ? "2.5" : "4"} 
                    strokeDasharray={investments.sshRestricted ? "4, 4" : "none"}
                    className={investments.sshRestricted ? "" : "attack-path"} 
                  />

                  {/* AD Lateral Movement Link (PORTAL-WEB to CBSE-AD-01) */}
                  <line 
                    x1="100" y1="190" x2="200" y2="80" 
                    stroke={investments.mfaOnAd ? "#3B82F6" : "#EF4444"} 
                    strokeWidth={investments.mfaOnAd ? "2.5" : "4"} 
                    strokeDasharray={investments.mfaOnAd ? "4, 4" : "none"}
                    className={investments.mfaOnAd ? "" : "attack-path"} 
                  />

                  {/* DB Escalation Link (CBSE-AD-01 to CBSE-RES-DB) */}
                  <line 
                    x1="200" y1="80" x2="600" y2="80" 
                    stroke={(investments.vlanIsolated || investments.patchingDone) ? "#3B82F6" : "#EF4444"} 
                    strokeWidth={(investments.vlanIsolated || investments.patchingDone) ? "2.5" : "4"} 
                    strokeDasharray={(investments.vlanIsolated || investments.patchingDone) ? "4, 4" : "none"}
                    className={(investments.vlanIsolated || investments.patchingDone) ? "" : "attack-path"} 
                  />

                  {/* Normal CNI connections represented in twin model */}
                  <line x1="600" y1="80" x2="700" y2="190" stroke="#1E293B" strokeWidth="2" strokeDasharray="3" />
                  <line x1="400" y1="190" x2="400" y2="300" stroke="#1E293B" strokeWidth="2" strokeDasharray="3" />
                </>
              )}

              {/* Render Nodes dynamically based on mode */}
              {activeMode === 'live' ? (
                <>
                  {/* CBSE Active Directory Server (AD-01) */}
                  {renderSvgNode(
                    200, 80, "CBSE-AD-01", "10.0.4.15", 
                    assets.find(a => a.ipAddress === "10.0.4.15")?.status || "Secure", false
                  )}

                  {/* CBSE Results Database (RES-DB) */}
                  {renderSvgNode(
                    600, 80, "CBSE-RES-DB", "10.0.5.22", 
                    assets.find(a => a.ipAddress === "10.0.5.22")?.status || "Secure", false
                  )}

                  {/* Student Portal Gateway (PORTAL-WEB) */}
                  {renderSvgNode(
                    100, 190, "PORTAL-WEB", "10.0.1.10", 
                    assets.find(a => a.ipAddress === "10.0.1.10")?.status || "Secure", false
                  )}

                  {/* Backup NAS Store */}
                  {renderSvgNode(
                    700, 190, "BACKUP-NAS", "10.0.8.100", 
                    assets.find(a => a.ipAddress === "10.0.8.100")?.status || "Secure", false
                  )}

                  {/* HVAC Controller (OT Layer) */}
                  {renderSvgNode(
                    400, 300, "OT-HVAC-01", "192.168.90.12", 
                    assets.find(a => a.ipAddress === "192.168.90.12")?.status || "Secure", false
                  )}
                </>
              ) : (
                <>
                  {/* Simulated Threat VPN Entry Point */}
                  {renderSvgNode(
                    200, 300, "WAN-GATEWAY", "194.26.29.84", "Compromised", false
                  )}

                  {/* PORTAL-WEB: compromise state toggled by Port Restriction */}
                  {renderSvgNode(
                    100, 190, "PORTAL-WEB", "10.0.1.10", 
                    investments.sshRestricted ? "Secure" : "Compromised", 
                    investments.sshRestricted
                  )}

                  {/* CBSE-AD-01: compromise state toggled by MFA */}
                  {renderSvgNode(
                    200, 80, "CBSE-AD-01", "10.0.4.15", 
                    investments.mfaOnAd ? "Secure" : "Compromised", 
                    investments.mfaOnAd
                  )}

                  {/* CBSE-RES-DB: status dynamically mapped to patching and network isolation */}
                  {renderSvgNode(
                    600, 80, "CBSE-RES-DB", "10.0.5.22", 
                    (investments.vlanIsolated && investments.patchingDone) 
                      ? "Secure" 
                      : (investments.vlanIsolated || investments.patchingDone) 
                      ? "Vulnerable" 
                      : "Compromised", 
                    investments.patchingDone
                  )}

                  {/* Secondary nodes in twin model */}
                  {renderSvgNode(
                    700, 190, "BACKUP-NAS", "10.0.8.100", "Secure", false
                  )}

                  {/* OT HVAC node in twin model */}
                  {renderSvgNode(
                    400, 300, "OT-HVAC-01", "192.168.90.12", "Secure", false
                  )}
                </>
              )}
            </svg>
          </div>

          {/* Map Legends */}
          <div className="flex flex-wrap gap-4 text-xs font-mono mt-4 pt-4 border-t border-gray-900/60 justify-center">
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Secure (OK)</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span> Vulnerable (Warning)</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping"></span> Compromised (Critical)</span>
            {activeMode === 'simulator' && (
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 border border-dashed border-blue-500"></span> Mitigated Path / Node Shield</span>
            )}
          </div>
        </div>

        {/* Right column: Recent Alerts Feed OR Simulator Console */}
        {activeMode === 'live' ? (
          <div className="bg-cardBg border border-gray-800 rounded-xl p-6 shadow-xl flex flex-col justify-between">
            <div>
              <h3 className="text-lg font-bold text-white">Active Threat Incidents</h3>
              <p className="text-xs text-gray-400 mt-1">AI-correlated incident reports queue.</p>
              
              <div className="mt-4 space-y-4 max-h-[300px] overflow-y-auto pr-1">
                {activeAlerts.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-gray-500">
                    <CheckCircle className="w-8 h-8 text-emerald-500/80 mx-auto mb-2" />
                    <span className="text-xs">No active threats detected.</span>
                  </div>
                ) : (
                  activeAlerts.map(inc => (
                    <div 
                      key={inc._id} 
                      className={`p-3 rounded-lg border text-xs relative overflow-hidden ${
                        inc.severity === 'Critical' 
                          ? 'bg-red-500/5 border-red-500/20 text-red-300' 
                          : 'bg-amber-500/5 border-amber-500/20 text-amber-300'
                      }`}
                    >
                      <div className="flex justify-between items-start font-bold mb-1">
                        <span className="truncate pr-2">{inc.title}</span>
                        <span className={`px-1.5 py-0.5 rounded text-[9px] uppercase tracking-wider ${
                          inc.severity === 'Critical' ? 'bg-red-500/20 text-red-400' : 'bg-amber-500/20 text-amber-400'
                        }`}>
                          {inc.severity}
                        </span>
                      </div>
                      <p className="text-gray-400 leading-relaxed text-[11px] truncate mb-2">{inc.description}</p>
                      <div className="flex justify-between items-center text-[10px] text-gray-500 font-mono">
                        <span>APT: {inc.threatActor || 'Unknown'}</span>
                        <span>Status: {inc.status}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="border-t border-gray-900/60 pt-4 text-center mt-4">
              <span className="text-xs text-blue-400 font-semibold font-mono cursor-pointer hover:underline">
                View response console →
              </span>
            </div>
          </div>
        ) : (
          <div className="bg-cardBg border border-gray-800 rounded-xl p-6 shadow-xl flex flex-col justify-between animate-fadeIn">
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-gray-800 pb-2">
                <h3 className="text-lg font-bold text-white font-mono flex items-center gap-2">
                  <Shield className="w-5 h-5 text-purple-400" />
                  Twin Simulator
                </h3>
                <span className="bg-purple-500/10 text-purple-400 text-[10px] font-bold px-2 py-0.5 rounded border border-purple-500/20 font-mono">
                  ACTIVE
                </span>
              </div>
              
              {/* Security Investments Checklist */}
              <div className="space-y-4">
                <span className="text-xs text-gray-400 block uppercase tracking-wider font-semibold font-mono">
                  Proposed Security Investments
                </span>
                
                <div className="space-y-2.5">
                  <label className="flex items-center gap-3 bg-gray-900/40 p-3 rounded-lg border border-gray-800 hover:border-gray-700 cursor-pointer transition-colors text-xs">
                    <input
                      type="checkbox"
                      checked={investments.sshRestricted}
                      onChange={(e) => setInvestments(prev => ({ ...prev, sshRestricted: e.target.checked }))}
                      className="rounded bg-gray-950 border-gray-800 text-purple-600 focus:ring-0 w-4 h-4 cursor-pointer"
                    />
                    <div>
                      <span className="text-gray-200 font-bold block">1. Restrict SSH & RDP Ports</span>
                      <span className="text-gray-500 block text-[10px]">Protects WAN Gateway from brute-force access</span>
                    </div>
                  </label>

                  <label className="flex items-center gap-3 bg-gray-900/40 p-3 rounded-lg border border-gray-800 hover:border-gray-700 cursor-pointer transition-colors text-xs">
                    <input
                      type="checkbox"
                      checked={investments.mfaOnAd}
                      onChange={(e) => setInvestments(prev => ({ ...prev, mfaOnAd: e.target.checked }))}
                      className="rounded bg-gray-950 border-gray-800 text-purple-600 focus:ring-0 w-4 h-4 cursor-pointer"
                    />
                    <div>
                      <span className="text-gray-200 font-bold block">2. Enforce MFA on Active Directory</span>
                      <span className="text-gray-500 block text-[10px]">Thwarts stolen AD credential reuse</span>
                    </div>
                  </label>

                  <label className="flex items-center gap-3 bg-gray-900/40 p-3 rounded-lg border border-gray-800 hover:border-gray-700 cursor-pointer transition-colors text-xs">
                    <input
                      type="checkbox"
                      checked={investments.vlanIsolated}
                      onChange={(e) => setInvestments(prev => ({ ...prev, vlanIsolated: e.target.checked }))}
                      className="rounded bg-gray-950 border-gray-800 text-purple-600 focus:ring-0 w-4 h-4 cursor-pointer"
                    />
                    <div>
                      <span className="text-gray-200 font-bold block">3. Enable VLAN Network Isolation</span>
                      <span className="text-gray-500 block text-[10px]">Stops lateral movement towards DB segments</span>
                    </div>
                  </label>

                  <label className="flex items-center gap-3 bg-gray-900/40 p-3 rounded-lg border border-gray-800 hover:border-gray-700 cursor-pointer transition-colors text-xs">
                    <input
                      type="checkbox"
                      checked={investments.patchingDone}
                      onChange={(e) => setInvestments(prev => ({ ...prev, patchingDone: e.target.checked }))}
                      className="rounded bg-gray-950 border-gray-800 text-purple-600 focus:ring-0 w-4 h-4 cursor-pointer"
                    />
                    <div>
                      <span className="text-gray-200 font-bold block">4. Patch Critical Database CVEs</span>
                      <span className="text-gray-500 block text-[10px]">Remediates remote database exploitation vectors</span>
                    </div>
                  </label>
                </div>
              </div>

              {/* Dynamic Path modeling statistics */}
              <div className="mt-6 pt-4 border-t border-gray-800 space-y-3 text-xs">
                <span className="text-xs text-gray-400 block uppercase tracking-wider font-semibold font-mono">
                  Attack Path Success Probabilities
                </span>
                <div className="bg-gray-900 p-3 rounded border border-gray-850 font-mono text-[10px] space-y-2 leading-relaxed">
                  <div className="flex justify-between">
                    <span className="text-gray-400">1. WAN Gateway Entry:</span>
                    <span className={investments.sshRestricted ? "text-emerald-400 font-bold" : "text-red-400 font-bold"}>
                      {investments.sshRestricted ? "25%" : "85%"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">2. AD Lateral Movement:</span>
                    <span className={investments.mfaOnAd ? "text-emerald-400 font-bold" : "text-red-400 font-bold"}>
                      {investments.mfaOnAd ? "15%" : "80%"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">3. DB Escalation:</span>
                    <span className={(investments.patchingDone || investments.vlanIsolated) ? "text-emerald-400 font-bold" : "text-red-400 font-bold"}>
                      {investments.vlanIsolated && investments.patchingDone ? "5%" : investments.vlanIsolated ? "10%" : investments.patchingDone ? "20%" : "90%"}
                    </span>
                  </div>
                  
                  <div className="border-t border-gray-850 pt-2 mt-2 flex justify-between text-xs font-bold">
                    <span className="text-white">Path Success Likelihood:</span>
                    <span className={cumulativeSuccess > 40 ? "text-red-500 animate-pulse" : cumulativeSuccess > 15 ? "text-amber-500" : "text-emerald-400"}>
                      {cumulativeSuccess}%
                    </span>
                  </div>
                </div>

                {/* Risk Reduction Metric display */}
                <div className="bg-purple-950/20 border border-purple-900/30 p-3 rounded-lg flex items-center justify-between">
                  <span className="text-gray-400 text-[10px]">Simulated Risk Mitigation:</span>
                  <span className="text-purple-400 font-bold font-mono">
                    -{88 - simulatedRisk}%
                  </span>
                </div>
              </div>
            </div>

            <div className="border-t border-gray-800/60 pt-4 text-center mt-4">
              <div className="text-[10px] text-gray-500 font-mono">
                {cumulativeSuccess <= 5 
                  ? "🛡️ Resilience optimized. CBSE CNI standard compliant." 
                  : "⚠️ Adjust security controls to mitigate lateral exploit paths."
                }
              </div>
            </div>
          </div>
        )}

      </div>

    </div>
  );
}

// SVG Node Renderer Helper with Shield Badge Support
function renderSvgNode(x, y, name, ip, status, showShield = false) {
  let nodeColor = "#10B981"; // Emerald
  let strokeColor = "#047857";
  let animatePing = false;

  if (status === 'Vulnerable') {
    nodeColor = "#F59E0B"; // Amber
    strokeColor = "#B45309";
  } else if (status === 'Compromised') {
    nodeColor = "#EF4444"; // Red
    strokeColor = "#B91C1C";
    animatePing = true;
  }

  return (
    <g transform={`translate(${x-40}, ${y-40})`} className="cursor-pointer">
      {/* Outer shield indicator ring */}
      {showShield && (
        <rect 
          x="-3" 
          y="-3" 
          width="81" 
          height="81" 
          rx="16" 
          fill="none" 
          stroke="#3B82F6" 
          strokeWidth="2.5" 
          strokeDasharray="4, 3"
        />
      )}

      {/* Glowing ring if compromised */}
      {animatePing && (
        <circle cx="37.5" cy="37.5" r="38" fill="none" stroke="#EF4444" strokeWidth="1.5" className="animate-pulse" />
      )}
      
      {/* Node Shape */}
      <rect 
        x="5" 
        y="5" 
        width="65" 
        height="65" 
        rx="12" 
        fill="#151D30" 
        stroke={nodeColor} 
        strokeWidth="2.5" 
        className={animatePing ? "compromised-glow" : ""}
      />
      
      {/* Mini Status Dot */}
      <circle cx="18" cy="18" r="5.5" fill={nodeColor} />
      
      {/* Text Labels */}
      <text x="37.5" y="40" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="bold" fontFamily="monospace">{name}</text>
      <text x="37.5" y="54" textAnchor="middle" fill="#94A3B8" fontSize="8" fontFamily="monospace">{ip}</text>
    </g>
  );
}

export default Dashboard;
