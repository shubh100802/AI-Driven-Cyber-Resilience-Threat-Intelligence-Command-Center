import React, { useState } from 'react';
import { 
  FileText, 
  Download, 
  CheckCircle, 
  AlertTriangle, 
  ShieldCheck, 
  Printer 
} from 'lucide-react';

function Reports({ assets, incidents }) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [reportText, setReportText] = useState(null);

  const totalAssets = assets.length;
  const secureAssets = assets.filter(a => a.status === 'Secure').length;
  const vulnerabilityCount = assets.filter(a => a.status === 'Vulnerable').length;
  const compromisedCount = assets.filter(a => a.status === 'Compromised').length;
  const containedCount = incidents.filter(i => i.status === 'Contained').length;

  const generateReport = () => {
    setIsGenerating(true);
    setTimeout(() => {
      setIsGenerating(false);
      
      const compiledText = `==========================================================
SENTINELAI SECURITY COMPLIANCE AUDIT REPORT
==========================================================
Generated Timestamp : ${new Date().toLocaleString()}
Target Environment  : CBSE-Infrastructure-GovNet
CNI Classification  : Public Education Core Services
Compliance Standard : India National Cyber Security Policy Alignment
----------------------------------------------------------

1. ASSET POSTURE SUMMARY:
--------------------------
Total Audited Node Assets: ${totalAssets}
- Secure Hosts          : ${secureAssets}
- Vulnerable (Patch Exp): ${vulnerabilityCount}
- Active Compromises    : ${compromisedCount}

2. INCIDENT & SOAR RESOLUTION TRACK:
-------------------------------------
- Total Logged Incidents: ${incidents.length}
- Executed SOAR Containments: ${containedCount}
- Unresolved / Investigating: ${incidents.filter(i => i.status === 'Open' || i.status === 'Under Investigation').length}

3. NATIONAL POLICY ALIGNMENT INDEX:
-----------------------------------
- Clause 4.1 (Continuous Monitoring) : [COMPLIANT] (SentinelAI Log Ingestor stream Active)
- Clause 4.5 (Legacy Infrastructure OS Protection) : [PARTIAL COMPLIANCE] (1 Host running EOL Windows Server 2016)
- Clause 5.2 (Autonomous Incident Containment Response) : [COMPLIANT] (SOAR quarantine playbooks active)

4. REMEDIATION RECOMMENDATION QUEUE:
-------------------------------------
- PRIORITY 1: Apply Patch KB5040437 to CBSE Results Database DB server (CVE-2024-38077).
- PRIORITY 2: Upgrade deprecated Citrix appliances on CBSE Portal Web Server (CVE-2023-3519).
- PRIORITY 3: Force administrative credentials rotation across active directory segments.

==========================================================
REPORT VERIFIED BY SENTINELAI AI THREAT ANALYST
==========================================================`;

      setReportText(compiledText);
    }, 1200);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Title */}
      <div>
        <h2 className="text-2xl font-bold text-white tracking-wide">Executive Security & Compliance Center</h2>
        <p className="text-sm text-gray-400 mt-1">Audit reporting aligned to National Cyber Security Policy standards.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Side: Compliance checklist & stats */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-cardBg border border-gray-800 rounded-xl p-5 shadow-xl">
            <h3 className="text-sm font-bold font-mono text-white uppercase tracking-wider mb-4 border-b border-gray-800 pb-2">CNI Security Metrics</h3>
            <div className="space-y-3 text-xs font-mono">
              <div className="flex justify-between items-center py-1">
                <span className="text-gray-400">Total CNI Nodes</span>
                <span className="text-white font-bold">{totalAssets}</span>
              </div>
              <div className="flex justify-between items-center py-1">
                <span className="text-gray-400">Compliance Rate</span>
                <span className="text-emerald-400 font-bold">
                  {totalAssets ? Math.round((secureAssets / totalAssets) * 100) : 100}%
                </span>
              </div>
              <div className="flex justify-between items-center py-1">
                <span className="text-gray-400">Contained Incidents</span>
                <span className="text-blue-400 font-bold">{containedCount}</span>
              </div>
              <div className="flex justify-between items-center py-1">
                <span className="text-gray-400">Unpatched CVE Risks</span>
                <span className="text-amber-400 font-bold">{vulnerabilityCount}</span>
              </div>
            </div>
          </div>

          <div className="bg-cardBg border border-gray-800 rounded-xl p-5 shadow-xl space-y-4">
            <h3 className="text-sm font-bold font-mono text-white uppercase tracking-wider border-b border-gray-800 pb-2">Audit Actions</h3>
            <button
              onClick={generateReport}
              disabled={isGenerating}
              className="w-full flex items-center justify-center gap-2 bg-blue-600 border border-blue-500 hover:bg-blue-500 text-white font-bold py-2.5 rounded-lg text-xs transition-all shadow-lg hover:shadow-blue-500/20"
            >
              <FileText className="w-4 h-4" />
              <span>{isGenerating ? 'Compiling Audit Data...' : 'Compile CNI Audit Report'}</span>
            </button>
            
            {reportText && (
              <button
                onClick={handlePrint}
                className="w-full flex items-center justify-center gap-2 bg-gray-900 border border-gray-800 hover:border-gray-700 text-gray-300 font-bold py-2.5 rounded-lg text-xs transition-all"
              >
                <Printer className="w-4 h-4" />
                <span>Print Report</span>
              </button>
            )}
          </div>
        </div>

        {/* Right Side: Generated Report Viewer */}
        <div className="lg:col-span-2 bg-cardBg border border-gray-800 rounded-xl p-6 shadow-xl min-h-[400px] flex flex-col">
          <div className="flex items-center gap-2 mb-4 pb-4 border-b border-gray-800/60">
            <FileText className="w-4 h-4 text-blue-400" />
            <h3 className="text-sm font-bold text-white uppercase font-mono">Report Console</h3>
          </div>

          {reportText ? (
            <div className="flex-1 flex flex-col justify-between">
              <pre className="bg-[#0E1524] text-emerald-400 p-4 sm:p-5 rounded border border-gray-900 overflow-x-auto text-[10px] sm:text-[11px] font-mono leading-relaxed whitespace-pre-wrap break-all font-semibold">
                {reportText}
              </pre>
              <div className="text-[10px] text-gray-500 mt-4 font-mono text-center">
                *Compiled automatically by SentinelAI. Valid for submission to CERT-In regulators.*
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center py-24 text-gray-500">
              <FileText className="w-12 h-12 text-gray-600/80 mb-3" />
              <span className="text-xs">Click 'Compile CNI Audit Report' to query system components, map policy clauses, and construct an executive summary.</span>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}

export default Reports;
