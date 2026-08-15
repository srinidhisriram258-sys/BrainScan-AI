import React, { useEffect, useState } from 'react';
import { ShieldCheck, Layers, Cpu, Flame, CheckCircle2 } from 'lucide-react';

export default function ProcessingOverlay({ isAnalyzing }) {
  const [currentStep, setCurrentStep] = useState(0);

  const stages = [
    { num: '01', title: 'IMAGE VALIDATION', desc: 'Validating file integrity, pixel readability, and size', icon: ShieldCheck },
    { num: '02', title: 'MRI PREPROCESSING', desc: 'Resizing to 224 × 224 & applying standard ImageNet tensor normalization', icon: Layers },
    { num: '03', title: 'DEEP LEARNING INFERENCE', desc: 'Executing forward pass through ResNet18 convolutional neural backbone', icon: Cpu },
    { num: '04', title: 'GRAD-CAM ANALYSIS', desc: 'Extracting layer4[-1] gradient activations for AI Attention Map', icon: Flame },
    { num: '05', title: 'RESULT GENERATION', desc: 'Computing softmax probability breakdown and storing database audit record', icon: CheckCircle2 },
  ];

  useEffect(() => {
    if (!isAnalyzing) {
      setCurrentStep(0);
      return;
    }

    const interval = setInterval(() => {
      setCurrentStep((prev) => (prev < stages.length - 1 ? prev + 1 : prev));
    }, 200);

    return () => clearInterval(interval);
  }, [isAnalyzing]);

  if (!isAnalyzing) return null;

  return (
    <div className="glass-panel p-8 rounded-3xl border border-cyan-500/40 bg-[#070d19]/95 shadow-2xl space-y-6 animate-fadeIn">
      <div className="flex items-center space-x-4 border-b border-slate-800 pb-5">
        <div className="spinner" />
        <div>
          <h3 className="text-base font-bold text-slate-100 code-font">AI PROCESSING PIPELINE ACTIVE</h3>
          <p className="text-xs text-slate-400 code-font">ResNet18 • PyTorch CPU Inference Engine</p>
        </div>
      </div>

      <div className="space-y-3">
        {stages.map((stage, idx) => {
          const Icon = stage.icon;
          const isDone = idx < currentStep;
          const isCurrent = idx === currentStep;

          return (
            <div
              key={idx}
              className={`flex items-center space-x-4 p-3.5 rounded-2xl transition-all duration-300 ${
                isCurrent
                  ? 'bg-gradient-to-r from-cyan-950/60 to-blue-950/40 border border-cyan-500/50 text-cyan-200 shadow-lg shadow-cyan-500/10'
                  : isDone
                  ? 'bg-slate-900/40 border border-slate-800/60 text-slate-400'
                  : 'bg-slate-950/40 border border-slate-900 text-slate-600'
              }`}
            >
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 font-bold code-font text-xs ${
                  isCurrent
                    ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/50'
                    : isDone
                    ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-500/30'
                    : 'bg-slate-900 text-slate-600'
                }`}
              >
                {stage.num}
              </div>

              <div className="flex-1">
                <div className="flex items-center space-x-2">
                  <span className="font-bold text-xs code-font">{stage.title}</span>
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5">{stage.desc}</p>
              </div>

              <div className="code-font text-[11px] font-bold">
                {isCurrent && <span className="text-cyan-400 animate-pulse">● Processing</span>}
                {isDone && <span className="text-emerald-400">✓ Complete</span>}
                {!isCurrent && !isDone && <span className="text-slate-600">Waiting</span>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
