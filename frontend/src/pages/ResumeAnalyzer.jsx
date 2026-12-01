import React, { useState, useEffect, useCallback } from 'react';
import { FileText, Sparkles, History, RotateCcw, Loader2 } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import resumeService from '../services/resumeService';
import ResumeUploadZone from '../components/resume/ResumeUploadZone';
import ResumeAnalysisResults from '../components/resume/ResumeAnalysisResults';

export default function ResumeAnalyzer() {
  const [currentAnalysis, setCurrentAnalysis] = useState(null);
  const [history, setHistory] = useState([]);
  const [loadingInitial, setLoadingInitial] = useState(true);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showUploader, setShowUploader] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);

  const toast = useToast();

  // Load previous resume analyses on mount
  const loadResumeData = useCallback(async () => {
    setLoadingInitial(true);
    try {
      const [latestRes, historyRes] = await Promise.all([
        resumeService.getLatestResume(),
        resumeService.getResumes(),
      ]);

      if (latestRes.status === 'success' && latestRes.data) {
        setCurrentAnalysis(latestRes.data);
        setShowUploader(false);
      } else {
        setShowUploader(true);
      }

      if (historyRes.status === 'success') {
        setHistory(historyRes.data?.analyses || []);
      }
    } catch (err) {
      console.warn('Could not load prior resume analysis:', err);
      setShowUploader(true);
    } finally {
      setLoadingInitial(false);
    }
  }, []);

  useEffect(() => {
    loadResumeData();
  }, [loadResumeData]);

  // Upload and analyze handler
  const handleAnalyze = async (formData) => {
    setIsAnalyzing(true);
    try {
      const res = await resumeService.uploadAndAnalyze(formData);
      if (res.status === 'success') {
        setCurrentAnalysis(res.data);
        setShowUploader(false);
        toast.success('Resume analyzed successfully!');
        // Refresh history
        const historyRes = await resumeService.getResumes();
        if (historyRes.status === 'success') {
          setHistory(historyRes.data?.analyses || []);
        }
      }
    } catch (err) {
      console.error('Resume upload error:', err);
      toast.error(err.response?.data?.message || 'Failed to analyze resume. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  if (loadingInitial) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
        <p className="text-xs text-slate-500 font-medium">Loading resume workspace...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            AI Resume Analyzer & Skill Gap Studio
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-heading text-slate-900 tracking-tight">
            Resume Intelligence
          </h1>
          <p className="text-sm text-slate-500">
            Extract technical competencies, uncover target role gaps, and personalize interview prep.
          </p>
        </div>

        {history.length > 0 && (
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <button
              onClick={() => setShowHistoryModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold transition-all"
            >
              <History className="w-4 h-4 text-slate-500" />
              History ({history.length})
            </button>
            {!showUploader && (
              <button
                onClick={() => setShowUploader(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-sm transition-all"
              >
                <FileText className="w-4 h-4" />
                Upload New
              </button>
            )}
          </div>
        )}
      </div>

      {/* Main View: Upload Zone vs Results */}
      {showUploader ? (
        <ResumeUploadZone onAnalyze={handleAnalyze} isAnalyzing={isAnalyzing} />
      ) : (
        <ResumeAnalysisResults
          analysisData={currentAnalysis}
          onUploadNew={() => setShowUploader(true)}
        />
      )}

      {/* History Slide-over Modal */}
      {showHistoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
            onClick={() => setShowHistoryModal(false)}
          />
          <div className="relative bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200 z-10 space-y-5 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold font-heading text-slate-900 flex items-center gap-2">
                <History className="w-5 h-5 text-indigo-600" />
                Previous Resume Analyses
              </h3>
              <button
                onClick={() => setShowHistoryModal(false)}
                className="text-slate-400 hover:text-slate-700 text-sm font-semibold"
              >
                Close
              </button>
            </div>

            <div className="space-y-3">
              {history.map((item) => (
                <div
                  key={item.id || item._id}
                  onClick={() => {
                    setCurrentAnalysis(item);
                    setShowUploader(false);
                    setShowHistoryModal(false);
                  }}
                  className="p-4 rounded-2xl bg-slate-50 hover:bg-emerald-50/60 border border-slate-200 hover:border-emerald-300 cursor-pointer transition-all space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-slate-900">
                      {item.target_role || 'General Role'}
                    </span>
                    <span className="text-[10px] text-slate-400 font-medium">
                      {new Date(item.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 truncate">
                    File: {item.filename}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
