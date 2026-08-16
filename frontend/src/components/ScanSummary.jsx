import React from 'react';
import { FileText, CheckCircle, ShieldAlert, Cpu, HardDrive } from 'lucide-react';

export default function ScanSummary({ result }) {
  if (!result || !result.success) return null;

  const {
    scan_id,
    prediction,
    attention_map_available,
    inference_time_ms,
    input_resolution,
    model_version,
    is_reliable
  } = result;

  const formattedResolution = input_resolution ? input_resolution.replace('x', ' × ') : 'N/A';

  return (
    <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
      <div className="flex items-center space-x-2 border-b border-slate-800 pb-3">
        <FileText className="w-5 h-5 text-cyan-400" />
        <h3 className="text-base font-bold text-slate-100">AI Analysis Technical Summary</h3>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
        <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 space-y-1">
          <span className="text-slate-500 font-semibold uppercase code-font text-[10px]">Predicted Class</span>
          <p className="font-bold text-cyan-300 text-sm">{prediction.class_name}</p>
        </div>

        <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 space-y-1">
          <span className="text-slate-500 font-semibold uppercase code-font text-[10px]">Model Confidence</span>
          <p className="font-bold text-slate-100 text-sm code-font">{(prediction.confidence * 100).toFixed(1)}%</p>
        </div>

        <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 space-y-1">
          <span className="text-slate-500 font-semibold uppercase code-font text-[10px]">Attention Map</span>
          <p className="font-bold text-emerald-400 text-sm flex items-center space-x-1">
            {attention_map_available ? (
              <>
                <CheckCircle className="w-3.5 h-3.5" />
                <span>Generated</span>
              </>
            ) : (
              <span className="text-slate-500">Unavailable</span>
            )}
          </p>
        </div>

        <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 space-y-1">
          <span className="text-slate-500 font-semibold uppercase code-font text-[10px]">Inference Duration</span>
          <p className="font-bold text-slate-100 text-sm code-font">{(inference_time_ms / 1000).toFixed(2)} sec ({inference_time_ms} ms)</p>
        </div>
      </div>

      <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 text-xs text-slate-400 space-y-2">
        <div className="flex flex-wrap justify-between code-font gap-2">
          <span>Model Architecture: ResNet18 Transfer Learning</span>
          <span>Version: {model_version}</span>
        </div>
        <div className="flex flex-wrap justify-between code-font gap-2 pt-1 border-t border-slate-900">
          <span>Original Image: {formattedResolution}</span>
          <span>Model Input: 224 × 224</span>
          <span>Status: {is_reliable ? 'PASSED' : 'LOW CONFIDENCE'}</span>
        </div>
      </div>
    </div>
  );
}
