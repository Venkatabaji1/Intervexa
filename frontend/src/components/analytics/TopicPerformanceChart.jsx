import React, { useState } from 'react';
import { BarChart2, Filter, CheckCircle2, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function TopicPerformanceChart({ topics = [] }) {
  const [selectedCategory, setSelectedCategory] = useState('All');

  const filteredTopics = topics.filter((t) => {
    if (selectedCategory === 'All') return true;
    return t.category?.toLowerCase() === selectedCategory.toLowerCase();
  });

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-sm">
      {/* Header and Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <BarChart2 className="w-5 h-5 text-indigo-400" />
            <h3 className="text-base font-bold text-white font-heading">Topic-Wise Performance</h3>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Average mastery score and questions completed per interview topic
          </p>
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800 self-start sm:self-auto">
          {['All', 'Technical', 'HR'].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                selectedCategory === cat
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Topics Bar List */}
      {filteredTopics.length === 0 ? (
        <div className="py-10 text-center">
          <p className="text-sm font-medium text-slate-300">No topic performance records found for this category.</p>
          <p className="text-xs text-slate-500 mt-1">
            Answer questions in <Link to="/preparation" className="text-indigo-400 underline">Interview Prep</Link> to build topic stats.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredTopics.map((item, idx) => {
            const scorePct = Math.min(100, Math.max(0, (item.average_score / 10) * 100));

            // Mastery styling
            let barColor = 'bg-rose-500';
            let badgeBg = 'bg-rose-500/10 text-rose-400 border-rose-500/20';

            if (item.average_score >= 8.5) {
              barColor = 'bg-emerald-500';
              badgeBg = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
            } else if (item.average_score >= 7.0) {
              barColor = 'bg-indigo-500';
              badgeBg = 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20';
            } else if (item.average_score >= 5.0) {
              barColor = 'bg-amber-500';
              badgeBg = 'bg-amber-500/10 text-amber-400 border-amber-500/20';
            }

            return (
              <div key={idx} className="group p-3.5 rounded-xl bg-slate-950/40 border border-slate-800/80 hover:border-slate-700 transition-colors">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 mb-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-sm text-slate-200 group-hover:text-white transition-colors">
                      {item.topic}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-800 text-slate-400 border border-slate-700">
                      {item.category || 'General'}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${badgeBg}`}>
                      {item.mastery || (item.average_score >= 7.0 ? 'Proficient' : 'Needs Focus')}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-xs text-slate-400 self-end sm:self-auto">
                    <span>
                      <strong className="text-slate-200">{item.questions_attempted}</strong> {item.questions_attempted === 1 ? 'question' : 'questions'}
                    </span>
                    <span className="text-slate-600">•</span>
                    <span className="font-mono font-bold text-sm text-white">
                      {item.average_score} <span className="text-slate-500 text-xs font-normal">/ 10</span>
                    </span>
                  </div>
                </div>

                {/* Progress Bar Track */}
                <div className="w-full h-2 bg-slate-800/90 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                    style={{ width: `${scorePct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
