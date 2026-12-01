import React from 'react';
import { Award, CheckCircle2, TrendingUp, TrendingDown, Minus, Target, HelpCircle, Layers } from 'lucide-react';

export default function PerformanceSummaryCards({ summary }) {
  if (!summary) return null;

  const {
    total_interviews = 0,
    completed_interviews = 0,
    completion_rate = 0,
    total_questions_attempted = 0,
    average_score = 0,
    highest_score = 0,
    lowest_score = 0,
    trend = 'steady',
    score_delta = 0
  } = summary;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* 1. Average Score Card */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-sm relative overflow-hidden group hover:border-slate-700 transition-colors">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Average Score</span>
          <div className="w-9 h-9 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center">
            <Award className="w-5 h-5" />
          </div>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-extrabold text-white font-heading">{average_score}</span>
          <span className="text-xs text-slate-400 font-medium">/ 10</span>
        </div>
        <div className="mt-3 flex items-center gap-1.5 text-xs font-medium">
          {trend === 'improving' ? (
            <span className="flex items-center gap-1 text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
              <TrendingUp className="w-3.5 h-3.5" />
              +{score_delta} pts trend
            </span>
          ) : trend === 'declining' ? (
            <span className="flex items-center gap-1 text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
              <TrendingDown className="w-3.5 h-3.5" />
              {score_delta} pts trend
            </span>
          ) : (
            <span className="flex items-center gap-1 text-slate-400 bg-slate-800 px-2 py-0.5 rounded-full border border-slate-700">
              <Minus className="w-3.5 h-3.5" />
              Consistent pace
            </span>
          )}
          <span className="text-slate-500 text-[11px]">across sessions</span>
        </div>
      </div>

      {/* 2. Total Interviews Card */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-sm relative overflow-hidden group hover:border-slate-700 transition-colors">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Mock Interviews</span>
          <div className="w-9 h-9 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center">
            <Layers className="w-5 h-5" />
          </div>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-extrabold text-white font-heading">{completed_interviews}</span>
          <span className="text-xs text-slate-400 font-medium">completed</span>
        </div>
        <div className="mt-3 flex items-center gap-2 text-xs text-slate-400">
          <span className="text-purple-400 font-semibold">{total_interviews}</span> total initiated
          <span className="text-slate-600">•</span>
          <span className="text-slate-400 font-medium">{completion_rate}% completion</span>
        </div>
      </div>

      {/* 3. Questions Attempted Card */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-sm relative overflow-hidden group hover:border-slate-700 transition-colors">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Questions Answered</span>
          <div className="w-9 h-9 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center">
            <HelpCircle className="w-5 h-5" />
          </div>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-extrabold text-white font-heading">{total_questions_attempted}</span>
          <span className="text-xs text-slate-400 font-medium">questions</span>
        </div>
        <div className="mt-3 flex items-center gap-1.5 text-xs text-emerald-400">
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>Practice & mock combined</span>
        </div>
      </div>

      {/* 4. Score High / Low Spread Card */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-sm relative overflow-hidden group hover:border-slate-700 transition-colors">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Score Spread</span>
          <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
            <Target className="w-5 h-5" />
          </div>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-extrabold text-emerald-400 font-heading">{highest_score}</span>
          <span className="text-xs text-slate-400 font-medium">peak / {lowest_score} min</span>
        </div>
        <div className="mt-3 flex items-center gap-1.5 text-xs text-slate-400">
          <span className="w-2 h-2 rounded-full bg-emerald-400" />
          <span>Benchmark target: 7.0+</span>
        </div>
      </div>
    </div>
  );
}
