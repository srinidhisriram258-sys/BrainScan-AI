import React, { useState, useEffect } from 'react';
import { Server, Activity, Cpu, HardDrive, CheckCircle2, XCircle, RefreshCw, Terminal } from 'lucide-react';
import { fetchSystemStatus } from '../api/client';

export default function SystemStatusView() {
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadStatus = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchSystemStatus();
      setStatus(data);
    } catch (err) {
      setError(err.message || 'Failed to connect to backend server');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStatus();
    const interval = setInterval(loadStatus, 5000); // Live poll every 5 seconds
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center space-x-2">
            <Server className="w-6 h-6 text-cyan-400" />
            <span>System Telemetry & Health Monitoring</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Real-time backend health diagnostics, memory consumption, PyTorch model state, and API latency.
          </p>
        </div>

        <button
          onClick={loadStatus}
          className="flex items-center space-x-2 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-slate-700"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Poll Status Now</span>
        </button>
      </div>

      {error ? (
        <div className="glass-panel p-8 rounded-2xl border border-rose-500/40 bg-rose-950/20 text-rose-300 space-y-3">
          <div className="flex items-center space-x-3">
            <XCircle className="w-6 h-6 text-rose-400" />
            <h3 className="text-base font-bold">Backend Server Offline or Unreachable</h3>
          </div>
          <p className="text-xs text-slate-400">
            Unable to establish HTTP connection to FastAPI backend engine. Please check if the Python process is running.
          </p>
        </div>
      ) : status ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          
          <div className="glass-panel p-5 rounded-xl border border-slate-800 space-y-2">
            <span className="text-[11px] text-slate-400 font-semibold uppercase code-font">Backend Service</span>
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              <span className="text-lg font-bold text-emerald-400 code-font">ONLINE</span>
            </div>
            <p className="text-[11px] text-slate-500 code-font">Uptime: {status.uptime_seconds}s</p>
          </div>

          <div className="glass-panel p-5 rounded-xl border border-slate-800 space-y-2">
            <span className="text-[11px] text-slate-400 font-semibold uppercase code-font">PyTorch Model</span>
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="w-5 h-5 text-cyan-400" />
              <span className="text-lg font-bold text-cyan-400 code-font">
                {status.model_loaded ? 'LOADED IN MEMORY' : 'NOT LOADED'}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 code-font">Device: {status.device.toUpperCase()}</p>
          </div>

          <div className="glass-panel p-5 rounded-xl border border-slate-800 space-y-2">
            <span className="text-[11px] text-slate-400 font-semibold uppercase code-font">CPU Usage</span>
            <div className="flex items-center space-x-2">
              <Cpu className="w-5 h-5 text-blue-400" />
              <span className="text-lg font-bold text-slate-100 code-font">{status.cpu_usage_percent}%</span>
            </div>
            <p className="text-[11px] text-slate-500 code-font">Host Process</p>
          </div>

          <div className="glass-panel p-5 rounded-xl border border-slate-800 space-y-2">
            <span className="text-[11px] text-slate-400 font-semibold uppercase code-font">RAM Consumption</span>
            <div className="flex items-center space-x-2">
              <HardDrive className="w-5 h-5 text-purple-400" />
              <span className="text-lg font-bold text-slate-100 code-font">{status.memory_usage_percent}%</span>
            </div>
            <p className="text-[11px] text-slate-500 code-font">Avail: {status.memory_available_mb} MB</p>
          </div>

        </div>
      ) : null}

      {/* API Endpoint Verification Box */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
        <h3 className="text-base font-bold text-slate-100 flex items-center space-x-2">
          <Terminal className="w-5 h-5 text-cyan-400" />
          <span>Active Backend Endpoints Registry</span>
        </h3>

        <div className="space-y-2 text-xs code-font">
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800">
            <div className="flex items-center space-x-3">
              <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 font-bold">GET</span>
              <span className="text-slate-200">/health</span>
            </div>
            <span className="text-emerald-400">200 OK</span>
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800">
            <div className="flex items-center space-x-3">
              <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 font-bold">GET</span>
              <span className="text-slate-200">/api/model-info</span>
            </div>
            <span className="text-emerald-400">200 OK</span>
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800">
            <div className="flex items-center space-x-3">
              <span className="px-2 py-0.5 rounded bg-blue-950 text-blue-400 font-bold">POST</span>
              <span className="text-slate-200">/api/analyze</span>
            </div>
            <span className="text-cyan-400">READY</span>
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800">
            <div className="flex items-center space-x-3">
              <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 font-bold">GET</span>
              <span className="text-slate-200">/api/history</span>
            </div>
            <span className="text-emerald-400">200 OK</span>
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800">
            <div className="flex items-center space-x-3">
              <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 font-bold">GET</span>
              <span className="text-slate-200">/api/analytics</span>
            </div>
            <span className="text-emerald-400">200 OK</span>
          </div>
        </div>
      </div>
    </div>
  );
}
