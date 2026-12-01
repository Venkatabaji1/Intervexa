import React, { useState } from 'react';
import { History, Search, ArrowUpRight, CheckCircle2, Clock, Play } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function InterviewHistoryTable({ history = [] }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const filteredHistory = history.filter((item) => {
    const matchesSearch =
      (item.job_role || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.interview_type || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.experience_level || '').toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === 'all' || item.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-sm">
      {/* Header and Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-indigo-400" />
            <h3 className="text-base font-bold text-white font-heading">Interview Session History</h3>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Log of all initialized and completed AI mock interview rounds
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          {/* Search Box */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              placeholder="Search by role or type..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full sm:w-56 pl-9 pr-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </div>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300 focus:outline-none focus:border-indigo-500"
          >
            <option value="all">All Sessions</option>
            <option value="completed">Completed Only</option>
            <option value="in_progress">In Progress</option>
          </select>
        </div>
      </div>

      {/* Table */}
      {filteredHistory.length === 0 ? (
        <div className="py-12 text-center">
          <p className="text-sm font-semibold text-slate-300">No interview sessions found.</p>
          <p className="text-xs text-slate-500 mt-1">
            {searchTerm || statusFilter !== 'all'
              ? 'Try adjusting your search criteria.'
              : 'Launch your first AI mock interview session to build performance records.'}
          </p>
          <div className="mt-4">
            <Link
              to="/mock-interview"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md shadow-indigo-600/20 transition-all"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              Start Mock Interview
            </Link>
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto -mx-6 px-6">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider text-[11px]">
                <th className="pb-3 font-semibold">Target Job Role</th>
                <th className="pb-3 font-semibold">Type & Level</th>
                <th className="pb-3 font-semibold">Date & Time</th>
                <th className="pb-3 font-semibold">Questions</th>
                <th className="pb-3 font-semibold">Score</th>
                <th className="pb-3 font-semibold">Status</th>
                <th className="pb-3 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredHistory.map((item) => {
                const isCompleted = item.status === 'completed';
                const score = item.overall_score !== undefined && item.overall_score !== null
                  ? Number(item.overall_score).toFixed(1)
                  : null;

                const dateStr = item.created_at
                  ? new Date(item.created_at).toLocaleDateString([], {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric'
                    })
                  : 'N/A';

                return (
                  <tr key={item._id || item.id} className="hover:bg-slate-800/40 transition-colors">
                    {/* Role */}
                    <td className="py-3.5 font-semibold text-slate-200">
                      {item.job_role || 'General Interview'}
                    </td>

                    {/* Type & Level */}
                    <td className="py-3.5 text-slate-400">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-medium">
                          {item.interview_type || 'Technical'}
                        </span>
                        <span className="text-slate-500">{item.experience_level || 'Mid-Level'}</span>
                      </div>
                    </td>

                    {/* Date */}
                    <td className="py-3.5 text-slate-400 whitespace-nowrap">
                      {dateStr}
                    </td>

                    {/* Questions */}
                    <td className="py-3.5 text-slate-300 font-mono">
                      {Array.isArray(item.questions) ? item.questions.length : (item.num_questions || '5')} Qs
                    </td>

                    {/* Score */}
                    <td className="py-3.5">
                      {isCompleted && score !== null ? (
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full font-bold font-mono text-[11px] ${
                            Number(score) >= 7.0
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                              : 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                          }`}
                        >
                          {score} / 10
                        </span>
                      ) : (
                        <span className="text-slate-500 italic text-[11px]">Pending</span>
                      )}
                    </td>

                    {/* Status */}
                    <td className="py-3.5">
                      {isCompleted ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Completed
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-400">
                          <Clock className="w-3.5 h-3.5" />
                          In Progress
                        </span>
                      )}
                    </td>

                    {/* Action */}
                    <td className="py-3.5 text-right whitespace-nowrap">
                      <Link
                        to="/mock-interview"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition-colors"
                      >
                        {isCompleted ? 'Review' : 'Resume'}
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
