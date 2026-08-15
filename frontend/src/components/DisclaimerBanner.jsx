import React from 'react';
import { ShieldAlert } from 'lucide-react';

export default function DisclaimerBanner() {
  return (
    <div className="bg-amber-950/30 border-b border-amber-500/30 px-4 py-2.5">
      <div className="max-w-7xl mx-auto flex items-center justify-between text-xs text-amber-200/90 space-x-3">
        <div className="flex items-center space-x-2 shrink-0">
          <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0" />
          <span className="font-bold text-amber-400 uppercase tracking-wide code-font">Research & Screening Tool</span>
        </div>
        <p className="line-clamp-2 sm:line-clamp-1">
          BrainScan AI is an AI-assisted medical image analysis and research tool. It is not a diagnostic device and must not be used as a substitute for a qualified radiologist or physician.
        </p>
      </div>
    </div>
  );
}
