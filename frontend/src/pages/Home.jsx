import React from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  Bot,
  BrainCircuit,
  BarChart3,
  FileText,
  CheckCircle2,
  ArrowRight,
  Code2,
  Users2,
  ShieldCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Home() {
  const { isAuthenticated } = useAuth();

  const features = [
    {
      title: 'Interactive AI Mock Interviews',
      desc: 'Simulate realistic technical and behavioral interviews one question at a time. Receive instant, multi-dimensional feedback and actionable scoring out of 10.',
      icon: Sparkles,
      color: 'from-indigo-500 to-indigo-600',
    },
    {
      title: 'Curated Technical & HR Question Bank',
      desc: 'Explore categorized questions covering Python, React.js, Flask, MongoDB, DSA, and essential behavioral HR scenarios with complete sample answers.',
      icon: Code2,
      color: 'from-blue-500 to-indigo-600',
    },
    {
      title: 'AI Resume Analyzer & Matcher',
      desc: 'Upload your PDF resume. Our AI extracts technical competencies, identifies missing skills against target job roles, and recommends tailored interview topics.',
      icon: FileText,
      color: 'from-emerald-500 to-teal-600',
    },
    {
      title: 'Conversational AI Interview Coach',
      desc: 'Ask your AI coach to explain complex CS concepts, generate tailored prep roadmaps, or clarify tricky interview questions anytime.',
      icon: Bot,
      color: 'from-purple-500 to-indigo-600',
    },
    {
      title: 'Live Performance Analytics',
      desc: 'Track attempted questions, completed interviews, average scores, and identify your strongest and weakest topic areas with dynamic database metrics.',
      icon: BarChart3,
      color: 'from-amber-500 to-orange-600',
    },
    {
      title: 'Secure & Private Platform',
      desc: 'End-to-end user isolation with encrypted passwords and JWT token security. Your practice sessions, resumes, and answers remain 100% private.',
      icon: ShieldCheck,
      color: 'from-rose-500 to-pink-600',
    },
  ];

  const topics = [
    'Python', 'Java', 'JavaScript', 'React.js', 'Flask', 'FastAPI',
    'SQL', 'MongoDB', 'DBMS', 'Operating Systems', 'Computer Networks', 'DSA',
    'Self-introduction', 'Teamwork & Leadership', 'Conflict Resolution'
  ];

  return (
    <div className="space-y-24 pb-20">
      {/* Hero Section */}
      <section className="relative pt-12 sm:pt-20 overflow-hidden">
        {/* Subtle background glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-gradient-to-tr from-indigo-400/20 to-purple-400/20 blur-3xl -z-10 rounded-full pointer-events-none" />

        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs sm:text-sm font-semibold tracking-wide shadow-sm">
            <Sparkles className="w-4 h-4 text-indigo-600" />
            AI-Powered Interview Preparation Platform
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight font-heading text-slate-900 leading-[1.15]">
            Practice Smarter. <br />
            <span className="bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 bg-clip-text text-transparent">
              Perform Better.
            </span>
          </h1>

          <p className="max-w-2xl mx-auto text-lg sm:text-xl text-slate-600 leading-relaxed">
            The all-in-one preparation suite for developers and job seekers. Practice real interview questions, simulate AI mock interviews with instant feedback, and analyze your resume for your dream role.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link
              to={isAuthenticated ? "/dashboard" : "/register"}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-base shadow-lg shadow-indigo-600/25 transition-all hover:-translate-y-0.5"
            >
              <Sparkles className="w-5 h-5" />
              {isAuthenticated ? "Go to Dashboard" : "Start Practicing Free"}
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/features"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 font-semibold text-base border border-slate-300 shadow-sm transition-all"
            >
              Explore Features
            </Link>
          </div>

          {/* Social Proof Badges */}
          <div className="pt-8 flex flex-wrap items-center justify-center gap-6 sm:gap-10 text-xs font-semibold text-slate-500">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              Real AI Evaluation
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              Role-Specific Feedback
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              MongoDB Atlas Persistence
            </div>
          </div>
        </div>
      </section>

      {/* Topics Carousel / Pill Cloud */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-slate-900 rounded-3xl p-8 sm:p-12 text-white shadow-xl relative overflow-hidden">
          <div className="max-w-2xl space-y-3">
            <h3 className="text-2xl sm:text-3xl font-bold font-heading">
              Targeted Preparation Across 15+ Core Domains
            </h3>
            <p className="text-slate-400 text-sm sm:text-base">
              From low-level operating system internals to modern React workflows and behavioral HR scenarios.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5 pt-8">
            {topics.map((topic) => (
              <span
                key={topic}
                className="px-4 py-2 rounded-xl bg-slate-800/90 border border-slate-700 text-slate-200 text-xs sm:text-sm font-medium hover:border-indigo-500 hover:text-white transition-colors"
              >
                {topic}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Feature Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-4">
          <h2 className="text-3xl sm:text-4xl font-extrabold font-heading text-slate-900">
            Everything You Need to Ace Your Next Interview
          </h2>
          <p className="text-slate-600 text-base sm:text-lg">
            Purpose-built tools designed to give job seekers clear confidence before walking into real interviews.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm hover:shadow-md hover:border-indigo-200 transition-all flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-tr ${feature.color} flex items-center justify-center text-white shadow-md`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold font-heading text-slate-900">
                    {feature.title}
                  </h3>
                  <p className="text-slate-600 text-sm leading-relaxed">
                    {feature.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Call to Action Banner */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-indigo-600 via-indigo-700 to-purple-700 rounded-3xl p-8 sm:p-14 text-center text-white shadow-xl shadow-indigo-600/20 space-y-6">
          <h2 className="text-3xl sm:text-4xl font-extrabold font-heading">
            Ready to Take Your Interview Skills to the Next Level?
          </h2>
          <p className="text-indigo-100 max-w-xl mx-auto text-base sm:text-lg">
            Join thousands of candidates who practice smarter with AI feedback, comprehensive question banks, and resume optimization.
          </p>
          <div className="pt-2">
            <Link
              to={isAuthenticated ? "/dashboard" : "/register"}
              className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-white hover:bg-slate-100 text-indigo-700 font-bold text-base shadow-lg transition-transform hover:scale-105"
            >
              {isAuthenticated ? "Enter Dashboard" : "Create Your Free Account"}
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
