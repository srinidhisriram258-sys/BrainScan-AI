import React, { useState } from 'react';
import { Eye, Layers, Columns, ZoomIn, ZoomOut, RotateCcw, Flame } from 'lucide-react';

export default function MriViewer({ originalUrl, attentionMapUrl, isReliable }) {
  const [activeView, setActiveView] = useState('attention');
  const [opacity, setOpacity] = useState(0.7);
  const [zoomLevel, setZoomLevel] = useState(1);

  const handleZoomIn = () => setZoomLevel((prev) => Math.min(prev + 0.25, 2.5));
  const handleZoomOut = () => setZoomLevel((prev) => Math.max(prev - 0.25, 0.75));
  const handleResetZoom = () => setZoomLevel(1);

  return (
    <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4 animate-fadeIn">
      
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
        <div>
          <h3 className="text-base font-bold text-slate-100 flex items-center space-x-2">
            <Flame className="w-5 h-5 text-cyan-400" />
            <span>Interactive MRI Visualizer & Explainability Workspace</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Neural Attention Map generated via Grad-CAM gradient feature map pooling.
          </p>
        </div>

        {/* Viewing Mode Tabs */}
        <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800 space-x-1">
          <button
            onClick={() => setActiveView('original')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeView === 'original'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Original MRI</span>
          </button>

          <button
            onClick={() => setActiveView('attention')}
            disabled={!attentionMapUrl}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeView === 'attention'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                : !attentionMapUrl
                ? 'text-slate-600 cursor-not-allowed'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>AI Attention Map</span>
          </button>

          <button
            onClick={() => setActiveView('comparison')}
            disabled={!attentionMapUrl}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeView === 'comparison'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                : !attentionMapUrl
                ? 'text-slate-600 cursor-not-allowed'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Columns className="w-3.5 h-3.5" />
            <span>Side-by-Side</span>
          </button>
        </div>
      </div>

      {/* Control Bar (Opacity Slider + Zoom Controls) */}
      <div className="flex flex-wrap items-center justify-between gap-4 px-4 py-3 rounded-2xl bg-slate-900/60 border border-slate-800 text-xs">
        {activeView === 'attention' && (
          <div className="flex items-center space-x-3">
            <span className="text-slate-400 font-medium">Overlay Opacity:</span>
            <input
              type="range"
              min="0.1"
              max="1.0"
              step="0.05"
              value={opacity}
              onChange={(e) => setOpacity(parseFloat(e.target.value))}
              className="w-36 cursor-pointer"
            />
            <span className="code-font text-cyan-400 font-bold w-12">{(opacity * 100).toFixed(0)}%</span>
          </div>
        )}

        <div className="flex items-center space-x-2 ml-auto">
          <span className="text-slate-500 code-font mr-2">Zoom: {(zoomLevel * 100).toFixed(0)}%</span>
          <button
            onClick={handleZoomOut}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
            title="Zoom Out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            onClick={handleZoomIn}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
            title="Zoom In"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={handleResetZoom}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
            title="Reset Zoom"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Image Stage */}
      <div className="relative min-h-[400px] rounded-2xl bg-[#030712] border border-slate-800/80 overflow-hidden flex items-center justify-center p-4">
        {activeView === 'comparison' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full h-full">
            <div className="flex flex-col items-center justify-center space-y-2">
              <span className="text-xs font-bold text-slate-400 code-font">ORIGINAL MRI</span>
              <div className="overflow-hidden rounded-xl border border-slate-800 max-h-[360px] flex items-center justify-center">
                <img
                  src={originalUrl}
                  alt="Original MRI"
                  className="object-contain transition-transform duration-200"
                  style={{ transform: `scale(${zoomLevel})` }}
                />
              </div>
            </div>

            <div className="flex flex-col items-center justify-center space-y-2">
              <span className="text-xs font-bold text-cyan-400 code-font">AI ATTENTION MAP (GRAD-CAM)</span>
              <div className="overflow-hidden rounded-xl border border-cyan-500/30 max-h-[360px] flex items-center justify-center">
                <img
                  src={attentionMapUrl || originalUrl}
                  alt="Grad-CAM Heatmap Overlay"
                  className="object-contain transition-transform duration-200"
                  style={{ transform: `scale(${zoomLevel})` }}
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="relative max-h-[380px] flex items-center justify-center overflow-hidden rounded-xl">
            <img
              src={originalUrl}
              alt="Original MRI"
              className="max-h-[380px] object-contain transition-transform duration-200"
              style={{ transform: `scale(${zoomLevel})` }}
            />

            {activeView === 'attention' && attentionMapUrl && (
              <img
                src={attentionMapUrl}
                alt="Grad-CAM Attention Map"
                className="absolute inset-0 max-h-[380px] mx-auto object-contain transition-opacity duration-200 pointer-events-none"
                style={{ opacity: opacity, transform: `scale(${zoomLevel})` }}
              />
            )}
          </div>
        )}
      </div>

      <p className="text-[11px] text-slate-500 text-center italic">
        The AI Attention Map reflects neural activation intensity in target convolutional layers. It highlights feature contribution regions and does not constitute an exact anatomical tumor segmentation boundary.
      </p>
    </div>
  );
}
