import React from 'react';
import { Activity, Clock, ShieldCheck, Cpu, AlertTriangle, Maximize2, Sparkles, CheckCircle2 } from 'lucide-react';

export default function ResultDashboard({ result }) {
  if (!result) return null;

  const {
    success,
    scan_id,
    prediction,
    probabilities,
    model_version,
    inference_time_ms,
    input_resolution,
    timestamp,
    is_reliable,
    is_low_res,
    low_res_warning,
    advisory_message,
    message
  } = result;

  if (!success) {
    return (
      <div className="glass-panel p-8 rounded-3xl border-l-4 border-l-rose-500 bg-rose-950/20 border-rose-500/30 space-y-4">
        <div className="flex items-center space-x-3 text-rose-400">
          <AlertTriangle className="w-6 h-6 shrink-0" />
          <h3 className="text-lg font-bold">Unsuitable Image Rejection</h3>
        </div>
        <p className="text-sm text-slate-300 font-medium">{message || "The uploaded file could not be processed."}</p>
        <div className="text-xs text-slate-500 code-font pt-2 border-t border-slate-800">
          Resolution: {input_resolution} • Timestamp: {timestamp}
        </div>
      </div>
    );
  }

  const confidencePct = (prediction.confidence * 100).toFixed(1);
  const strokeDashoffset = 283 - (283 * prediction.confidence);
  const formattedResolution = input_resolution ? input_resolution.replace('x', ' × ') : 'N/A';

  // Badge logic: Only label >= 85% as HIGH CONFIDENCE
  const getBadgeElement = () => {
    if (!is_reliable || prediction.confidence < 0.35) {
      return (
        <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-950/60 border border-amber-500/40 text-amber-400 code-font">
          <AlertTriangle className="w-3.5 h-3.5" />
          <span>LOW CONFIDENCE RESULT</span>
        </span>
      );
    }
    if (prediction.confidence >= 0.85) {
      return (
        <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-950/60 border border-emerald-500/40 text-emerald-400 code-font">
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>HIGH CONFIDENCE PREDICTION</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold bg-cyan-950/60 border border-cyan-500/40 text-cyan-300 code-font">
        <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />
        <span>MODEL PREDICTION</span>
      </span>
    );
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      
      {/* Non-blocking Advisory / Low-Res Notices */}
      {is_low_res && low_res_warning && (
        <div className="p-4 rounded-2xl bg-amber-950/30 border border-amber-500/30 text-xs text-amber-200 flex items-center space-x-3">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
          <span>{low_res_warning}</span>
        </div>
      )}

      {advisory_message && (
        <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 text-xs text-slate-400 flex items-center space-x-3 code-font">
          <Sparkles className="w-4 h-4 text-cyan-400 shrink-0" />
          <span>{advisory_message}</span>
        </div>
      )}

      {/* Main AI Screening Result Hero Card */}
      <div className="glass-panel p-6 md:p-8 rounded-3xl border border-slate-800 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs font-bold text-cyan-400 code-font uppercase tracking-wider">AI SCREENING RESULT</span>
              <span className="text-xs text-slate-500 code-font">• ID: {scan_id}</span>
            </div>
            <h3 className="text-2xl font-extrabold text-slate-100 mt-1">MRI Screening Analysis</h3>
          </div>

          <div className="flex items-center space-x-3 text-xs code-font text-slate-400">
            <span className="flex items-center space-x-1">
              <Clock className="w-3.5 h-3.5 text-cyan-400" />
              <span>{inference_time_ms} ms</span>
            </span>
            <span>•</span>
            <span className="flex items-center space-x-1">
              <Maximize2 className="w-3.5 h-3.5 text-cyan-400" />
              <span>Original: {formattedResolution}</span>
            </span>
            <span>•</span>
            <span className="text-cyan-400 font-semibold">Model: 224 × 224</span>
          </div>
        </div>

        {/* Prediction Pill & Visual Confidence Ring */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          
          <div className="space-y-4">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider code-font">Predicted MRI Classification</span>
            <div>
              <h2 className="text-4xl font-extrabold text-white tracking-tight uppercase">
                {prediction.class_name}
              </h2>

              <div className="flex items-center space-x-2 mt-3">
                {getBadgeElement()}
              </div>
            </div>

            {!is_reliable && (
              <p className="text-xs text-amber-300 leading-relaxed font-medium bg-amber-950/20 p-3 rounded-xl border border-amber-500/20">
                The model could not confidently classify this image. Professional review is recommended.
              </p>
            )}

            <p className="text-xs text-slate-400 leading-relaxed">
              Classification output generated via fine-tuned ResNet18 convolutional neural network.
            </p>
          </div>

          {/* Visual Confidence SVG Ring */}
          <div className="flex items-center justify-center p-4">
            <div className="relative w-44 h-44 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="45"
                  className="text-slate-900 stroke-current"
                  strokeWidth="8"
                  fill="transparent"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="45"
                  className={`${is_reliable ? 'text-cyan-400' : 'text-amber-400'} stroke-current transition-all duration-1000 ease-out`}
                  strokeWidth="8"
                  strokeDasharray="283"
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  fill="transparent"
                />
              </svg>

              <div className="absolute flex flex-col items-center justify-center text-center">
                <span className="text-3xl font-extrabold text-white code-font">{confidencePct}%</span>
                <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mt-0.5">Model Confidence</span>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Part 17: Horizontal Class Probabilities Panel */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
        <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center space-x-2 code-font">
          <Cpu className="w-4 h-4 text-cyan-400" />
          <span>CLASS PROBABILITIES</span>
        </h4>

        <div className="space-y-4 pt-1">
          {Object.entries(probabilities || {}).map(([clsName, prob]) => {
            const pct = (prob * 100).toFixed(1);
            const isTop = clsName === prediction.class_name;
            return (
              <div key={clsName} className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span className={isTop ? 'text-cyan-300 font-bold' : 'text-slate-400'}>{clsName}</span>
                  <span className="code-font text-slate-200">{pct}%</span>
                </div>
                <div className="w-full h-3 rounded-full bg-slate-950 overflow-hidden border border-slate-800/80">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ease-out ${
                      isTop
                        ? 'bg-gradient-to-r from-cyan-400 to-blue-500 shadow-md shadow-cyan-500/20'
                        : 'bg-slate-700'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Part 18: Analysis Metrics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        
        <div className="glass-card p-4 rounded-2xl border border-slate-800 space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider code-font">MODEL CONFIDENCE</span>
          <p className="text-lg font-extrabold text-cyan-400 code-font">{confidencePct}%</p>
        </div>

        <div className="glass-card p-4 rounded-2xl border border-slate-800 space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider code-font">INFERENCE TIME</span>
          <p className="text-lg font-extrabold text-slate-100 code-font">{inference_time_ms} ms</p>
        </div>

        <div className="glass-card p-4 rounded-2xl border border-slate-800 space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider code-font">ORIGINAL / MODEL</span>
          <p className="text-sm font-extrabold text-slate-100 code-font">{formattedResolution} → 224×224</p>
        </div>

        <div className="glass-card p-4 rounded-2xl border border-slate-800 space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider code-font">MODEL VERSION</span>
          <p className="text-lg font-extrabold text-purple-400 code-font">v{model_version}</p>
        </div>

      </div>

    </div>
  );
}
