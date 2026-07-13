import React, { useState } from 'react';
import { Shield, Lock, User, Terminal, AlertTriangle } from 'lucide-react';

function Login({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isError, setIsError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!username || !password) {
      setIsError(true);
      return;
    }

    setIsLoading(true);
    setIsError(false);

    // Simulate authenticating for 1.2s for realistic presentation feel
    setTimeout(() => {
      setIsLoading(false);
      onLogin();
    }, 1200);
  };

  const handleDemoFill = () => {
    setUsername('analyst_01@cni.gov.in');
    setPassword('••••••••••••');
    setIsError(false);
  };

  return (
    <div className="min-h-screen bg-darkBg flex items-center justify-center p-4 font-sans relative overflow-hidden">
      
      {/* Background Matrix/Grid Overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#151D30_1px,transparent_1px),linear-gradient(to_bottom,#151D30_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-20 pointer-events-none"></div>

      {/* Glow Ambient Lights */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-emerald-600/5 rounded-full blur-3xl pointer-events-none"></div>

      <div className="w-full max-w-md bg-cardBg border border-gray-800 rounded-2xl shadow-2xl overflow-hidden z-10 transition-all duration-300">
        
        {/* Brand Banner */}
        <div className="bg-[#0E1524] border-b border-gray-800 p-6 text-center relative">
          <div className="flex justify-center mb-3">
            <div className="bg-blue-600/20 p-3 rounded-2xl border border-blue-500/30 glow-blue">
              <Shield className="w-8 h-8 text-blue-400" />
            </div>
          </div>
          <h2 className="text-xl font-bold text-white tracking-wider uppercase font-mono">SENTINELAI SECURE GATEWAY</h2>
          <span className="text-[10px] text-blue-500 font-mono tracking-widest font-bold block mt-1 uppercase">
            GovNet CNI Infrastructure Access
          </span>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          
          {isError && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-lg text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" />
              <span>Please enter both username and password credentials.</span>
            </div>
          )}

          {/* Username */}
          <div className="space-y-1.5">
            <label className="text-[10px] text-gray-500 font-mono uppercase font-bold tracking-wider block">SOC Identity (Email)</label>
            <div className="relative">
              <input
                type="text"
                placeholder="analyst@cni.gov.in"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                disabled={isLoading}
                className="w-full bg-gray-950 border border-gray-800 rounded-lg pl-10 pr-4 py-2.5 text-xs text-gray-200 placeholder-gray-600 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              />
              <User className="w-4 h-4 text-gray-600 absolute left-3.5 top-3" />
            </div>
          </div>

          {/* Password */}
          <div className="space-y-1.5">
            <label className="text-[10px] text-gray-500 font-mono uppercase font-bold tracking-wider block">Security Token Passcode</label>
            <div className="relative">
              <input
                type="password"
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
                className="w-full bg-gray-950 border border-gray-800 rounded-lg pl-10 pr-4 py-2.5 text-xs text-gray-200 placeholder-gray-600 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              />
              <Lock className="w-4 h-4 text-gray-600 absolute left-3.5 top-3" />
            </div>
          </div>

          {/* Action buttons */}
          <div className="space-y-3 pt-2">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 bg-blue-600 border border-blue-500 hover:bg-blue-500 text-white font-bold py-2.5 rounded-lg text-xs transition-all shadow-lg hover:shadow-blue-500/20"
            >
              {isLoading ? (
                <>
                  <Terminal className="w-4 h-4 animate-spin text-white" />
                  <span>Verifying security clearance...</span>
                </>
              ) : (
                <span>Access CNI Command Center</span>
              )}
            </button>

            <button
              type="button"
              onClick={handleDemoFill}
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 bg-gray-950 border border-gray-800 hover:border-gray-700 text-gray-400 hover:text-gray-300 font-semibold py-2.5 rounded-lg text-xs transition-all font-mono"
            >
              <span>Quick Demo Access (Auto-Fill)</span>
            </button>
          </div>
        </form>

        {/* Warning legal note */}
        <div className="bg-[#0E1524] px-8 py-4 border-t border-gray-800 text-[9px] text-gray-600 leading-relaxed font-sans text-center flex gap-2.5 items-start">
          <AlertTriangle className="w-4 h-4 text-gray-600 flex-shrink-0 mt-0.5" />
          <p className="text-left font-mono">
            <strong>CNI POLICY WARNING:</strong> Access is restricted to authorized National Cyber Response Center (CERT-In) operators. Transactions and activity logs are continuously audited.
          </p>
        </div>

      </div>

    </div>
  );
}

export default Login;
