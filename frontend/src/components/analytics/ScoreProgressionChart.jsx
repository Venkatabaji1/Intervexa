import React, { useState } from 'react';
import { TrendingUp, Sparkles, HelpCircle } from 'lucide-react';

export default function ScoreProgressionChart({ progression = [] }) {
  const [hoveredPoint, setHoveredPoint] = useState(null);

  if (!progression || progression.length === 0) {
    return (
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-indigo-400" />
            <h3 className="text-base font-bold text-white font-heading">Score Progression Over Time</h3>
          </div>
        </div>
        <div className="py-12 flex flex-col items-center justify-center text-center px-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center mb-3">
            <Sparkles className="w-6 h-6" />
          </div>
          <p className="text-sm font-semibold text-slate-200">No mock interview sessions recorded yet</p>
          <p className="text-xs text-slate-400 max-w-sm mt-1">
            Complete your first AI mock interview to generate historical score trends and performance curves.
          </p>
        </div>
      </div>
    );
  }

  // Chart Dimensions & Padding
  const width = 760;
  const height = 260;
  const paddingLeft = 45;
  const paddingRight = 35;
  const paddingTop = 25;
  const paddingBottom = 40;

  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;

  // X coordinate calculation
  const getX = (index) => {
    if (progression.length === 1) return paddingLeft + chartWidth / 2;
    return paddingLeft + (index / (progression.length - 1)) * chartWidth;
  };

  // Y coordinate calculation (score 0 to 10)
  const getY = (score) => {
    const clamped = Math.max(0, Math.min(10, score));
    return paddingTop + chartHeight - (clamped / 10) * chartHeight;
  };

  // Construct SVG Path
  const points = progression.map((item, idx) => ({
    x: getX(idx),
    y: getY(item.score),
    data: item
  }));

  const pathD = points.reduce((acc, pt, idx) => {
    if (idx === 0) return `M ${pt.x} ${pt.y}`;
    // Simple line curve
    const prev = points[idx - 1];
    const cpX = (prev.x + pt.x) / 2;
    return `${acc} C ${cpX} ${prev.y}, ${cpX} ${pt.y}, ${pt.x} ${pt.y}`;
  }, '');

  // Closed area path for gradient
  const firstPt = points[0];
  const lastPt = points[points.length - 1];
  const baselineY = paddingTop + chartHeight;
  const areaD = `${pathD} L ${lastPt.x} ${baselineY} L ${firstPt.x} ${baselineY} Z`;

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-indigo-400" />
            <h3 className="text-base font-bold text-white font-heading">Score Progression Over Time</h3>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Chronological trend across your completed mock interview sessions
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs text-slate-400">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-0.5 bg-indigo-500 rounded" />
            <span>Interview Score</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-0.5 bg-emerald-500/70 border-b border-dashed border-emerald-400" />
            <span>Pass Benchmark (7.0)</span>
          </div>
        </div>
      </div>

      {/* SVG Canvas */}
      <div className="relative w-full overflow-hidden">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto overflow-visible select-none"
        >
          <defs>
            <linearGradient id="scoreAreaGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6366f1" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#6366f1" stopOpacity="0.0" />
            </linearGradient>
            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#6366f1" floodOpacity="0.5" />
            </filter>
          </defs>

          {/* Grid lines and Y labels */}
          {[10, 7.5, 5, 2.5, 0].map((val) => {
            const y = getY(val);
            const isBenchmark = val === 7.5 || val === 7;
            return (
              <g key={val}>
                <line
                  x1={paddingLeft}
                  y1={y}
                  x2={width - paddingRight}
                  y2={y}
                  stroke={isBenchmark ? '#10b981' : '#334155'}
                  strokeDasharray={isBenchmark ? '4 4' : '2 4'}
                  strokeOpacity={isBenchmark ? 0.35 : 0.3}
                  strokeWidth="1"
                />
                <text
                  x={paddingLeft - 10}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-slate-500 text-[10px] font-mono"
                >
                  {val}
                </text>
              </g>
            );
          })}

          {/* Benchmark Target Reference 7.0 line */}
          <line
            x1={paddingLeft}
            y1={getY(7.0)}
            x2={width - paddingRight}
            y2={getY(7.0)}
            stroke="#10b981"
            strokeDasharray="4 4"
            strokeOpacity="0.4"
            strokeWidth="1.2"
          />

          {/* Area Fill */}
          <path d={areaD} fill="url(#scoreAreaGradient)" />

          {/* Line Stroke */}
          <path
            d={pathD}
            fill="none"
            stroke="#6366f1"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            filter="url(#glow)"
          />

          {/* Interactive Data Points */}
          {points.map((pt, idx) => {
            const isHovered = hoveredPoint && hoveredPoint.data.id === pt.data.id;
            return (
              <g key={idx}>
                {/* Outer touch zone */}
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r="14"
                  fill="transparent"
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredPoint(pt)}
                  onMouseLeave={() => setHoveredPoint(null)}
                />

                {/* Visible Node */}
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isHovered ? 6 : 4.5}
                  fill={pt.data.score >= 7.0 ? '#10b981' : '#6366f1'}
                  stroke="#0f172a"
                  strokeWidth="2.5"
                  className="transition-all duration-150 cursor-pointer"
                  onMouseEnter={() => setHoveredPoint(pt)}
                  onMouseLeave={() => setHoveredPoint(null)}
                />

                {/* X axis labels */}
                <text
                  x={pt.x}
                  y={height - 12}
                  textAnchor="middle"
                  className={`text-[10px] font-mono transition-colors ${
                    isHovered ? 'fill-indigo-400 font-bold' : 'fill-slate-500'
                  }`}
                >
                  {pt.data.date}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Hover Tooltip Overlay */}
        {hoveredPoint && (
          <div
            className="absolute z-20 pointer-events-none transform -translate-x-1/2 -translate-y-full bg-slate-950/95 border border-indigo-500/40 rounded-xl px-3.5 py-2 shadow-2xl backdrop-blur-md text-xs transition-all"
            style={{
              left: `${(hoveredPoint.x / width) * 100}%`,
              top: `${(hoveredPoint.y / height) * 100}%`,
              marginTop: '-12px'
            }}
          >
            <div className="flex items-center justify-between gap-3 font-semibold text-white">
              <span>{hoveredPoint.data.job_role}</span>
              <span className={`px-1.5 py-0.5 rounded text-[11px] font-bold ${
                hoveredPoint.data.score >= 7.0 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-indigo-500/20 text-indigo-400'
              }`}>
                {hoveredPoint.data.score}/10
              </span>
            </div>
            <div className="flex items-center gap-2 text-[10px] text-slate-400 mt-1">
              <span>{hoveredPoint.data.full_date || hoveredPoint.data.date}</span>
              <span>•</span>
              <span>{hoveredPoint.data.experience_level}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
