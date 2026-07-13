import React, { useState } from 'react';
import { 
  ShieldAlert, 
  Search, 
  Terminal, 
  Clock, 
  Activity, 
  ChevronRight,
  Filter,
  UserCheck,
  Server,
  Zap
} from 'lucide-react';

function ThreatMonitor({ logs }) {
  const [filterType, setFilterType] = useState('all'); // 'all', 'anomalies'
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLog, setSelectedLog] = useState(null);

  const filteredLogs = logs.filter(log => {
    // Type Filter
    if (filterType === 'anomalies' && !log.isAnomaly) return false;
    
    // Search Term Filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      return (
        log.eventType.toLowerCase().includes(term) ||
        log.sourceIp.toLowerCase().includes(term) ||
        (log.assetName && log.assetName.toLowerCase().includes(term)) ||
        (log.description && log.description.toLowerCase().includes(term))
      );
    }
    return true;
  });

  // Calculate dynamic baseline anomalies
  const activeUserAnomaly = logs.some(l => l.isAnomaly && l.eventType === 'auth_failure');
  const activeDeviceAnomaly = logs.some(l => l.isAnomaly && l.anomalyScore >= 80);
  const activeNetworkAnomaly = logs.some(l => l.isAnomaly && (l.anomalyReasons && l.anomalyReasons.some(r => r.includes('volume') || r.includes('flow'))));

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Title */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-wide">Threat Monitoring Center</h2>
          <p className="text-sm text-gray-400 mt-1">Behavioral anomaly logs feed and dynamic baseline deviation profiling.</p>
        </div>
      </div>

      {/* Behavioural Anomaly Analytics Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* User Subsystem Baseline */}
        <div className="bg-cardBg border border-gray-800 rounded-xl p-5 shadow-lg relative overflow-hidden space-y-4">
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <span className="text-[10px] font-mono font-bold text-gray-500 uppercase tracking-wider block">User Credentials Profiler</span>
              <h4 className="text-sm font-bold text-white uppercase font-mono">User Subsystem Baseline</h4>
            </div>
            <span className={`px-2 py-0.5 rounded text-[8px] font-bold font-mono uppercase border ${
              activeUserAnomaly ? 'bg-red-500/10 text-red-400 border-red-500/20 animate-pulse' : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
            }`}>
              {activeUserAnomaly ? 'Alert: Deviation' : 'Baseline: Secure'}
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black font-mono text-white">
              {activeUserAnomaly ? '88' : '0'}
            </span>
            <span className="text-[11px] text-gray-500 font-mono">failures/hr (Limit: 3)</span>
          </div>
          <div className="h-1 bg-gray-900 rounded-full overflow-hidden">
            <div 
              className={`h-full transition-all duration-500 ${activeUserAnomaly ? 'bg-red-500 w-[90%]' : 'bg-emerald-500 w-[10%]'}`}
            />
          </div>
          <span className="text-[10px] text-gray-400 font-mono block">
            {activeUserAnomaly ? '▲ Critical password retry spike detected.' : '✓ Authentications match normal parameters.'}
          </span>
        </div>

        {/* Device Subsystem Baseline */}
        <div className="bg-cardBg border border-gray-800 rounded-xl p-5 shadow-lg relative overflow-hidden space-y-4">
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <span className="text-[10px] font-mono font-bold text-gray-500 uppercase tracking-wider block">Host Telemetry Profiler</span>
              <h4 className="text-sm font-bold text-white uppercase font-mono">Device Subsystem Baseline</h4>
            </div>
            <span className={`px-2 py-0.5 rounded text-[8px] font-bold font-mono uppercase border ${
              activeDeviceAnomaly ? 'bg-red-500/10 text-red-400 border-red-500/20 animate-pulse' : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
            }`}>
              {activeDeviceAnomaly ? 'Alert: Deviation' : 'Baseline: Secure'}
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black font-mono text-white">
              {activeDeviceAnomaly ? '95' : '12'}
            </span>
            <span className="text-[11px] text-gray-500 font-mono">score/event (Limit: 60)</span>
          </div>
          <div className="h-1 bg-gray-900 rounded-full overflow-hidden">
            <div 
              className={`h-full transition-all duration-500 ${activeDeviceAnomaly ? 'bg-red-500 w-[95%]' : 'bg-emerald-500 w-[20%]'}`}
            />
          </div>
          <span className="text-[10px] text-gray-400 font-mono block">
            {activeDeviceAnomaly ? '▲ Process integrity breach flagged.' : '✓ Endpoint parameters are operating within safe zones.'}
          </span>
        </div>

        {/* Network Subsystem Baseline */}
        <div className="bg-cardBg border border-gray-800 rounded-xl p-5 shadow-lg relative overflow-hidden space-y-4">
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <span className="text-[10px] font-mono font-bold text-gray-500 uppercase tracking-wider block">Subnet Flow Profiler</span>
              <h4 className="text-sm font-bold text-white uppercase font-mono">Network Subsystem Baseline</h4>
            </div>
            <span className={`px-2 py-0.5 rounded text-[8px] font-bold font-mono uppercase border ${
              activeNetworkAnomaly ? 'bg-red-500/10 text-red-400 border-red-500/20 animate-pulse' : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
            }`}>
              {activeNetworkAnomaly ? 'Alert: Deviation' : 'Baseline: Secure'}
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black font-mono text-white">
              {activeNetworkAnomaly ? '5' : '1'}
            </span>
            <span className="text-[11px] text-gray-500 font-mono">active flows (Limit: 3)</span>
          </div>
          <div className="h-1 bg-gray-900 rounded-full overflow-hidden">
            <div 
              className={`h-full transition-all duration-500 ${activeNetworkAnomaly ? 'bg-red-500 w-[80%]' : 'bg-emerald-500 w-[30%]'}`}
            />
          </div>
          <span className="text-[10px] text-gray-400 font-mono block">
            {activeNetworkAnomaly ? '▲ Segment volume spike detected.' : '✓ Inter-segment flows are normal.'}
          </span>
        </div>

      </div>

      {/* Control bar */}
      <div className="flex flex-col md:flex-row gap-4 bg-cardBg border border-gray-800 p-4 rounded-xl shadow-md justify-between items-stretch md:items-center">
        
        {/* Toggle Filters */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setFilterType('all')}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold font-mono border transition-all ${
              filterType === 'all' 
                ? 'bg-blue-600/20 border-blue-500/40 text-blue-400 font-bold' 
                : 'bg-gray-900 border-gray-800 text-gray-400 hover:text-gray-200'
            }`}
          >
            All Telemetry ({logs.length})
          </button>
          <button
            onClick={() => setFilterType('anomalies')}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold font-mono border transition-all flex items-center gap-1.5 ${
              filterType === 'anomalies' 
                ? 'bg-red-500/10 border-red-500/30 text-red-400 font-bold' 
                : 'bg-gray-900 border-gray-800 text-gray-400 hover:text-gray-200'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            Anomalies Only ({logs.filter(l => l.isAnomaly).length})
          </button>
        </div>

        {/* Search */}
        <div className="relative w-full md:w-64">
          <input
            type="text"
            placeholder="Search logs (IP, event, host)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-gray-900 border border-gray-800 rounded-lg pl-9 pr-4 py-1.5 text-xs text-gray-200 placeholder-gray-500 focus:outline-none focus:border-blue-500"
          />
          <Search className="w-3.5 h-3.5 text-gray-500 absolute left-3 top-2.5" />
        </div>

      </div>

      {/* Logs Table Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Side: Logs Queue */}
        <div className="lg:col-span-2 bg-cardBg border border-gray-800 rounded-xl overflow-hidden shadow-xl">
          
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#0E1524] text-gray-400 uppercase font-mono tracking-wider border-b border-gray-800">
                <tr>
                  <th className="px-5 py-3">Timestamp</th>
                  <th className="px-5 py-3">Source IP</th>
                  <th className="px-5 py-3">Event Category</th>
                  <th className="px-5 py-3">Target Asset</th>
                  <th className="px-5 py-3 text-center">Anomaly Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/60 font-mono">
                {filteredLogs.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="text-center py-16 text-gray-500 font-sans">
                      No logs matching filters found.
                    </td>
                  </tr>
                ) : (
                  filteredLogs.map(log => (
                    <tr 
                      key={log._id}
                      onClick={() => setSelectedLog(log)}
                      className={`cursor-pointer hover:bg-gray-800/40 transition-colors ${
                        selectedLog?._id === log._id ? 'bg-gray-800/60' : ''
                      }`}
                    >
                      <td className="px-5 py-3.5 whitespace-nowrap text-gray-400">
                        <span className="flex items-center gap-1.5">
                          <Clock className="w-3 h-3 text-gray-600" />
                          {new Date(log.timestamp).toLocaleTimeString()}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 font-bold text-gray-300">{log.sourceIp}</td>
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider ${
                          log.isAnomaly ? 'bg-red-500/10 text-red-400 border border-red-500/10' : 'bg-blue-500/5 text-blue-400 border border-blue-500/5'
                        }`}>
                          {log.eventType}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-gray-300 truncate max-w-[150px]" title={log.assetName}>
                        {log.assetName || 'Network Domain'}
                      </td>
                      <td className="px-5 py-3.5 text-center">
                        <span className={`font-bold px-2 py-0.5 rounded text-[11px] ${
                          log.anomalyScore >= 80 
                            ? 'bg-red-500/10 text-red-400 border border-red-500/20' 
                            : log.anomalyScore >= 60 
                            ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' 
                            : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        }`}>
                          {log.anomalyScore}%
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Side: Log Inspector */}
        <div className="bg-cardBg border border-gray-800 rounded-xl p-6 shadow-xl h-fit space-y-6">
          <div className="flex items-center gap-2 pb-4 border-b border-gray-800/60">
            <Terminal className="w-4 h-4 text-blue-400" />
            <h3 className="text-sm font-bold text-white uppercase font-mono">Log Inspector</h3>
          </div>

          {selectedLog ? (
            <div className="space-y-5 text-xs">
              <div>
                <span className="text-[10px] text-gray-500 block uppercase font-mono">Timestamp</span>
                <span className="text-gray-300 font-mono">{new Date(selectedLog.timestamp).toLocaleString()}</span>
              </div>

              <div>
                <span className="text-[10px] text-gray-500 block uppercase font-mono">Description</span>
                <p className="text-gray-300 bg-gray-900 p-2.5 rounded border border-gray-800 leading-relaxed font-sans break-words whitespace-pre-wrap">
                  {selectedLog.description}
                </p>
              </div>

              {/* Dynamic Reasons list */}
              {selectedLog.anomalyReasons && selectedLog.anomalyReasons.length > 0 && (
                <div className="space-y-1.5 border-t border-gray-800/60 pt-4">
                  <span className="text-[10px] text-red-400 block uppercase font-mono font-bold">Deviation Diagnostic Flags</span>
                  <div className="space-y-1.5 pt-1">
                    {selectedLog.anomalyReasons.map((reason, index) => (
                      <span key={index} className="bg-red-950/10 text-red-300 border border-red-900/20 px-3 py-1.5 rounded text-[10.5px] leading-relaxed break-words font-sans block w-full">
                        • {reason}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Multi-Agent Profiler Logs */}
              {selectedLog.isAnomaly && (
                <div className="space-y-2 border-t border-gray-800/60 pt-4 font-mono text-[10px]">
                  <span className="text-blue-400 block uppercase font-bold">Multi-Agent Profiler Logs</span>
                  <div className="space-y-2.5 pt-1 text-gray-300 font-sans">
                    <div className="bg-gray-900/40 p-2.5 border border-gray-800 rounded">
                      <span className="text-[9px] text-purple-400 font-mono uppercase block font-bold">User Baseline Agent</span>
                      <p className="mt-0.5 text-[10.5px] leading-relaxed">{selectedLog.userProfilerLogs || 'User Profiler Agent: Checked user access patterns. Baseline normal.'}</p>
                    </div>
                    <div className="bg-gray-900/40 p-2.5 border border-gray-800 rounded">
                      <span className="text-[9px] text-blue-400 font-mono uppercase block font-bold">Device Telemetry Agent</span>
                      <p className="mt-0.5 text-[10.5px] leading-relaxed">{selectedLog.deviceProfilerLogs || 'Device Telemetry Agent: Audited host status. Baseline normal.'}</p>
                    </div>
                    <div className="bg-gray-900/40 p-2.5 border border-gray-800 rounded">
                      <span className="text-[9px] text-amber-400 font-mono uppercase block font-bold">Subnet Flow Agent</span>
                      <p className="mt-0.5 text-[10.5px] leading-relaxed">{selectedLog.networkProfilerLogs || 'Subnet Flow Agent: Audited traffic volume. Baseline normal.'}</p>
                    </div>
                  </div>
                </div>
              )}

              <div>
                <span className="text-[10px] text-gray-500 block uppercase font-mono">Telemetry Data Structure</span>
                <pre className="bg-[#0E1524] text-emerald-400 p-3 rounded border border-gray-800 overflow-x-auto text-[10px] font-mono max-h-[180px] whitespace-pre-wrap break-all mt-1">
                  {JSON.stringify(selectedLog.metadata || {}, null, 2)}
                </pre>
              </div>

              <div className="flex flex-wrap gap-4 border-t border-gray-800/60 pt-4 font-mono text-[10px] text-gray-500">
                <div className="min-w-[120px]">
                  <span>Source IP:</span>
                  <span className="text-gray-300 block break-all">{selectedLog.sourceIp}</span>
                </div>
                <div className="min-w-[120px]">
                  <span>Destination IP:</span>
                  <span className="text-gray-300 block break-all">{selectedLog.destinationIp}</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="py-32 text-center text-gray-500">
              <span className="text-xs block">Select a log from the queue to inspect raw security telemetry parameters.</span>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}

export default ThreatMonitor;
