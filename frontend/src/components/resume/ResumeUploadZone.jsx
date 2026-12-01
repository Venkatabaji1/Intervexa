import React, { useState, useRef } from 'react';
import { UploadCloud, FileText, CheckCircle2, AlertCircle, Loader2, Sparkles, X } from 'lucide-react';

const COMMON_ROLES = [
  'Python Developer',
  'Full-Stack Developer',
  'Frontend Developer',
  'Backend Developer',
  'Java Developer',
  'DevOps Engineer'
];

export default function ResumeUploadZone({ onAnalyze, isAnalyzing }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [targetRole, setTargetRole] = useState('Python Developer');
  const [customRole, setCustomRole] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const inputRef = useRef(null);

  const validateAndSetFile = (file) => {
    setErrorMsg('');
    if (!file) return;

    if (!file.name.toLowerCase().endsWith('.pdf')) {
      setErrorMsg('Only PDF (.pdf) documents are supported.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg('File size exceeds the 5 MB limit. Please upload a smaller PDF resume.');
      return;
    }

    setSelectedFile(file);
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedFile) {
      setErrorMsg('Please select a PDF resume file to analyze.');
      return;
    }

    const finalRole = targetRole === 'Custom' ? customRole.trim() || 'Software Engineer' : targetRole;
    const formData = new FormData();
    formData.append('resume', selectedFile);
    formData.append('target_role', finalRole);
    if (jobDescription.trim()) {
      formData.append('job_description', jobDescription.trim());
    }

    onAnalyze(formData);
  };

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/90 shadow-xl shadow-slate-200/50 space-y-8 max-w-3xl mx-auto">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white flex items-center justify-center mx-auto shadow-md shadow-emerald-500/25">
          <FileText className="w-6 h-6" />
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold font-heading text-slate-900 tracking-tight">
          AI Resume Analyzer & Skill Matcher
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
          Upload your resume in PDF format to extract technical skills, discover role gaps, and receive interview preparation topics.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Target Job Role */}
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-emerald-600" />
            Target Job Role for Analysis
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {COMMON_ROLES.map((role) => (
              <button
                type="button"
                key={role}
                onClick={() => setTargetRole(role)}
                className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-all text-left ${
                  targetRole === role
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-emerald-300'
                }`}
              >
                {role}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setTargetRole('Custom')}
              className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-all text-left ${
                targetRole === 'Custom'
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-emerald-300'
              }`}
            >
              Other Role...
            </button>
          </div>

          {targetRole === 'Custom' && (
            <input
              type="text"
              value={customRole}
              onChange={(e) => setCustomRole(e.target.value)}
              placeholder="e.g. AI Prompt Engineer, Site Reliability Engineer"
              required
              className="w-full mt-2 p-3 rounded-xl border border-slate-200 focus:border-emerald-500 text-sm outline-none"
            />
          )}
        </div>

        {/* Optional Job Description */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
              Job Description <span className="text-slate-400 font-normal normal-case">(Optional — for JD-tailored matching)</span>
            </label>
            <span className="text-[11px] text-slate-400">{jobDescription.length} / 5000</span>
          </div>
          <textarea
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            maxLength={5000}
            rows={4}
            placeholder="Paste the target job description, required skills, or responsibilities here to analyze how well your resume matches..."
            className="w-full p-3.5 rounded-xl border border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15 text-xs sm:text-sm text-slate-700 placeholder-slate-400 outline-none resize-y bg-slate-50/50 focus:bg-white transition-all"
          />
        </div>

        {/* Drag & Drop Upload Area */}
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
            Upload PDF Resume (Max 5 MB)
          </label>
          <div
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={() => inputRef.current?.click()}
            className={`border-2 border-dashed rounded-3xl p-8 sm:p-10 text-center cursor-pointer transition-all ${
              dragActive
                ? 'border-emerald-500 bg-emerald-50/50 scale-[0.99]'
                : selectedFile
                ? 'border-emerald-300 bg-emerald-50/20'
                : 'border-slate-300 hover:border-emerald-400 bg-slate-50/50 hover:bg-white'
            }`}
          >
            <input
              ref={inputRef}
              type="file"
              accept=".pdf,application/pdf"
              onChange={handleFileChange}
              className="hidden"
            />

            {selectedFile ? (
              <div className="flex flex-col items-center gap-2">
                <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                  <FileText className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">{selectedFile.name}</p>
                  <p className="text-xs text-slate-500">
                    {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB • Ready to analyze
                  </p>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedFile(null);
                  }}
                  className="mt-2 inline-flex items-center gap-1 text-xs text-rose-600 hover:underline"
                >
                  <X className="w-3.5 h-3.5" /> Remove file
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
                  <UploadCloud className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-slate-800">
                    Click to browse or drag and drop your PDF resume
                  </p>
                  <p className="text-xs text-slate-400">
                    Supports text-based PDF documents up to 5 MB
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {errorMsg && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-500 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Action Button */}
        <button
          type="submit"
          disabled={!selectedFile || isAnalyzing}
          className="w-full flex items-center justify-center gap-2.5 py-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-lg shadow-emerald-600/30 transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 disabled:pointer-events-none"
        >
          {isAnalyzing ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Parsing PDF & Analyzing Skills with AI...
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5" />
              Analyze Resume for {targetRole === 'Custom' ? customRole || 'Role' : targetRole}
            </>
          )}
        </button>
      </form>
    </div>
  );
}
