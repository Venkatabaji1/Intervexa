import React from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  Compass,
  ArrowRight,
  Code2,
  Database,
  Layers,
  Wrench,
  ShieldAlert,
  RotateCcw
} from 'lucide-react';

export default function ResumeAnalysisResults({ analysisData, onUploadNew }) {
  const analysis = analysisData?.analysis || {};
  const skills = analysis.extracted_skills || {};
  const targetRole = analysisData?.target_role || 'Target Role';

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-300">
      {/* Top Banner */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Resume Analysis Complete
          </div>
          <h2 className="text-2xl font-extrabold font-heading text-slate-900">
            {analysis.candidate_name || 'Candidate Profile'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Matched against: <strong className="text-slate-800">{targetRole}</strong> • Source: {analysisData?.filename}
          </p>
        </div>

        <button
          onClick={onUploadNew}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold self-start sm:self-auto transition-all"
        >
          <RotateCcw className="w-4 h-4" />
          Upload New Resume
        </button>
      </div>

      {/* Professional Summary */}
      {analysis.professional_summary && (
        <div className="p-6 rounded-3xl bg-slate-900 text-white shadow-xl space-y-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-400">
            Professional Profile Overview
          </h4>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed font-sans">
            {analysis.professional_summary}
          </p>
        </div>
      )}

      {/* Job Description Alignment (shown when JD was provided) */}
      {(analysis.jd_match_summary || (analysis.matched_jd_requirements && analysis.matched_jd_requirements.length > 0)) && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-emerald-200/90 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-lg font-bold font-heading text-slate-900 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              Job Description Alignment
            </h3>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              JD Tailored
            </span>
          </div>

          {analysis.jd_match_summary && (
            <p className="text-sm text-slate-700 leading-relaxed">{analysis.jd_match_summary}</p>
          )}

          {analysis.matched_jd_requirements?.length > 0 && (
            <div className="space-y-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Matched JD Requirements
              </span>
              <div className="flex flex-wrap gap-2">
                {analysis.matched_jd_requirements.map((reqItem, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-medium"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                    {reqItem}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Extracted Technical Skills Grid */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-sm space-y-6">
        <div className="border-b border-slate-100 pb-4">
          <h3 className="text-lg font-bold font-heading text-slate-900 flex items-center gap-2">
            <Code2 className="w-5 h-5 text-indigo-600" />
            Extracted Technical Competencies
          </h3>
          <p className="text-xs text-slate-500">
            Automatically identified technologies from your PDF document
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {/* Programming Languages */}
          <div className="space-y-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Code2 className="w-3.5 h-3.5 text-blue-500" />
              Programming Languages
            </span>
            <div className="flex flex-wrap gap-2">
              {skills.programming_languages?.length ? (
                skills.programming_languages.map((item) => (
                  <span
                    key={item}
                    className="px-3 py-1 rounded-xl bg-blue-50 text-blue-800 border border-blue-200 text-xs font-semibold"
                  >
                    {item}
                  </span>
                ))
              ) : (
                <span className="text-xs text-slate-400 italic">None detected</span>
              )}
            </div>
          </div>

          {/* Frameworks & Technologies */}
          <div className="space-y-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-purple-500" />
              Frameworks & Libraries
            </span>
            <div className="flex flex-wrap gap-2">
              {skills.frameworks_and_technologies?.length ? (
                skills.frameworks_and_technologies.map((item) => (
                  <span
                    key={item}
                    className="px-3 py-1 rounded-xl bg-purple-50 text-purple-800 border border-purple-200 text-xs font-semibold"
                  >
                    {item}
                  </span>
                ))
              ) : (
                <span className="text-xs text-slate-400 italic">None detected</span>
              )}
            </div>
          </div>

          {/* Databases */}
          <div className="space-y-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5 text-emerald-500" />
              Databases & Storage
            </span>
            <div className="flex flex-wrap gap-2">
              {skills.databases?.length ? (
                skills.databases.map((item) => (
                  <span
                    key={item}
                    className="px-3 py-1 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold"
                  >
                    {item}
                  </span>
                ))
              ) : (
                <span className="text-xs text-slate-400 italic">None detected</span>
              )}
            </div>
          </div>

          {/* Tools & Platforms */}
          <div className="space-y-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Wrench className="w-3.5 h-3.5 text-slate-500" />
              Tools, Cloud & DevOps
            </span>
            <div className="flex flex-wrap gap-2">
              {skills.tools_and_platforms?.length ? (
                skills.tools_and_platforms.map((item) => (
                  <span
                    key={item}
                    className="px-3 py-1 rounded-xl bg-slate-100 text-slate-800 border border-slate-200 text-xs font-semibold"
                  >
                    {item}
                  </span>
                ))
              ) : (
                <span className="text-xs text-slate-400 italic">None detected</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Target Role Match: Strengths vs Gaps */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Demonstrated Strengths */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-sm space-y-4">
          <h3 className="text-base font-bold font-heading text-slate-900 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            Identified Resume Strengths
          </h3>
          <ul className="space-y-2.5 text-xs sm:text-sm text-slate-700">
            {analysis.strengths?.length ? (
              analysis.strengths.map((str, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span className="text-emerald-500 font-bold">•</span>
                  <span>{str}</span>
                </li>
              ))
            ) : (
              <li className="text-slate-400 italic">None identified.</li>
            )}
          </ul>
        </div>

        {/* Missing or Underrepresented Skills */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-sm space-y-4">
          <h3 className="text-base font-bold font-heading text-slate-900 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-500" />
            Missing Skills for {targetRole}
          </h3>
          <ul className="space-y-2.5 text-xs sm:text-sm text-slate-700">
            {analysis.missing_or_underrepresented_skills?.length ? (
              analysis.missing_or_underrepresented_skills.map((gap, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span className="text-amber-500 font-bold">•</span>
                  <span>{gap}</span>
                </li>
              ))
            ) : (
              <li className="text-emerald-700 font-medium">No major technical gaps detected!</li>
            )}
          </ul>
        </div>
      </div>

      {/* Improvement Suggestions */}
      {analysis.improvement_suggestions?.length > 0 && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-sm space-y-4">
          <h3 className="text-base font-bold font-heading text-slate-900 flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-indigo-600" />
            Resume Writing & Impact Optimization Suggestions
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {analysis.improvement_suggestions.map((sug, i) => (
              <div
                key={i}
                className="p-4 rounded-2xl bg-indigo-50/50 border border-indigo-100 text-xs sm:text-sm text-slate-700 leading-relaxed flex items-start gap-3"
              >
                <span className="w-6 h-6 rounded-full bg-indigo-600 text-white font-bold text-xs flex items-center justify-center flex-shrink-0 mt-0.5">
                  {i + 1}
                </span>
                <span>{sug}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recommended Interview Preparation Topics */}
      {analysis.recommended_interview_topics?.length > 0 && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-sm space-y-4">
          <h3 className="text-base font-bold font-heading text-slate-900 flex items-center gap-2">
            <Compass className="w-5 h-5 text-indigo-600" />
            Recommended Interview Topics for {targetRole}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {analysis.recommended_interview_topics.map((topicItem, i) => (
              <div
                key={i}
                className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col justify-between space-y-3"
              >
                <span className="font-bold text-xs sm:text-sm text-slate-800">
                  {topicItem}
                </span>
                <Link
                  to={`/preparation?search=${encodeURIComponent(topicItem.split(':')[0].trim())}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                >
                  Practice Topic Questions <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Disclaimer Notice */}
      <div className="p-4 rounded-2xl bg-slate-100 border border-slate-200/80 text-xs text-slate-500 flex items-start gap-3">
        <ShieldAlert className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" />
        <p>
          <strong>Notice:</strong> {analysis.disclaimer || 'AI resume analysis is provided for educational and interview preparation purposes only. It does not guarantee automated applicant tracking system (ATS) pass rates, interview invitations, or employment offers.'}
        </p>
      </div>
    </div>
  );
}
