import React, { useState } from 'react';
import {
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Lightbulb,
  Copy,
  Check,
  ArrowRight,
  Award
} from 'lucide-react';

export default function AnswerFeedbackCard({
  feedback,
  score,
  hasNext,
  onContinue,
  isCompleting,
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getScoreColor = (sc) => {
    if (sc >= 7.5) return 'text-emerald-600 bg-emerald-50 border-emerald-200';
    if (sc >= 5.0) return 'text-amber-600 bg-amber-50 border-amber-200';
    return 'text-rose-600 bg-rose-50 border-rose-200';
  };

  return (
    <div className="max-w-3xl mx-auto bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/90 shadow-xl shadow-slate-200/50 space-y-8 animate-in fade-in duration-300">
      {/* Score Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-6">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            AI Instant Answer Evaluation
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold font-heading text-slate-900">
            Performance Breakdown
          </h2>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Question Score:
          </span>
          <div
            className={`px-4 py-2 rounded-2xl border font-extrabold text-xl sm:text-2xl font-heading shadow-sm flex items-center gap-1.5 ${getScoreColor(
              score
            )}`}
          >
            <Award className="w-5 h-5" />
            <span>{score}</span>
            <span className="text-xs font-medium text-slate-400">/10</span>
          </div>
        </div>
      </div>

      {/* Grid: What was answered correctly vs Missing concepts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Correct Points */}
        <div className="p-5 rounded-2xl bg-emerald-50/60 border border-emerald-200/80 space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            What You Answered Correctly
          </h4>
          <ul className="space-y-2 text-xs sm:text-sm text-emerald-950">
            {feedback?.correct_points?.length ? (
              feedback.correct_points.map((pt, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-emerald-500 font-bold">•</span>
                  <span>{pt}</span>
                </li>
              ))
            ) : (
              <li className="text-slate-400 italic">No specific strengths captured.</li>
            )}
          </ul>
        </div>

        {/* Missing Concepts */}
        <div className="p-5 rounded-2xl bg-amber-50/60 border border-amber-200/80 space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-amber-800 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            Missing Concepts & Nuances
          </h4>
          <ul className="space-y-2 text-xs sm:text-sm text-amber-950">
            {feedback?.missing_concepts?.length ? (
              feedback.missing_concepts.map((pt, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-amber-500 font-bold">•</span>
                  <span>{pt}</span>
                </li>
              ))
            ) : (
              <li className="text-emerald-700 font-medium">None! Comprehensive response.</li>
            )}
          </ul>
        </div>
      </div>

      {/* Incorrect Information (if present) */}
      {feedback?.incorrect_information && (
        <div className="p-4 rounded-2xl bg-rose-50/60 border border-rose-200/80 space-y-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-rose-800 flex items-center gap-2">
            <XCircle className="w-4 h-4 text-rose-600" />
            Factual Corrections / Inaccuracies
          </h4>
          <div className="text-xs sm:text-sm text-rose-950 pl-6">
            {Array.isArray(feedback.incorrect_information)
              ? feedback.incorrect_information.join(', ')
              : feedback.incorrect_information}
          </div>
        </div>
      )}

      {/* Improvement Suggestions */}
      {feedback?.suggestions?.length > 0 && (
        <div className="p-5 rounded-2xl bg-indigo-50/60 border border-indigo-200/80 space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-900 flex items-center gap-2">
            <Lightbulb className="w-4 h-4 text-indigo-600" />
            Actionable Improvement Suggestions
          </h4>
          <ul className="space-y-2 text-xs sm:text-sm text-indigo-950">
            {feedback.suggestions.map((sug, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="text-indigo-500 font-bold">•</span>
                <span>{sug}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Improved Sample Answer */}
      {feedback?.sample_answer && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
              Improved Model Answer
            </h4>
            <button
              onClick={() => handleCopy(feedback.sample_answer)}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-slate-800 transition-colors"
            >
              {copied ? (
                <>
                  <Check className="w-3 h-3 text-emerald-600" /> Copied!
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" /> Copy
                </>
              )}
            </button>
          </div>
          <div className="bg-slate-900 text-slate-200 p-5 rounded-2xl text-xs sm:text-sm leading-relaxed font-sans shadow-inner">
            {feedback.sample_answer}
          </div>
        </div>
      )}

      {/* Bottom Continue Action */}
      <div className="pt-4 border-t border-slate-100 flex justify-end">
        <button
          onClick={onContinue}
          disabled={isCompleting}
          className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-lg shadow-indigo-600/30 transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-60"
        >
          {hasNext ? 'Continue to Next Question' : 'Complete Interview & View Final Report'}
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
