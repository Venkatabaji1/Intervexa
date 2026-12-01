import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Calendar, ArrowRight, PlayCircle } from 'lucide-react';

export default function RecentInterviewsTable({ interviews = [] }) {
  const getScoreBadge = (score) => {
    if (score >= 7.0) {
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    } else if (score >= 5.0) {
      return 'bg-amber-50 text-amber-700 border-amber-200';
    } else {
      return 'bg-rose-50 text-rose-700 border-rose-200';
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden flex flex-col justify-between">
      <div className="p-6 border-b border-slate-100 flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold font-heading text-slate-900 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-600" />
            Recent Interview Sessions
          </h3>
          <p className="text-xs text-slate-500">
            Past AI mock interviews and evaluation scores
          </p>
        </div>
        <Link
          to="/mock-interview"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
        >
          New Interview <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {interviews.length === 0 ? (
        <div className="p-10 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
            <PlayCircle className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-semibold text-slate-800">No interview sessions recorded</p>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              You haven't participated in any AI mock interviews yet. Start one now to evaluate your technical and HR skills.
            </p>
          </div>
          <Link
            to="/mock-interview"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm transition-all"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Start First AI Interview
          </Link>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500 text-[11px] font-semibold uppercase tracking-wider border-b border-slate-200/70">
              <tr>
                <th className="py-3 px-6">Job Role</th>
                <th className="py-3 px-6">Level</th>
                <th className="py-3 px-6">Score</th>
                <th className="py-3 px-6">Date</th>
                <th className="py-3 px-6 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {interviews.map((session) => {
                const dateStr = session.created_at
                  ? new Date(session.created_at).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })
                  : 'Recent';

                return (
                  <tr key={session.id || session._id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-4 px-6 font-semibold text-slate-800">
                      {session.job_role || 'General Interview'}
                    </td>
                    <td className="py-4 px-6 text-xs text-slate-600">
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium">
                        {session.experience_level || 'Mid-Level'}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${getScoreBadge(
                          session.overall_score || 0
                        )}`}
                      >
                        {session.overall_score ? `${session.overall_score}/10` : 'Pending'}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-xs text-slate-500 flex items-center gap-1.5 pt-4">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      {dateStr}
                    </td>
                    <td className="py-4 px-6 text-right">
                      <Link
                        to={`/mock-interview?session=${session.id || session._id}`}
                        className="text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                      >
                        Review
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
