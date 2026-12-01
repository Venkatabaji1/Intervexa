import React, { useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Check,
  Sparkles,
  BookOpen
} from 'lucide-react';

export default function QuestionCard({
  question,
  onBookmarkToggle,
  onMarkCompleted,
  isLoggedIn = true,
}) {
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);
  const [completing, setCompleting] = useState(false);

  const getDifficultyBadge = (diff) => {
    switch (diff?.toLowerCase()) {
      case 'beginner':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'advanced':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'intermediate':
      default:
        return 'bg-amber-50 text-amber-700 border-amber-200';
    }
  };

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleComplete = async () => {
    if (question.is_completed || completing) return;
    setCompleting(true);
    await onMarkCompleted(question.id || question._id);
    setCompleting(false);
  };

  return (
    <div
      className={`bg-white rounded-2xl border transition-all duration-200 overflow-hidden shadow-sm hover:shadow-md ${
        question.is_completed ? 'border-emerald-200/80' : 'border-slate-200/90'
      }`}
    >
      <div className="p-6 space-y-4">
        {/* Header Tags & Actions */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold uppercase tracking-wider bg-slate-100 text-slate-700">
              {question.category || 'Technical'}
            </span>
            <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
              {question.topic || 'General'}
            </span>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${getDifficultyBadge(
                question.difficulty
              )}`}
            >
              {question.difficulty || 'Intermediate'}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {/* Completion Pill */}
            {question.is_completed ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                Completed
              </span>
            ) : isLoggedIn ? (
              <button
                onClick={handleComplete}
                disabled={completing}
                className="px-2.5 py-1 rounded-lg text-xs font-semibold text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 border border-transparent hover:border-emerald-200 transition-colors"
                title="Mark this question as practiced/completed"
              >
                Mark Practiced
              </button>
            ) : null}

            {/* Bookmark Button */}
            {isLoggedIn && (
              <button
                onClick={() => onBookmarkToggle(question.id || question._id, question.is_bookmarked)}
                className={`p-2 rounded-xl transition-colors ${
                  question.is_bookmarked
                    ? 'text-indigo-600 bg-indigo-50 border border-indigo-200'
                    : 'text-slate-400 hover:text-indigo-600 hover:bg-slate-100'
                }`}
                title={question.is_bookmarked ? 'Remove Bookmark' : 'Bookmark Question'}
                aria-label="Bookmark Question"
              >
                <Bookmark
                  className={`w-4 h-4 ${question.is_bookmarked ? 'fill-indigo-600' : ''}`}
                />
              </button>
            )}
          </div>
        </div>

        {/* Question Text */}
        <h3 className="text-base sm:text-lg font-bold font-heading text-slate-900 leading-snug">
          {question.question}
        </h3>

        {/* Expand / Reveal Toggle */}
        <button
          onClick={() => setExpanded(!expanded)}
          className="inline-flex items-center gap-2 text-xs font-semibold text-indigo-600 hover:text-indigo-800 transition-colors pt-1"
        >
          {expanded ? (
            <>
              <ChevronUp className="w-4 h-4" />
              Hide Sample Answer & Explanation
            </>
          ) : (
            <>
              <ChevronDown className="w-4 h-4" />
              Reveal Sample Answer & Explanation
            </>
          )}
        </button>
      </div>

      {/* Accordion Content */}
      {expanded && (
        <div className="bg-slate-50/80 border-t border-slate-100 p-6 space-y-5 animate-in fade-in duration-200">
          {/* Sample Answer */}
          {question.sample_answer && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                  Model Sample Answer
                </span>
                <button
                  onClick={() => handleCopy(question.sample_answer)}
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
              <div className="bg-white p-4 rounded-xl border border-slate-200 text-sm text-slate-700 leading-relaxed font-sans shadow-sm">
                {question.sample_answer}
              </div>
            </div>
          )}

          {/* Explanation */}
          {question.explanation && (
            <div className="space-y-1.5">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-indigo-600" />
                Interviewer Concept Breakdown
              </span>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed pl-1">
                {question.explanation}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
