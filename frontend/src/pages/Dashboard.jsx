import React from 'react';
import { Brain, Flame, Layers, ShieldCheck, ArrowRight, Activity, Cpu, Sparkles } from 'lucide-react';

export default function Dashboard({ onStartAnalysis, onNavigate, healthStatus }) {
  const isOnline = healthStatus?.status === 'online';

  const statCards = [
    { label: 'AI ENGINE', value: isOnline ? 'ONLINE' : 'OFFLINE', highlight: isOnline ? 'text-emerald-400' : 'text-rose-400', icon: Activity },
    { label: 'MODEL', value: 'RESNET18', highlight: 'text-cyan-400', icon: Cpu },
    { label: 'EXPLAINABILITY', value: 'GRAD-CAM', highlight: 'text-purple-400', icon: Flame },
    { label: 'INPUT', value: '224 × 224', highlight: 'text-blue-400', icon: Layers },
  ];

  return (
    <div className="space-y-8 animate-fadeIn">
      
      {/* Hero Command Banner */}
      <div className="glass-panel p-8 md:p-12 rounded-3xl border border-slate-800 bg-gradient-to-br from-[#0b1329] via-[#070d19] to-cyan-950/30 relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 -mt-16 -mr-16 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 -mb-16 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-3xl space-y-6 relative z-10">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-cyan-950/80 border border-cyan-500/30 text-cyan-300 text-xs font-semibold code-font">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>MEDICAL AI RESEARCH COMMAND CENTER</span>
          </div>

          <h1 className="text-3xl md:text-5xl font-extrabold text-slate-100 tracking-tight leading-tight">
            Intelligent Brain MRI Analysis
          </h1>

          <p className="text-base text-slate-300 leading-relaxed font-normal">
            Deep Learning-powered MRI screening and visual attention analysis. Uses fine-tuned PyTorch computer vision architecture to assist clinical researchers in evaluating brain MRI scans.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              onClick={onStartAnalysis}
              className="px-6 py-3.5 rounded-xl font-bold text-sm bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 shadow-lg shadow-cyan-500/25 transition-all flex items-center space-x-2 active:scale-95"
            >
              <Brain className="w-4 h-4" />
              <span>START MRI ANALYSIS</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => onNavigate('model')}
              className="px-6 py-3.5 rounded-xl font-semibold text-sm bg-slate-900/80 hover:bg-slate-800 text-slate-200 border border-slate-700 transition-all"
            >
              VIEW MODEL
            </button>
          </div>
        </div>
      </div>

      {/* Part 13: 4 Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {statCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div
              key={idx}
              className="glass-card p-5 rounded-2xl border border-slate-800/80 space-y-2 hover:border-cyan-500/40 transition-all duration-200"
            >
              <div className="flex items-center justify-between text-slate-400">
                <span className="text-[11px] font-bold tracking-wider uppercase code-font">{card.label}</span>
                <Icon className="w-4 h-4 text-slate-500" />
              </div>
              <p className={`text-xl font-extrabold code-font ${card.highlight}`}>{card.value}</p>
            </div>
          );
        })}
      </div>

      {/* Feature Section Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        <div
          onClick={onStartAnalysis}
          className="glass-card p-6 rounded-2xl cursor-pointer border border-slate-800 hover:border-cyan-500/50 transition-all space-y-4 group"
        >
          <div className="w-12 h-12 rounded-xl bg-cyan-950/60 border border-cyan-500/30 flex items-center justify-center text-cyan-400 group-hover:scale-110 transition-transform">
            <Brain className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-100 group-hover:text-cyan-400 transition-colors">ResNet18 Backbone</h3>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              Fine-tuned ImageNet computer vision model trained to evaluate Glioma, Meningioma, Pituitary Tumor, and No Tumor scans.
            </p>
          </div>
        </div>

        <div
          onClick={onStartAnalysis}
          className="glass-card p-6 rounded-2xl cursor-pointer border border-slate-800 hover:border-cyan-500/50 transition-all space-y-4 group"
        >
          <div className="w-12 h-12 rounded-xl bg-purple-950/60 border border-purple-500/30 flex items-center justify-center text-purple-400 group-hover:scale-110 transition-transform">
            <Flame className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-100 group-hover:text-purple-400 transition-colors">Grad-CAM Explainability</h3>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              Real-time neural gradient feature mapping generating model attention overlays without inventing fake tumor shapes.
            </p>
          </div>
        </div>

        <div
          onClick={() => onNavigate('history')}
          className="glass-card p-6 rounded-2xl cursor-pointer border border-slate-800 hover:border-cyan-500/50 transition-all space-y-4 group"
        >
          <div className="w-12 h-12 rounded-xl bg-emerald-950/60 border border-emerald-500/30 flex items-center justify-center text-emerald-400 group-hover:scale-110 transition-transform">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-100 group-hover:text-emerald-400 transition-colors">Anonymous Audit Logging</h3>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              Persisted SQLite history log with sequence IDs and performance analytics, fully compliant with non-PII requirements.
            </p>
          </div>
        </div>

      </div>

    </div>
  );
}
