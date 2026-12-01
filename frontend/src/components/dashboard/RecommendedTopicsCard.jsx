import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, ArrowRight, BookOpen } from 'lucide-react';

export default function RecommendedTopicsCard({ topics = [] }) {
  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-sm space-y-5">
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <div>
          <h3 className="text-base font-bold font-heading text-slate-900 flex items-center gap-2">
            <Compass className="w-5 h-5 text-indigo-600" />
            Recommended Practice Topics
          </h3>
          <p className="text-xs text-slate-500">
            Personalized suggestions based on weak areas and high-impact interview themes
          </p>
        </div>
        <Link
          to="/preparation"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
        >
          View All Topics <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {topics.map((item) => (
          <div
            key={item.topic}
            className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 hover:border-indigo-300 hover:bg-white hover:shadow-sm transition-all flex flex-col justify-between space-y-3"
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm text-slate-900 font-heading">
                  {item.topic}
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                  {item.category || 'Topic'}
                </span>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                {item.reason}
              </p>
            </div>

            <Link
              to={`/preparation?topic=${encodeURIComponent(item.topic)}`}
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800 pt-1"
            >
              <BookOpen className="w-3.5 h-3.5" />
              Practice Questions
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
