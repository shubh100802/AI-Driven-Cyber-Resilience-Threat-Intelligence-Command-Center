import React from 'react';
import { ShieldAlert, LogIn, Clock, Lock } from 'lucide-react';

function Logout({ onReturn }) {
  return (
    <div className="min-h-screen bg-darkBg flex items-center justify-center p-4 font-sans relative overflow-hidden">
      
      {/* Background Matrix/Grid Overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#151D30_1px,transparent_1px),linear-gradient(to_bottom,#151D30_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-10 pointer-events-none"></div>

      <div className="w-full max-w-md bg-cardBg border border-gray-800 rounded-2xl shadow-2xl overflow-hidden z-10 p-8 text-center space-y-6">
        
        {/* Session Status Icon */}
        <div className="flex justify-center">
          <div className="bg-red-500/10 p-4 rounded-full border border-red-500/20 text-red-400">
            <Lock className="w-8 h-8" />
          </div>
        </div>

        {/* Header Text */}
        <div className="space-y-2">
          <h2 className="text-xl font-bold text-white tracking-wider uppercase font-mono">Session Terminated</h2>
          <span className="text-[10px] text-gray-500 font-mono tracking-widest block uppercase">
            GovNet Security Protocol Verification
          </span>
        </div>

        {/* Audit Details */}
        <div className="bg-[#0E1524] border border-gray-800 rounded-xl p-4 text-xs font-mono space-y-2.5 text-left">
          <div className="flex justify-between items-center text-gray-500">
            <span>SOC Analyst Identity:</span>
            <span className="text-gray-300">analyst_01@cni.gov.in</span>
          </div>
          <div className="flex justify-between items-center text-gray-500">
            <span>Session Status:</span>
            <span className="text-red-400 font-bold uppercase">Disconnected</span>
          </div>
          <div className="flex justify-between items-center text-gray-500">
            <span>WebSocket Tunnel:</span>
            <span className="text-gray-400">Closed (Code 1000)</span>
          </div>
        </div>

        {/* Informational Message */}
        <p className="text-xs text-gray-400 leading-relaxed font-sans px-2">
          Your command session has been closed successfully. To restart telemetry logs streams and security copilot interfaces, please authenticate through the gateway portal again.
        </p>

        {/* Action Button */}
        <button
          onClick={onReturn}
          className="w-full flex items-center justify-center gap-2 bg-blue-600 border border-blue-500 hover:bg-blue-500 text-white font-bold py-2.5 rounded-lg text-xs transition-all shadow-lg hover:shadow-blue-500/20"
        >
          <LogIn className="w-4 h-4" />
          <span>Return to Login Gateway</span>
        </button>

      </div>

    </div>
  );
}

export default Logout;
