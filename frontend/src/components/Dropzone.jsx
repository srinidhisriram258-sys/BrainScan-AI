import React, { useState, useRef, useEffect } from 'react';
import { UploadCloud, FileImage, X, Play, CheckCircle2, AlertCircle, Sparkles, Image as ImageIcon } from 'lucide-react';

export default function Dropzone({ onFileSelected, selectedFile, onClearFile, onRunAnalysis, isAnalyzing, errorMsg }) {
  const [isDragging, setIsDragging] = useState(false);
  const [imageDimensions, setImageDimensions] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (selectedFile) {
      const img = new Image();
      img.onload = () => {
        setImageDimensions({ width: img.width, height: img.height });
      };
      img.src = selectedFile.previewUrl || URL.createObjectURL(selectedFile);
    } else {
      setImageDimensions(null);
    }
  }, [selectedFile]);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onFileSelected(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      onFileSelected(e.target.files[0]);
    }
  };

  const loadSampleScan = async (type) => {
    try {
      let filename = `sample_${type}_scan.jpg`;
      if (type === 'download3') filename = 'download (3).jpg';
      if (type === 'normal') filename = 'sample_normal_mri.jpg';

      const response = await fetch(`/sample_scans/${filename}`);
      if (!response.ok) {
        // Fallback synthetic canvas generator if sample folder not statically served
        const canvas = document.createElement('canvas');
        const size = type === 'download3' ? 148 : 256;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, size, size);
        ctx.beginPath();
        ctx.arc(size/2, size/2, size*0.35, 0, 2 * Math.PI);
        ctx.fillStyle = '#334155';
        ctx.fill();

        canvas.toBlob((blob) => {
          const file = new File([blob], filename, { type: 'image/jpeg' });
          onFileSelected(file);
        }, 'image/jpeg');
        return;
      }
      const blob = await response.blob();
      const file = new File([blob], filename, { type: 'image/jpeg' });
      onFileSelected(file);
    } catch (err) {
      console.error('Failed to load sample scan', err);
    }
  };

  return (
    <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-100 flex items-center space-x-2">
          <span>MRI UPLOAD WORKSPACE</span>
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Upload a Brain MRI image for AI-assisted classification & Grad-CAM visual attention mapping.
        </p>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-2xl bg-rose-950/40 border border-rose-500/30 text-xs text-rose-300 flex items-start space-x-3">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {!selectedFile ? (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all duration-200 ${
            isDragging
              ? 'border-cyan-400 bg-cyan-950/20 shadow-xl shadow-cyan-500/10 scale-[1.01]'
              : 'border-slate-800 hover:border-slate-700 bg-slate-900/40 hover:bg-slate-900/60'
          }`}
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".jpg,.jpeg,.png"
            className="hidden"
          />

          <div className="w-16 h-16 mx-auto rounded-2xl bg-cyan-950/60 border border-cyan-500/30 flex items-center justify-center mb-4 text-cyan-400 shadow-inner">
            <UploadCloud className="w-8 h-8" />
          </div>

          <h3 className="text-base font-semibold text-slate-200">
            Drop MRI scan here, or <span className="text-cyan-400 underline underline-offset-4">Browse MRI</span>
          </h3>
          <p className="text-xs text-slate-500 mt-1.5 code-font">
            Supported formats: JPG, JPEG, PNG (Max 15MB)
          </p>

          <div className="mt-6 pt-5 border-t border-slate-800/80" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-center space-x-1.5 mb-3 text-xs text-slate-400 font-medium">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>Or test with a sample MRI scan:</span>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => loadSampleScan('glioma')}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-900/90 hover:bg-cyan-950/60 hover:text-cyan-400 border border-slate-800 text-slate-300 transition-all"
              >
                Glioma Scan
              </button>
              <button
                type="button"
                onClick={() => loadSampleScan('meningioma')}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-900/90 hover:bg-cyan-950/60 hover:text-cyan-400 border border-slate-800 text-slate-300 transition-all"
              >
                Meningioma Scan
              </button>
              <button
                type="button"
                onClick={() => loadSampleScan('pituitary')}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-900/90 hover:bg-cyan-950/60 hover:text-cyan-400 border border-slate-800 text-slate-300 transition-all"
              >
                Pituitary Scan
              </button>
              <button
                type="button"
                onClick={() => loadSampleScan('normal')}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-900/90 hover:bg-emerald-950/60 hover:text-emerald-400 border border-slate-800 text-slate-300 transition-all"
              >
                No Tumor Scan
              </button>
              <button
                type="button"
                onClick={() => loadSampleScan('download3')}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-purple-950/40 border border-purple-500/40 text-purple-300 hover:bg-purple-900/50 transition-all"
              >
                148×148 Scan [download (3).jpg]
              </button>
            </div>
          </div>

        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between p-5 rounded-2xl bg-slate-900/80 border border-slate-800 gap-4">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 rounded-xl bg-slate-950 border border-slate-800 overflow-hidden shrink-0 flex items-center justify-center">
                {selectedFile.previewUrl ? (
                  <img src={selectedFile.previewUrl} alt="MRI Preview" className="w-full h-full object-cover" />
                ) : (
                  <FileImage className="w-8 h-8 text-cyan-400" />
                )}
              </div>
              <div>
                <h4 className="text-sm font-semibold text-slate-100 truncate max-w-xs">{selectedFile.name}</h4>
                <div className="flex items-center space-x-3 text-xs text-slate-400 mt-1 code-font">
                  <span>Size: {(selectedFile.size / 1024).toFixed(0)} KB</span>
                  <span>•</span>
                  <span>Resolution: {imageDimensions ? `${imageDimensions.width} × ${imageDimensions.height}` : 'Reading...'}</span>
                  <span>•</span>
                  <span className="text-emerald-400 flex items-center space-x-1 font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Validated</span>
                  </span>
                </div>
              </div>
            </div>

            <button
              onClick={onClearFile}
              disabled={isAnalyzing}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold text-rose-400 bg-rose-950/30 hover:bg-rose-900/50 border border-rose-500/30 transition-all flex items-center space-x-1.5"
            >
              <X className="w-4 h-4" />
              <span>REMOVE</span>
            </button>
          </div>

          <button
            onClick={onRunAnalysis}
            disabled={isAnalyzing}
            className={`w-full py-4 px-6 rounded-2xl font-bold text-sm tracking-wider flex items-center justify-center space-x-2 transition-all shadow-xl ${
              isAnalyzing
                ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                : 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 shadow-cyan-500/25 active:scale-[0.99]'
            }`}
          >
            {isAnalyzing ? (
              <>
                <div className="spinner" />
                <span>EXECUTING DEEP LEARNING INFERENCE...</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-current" />
                <span>RUN AI ANALYSIS</span>
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
