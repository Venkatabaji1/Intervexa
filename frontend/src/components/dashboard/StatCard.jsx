import React from 'react';

export default function StatCard({ title, value, icon: Icon, subtitle, color = 'indigo', badge }) {
  const colorMap = {
    indigo: {
      bg: 'bg-indigo-50/70 border-indigo-100',
      iconBg: 'bg-indigo-600 text-white shadow-indigo-500/20',
      text: 'text-indigo-600',
    },
    emerald: {
      bg: 'bg-emerald-50/70 border-emerald-100',
      iconBg: 'bg-emerald-600 text-white shadow-emerald-500/20',
      text: 'text-emerald-600',
    },
    amber: {
      bg: 'bg-amber-50/70 border-amber-100',
      iconBg: 'bg-amber-600 text-white shadow-amber-500/20',
      text: 'text-amber-600',
    },
    purple: {
      bg: 'bg-purple-50/70 border-purple-100',
      iconBg: 'bg-purple-600 text-white shadow-purple-500/20',
      text: 'text-purple-600',
    },
  };

  const scheme = colorMap[color] || colorMap.indigo;

  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden flex flex-col justify-between">
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            {title}
          </p>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold font-heading text-slate-900">
              {value}
            </span>
            {badge && (
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                {badge}
              </span>
            )}
          </div>
        </div>
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-md ${scheme.iconBg}`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>

      {subtitle && (
        <div className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-500 flex items-center justify-between">
          <span>{subtitle}</span>
        </div>
      )}
    </div>
  );
}
