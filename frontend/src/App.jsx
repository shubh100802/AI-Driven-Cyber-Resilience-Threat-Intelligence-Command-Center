import React, { useState, useEffect } from 'react';
import { 
  Shield, 
  Activity, 
  Server, 
  AlertOctagon, 
  FileText,
  Play,
  LogOut,
  Menu,
  X,
  Lock,
  MessageSquare
} from 'lucide-react';

// Import Screens (to be implemented next)
import Dashboard from './pages/Dashboard';
import ThreatMonitor from './pages/ThreatMonitor';
import AssetRisk from './pages/AssetRisk';
import Vulnerability from './pages/Vulnerability';
import SOAROrchestration from './pages/SOAROrchestration';
import Copilot from './pages/Copilot';
import Reports from './pages/Reports';
import Login from './components/Login';
import Logout from './components/Logout';

function App() {
  const [authState, setAuthState] = useState(() => {
    const saved = localStorage.getItem('sentinel_auth_state');
    if (saved && (saved === 'authenticated' || saved === 'login' || saved === 'logout')) {
      return saved;
    }
    return 'login';
  });
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [assets, setAssets] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [logs, setLogs] = useState([]);
  const [vulnerabilities, setVulnerabilities] = useState([]);
  const [isSimulating, setIsSimulating] = useState(false);
  const [wsStatus, setWsStatus] = useState('Disconnected');

  // Fetch initial system state
  const fetchInitialData = async () => {
    try {
      const [assetsRes, incidentsRes, logsRes, vulnsRes] = await Promise.all([
        fetch('/api/assets'),
        fetch('/api/incidents'),
        fetch('/api/logs'),
        fetch('/api/vulnerabilities')
      ]);

      const assetsData = await assetsRes.json();
      const incidentsData = await incidentsRes.json();
      const logsData = await logsRes.json();
      const vulnsData = await vulnsRes.json();

      setAssets(assetsData);
      setIncidents(incidentsData);
      setLogs(logsData);
      setVulnerabilities(vulnsData);
    } catch (error) {
      console.error('Error loading SentinelAI state:', error);
    }
  };

  useEffect(() => {
    fetchInitialData();

    // Establish WebSocket Connection
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.hostname}:5000`;
    console.log(`Connecting to WebSocket at: ${wsUrl}`);
    const ws = new WebSocket(wsUrl);

    ws.onopen = () => {
      setWsStatus('Connected');
      console.log('SentinelAI Security Stream open.');
    };

    ws.onclose = () => {
      setWsStatus('Disconnected');
      console.log('SentinelAI Security Stream closed.');
    };

    ws.onmessage = (event) => {
      const message = JSON.parse(event.data);
      console.log('WS Message received:', message);

      if (message.type === 'NEW_LOG') {
        setLogs(prev => [message.data, ...prev].slice(0, 100));
      } 
      else if (message.type === 'NEW_INCIDENT') {
        setIncidents(prev => [message.data, ...prev]);
        // Auto-navigate to incidents screen on threat discovery
        setActiveTab('incidents');
      } 
      else if (message.type === 'INCIDENT_CONTAINED') {
        setIncidents(prev => prev.map(inc => inc._id === message.data._id ? message.data : inc));
      } 
      else if (message.type === 'ASSET_UPDATE') {
        setAssets(prev => prev.map(ass => ass._id === message.data._id ? message.data : ass));
      } 
      else if (message.type === 'VULNERABILITY_UPDATE') {
        // Bulk update vulnerability list
        setVulnerabilities(message.data);
      }
    };

    return () => ws.close();
  }, []);

  useEffect(() => {
    localStorage.setItem('sentinel_auth_state', authState);
  }, [authState]);

  // Trigger cyberattack simulation flow
  const triggerSimulation = async () => {
    setIsSimulating(true);
    try {
      const res = await fetch('/api/logs/simulate', { method: 'POST' });
      if (res.ok) {
        console.log('Simulation logs successfully generated.');
      }
    } catch (err) {
      console.error('Error triggering demo simulation:', err);
    } finally {
      setTimeout(() => setIsSimulating(false), 2000);
    }
  };

  const handleTabClick = (tab) => {
    setActiveTab(tab);
    setIsMobileMenuOpen(false);
  };

  // Calculate high-level metrics
  const activeAlertsCount = incidents.filter(i => i.status !== 'Resolved').length;
  const compromisedCount = assets.filter(a => a.status === 'Compromised').length;
  
  // Calculate average network risk index based on asset scores
  const systemRiskIndex = assets.length 
    ? Math.round(assets.reduce((sum, a) => sum + a.riskScore, 0) / assets.length)
    : 0;

  if (authState === 'login') {
    return <Login onLogin={() => setAuthState('authenticated')} />;
  }

  if (authState === 'logout') {
    return <Logout onReturn={() => setAuthState('login')} />;
  }

  return (
    <div className="flex h-screen bg-darkBg text-gray-200 overflow-hidden font-sans relative">
      
      {/* Mobile Sidebar Overlay Backdrop */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/60 z-40 lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar Navigation */}
      <aside className={`fixed inset-y-0 left-0 z-50 bg-cardBg border-r border-gray-800 flex flex-col justify-between transition-all duration-300 ease-in-out lg:static lg:translate-x-0 ${
        isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
      } ${
        isSidebarCollapsed ? 'lg:w-20' : 'lg:w-64'
      } w-64`}>
        <div>
          {/* Logo Brand Header */}
          <div className="flex items-center justify-between px-6 py-5 border-b border-gray-800">
            <div className="flex items-center gap-3">
              <div className="bg-blue-600/20 p-2 rounded-lg border border-blue-500/30 flex-shrink-0">
                <Shield className="w-6 h-6 text-blue-400" />
              </div>
              {!isSidebarCollapsed && (
                <div className="transition-all duration-300">
                  <h1 className="font-bold text-lg tracking-wider text-white">SENTINEL AI</h1>
                  <span className="text-xs text-blue-400 font-mono">CNI Resilience SOC</span>
                </div>
              )}
            </div>
            
            {/* Collapse toggle button for Desktop */}
            <button
              onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
              className="hidden lg:block p-1 rounded hover:bg-gray-800 text-gray-500 hover:text-gray-300 transition-colors"
            >
              <Menu className="w-4 h-4" />
            </button>

            {/* Close button for Mobile Menu */}
            <button
              onClick={() => setIsMobileMenuOpen(false)}
              className="lg:hidden p-1 rounded hover:bg-gray-800 text-gray-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="mt-6 px-4 space-y-1">
            <button
              onClick={() => handleTabClick('dashboard')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'dashboard'
                  ? 'bg-blue-600/10 text-blue-400 border-l-4 border-blue-500'
                  : 'text-gray-400 hover:bg-gray-800/50 hover:text-gray-200'
              } ${isSidebarCollapsed ? 'lg:justify-center lg:px-0 lg:border-l-0 lg:border-b-2' : ''}`}
              title="SOC Dashboard"
            >
              <Activity className="w-4 h-4" />
              {!isSidebarCollapsed && <span>SOC Dashboard</span>}
            </button>

            <button
              onClick={() => handleTabClick('threats')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'threats'
                  ? 'bg-blue-600/10 text-blue-400 border-l-4 border-blue-500'
                  : 'text-gray-400 hover:bg-gray-800/50 hover:text-gray-200'
              } ${isSidebarCollapsed ? 'lg:justify-center lg:px-0 lg:border-l-0 lg:border-b-2' : ''}`}
              title="Threat Monitor"
            >
              <Activity className="w-4 h-4 text-emerald-400 animate-pulse" />
              {!isSidebarCollapsed && <span>Threat Monitor</span>}
            </button>

            <button
              onClick={() => handleTabClick('assets')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'assets'
                  ? 'bg-blue-600/10 text-blue-400 border-l-4 border-blue-500'
                  : 'text-gray-400 hover:bg-gray-800/50 hover:text-gray-200'
              } ${isSidebarCollapsed ? 'lg:justify-center lg:px-0 lg:border-l-0 lg:border-b-2' : ''}`}
              title="Asset Risk Grid"
            >
              <Server className="w-4 h-4" />
              {!isSidebarCollapsed && <span>Asset Risk Grid</span>}
            </button>

            <button
              onClick={() => handleTabClick('vulnerabilities')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'vulnerabilities'
                  ? 'bg-blue-600/10 text-blue-400 border-l-4 border-blue-500'
                  : 'text-gray-400 hover:bg-gray-800/50 hover:text-gray-200'
              } ${isSidebarCollapsed ? 'lg:justify-center lg:px-0 lg:border-l-0 lg:border-b-2' : ''}`}
              title="Vulnerability Matrix"
            >
              <Lock className="w-4 h-4" />
              {!isSidebarCollapsed && <span>Vulnerability Matrix</span>}
            </button>

            <button
              onClick={() => handleTabClick('incidents')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'incidents'
                  ? 'bg-blue-600/10 text-blue-400 border-l-4 border-blue-500'
                  : 'text-gray-400 hover:bg-gray-800/50 hover:text-gray-200'
              } ${isSidebarCollapsed ? 'lg:justify-center lg:px-0 lg:border-l-0 lg:border-b-2' : ''}`}
              title="Incident Response"
            >
              <AlertOctagon className="w-4 h-4" />
              {!isSidebarCollapsed && (
                <div className="flex justify-between items-center w-full">
                  <span>Incident Response</span>
                  {activeAlertsCount > 0 && (
                    <span className="bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full animate-bounce">
                      {activeAlertsCount}
                    </span>
                  )}
                </div>
              )}
            </button>

            <button
              onClick={() => handleTabClick('copilot')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'copilot'
                  ? 'bg-blue-600/10 text-blue-400 border-l-4 border-blue-500'
                  : 'text-gray-400 hover:bg-gray-800/50 hover:text-gray-200'
              } ${isSidebarCollapsed ? 'lg:justify-center lg:px-0 lg:border-l-0 lg:border-b-2' : ''}`}
              title="Security Copilot"
            >
              <MessageSquare className="w-4 h-4" />
              {!isSidebarCollapsed && <span>Security Copilot</span>}
            </button>

            <button
              onClick={() => handleTabClick('reports')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'reports'
                  ? 'bg-blue-600/10 text-blue-400 border-l-4 border-blue-500'
                  : 'text-gray-400 hover:bg-gray-800/50 hover:text-gray-200'
              } ${isSidebarCollapsed ? 'lg:justify-center lg:px-0 lg:border-l-0 lg:border-b-2' : ''}`}
              title="Audit Reports"
            >
              <FileText className="w-4 h-4" />
              {!isSidebarCollapsed && <span>Audit Reports</span>}
            </button>

            <button
              onClick={() => setAuthState('logout')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-red-400 hover:bg-red-500/10 hover:text-red-300 border border-red-950/20 transition-all mt-6 ${
                isSidebarCollapsed ? 'lg:justify-center lg:px-0' : ''
              }`}
              title="Terminate Session"
            >
              <LogOut className="w-4 h-4" />
              {!isSidebarCollapsed && <span>Terminate Session</span>}
            </button>
          </nav>
        </div>

        {/* Global Agent Connectivity Status */}
        <div className="p-4 border-t border-gray-800 bg-[#0E1524]">
          <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
            {!isSidebarCollapsed && <span>WebSocket Pipeline:</span>}
            <span className={`font-semibold ${wsStatus === 'Connected' ? 'text-emerald-400' : 'text-red-400'}`}>
              {wsStatus === 'Connected' ? (isSidebarCollapsed ? 'WS' : 'Connected') : (isSidebarCollapsed ? 'DISC' : 'Disconnected')}
            </span>
          </div>
          {!isSidebarCollapsed && (
            <div className="flex items-center justify-between text-xs text-gray-500">
              <span>Critical Assets:</span>
              <span className="text-gray-300 font-mono">
                {assets.filter(a => a.importance === 'Critical').length} nodes
              </span>
            </div>
          )}
        </div>
      </aside>

      {/* Main View Area */}
      <main className="flex-1 flex flex-col overflow-hidden">
        
        {/* Top bar header */}
        <header className="h-16 bg-cardBg border-b border-gray-800 flex items-center justify-between px-4 sm:px-8 z-10">
          <div className="flex items-center gap-4 sm:gap-6">
            {/* Mobile Hamburger toggle button */}
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg bg-gray-900 border border-gray-800 text-gray-400 hover:text-white"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="text-xs sm:text-sm font-medium text-gray-400 hidden md:block">
              Active Environment: <span className="text-white font-semibold">CBSE-Infrastructure-GovNet</span>
            </div>
            
            {/* Live Indicator Metrics */}
            <div className="flex items-center gap-2 px-3 py-1 bg-red-500/10 border border-red-500/20 rounded-full text-[10px] sm:text-xs text-red-400">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-ping"></span>
              <span>{compromisedCount} <span className="hidden sm:inline">Compromised</span> Nodes</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* System Risk Score Indicator */}
            <div className="flex items-center gap-3 bg-gray-900 px-4 py-1.5 rounded-lg border border-gray-800">
              <span className="text-xs text-gray-400 font-mono">System Risk:</span>
              <span className={`text-sm font-bold font-mono ${
                systemRiskIndex >= 70 ? 'text-red-500' : systemRiskIndex >= 40 ? 'text-amber-500' : 'text-emerald-400'
              }`}>
                {systemRiskIndex}%
              </span>
            </div>

            {/* Simulated attack button (Judge Showcase) */}
            <button
              onClick={triggerSimulation}
              disabled={isSimulating}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-sm font-bold transition-all shadow-lg ${
                isSimulating 
                  ? 'bg-gray-800 text-gray-600 cursor-not-allowed border border-gray-700'
                  : 'bg-red-600 hover:bg-red-500 text-white border border-red-500 glow-red'
              }`}
            >
              <Play className="w-4 h-4 fill-current" />
              <span>{isSimulating ? 'Injecting Log Payload...' : 'Simulate Cyberattack'}</span>
            </button>
          </div>
        </header>

        {/* Dynamic Screen Tabs */}
        <div className="flex-1 overflow-y-auto bg-darkBg p-8">
          {activeTab === 'dashboard' && (
            <Dashboard 
              assets={assets} 
              incidents={incidents} 
              logs={logs} 
              riskIndex={systemRiskIndex} 
            />
          )}
          {activeTab === 'threats' && (
            <ThreatMonitor 
              logs={logs} 
            />
          )}
          {activeTab === 'assets' && (
            <AssetRisk 
              assets={assets} 
              onScan={fetchInitialData} 
            />
          )}
          {activeTab === 'vulnerabilities' && (
            <Vulnerability 
              vulnerabilities={vulnerabilities} 
              onPrioritize={fetchInitialData} 
            />
          )}
          {activeTab === 'incidents' && (
            <SOAROrchestration 
              incidents={incidents} 
              onAction={fetchInitialData} 
            />
          )}
          {activeTab === 'copilot' && (
            <Copilot />
          )}
          {activeTab === 'reports' && (
            <Reports 
              assets={assets}
              incidents={incidents}
            />
          )}
        </div>
      </main>

      {/* Simulation Telemetry Ingestion Loader Overlay */}
      {isSimulating && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#0E1524] border border-red-500/40 rounded-xl p-4 shadow-2xl flex items-center gap-3 animate-pulse max-w-sm">
          <Activity className="w-5 h-5 text-red-500 animate-spin" />
          <div className="text-xs">
            <span className="text-red-400 font-mono font-bold uppercase block text-[10px]">Ingestion Pipeline Active</span>
            <span className="text-gray-300 font-sans mt-0.5 block leading-normal">
              Ingesting raw SNORT/Syslog telemetry logs via Security Gateway...
            </span>
          </div>
        </div>
      )}

    </div>
  );
}

export default App;
