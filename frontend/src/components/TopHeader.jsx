import React from 'react';
import { Menu, Activity, ShieldCheck } from 'lucide-react';

export default function TopHeader({ healthStatus, onOpenMobileSidebar }) {
  const isOnline = healthStatus?.status === 'online';

  return (
    <header className="sticky top-0 z-30 bg-[#070d19]/80 backdrop-blur-md border-b border-slate-800/80 px-4 sm:px-6 py-3.5 flex items-center justify-between">
      
      {/* Left: Mobile Menu Toggle & Title */}
      <div className="flex items-center space-x-3">
        <button
          onClick={onOpenMobileSidebar}
          className="lg:hidden p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div>
          <div className="flex items-center space-x-2">
            <span className="font-bold text-sm text-slate-200">BrainScan AI</span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-cyan-950/80 border border-cyan-500/30 text-cyan-400 code-font">
              AI-ASSISTED MEDICAL IMAGING
            </span>
          </div>
        </div>
      </div>

      {/* Right: Engine Status & Version */}
      <div className="flex items-center space-x-3">
        <div className={`flex items-center space-x-2 px-3 py-1 rounded-full border text-xs font-semibold code-font ${
          isOnline
            ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-400'
            : 'bg-rose-950/40 border-rose-500/30 text-rose-400'
        }`}>
          <div className={isOnline ? 'pulse-dot' : 'w-2 h-2 rounded-full bg-rose-500'} />
          <span>{isOnline ? 'AI ENGINE ONLINE' : 'ENGINE OFFLINE'}</span>
        </div>

        <span className="text-xs text-slate-500 code-font hidden sm:inline-block">v1.0.0</span>
      </div>

    </header>
  );
}
