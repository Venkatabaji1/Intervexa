import React from 'react';
import { CheckCircle2, AlertTriangle, ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function MasteryOverview({ strongTopics = [], weakTopics = [] }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Strong Topics Card */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <h4 className="text-base font-bold text-white font-heading">Strong Topics (≥ 7.0)</h4>
            </div>
            <span className="text-xs px-2.5 py-0.5 rounded-full font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              {strongTopics.length} Mastered
            </span>
          </div>

          <p className="text-xs text-slate-400 mb-4">
            Areas where your technical accuracy and explanation depth consistently satisfy hiring criteria.
          </p>

          {strongTopics.length === 0 ? (
            <div className="p-4 rounded-xl bg-slate-950/40 border border-slate-800/80 text-center my-4">
              <p className="text-xs text-slate-400">
                No strong topics recorded yet. Score 7.0 or higher in interview sessions to unlock mastery badges.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {strongTopics.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-3 rounded-xl bg-slate-950/40 border border-emerald-500/15"
                >
                  <div className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-semibold text-slate-200">{item.topic}</p>
                      <span className="text-[11px] text-slate-400">{item.questions_attempted} attempts</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="font-mono font-bold text-sm text-emerald-400">
                      {item.average_score}
                    </span>
                    <span className="text-slate-500 text-xs"> / 10</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mt-5 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
          <span>Keep your edge by reviewing edge cases</span>
          <Link
            to="/preparation"
            className="flex items-center gap-1 text-emerald-400 hover:text-emerald-300 font-medium"
          >
            Review questions <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Weak / Areas for Growth Card */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center">
                <AlertTriangle className="w-4 h-4" />
              </div>
              <h4 className="text-base font-bold text-white font-heading">Priority Focus Areas (&lt; 7.0)</h4>
            </div>
            <span className="text-xs px-2.5 py-0.5 rounded-full font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
              {weakTopics.length} Need Focus
            </span>
          </div>

          <p className="text-xs text-slate-400 mb-4">
            Targeted topics with lower performance scores where targeted practice will yield immediate interview score gains.
          </p>

          {weakTopics.length === 0 ? (
            <div className="p-4 rounded-xl bg-slate-950/40 border border-slate-800/80 text-center my-4">
              <p className="text-xs text-slate-400">
                No weak topics detected. Either all evaluated topics are scored ≥ 7.0, or you haven't completed enough questions yet.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {weakTopics.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-3 rounded-xl bg-slate-950/40 border border-amber-500/15"
                >
                  <div className="flex items-center gap-2.5">
                    <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-semibold text-slate-200">{item.topic}</p>
                      <span className="text-[11px] text-slate-400">{item.questions_attempted} attempts</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <span className="font-mono font-bold text-sm text-amber-400">
                        {item.average_score}
                      </span>
                      <span className="text-slate-500 text-xs"> / 10</span>
                    </div>
                    <Link
                      to={`/preparation?topic=${encodeURIComponent(item.topic)}`}
                      className="px-2.5 py-1 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 text-xs font-semibold border border-amber-500/20 transition-colors"
                    >
                      Practice
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mt-5 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
          <span>Need explanations?</span>
          <Link
            to="/ai-assistant"
            className="flex items-center gap-1 text-indigo-400 hover:text-indigo-300 font-medium"
          >
            Ask AI Assistant <Sparkles className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
