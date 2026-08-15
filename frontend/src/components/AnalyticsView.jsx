import React, { useState, useEffect } from 'react';
import { BarChart3, Activity, ShieldCheck, AlertOctagon, Clock, Zap, RefreshCw } from 'lucide-react';
import { fetchAnalytics } from '../api/client';

export default function AnalyticsView() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadAnalytics = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAnalytics();
      setAnalytics(data);
    } catch (err) {
      setError(err.message || 'Failed to load system analytics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="glass-panel p-12 rounded-2xl text-center space-y-3">
        <div className="spinner mx-auto" />
        <p className="text-xs text-slate-400 code-font">Computing real-time model analytics from SQLite database...</p>
      </div>
    );
  }

  if (error || !analytics) {
    return (
      <div className="glass-panel p-8 rounded-2xl text-center text-rose-400 text-xs code-font">
        {error || 'No analytics data available.'}
      </div>
    );
  }

  const {
    total_scans,
    successful_scans,
    rejected_scans,
    class_distribution,
    avg_inference_time_ms,
    avg_confidence
  } = analytics;

  const hasData = total_scans > 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center space-x-2">
            <BarChart3 className="w-6 h-6 text-cyan-400" />
            <span>AI Model & System Performance Analytics</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Aggregated real-time metrics calculated strictly from stored analysis records.
          </p>
        </div>

        <button
          onClick={loadAnalytics}
          className="flex items-center space-x-2 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-slate-700"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Analytics</span>
        </button>
      </div>

      {!hasData ? (
        <div className="glass-panel p-12 rounded-2xl border border-slate-800 text-center space-y-3">
          <Activity className="w-10 h-10 mx-auto text-slate-600" />
          <h3 className="text-base font-bold text-slate-300">No analysis data available yet.</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Upload and execute MRI scans to automatically populate live model performance telemetry and class distribution statistics.
          </p>
        </div>
      ) : (
        <>
          {/* Top Metric Cards */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            
            <div className="glass-card p-4 rounded-xl space-y-1">
              <span className="text-[11px] text-slate-400 font-semibold uppercase code-font">Total Scans</span>
              <p className="text-2xl font-extrabold text-slate-100 code-font">{total_scans}</p>
            </div>

            <div className="glass-card p-4 rounded-xl space-y-1">
              <span className="text-[11px] text-slate-400 font-semibold uppercase code-font">Successful</span>
              <p className="text-2xl font-extrabold text-emerald-400 code-font">{successful_scans}</p>
            </div>

            <div className="glass-card p-4 rounded-xl space-y-1">
              <span className="text-[11px] text-slate-400 font-semibold uppercase code-font">Rejected Scans</span>
              <p className="text-2xl font-extrabold text-rose-400 code-font">{rejected_scans}</p>
            </div>

            <div className="glass-card p-4 rounded-xl space-y-1">
              <span className="text-[11px] text-slate-400 font-semibold uppercase code-font">Avg Latency</span>
              <p className="text-2xl font-extrabold text-cyan-400 code-font">{avg_inference_time_ms} ms</p>
            </div>

            <div className="glass-card p-4 rounded-xl space-y-1 col-span-2 md:col-span-1">
              <span className="text-[11px] text-slate-400 font-semibold uppercase code-font">Avg Confidence</span>
              <p className="text-2xl font-extrabold text-blue-400 code-font">{(avg_confidence * 100).toFixed(1)}%</p>
            </div>

          </div>

          {/* Classification Distribution Chart */}
          <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
            <h3 className="text-base font-bold text-slate-100 flex items-center space-x-2">
              <Zap className="w-5 h-5 text-cyan-400" />
              <span>Classification Distribution Breakdown</span>
            </h3>

            <div className="space-y-4 pt-2">
              {Object.entries(class_distribution || {}).map(([clsName, count]) => {
                const maxCount = Math.max(...Object.values(class_distribution), 1);
                const pct = ((count / maxCount) * 100).toFixed(0);

                return (
                  <div key={clsName} className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="font-semibold text-slate-300">{clsName}</span>
                      <span className="code-font text-cyan-400 font-bold">{count} scan(s)</span>
                    </div>
                    <div className="w-full h-3 rounded-full bg-slate-950 border border-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
