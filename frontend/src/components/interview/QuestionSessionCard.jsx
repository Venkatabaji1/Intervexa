import React, { useState } from 'react';
import { Sparkles, Send, Loader2, Lightbulb, AlertCircle } from 'lucide-react';

export default function QuestionSessionCard({
  question,
  questionIndex,
  totalQuestions,
  onSubmitAnswer,
  isEvaluating,
  onCancel,
}) {
  const [answer, setAnswer] = useState('');
  const [validationError, setValidationError] = useState('');

  const progressPercent = Math.round(((questionIndex + 1) / totalQuestions) * 100);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!answer.trim()) {
      setValidationError('Please type your answer before submitting.');
      return;
    }
    if (answer.trim().length < 15) {
      setValidationError('Your answer is quite short. Please provide a more detailed response to receive meaningful AI feedback.');
      return;
    }
    setValidationError('');
    onSubmitAnswer(answer.trim());
  };

  return (
    <div className="max-w-3xl mx-auto bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/90 shadow-xl shadow-slate-200/50 space-y-6">
      {/* Progress Header */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase tracking-wider">
          <span>Question {questionIndex + 1} of {totalQuestions}</span>
          <span className="text-indigo-600 font-bold">{progressPercent}% Completed</span>
        </div>
        <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-indigo-500 to-indigo-600 transition-all duration-300 rounded-full"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Question Details */}
      <div className="space-y-3 pt-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
            {question?.topic || 'General'}
          </span>
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700">
            {question?.difficulty || 'Intermediate'}
          </span>
        </div>

        <h3 className="text-xl sm:text-2xl font-bold font-heading text-slate-900 leading-snug">
          {question?.question}
        </h3>
      </div>

      {/* Answer Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
              Your Answer
            </label>
            <span className="text-xs text-slate-400 font-mono">
              {answer.trim().split(/\s+/).filter(Boolean).length} words
            </span>
          </div>

          <textarea
            rows={7}
            value={answer}
            onChange={(e) => {
              setAnswer(e.target.value);
              if (validationError) setValidationError('');
            }}
            placeholder="Type your response thoroughly. Explain core concepts, architectural reasoning, and relevant tradeoffs as you would in a live interview..."
            className="w-full p-4 rounded-2xl border border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 text-sm text-slate-800 placeholder-slate-400 leading-relaxed transition-all outline-none"
            disabled={isEvaluating}
          />
        </div>

        {validationError && (
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-medium flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0" />
            {validationError}
          </div>
        )}

        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-600 flex items-start gap-2.5">
          <Lightbulb className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
          <span>
            <strong>Pro Tip:</strong> Structure your response clearly. For technical questions, mention edge cases and performance. For HR questions, use the STAR format (Situation, Task, Action, Result).
          </span>
        </div>

        <div className="flex items-center justify-between pt-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={isEvaluating}
            className="px-4 py-2 text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors"
          >
            Quit Interview
          </button>

          <button
            type="submit"
            disabled={isEvaluating}
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-md shadow-indigo-600/25 transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-60"
          >
            {isEvaluating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                AI Evaluating Your Answer...
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                Submit Answer
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
