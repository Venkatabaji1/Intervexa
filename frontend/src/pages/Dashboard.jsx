import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  BookOpen,
  Award,
  Clock,
  FileText,
  Bot,
  ArrowRight,
  RefreshCw,
  AlertCircle,
  Bookmark
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import analyticsService from '../services/analyticsService';
import StatCard from '../components/dashboard/StatCard';
import TopicBreakdownCard from '../components/dashboard/TopicBreakdownCard';
import RecentInterviewsTable from '../components/dashboard/RecentInterviewsTable';
import RecommendedTopicsCard from '../components/dashboard/RecommendedTopicsCard';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchStats = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await analyticsService.getDashboard();
      if (response.status === 'success') {
        setStats(response.data);
      } else {
        setError(response.message || 'Failed to fetch dashboard metrics.');
      }
    } catch (err) {
      console.error('Dashboard fetch error:', err);
      setError(
        err.response?.data?.message ||
        'Unable to load dashboard data. Please make sure the Flask backend and MongoDB Atlas are reachable.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  // Loading Skeleton State
  if (loading) {
    return (
      <div className="space-y-8 animate-pulse pb-12">
        <div className="h-40 bg-slate-200/80 rounded-3xl"></div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="h-32 bg-slate-200/80 rounded-2xl"></div>
          <div className="h-32 bg-slate-200/80 rounded-2xl"></div>
          <div className="h-32 bg-slate-200/80 rounded-2xl"></div>
          <div className="h-32 bg-slate-200/80 rounded-2xl"></div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 h-72 bg-slate-200/80 rounded-2xl"></div>
          <div className="h-72 bg-slate-200/80 rounded-2xl"></div>
        </div>
      </div>
    );
  }

  // Error State
  if (error) {
    return (
      <div className="py-12 max-w-xl mx-auto text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center mx-auto">
          <AlertCircle className="w-6 h-6" />
        </div>
        <h3 className="text-xl font-bold font-heading text-slate-900">Dashboard Unavailable</h3>
        <p className="text-sm text-slate-600 leading-relaxed">{error}</p>
        <button
          onClick={fetchStats}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm shadow transition-all"
        >
          <RefreshCw className="w-4 h-4" />
          Retry Connection
        </button>
      </div>
    );
  }

  const scoreDisplay = stats?.average_score > 0 ? `${stats.average_score} / 10` : 'N/A';
  const questionsCount = stats?.total_questions_attempted || 0;
  const completedInterviews = stats?.completed_interviews || 0;
  const practiceTime = stats?.practice_time || '0 mins';

  return (
    <div className="space-y-8 pb-12">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-indigo-900 via-indigo-950 to-slate-900 rounded-3xl p-6 sm:p-10 text-white shadow-xl relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            Interview Preparation Hub
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold font-heading tracking-tight">
            Welcome back, {user?.name || 'Candidate'}!
          </h1>
          <p className="text-slate-300 text-sm sm:text-base">
            Track your metrics, review AI feedback, and practice high-frequency interview questions.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            to="/mock-interview"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm shadow-lg shadow-indigo-600/30 transition-all hover:scale-105"
          >
            <Sparkles className="w-4 h-4" />
            Take Mock Interview
          </Link>
          <Link
            to="/preparation"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm backdrop-blur border border-white/10 transition-all"
          >
            <BookOpen className="w-4 h-4" />
            Browse Questions
          </Link>
        </div>
      </div>

      {/* 4 Core Dynamic Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Questions Attempted"
          value={questionsCount}
          icon={BookOpen}
          color="indigo"
          subtitle={`${stats?.total_bookmarks || 0} questions bookmarked`}
        />
        <StatCard
          title="Interviews Completed"
          value={completedInterviews}
          icon={Sparkles}
          color="purple"
          badge={`${stats?.total_interviews || 0} total sessions`}
          subtitle="One-on-one AI simulations"
        />
        <StatCard
          title="Average Interview Score"
          value={scoreDisplay}
          icon={Award}
          color="emerald"
          subtitle={
            stats?.latest_performance
              ? `Latest: ${stats.latest_performance.score}/10`
              : 'Complete a session to compute'
          }
        />
        <StatCard
          title="Total Practice Time"
          value={practiceTime}
          icon={Clock}
          color="amber"
          subtitle="Estimated time invested"
        />
      </div>

      {/* Main Analytics Grid: Recent Interviews & Topic Mastery */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <RecentInterviewsTable interviews={stats?.recent_interviews || []} />
        </div>
        <div>
          <TopicBreakdownCard
            strongTopics={stats?.strong_topics || []}
            weakTopics={stats?.weak_topics || []}
          />
        </div>
      </div>

      {/* Recommended Topics */}
      <RecommendedTopicsCard topics={stats?.recommended_topics || []} />

      {/* Quick Action Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-2">
        <Link
          to="/preparation"
          className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-sm hover:border-indigo-300 hover:shadow-md transition-all group flex flex-col justify-between space-y-4"
        >
          <div className="space-y-3">
            <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center group-hover:scale-105 transition-transform">
              <BookOpen className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-900 font-heading text-lg">
              Topic-Wise Question Bank
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Explore 15+ domains including Python, React.js, Flask, MongoDB, DSA, and behavioral HR questions.
            </p>
          </div>
          <div className="text-xs font-semibold text-indigo-600 flex items-center gap-1">
            Explore Questions <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </Link>

        <Link
          to="/mock-interview"
          className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-sm hover:border-indigo-300 hover:shadow-md transition-all group flex flex-col justify-between space-y-4"
        >
          <div className="space-y-3">
            <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Sparkles className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-900 font-heading text-lg">
              AI Mock Interview
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Select your target job role and experience level. Receive live evaluation, scores, and improvement tips.
            </p>
          </div>
          <div className="text-xs font-semibold text-purple-600 flex items-center gap-1">
            Configure Interview <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </Link>

        <Link
          to="/resume-analyzer"
          className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-sm hover:border-indigo-300 hover:shadow-md transition-all group flex flex-col justify-between space-y-4"
        >
          <div className="space-y-3">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:scale-105 transition-transform">
              <FileText className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-900 font-heading text-lg">
              AI Resume Analyzer
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Upload your PDF resume to extract skills, uncover skill gaps for target roles, and get study plans.
            </p>
          </div>
          <div className="text-xs font-semibold text-emerald-600 flex items-center gap-1">
            Upload Resume <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </Link>
      </div>
    </div>
  );
}
