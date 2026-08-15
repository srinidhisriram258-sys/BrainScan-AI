import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import TopHeader from './components/TopHeader';
import DisclaimerBanner from './components/DisclaimerBanner';
import Dropzone from './components/Dropzone';
import ProcessingOverlay from './components/ProcessingOverlay';
import ResultDashboard from './components/ResultDashboard';
import MriViewer from './components/MriViewer';
import ScanSummary from './components/ScanSummary';
import ScanHistory from './components/ScanHistory';
import AnalyticsView from './components/AnalyticsView';
import ModelInfoView from './components/ModelInfoView';
import SystemStatusView from './components/SystemStatusView';
import Dashboard from './pages/Dashboard';

import { fetchHealth, analyzeMri } from './api/client';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [healthStatus, setHealthStatus] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Analysis Workspace State
  const [selectedFile, setSelectedFile] = useState(null);
  const [filePreviewUrl, setFilePreviewUrl] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);

  // Health Polling
  useEffect(() => {
    const checkHealth = async () => {
      try {
        const status = await fetchHealth();
        setHealthStatus(status);
      } catch (err) {
        setHealthStatus({ status: 'offline' });
      }
    };
    checkHealth();
    const interval = setInterval(checkHealth, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleFileSelected = (file) => {
    setErrorMsg(null);
    setAnalysisResult(null);
    setSelectedFile(file);

    if (file) {
      const url = URL.createObjectURL(file);
      setFilePreviewUrl(url);
      file.previewUrl = url;
    }
  };

  const handleClearFile = () => {
    setSelectedFile(null);
    setFilePreviewUrl(null);
    setAnalysisResult(null);
    setErrorMsg(null);
  };

  const handleRunAnalysis = async () => {
    if (!selectedFile) return;
    setIsAnalyzing(true);
    setErrorMsg(null);
    setAnalysisResult(null);

    try {
      const result = await analyzeMri(selectedFile);
      setAnalysisResult(result);
      if (!result.success) {
        setErrorMsg(result.message);
      }
    } catch (err) {
      setErrorMsg(err.message || "Unable to connect to the BrainScan AI backend. Please try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-[#030712] text-slate-100 selection:bg-cyan-500 selection:text-slate-950 font-sans">
      
      {/* Fixed Desktop / Mobile Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        healthStatus={healthStatus}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      {/* Main Content View Container */}
      <div className="flex-1 flex flex-col lg:pl-64 min-w-0">
        
        {/* Top Header Bar */}
        <TopHeader
          healthStatus={healthStatus}
          onOpenMobileSidebar={() => setMobileOpen(true)}
        />

        {/* Medical Safety Disclaimer Banner */}
        <DisclaimerBanner />

        {/* View Workspace Content */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
          
          {/* Tab 1: Dashboard Landing */}
          {activeTab === 'dashboard' && (
            <Dashboard
              onStartAnalysis={() => setActiveTab('analysis')}
              onNavigate={(tab) => setActiveTab(tab)}
              healthStatus={healthStatus}
            />
          )}

          {/* Tab 2: MRI Analysis Workspace */}
          {activeTab === 'analysis' && (
            <div className="space-y-8 animate-fadeIn">
              <Dropzone
                onFileSelected={handleFileSelected}
                selectedFile={selectedFile}
                onClearFile={handleClearFile}
                onRunAnalysis={handleRunAnalysis}
                isAnalyzing={isAnalyzing}
                errorMsg={errorMsg}
              />

              {/* Processing Pipeline Animation */}
              <ProcessingOverlay isAnalyzing={isAnalyzing} />

              {/* Inference Results Section */}
              {analysisResult && (
                <div className="space-y-8 animate-fadeIn">
                  <ResultDashboard result={analysisResult} />

                  {analysisResult.success && (
                    <>
                      <MriViewer
                        originalUrl={filePreviewUrl}
                        attentionMapUrl={analysisResult.attention_map_base64}
                        isReliable={analysisResult.is_reliable}
                      />

                      <ScanSummary result={analysisResult} />
                    </>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Tab 3: Scan History */}
          {activeTab === 'history' && <ScanHistory />}

          {/* Tab 4: Analytics */}
          {activeTab === 'analytics' && <AnalyticsView />}

          {/* Tab 5: AI Model Specs */}
          {activeTab === 'model' && <ModelInfoView />}

          {/* Tab 6: System Status Monitor */}
          {activeTab === 'status' && <SystemStatusView />}

        </main>

        {/* Footer */}
        <footer className="border-t border-slate-800/80 bg-[#070d19]/80 py-6 text-xs text-slate-500 text-center code-font mt-auto">
          <div className="max-w-7xl mx-auto px-4">
            <p>© 2026 BrainScan AI — Academic Research & Clinical AI Screening Platform</p>
            <p className="mt-1 text-[11px] text-slate-600">Powered by PyTorch, ResNet18, Grad-CAM, FastAPI, & React</p>
          </div>
        </footer>

      </div>

    </div>
  );
}
