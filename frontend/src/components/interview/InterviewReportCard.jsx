import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  ArrowRight,
  RotateCcw,
  LayoutDashboard,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

export default function InterviewReportCard({
  report,
  interview,
  answers = [],
  onRetake,
}) {
  const [expandedAnswers, setExpandedAnswers] = useState(false);

  const overallScore = report?.overall_score || interview?.overall_score || 0.0;
  const questionsCount = report?.total_questions || answers.length || 0;

  const getScoreColor = (sc) => {
    if (sc >= 7.5) return 'text-emerald-600 bg-emerald-50 border-emerald-200';
    if (sc >= 5.0) return 'text-amber-600 bg-amber-50 border-amber-200';
    return 'text-rose-600 bg-rose-50 border-rose-200';
  };

  return (
    <div className="max-w-4xl mx-auto bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/90 shadow-xl shadow-slate-200/50 space-y-8 animate-in fade-in duration-300">
      {/* Report Header */}
      <div className="text-center space-y-3 pb-4 border-b border-slate-100">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-600 to-indigo-500 text-white flex items-center justify-center mx-auto shadow-lg shadow-indigo-500/30">
          <Award className="w-7 h-7" />
        </div>
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            Interview Evaluation Completed
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold font-heading text-slate-900">
            Final Interview Performance Report
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            {interview?.job_role} • {interview?.experience_level} • {interview?.interview_type}
          </p>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200/80 text-center space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Overall Score
          </p>
          <div className="flex items-center justify-center gap-1">
            <span className="text-3xl sm:text-4xl font-extrabold font-heading text-indigo-600">
              {overallScore}
            </span>
            <span className="text-sm text-slate-400 font-medium">/10</span>
          </div>
          <p className="text-[11px] text-slate-400">Holistic performance rating</p>
        </div>

        <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200/80 text-center space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Questions Answered
          </p>
          <div className="text-3xl sm:text-4xl font-extrabold font-heading text-slate-900">
            {questionsCount}
          </div>
          <p className="text-[11px] text-slate-400">Total simulated questions</p>
        </div>

        <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200/80 text-center space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Average Answer Score
          </p>
          <div className="flex items-center justify-center gap-1">
            <span className="text-3xl sm:text-4xl font-extrabold font-heading text-emerald-600">
              {report?.average_score || overallScore}
            </span>
            <span className="text-sm text-slate-400 font-medium">/10</span>
          </div>
          <p className="text-[11px] text-slate-400">Mean question evaluation</p>
        </div>
      </div>

      {/* Executive Summary */}
      {report?.summary && (
        <div className="p-5 rounded-2xl bg-indigo-50/60 border border-indigo-200/80 text-xs sm:text-sm text-indigo-950 leading-relaxed font-sans">
          <strong>Summary Evaluation:</strong> {report.summary}
        </div>
      )}

      {/* Strong & Weak Areas Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 rounded-2xl bg-emerald-50/60 border border-emerald-200/80 space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-900 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            Demonstrated Strong Areas
          </h4>
          <ul className="space-y-2 text-xs sm:text-sm text-emerald-950">
            {report?.strong_areas?.length ? (
              report.strong_areas.map((area, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-emerald-500 font-bold">•</span>
                  <span>{area}</span>
                </li>
              ))
            ) : (
              <li className="text-slate-400 italic">Continue practicing to establish strong areas.</li>
            )}
          </ul>
        </div>

        <div className="p-6 rounded-2xl bg-amber-50/60 border border-amber-200/80 space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-amber-900 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            Key Improvement Areas
          </h4>
          <ul className="space-y-2 text-xs sm:text-sm text-amber-950">
            {report?.weak_areas?.length ? (
              report.weak_areas.map((area, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-amber-500 font-bold">•</span>
                  <span>{area}</span>
                </li>
              ))
            ) : (
              <li className="text-emerald-700 font-medium">No major deficiencies detected!</li>
            )}
          </ul>
        </div>
      </div>

      {/* Improvement Suggestions */}
      {report?.suggestions?.length > 0 && (
        <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
            <Lightbulb className="w-4 h-4 text-amber-500" />
            Personalized Study Roadmap
          </h4>
          <ul className="space-y-2 text-xs sm:text-sm text-slate-700">
            {report.suggestions.map((sug, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="text-indigo-600 font-bold">{i + 1}.</span>
                <span>{sug}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Answer History Accordion */}
      {answers.length > 0 && (
        <div className="space-y-4 pt-2 border-t border-slate-100">
          <button
            onClick={() => setExpandedAnswers(!expandedAnswers)}
            className="flex items-center justify-between w-full text-xs font-bold uppercase tracking-wider text-slate-700 hover:text-indigo-600 transition-colors"
          >
            <span>Review All {answers.length} Question Responses & Feedback</span>
            {expandedAnswers ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {expandedAnswers && (
            <div className="space-y-4 pt-2">
              {answers.map((ans, idx) => (
                <div
                  key={idx}
                  className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 text-xs sm:text-sm"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-900">
                      Q{idx + 1}: {ans.question}
                    </span>
                    <span className={`px-2.5 py-0.5 rounded-full font-bold text-xs border ${getScoreColor(ans.score)}`}>
                      {ans.score}/10
                    </span>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-slate-200 text-slate-700 italic">
                    "{ans.submitted_answer}"
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-100">
        <Link
          to="/dashboard"
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs sm:text-sm font-semibold transition-all"
        >
          <LayoutDashboard className="w-4 h-4" />
          Return to Dashboard
        </Link>

        <button
          onClick={onRetake}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-bold shadow-lg shadow-indigo-600/30 transition-all"
        >
          <RotateCcw className="w-4 h-4" />
          Start Another Mock Interview
        </button>
      </div>
    </div>
  );
}
