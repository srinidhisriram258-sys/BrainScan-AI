import React, { useState, useEffect } from 'react';
import { FileText, Search, Filter, Clock, Activity, CheckCircle2, XCircle, ChevronRight, RefreshCw } from 'lucide-react';
import { fetchHistory } from '../api/client';

export default function ScanHistory() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterClass, setFilterClass] = useState('ALL');
  const [selectedRecord, setSelectedRecord] = useState(null);

  const loadHistory = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchHistory(100);
      setHistory(data);
    } catch (err) {
      setError(err.message || 'Failed to load history');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const filteredHistory = history.filter((item) => {
    const matchesSearch =
      item.scan_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.filename.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesClass =
      filterClass === 'ALL' ||
      item.predicted_class.toUpperCase() === filterClass.toUpperCase();

    return matchesSearch && matchesClass;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center space-x-2">
            <FileText className="w-6 h-6 text-cyan-400" />
            <span>Anonymous Scan History Log</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Persisted history of AI screening scans with anonymous sequence tracking (No PII stored).
          </p>
        </div>

        <button
          onClick={loadHistory}
          disabled={loading}
          className="flex items-center space-x-2 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-all border border-slate-700"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh History</span>
        </button>
      </div>

      {/* Search & Filter Control Bar */}
      <div className="glass-panel p-4 rounded-xl border border-slate-800 flex flex-wrap items-center justify-between gap-4">
        {/* Search Bar */}
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search by Scan ID or Filename..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-10 pr-4 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500/50 code-font"
          />
        </div>

        {/* Filter Dropdown */}
        <div className="flex items-center space-x-2">
          <Filter className="w-4 h-4 text-slate-400" />
          <span className="text-xs text-slate-400 font-medium">Filter Class:</span>
          <select
            value={filterClass}
            onChange={(e) => setFilterClass(e.target.value)}
            className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-500/50"
          >
            <option value="ALL">All Classes</option>
            <option value="Glioma">Glioma</option>
            <option value="Meningioma">Meningioma</option>
            <option value="Pituitary Tumor">Pituitary Tumor</option>
            <option value="No Tumor">No Tumor</option>
            <option value="Inconclusive">Inconclusive</option>
            <option value="Non-MRI Image">Non-MRI / Rejected</option>
          </select>
        </div>
      </div>

      {/* History Table Container */}
      <div className="glass-panel rounded-2xl border border-slate-800 overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-400 space-y-3">
            <div className="spinner mx-auto" />
            <p className="text-xs code-font">Loading scan records from database...</p>
          </div>
        ) : error ? (
          <div className="p-8 text-center text-rose-400 text-xs code-font">
            {error}
          </div>
        ) : filteredHistory.length === 0 ? (
          <div className="p-12 text-center text-slate-500 text-xs space-y-2">
            <FileText className="w-8 h-8 mx-auto text-slate-600" />
            <p className="font-semibold text-slate-400">No analysis history data available yet.</p>
            <p className="text-slate-500">Run an AI scan on the MRI Analysis page to populate records.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900/80 border-b border-slate-800 text-slate-400 font-bold code-font">
                <tr>
                  <th className="py-3.5 px-4">Scan ID</th>
                  <th className="py-3.5 px-4">Timestamp</th>
                  <th className="py-3.5 px-4">Filename</th>
                  <th className="py-3.5 px-4">AI Prediction</th>
                  <th className="py-3.5 px-4">Confidence</th>
                  <th className="py-3.5 px-4">Latency</th>
                  <th className="py-3.5 px-4 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredHistory.map((item) => {
                  const isSuccess = item.status === 'SUCCESS';
                  return (
                    <tr key={item.scan_id} className="hover:bg-slate-900/50 transition-colors">
                      <td className="py-3.5 px-4 font-bold text-cyan-400 code-font">
                        {item.scan_id}
                      </td>
                      <td className="py-3.5 px-4 text-slate-400 code-font whitespace-nowrap">
                        {item.timestamp.replace('T', ' ').substring(0, 19)}
                      </td>
                      <td className="py-3.5 px-4 text-slate-300 font-medium max-w-[160px] truncate">
                        {item.filename}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-md text-[11px] font-semibold border ${
                          item.predicted_class === 'Glioma'
                            ? 'bg-rose-950/50 text-rose-300 border-rose-500/30'
                            : item.predicted_class === 'Meningioma'
                            ? 'bg-amber-950/50 text-amber-300 border-amber-500/30'
                            : item.predicted_class === 'Pituitary Tumor'
                            ? 'bg-purple-950/50 text-purple-300 border-purple-500/30'
                            : item.predicted_class === 'No Tumor'
                            ? 'bg-emerald-950/50 text-emerald-300 border-emerald-500/30'
                            : 'bg-slate-800 text-slate-400 border-slate-700'
                        }`}>
                          <span>{item.predicted_class}</span>
                        </span>
                      </td>
                      <td className="py-3.5 px-4 code-font text-slate-300">
                        {isSuccess ? `${(item.confidence * 100).toFixed(1)}%` : 'N/A'}
                      </td>
                      <td className="py-3.5 px-4 code-font text-slate-400 whitespace-nowrap">
                        {item.inference_time_ms} ms
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => setSelectedRecord(item)}
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-cyan-950/60 hover:text-cyan-400 text-slate-400 transition-colors"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Selected Record Modal */}
      {selectedRecord && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-panel p-6 rounded-2xl border border-slate-800 max-w-lg w-full space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-slate-100 code-font">Scan Detail Log: {selectedRecord.scan_id}</h3>
              <button
                onClick={() => setSelectedRecord(null)}
                className="text-slate-400 hover:text-slate-200 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between py-1 border-b border-slate-800/60">
                <span className="text-slate-400">Filename:</span>
                <span className="text-slate-200 code-font">{selectedRecord.filename}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800/60">
                <span className="text-slate-400">Timestamp:</span>
                <span className="text-slate-200 code-font">{selectedRecord.timestamp}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800/60">
                <span className="text-slate-400">Prediction:</span>
                <span className="text-cyan-400 font-bold">{selectedRecord.predicted_class}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800/60">
                <span className="text-slate-400">Confidence Score:</span>
                <span className="text-slate-200 code-font">{(selectedRecord.confidence * 100).toFixed(2)}%</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800/60">
                <span className="text-slate-400">Inference Latency:</span>
                <span className="text-slate-200 code-font">{selectedRecord.inference_time_ms} ms</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-400">Status:</span>
                <span className="text-emerald-400 font-bold code-font">{selectedRecord.status}</span>
              </div>

              {selectedRecord.probabilities && (
                <div className="pt-2">
                  <span className="text-slate-400 font-semibold block mb-2">Probability Distribution:</span>
                  <div className="space-y-1 bg-slate-950 p-3 rounded-xl border border-slate-800 code-font">
                    {Object.entries(selectedRecord.probabilities).map(([cls, prob]) => (
                      <div key={cls} className="flex justify-between">
                        <span className="text-slate-400">{cls}:</span>
                        <span className="text-cyan-300">{(prob * 100).toFixed(1)}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={() => setSelectedRecord(null)}
              className="w-full py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold mt-4"
            >
              Close Record
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
