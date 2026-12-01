import React, { useState, useEffect } from 'react';
import { BarChart3, RefreshCw, AlertCircle, Play, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import analyticsService from '../services/analyticsService';
import PerformanceSummaryCards from '../components/analytics/PerformanceSummaryCards';
import ScoreProgressionChart from '../components/analytics/ScoreProgressionChart';
import TopicPerformanceChart from '../components/analytics/TopicPerformanceChart';
import MasteryOverview from '../components/analytics/MasteryOverview';
import InterviewHistoryTable from '../components/analytics/InterviewHistoryTable';

export default function Analytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const fetchAnalytics = async (isManualRefresh = false) => {
    if (isManualRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);

    try {
      const response = await analyticsService.getPerformance();
      setData(response.data || response);
    } catch (err) {
      console.error('Error fetching analytics:', err);
      setError(err.response?.data?.message || 'Failed to load performance analytics.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto space-y-6 animate-pulse">
        {/* Header Skeleton */}
        <div className="h-16 bg-slate-900/60 rounded-2xl border border-slate-800" />
        {/* Stat Cards Skeleton */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 bg-slate-900/60 rounded-2xl border border-slate-800" />
          ))}
        </div>
        {/* Chart Skeleton */}
        <div className="h-72 bg-slate-900/60 rounded-2xl border border-slate-800" />
        {/* Split Grid Skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-80 bg-slate-900/60 rounded-2xl border border-slate-800" />
          <div className="h-80 bg-slate-900/60 rounded-2xl border border-slate-800" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto py-12 px-4 text-center">
        <div className="w-14 h-14 rounded-2xl bg-rose-500/10 text-rose-400 border border-rose-500/20 flex items-center justify-center mx-auto mb-4">
          <AlertCircle className="w-7 h-7" />
        </div>
        <h3 className="text-lg font-bold text-white mb-2">Unable to Load Analytics</h3>
        <p className="text-sm text-slate-400 max-w-md mx-auto mb-6">{error}</p>
        <button
          onClick={() => fetchAnalytics()}
          className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm shadow-md shadow-indigo-600/20 transition-all inline-flex items-center gap-2"
        >
          <RefreshCw className="w-4 h-4" />
          Retry Connection
        </button>
      </div>
    );
  }

  const {
    summary = {},
    score_progression = [],
    topic_performance = [],
    strong_topics = [],
    weak_topics = [],
    interview_history = []
  } = data || {};

  const hasActivity =
    summary.total_interviews > 0 ||
    summary.total_questions_attempted > 0 ||
    topic_performance.length > 0;

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/60 border border-slate-800 rounded-2xl p-5 backdrop-blur-sm">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-500 flex items-center justify-center text-white shadow-md shadow-indigo-500/20">
            <BarChart3 className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold font-heading text-white">Performance Analytics</h1>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                Live MongoDB Metrics
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Comprehensive telemetry across your interview rounds, topic mastery, and preparation progression
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <button
            onClick={() => fetchAnalytics(true)}
            disabled={refreshing}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700/80 transition-all disabled:opacity-50"
            title="Refresh analytics data"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-indigo-400' : ''}`} />
            <span>{refreshing ? 'Syncing...' : 'Refresh'}</span>
          </button>

          <Link
            to="/mock-interview"
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/30 transition-all"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>New Mock</span>
          </Link>
        </div>
      </div>

      {/* Zero State Alert Banner if brand new user */}
      {!hasActivity && (
        <div className="p-6 rounded-2xl bg-gradient-to-r from-indigo-950/40 to-slate-900 border border-indigo-500/30 text-slate-200 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center flex-shrink-0">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">Your Analytics Journey Begins Here</h4>
              <p className="text-xs text-slate-400 mt-0.5">
                Complete practice questions or take an AI mock interview to generate personalized telemetry and score progression charts.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2.5 flex-shrink-0">
            <Link
              to="/preparation"
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors"
            >
              Practice Questions
            </Link>
            <Link
              to="/mock-interview"
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md shadow-indigo-600/20 transition-colors"
            >
              Start First Mock
            </Link>
          </div>
        </div>
      )}

      {/* 1. Summary Score & Volume Cards */}
      <PerformanceSummaryCards summary={summary} />

      {/* 2. Score Progression Chart (Improvement over time) */}
      <ScoreProgressionChart progression={score_progression} />

      {/* 3. Topic-Wise Performance & Mastery Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <TopicPerformanceChart topics={topic_performance} />
        </div>
        <div className="lg:col-span-1">
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-sm h-full flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-base font-bold text-white font-heading">Mastery Benchmarks</h4>
                <span className="text-xs font-mono text-indigo-400 font-bold">Rubric</span>
              </div>
              <p className="text-xs text-slate-400 mb-5">
                Evaluation levels established against standard engineering and behavioral interview rubrics.
              </p>

              <div className="space-y-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-950/40 border border-emerald-500/20">
                  <div className="flex items-center justify-between font-semibold text-emerald-400 mb-1">
                    <span>Mastered (8.5 - 10.0)</span>
                    <span>Consistently strong</span>
                  </div>
                  <p className="text-slate-400 text-[11px]">
                    Provides architectural depth, trade-offs, edge cases, and articulate explanations.
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-slate-950/40 border border-indigo-500/20">
                  <div className="flex items-center justify-between font-semibold text-indigo-400 mb-1">
                    <span>Proficient (7.0 - 8.4)</span>
                    <span>Ready for hiring rounds</span>
                  </div>
                  <p className="text-slate-400 text-[11px]">
                    Understands core mechanisms and syntax clearly with solid practical rationale.
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-slate-950/40 border border-amber-500/20">
                  <div className="flex items-center justify-between font-semibold text-amber-400 mb-1">
                    <span>Developing (5.0 - 6.9)</span>
                    <span>Needs structured review</span>
                  </div>
                  <p className="text-slate-400 text-[11px]">
                    Understands concept basics but misses nuances, edge cases, or production considerations.
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-slate-950/40 border border-rose-500/20">
                  <div className="flex items-center justify-between font-semibold text-rose-400 mb-1">
                    <span>Needs Focus (&lt; 5.0)</span>
                    <span>Immediate priority</span>
                  </div>
                  <p className="text-slate-400 text-[11px]">
                    Lacks foundational explanations or technical accuracy. Review reference answers.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
              <span>Looking for practice?</span>
              <Link to="/preparation" className="text-indigo-400 hover:text-indigo-300 font-semibold">
                Explore Questions →
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Strong vs Weak Topics Mastery Overview */}
      <MasteryOverview strongTopics={strong_topics} weakTopics={weak_topics} />

      {/* 5. Complete Interview History Table */}
      <InterviewHistoryTable history={interview_history} />
    </div>
  );
}
