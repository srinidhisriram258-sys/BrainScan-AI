import React, { useState, useEffect } from 'react';
import { Cpu, Layers, Database, ShieldAlert, CheckCircle2, Code } from 'lucide-react';
import { fetchModelInfo } from '../api/client';

export default function ModelInfoView() {
  const [info, setInfo] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchModelInfo()
      .then((data) => setInfo(data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="glass-panel p-12 rounded-2xl text-center space-y-3">
        <div className="spinner mx-auto" />
        <p className="text-xs text-slate-400 code-font">Loading model architecture parameters...</p>
      </div>
    );
  }

  if (!info) return null;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-100 flex items-center space-x-2">
          <Cpu className="w-6 h-6 text-cyan-400" />
          <span>Deep Learning Model Specifications</span>
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Technical specifications, dataset parameters, explainability pipeline, and research boundaries.
        </p>
      </div>

      {/* Grid of Key Specs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        
        <div className="glass-panel p-5 rounded-xl border border-slate-800 space-y-3">
          <div className="flex items-center space-x-2 text-cyan-400 text-sm font-bold">
            <Layers className="w-4 h-4" />
            <span>Architecture & Backbone</span>
          </div>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between py-1 border-b border-slate-800/80">
              <span className="text-slate-400">Model Name:</span>
              <span className="text-slate-200 font-semibold code-font">{info.model_name}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-800/80">
              <span className="text-slate-400">Backbone Architecture:</span>
              <span className="text-slate-200 font-semibold code-font">{info.architecture}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-800/80">
              <span className="text-slate-400">Input Dimension:</span>
              <span className="text-slate-200 font-semibold code-font">{info.input_resolution}</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-400">Framework:</span>
              <span className="text-slate-200 font-semibold code-font">PyTorch (torchvision)</span>
            </div>
          </div>
        </div>

        <div className="glass-panel p-5 rounded-xl border border-slate-800 space-y-3">
          <div className="flex items-center space-x-2 text-cyan-400 text-sm font-bold">
            <Database className="w-4 h-4" />
            <span>Dataset & Output Classes</span>
          </div>
          <div className="space-y-2 text-xs">
            <div className="py-1 border-b border-slate-800/80">
              <span className="text-slate-400 block mb-1">Supported Target Classes:</span>
              <div className="flex flex-wrap gap-1.5 mt-1">
                {info.supported_classes.map((cls) => (
                  <span key={cls} className="px-2.5 py-1 rounded-md bg-cyan-950/60 border border-cyan-500/30 text-cyan-300 font-semibold code-font">
                    {cls}
                  </span>
                ))}
              </div>
            </div>
            <div className="py-1">
              <span className="text-slate-400 block mb-1">Explainability Method:</span>
              <span className="text-slate-200 font-semibold code-font">{info.explainability_method}</span>
            </div>
          </div>
        </div>

      </div>

      {/* Model Limitations Card */}
      <div className="glass-panel p-6 rounded-2xl border border-amber-500/30 bg-amber-950/10 space-y-4">
        <div className="flex items-center space-x-2 text-amber-400 text-sm font-bold">
          <ShieldAlert className="w-5 h-5 shrink-0" />
          <span>Model Scope & Clinical Limitations</span>
        </div>

        <ul className="space-y-2.5 text-xs text-slate-300">
          {info.limitations.map((lim, idx) => (
            <li key={idx} className="flex items-start space-x-2">
              <span className="text-amber-400 font-bold">•</span>
              <span>{lim}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
