import React from 'react';
import { Activity, Brain, FileText, BarChart3, Cpu, Server, X } from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab, healthStatus, mobileOpen, setMobileOpen }) {
  const isOnline = healthStatus?.status === 'online';

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Activity },
    { id: 'analysis', label: 'MRI Analysis', icon: Brain },
    { id: 'history', label: 'Scan History', icon: FileText },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'model', label: 'AI Model', icon: Cpu },
    { id: 'status', label: 'System Status', icon: Server },
  ];

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar Panel Container */}
      <aside
        className={`fixed top-0 left-0 bottom-0 w-64 bg-[#070d19]/95 backdrop-blur-xl border-r border-slate-800/80 z-50 flex flex-col justify-between transition-transform duration-300 ease-in-out ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-6 space-y-8">
          
          {/* Logo Area */}
          <div className="flex items-center justify-between">
            <div
              className="flex items-center space-x-3 cursor-pointer group"
              onClick={() => {
                setActiveTab('dashboard');
                setMobileOpen(false);
              }}
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 p-0.5 shadow-lg shadow-cyan-500/20 group-hover:scale-105 transition-transform">
                <div className="w-full h-full bg-[#070d19] rounded-[10px] flex items-center justify-center">
                  <Brain className="w-5 h-5 text-cyan-400" />
                </div>
              </div>
              <div>
                <h1 className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-white via-slate-100 to-cyan-400 bg-clip-text text-transparent">
                  BrainScan AI
                </h1>
                <span className="text-[10px] font-bold tracking-widest text-cyan-400/80 code-font uppercase">
                  MEDICAL INTELLIGENCE
                </span>
              </div>
            </div>

            {/* Mobile Close Button */}
            <button
              onClick={() => setMobileOpen(false)}
              className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileOpen(false);
                  }}
                  className={`w-full flex items-center space-x-3 px-3.5 py-3 rounded-xl text-xs font-semibold transition-all duration-200 ${
                    isActive
                      ? 'bg-gradient-to-r from-cyan-500/20 to-blue-500/10 text-cyan-300 border border-cyan-500/30 shadow-md shadow-cyan-500/10'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                  }`}
                >
                  <Icon className={`w-4 h-4 transition-colors ${isActive ? 'text-cyan-400' : 'text-slate-500'}`} />
                  <span>{item.label}</span>
                  {isActive && <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 ml-auto shadow-sm shadow-cyan-400" />}
                </button>
              );
            })}
          </nav>

        </div>

        {/* Bottom AI Engine Status Widget */}
        <div className="p-4 m-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-slate-300 code-font text-[11px]">AI ENGINE</span>
            <div className="flex items-center space-x-1.5 text-[11px] code-font font-semibold text-emerald-400">
              <div className={isOnline ? 'pulse-dot' : 'w-2 h-2 rounded-full bg-rose-500'} />
              <span>{isOnline ? 'ONLINE' : 'OFFLINE'}</span>
            </div>
          </div>
          <p className="text-[10px] text-slate-500 code-font">ResNet18 • PyTorch CPU Engine</p>
        </div>

      </aside>
    </>
  );
}
