import React from 'react';
import { Award, AlertTriangle, BookOpen, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function TopicBreakdownCard({ strongTopics = [], weakTopics = [] }) {
  const hasData = strongTopics.length > 0 || weakTopics.length > 0;

  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-sm flex flex-col justify-between space-y-6">
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <div>
          <h3 className="text-base font-bold font-heading text-slate-900 flex items-center gap-2">
            <Award className="w-5 h-5 text-indigo-600" />
            Topic Mastery Breakdown
          </h3>
          <p className="text-xs text-slate-500">
            Calculated from your submitted answer evaluations
          </p>
        </div>
      </div>

      {!hasData ? (
        <div className="py-8 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
            <BookOpen className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-semibold text-slate-800">No topic scores yet</p>
            <p className="text-xs text-slate-500 max-w-xs mx-auto">
              Attempt technical or HR practice questions to discover your strong and weak topics.
            </p>
          </div>
          <Link
            to="/preparation"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700 pt-1"
          >
            Start practicing now <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Strong Topics */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-emerald-700">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                Strong Topics (Score ≥ 7.0)
              </span>
              <span>{strongTopics.length}</span>
            </div>
            {strongTopics.length === 0 ? (
              <p className="text-xs text-slate-400 italic">None yet. Keep practicing!</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {strongTopics.map((item) => (
                  <span
                    key={item.topic}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-medium"
                  >
                    <span>{item.topic}</span>
                    <span className="px-1.5 py-0.5 rounded-md bg-emerald-200/60 font-bold text-[10px]">
                      {item.score}/10
                    </span>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Weak Topics */}
          <div className="space-y-2.5 pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-amber-700">
              <span className="flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                Focus Areas (Score &lt; 7.0)
              </span>
              <span>{weakTopics.length}</span>
            </div>
            {weakTopics.length === 0 ? (
              <p className="text-xs text-slate-400 italic">No low-scoring topics detected.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {weakTopics.map((item) => (
                  <span
                    key={item.topic}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 text-amber-800 border border-amber-200 text-xs font-medium"
                  >
                    <span>{item.topic}</span>
                    <span className="px-1.5 py-0.5 rounded-md bg-amber-200/60 font-bold text-[10px]">
                      {item.score}/10
                    </span>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
