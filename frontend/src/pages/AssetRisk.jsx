import React, { useState } from 'react';
import { 
  Server, 
  RefreshCw, 
  ShieldCheck, 
  AlertTriangle, 
  Activity, 
  HelpCircle,
  HardDrive
} from 'lucide-react';

function AssetRisk({ assets, onScan }) {
  const [isScanning, setIsScanning] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState(null);

  const triggerAuditScan = async () => {
    setIsScanning(true);
    // Simulate audit scanning for 1.5s
    setTimeout(async () => {
      await onScan();
      setIsScanning(false);
    }, 1500);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Title */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-wide">CNI Asset & Inventory Registry</h2>
          <p className="text-sm text-gray-400 mt-1">Status of critical IT servers and OT hardware nodes across CBSE.</p>
        </div>
        
        <button
          onClick={triggerAuditScan}
          disabled={isScanning}
          className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-bold font-mono transition-all border shadow-lg ${
            isScanning 
              ? 'bg-gray-800 border-gray-700 text-gray-500 cursor-not-allowed'
              : 'bg-blue-600 border-blue-500 hover:bg-blue-500 text-white hover:shadow-blue-500/20'
          }`}
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isScanning ? 'animate-spin' : ''}`} />
          <span>{isScanning ? 'Scanning Network...' : 'Audit CNI Inventory'}</span>
        </button>
      </div>

      {/* Main Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Columns: Asset Grid */}
        <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-6">
          {assets.map(asset => (
            <div
              key={asset._id}
              onClick={() => setSelectedAsset(asset)}
              className={`bg-cardBg border rounded-xl p-5 shadow-xl cursor-pointer hover:border-gray-700 transition-all ${
                selectedAsset?._id === asset._id ? 'border-blue-500 ring-1 ring-blue-500' : 'border-gray-800'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className={`p-2.5 rounded-lg flex-shrink-0 ${
                  asset.status === 'Compromised' 
                    ? 'bg-red-500/10 text-red-400 border border-red-500/20' 
                    : asset.status === 'Vulnerable' 
                    ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' 
                    : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                }`}>
                  {asset.category === 'OT' ? <HardDrive className="w-5 h-5" /> : <Server className="w-5 h-5" />}
                </div>

                <span className={`px-2 py-0.5 rounded text-[9px] uppercase tracking-wider font-mono font-bold whitespace-nowrap ${
                  asset.importance === 'Critical' 
                    ? 'bg-red-500/20 text-red-400 border border-red-500/20' 
                    : asset.importance === 'High' 
                    ? 'bg-amber-500/20 text-amber-400 border border-amber-500/20' 
                    : 'bg-blue-500/20 text-blue-400 border border-blue-500/20'
                }`}>
                  {asset.importance} Asset
                </span>
              </div>

              <div className="mt-4">
                <h3 className="font-bold text-sm text-white truncate" title={asset.name}>{asset.name.split(' (')[0]}</h3>
                <span className="text-xs text-gray-500 font-mono mt-0.5 block break-all">{asset.ipAddress}</span>
              </div>

              {/* Status Meter */}
              <div className="mt-5 pt-4 border-t border-gray-800 flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-1.5 text-xs text-gray-400">
                  <Activity className="w-3.5 h-3.5 text-gray-600" />
                  <span>Risk:</span>
                  <span className={`font-mono font-bold ${
                    asset.riskScore >= 70 ? 'text-red-500' : asset.riskScore >= 40 ? 'text-amber-500' : 'text-emerald-400'
                  }`}>{asset.riskScore}%</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className={`w-2 h-2 rounded-full ${
                    asset.status === 'Compromised' 
                      ? 'bg-red-500 animate-ping' 
                      : asset.status === 'Vulnerable' 
                      ? 'bg-amber-500' 
                      : 'bg-emerald-500'
                  }`}></span>
                  <span className="text-[10px] text-gray-400 font-mono font-bold uppercase">{asset.status}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Right Column: Asset Deep-Dive */}
        <div className="bg-cardBg border border-gray-800 rounded-xl p-6 shadow-xl h-fit">
          <div className="flex items-center gap-2 mb-4 pb-4 border-b border-gray-800/60">
            <HelpCircle className="w-4 h-4 text-blue-400" />
            <h3 className="text-sm font-bold text-white uppercase font-mono">Asset Inspector</h3>
          </div>

          {selectedAsset ? (
            <div className="space-y-4 text-xs">
              <div>
                <span className="text-[10px] text-gray-500 block uppercase font-mono">Full Name</span>
                <span className="text-sm font-bold text-white break-words block">{selectedAsset.name}</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <span className="text-[10px] text-gray-500 block uppercase font-mono">IP Address</span>
                  <span className="text-gray-300 font-mono break-all">{selectedAsset.ipAddress}</span>
                </div>
                <div>
                  <span className="text-[10px] text-gray-500 block uppercase font-mono">Category</span>
                  <span className="text-gray-300 font-mono break-words">{selectedAsset.category} Environment</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <span className="text-[10px] text-gray-500 block uppercase font-mono">Operating System</span>
                  <span className="text-gray-300 font-mono break-words">{selectedAsset.operatingSystem}</span>
                </div>
                <div>
                  <span className="text-[10px] text-gray-500 block uppercase font-mono">Last Scanned</span>
                  <span className="text-gray-300 font-mono break-words">{new Date(selectedAsset.lastScan).toLocaleString()}</span>
                </div>
              </div>

              <div className="border-t border-gray-800/60 pt-4">
                <span className="text-[10px] text-gray-500 block uppercase font-mono mb-2">Vulnerability Remediation Guidelines</span>
                {selectedAsset.status === 'Secure' ? (
                  <div className="flex items-center gap-2 text-emerald-400 bg-emerald-500/5 p-3 border border-emerald-500/10 rounded">
                    <ShieldCheck className="w-4 h-4 flex-shrink-0" />
                    <span className="break-words">No active patches needed. Host meets compliance benchmarks.</span>
                  </div>
                ) : (
                  <div className="flex items-start gap-2 text-amber-300 bg-amber-500/5 p-3 border border-amber-500/10 rounded leading-relaxed">
                    <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    <span className="break-words">Host running legacy software with critical CVE exposure. Prioritize RDP/SSH port restriction playbooks.</span>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="py-24 text-center text-gray-500">
              <span className="text-xs block">Select an asset from the inventory mapping to audit software and configurations.</span>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}

export default AssetRisk;
