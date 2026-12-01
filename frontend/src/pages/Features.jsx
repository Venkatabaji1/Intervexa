import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, BrainCircuit, FileText, Bot, BarChart3, ShieldCheck, Check } from 'lucide-react';

export default function Features() {
  const detailedFeatures = [
    {
      title: 'Real-Time AI Mock Interviews',
      subtitle: 'Simulate high-stakes interviews with adaptive evaluation',
      points: [
        'Custom role configuration (Python Developer, Full-Stack, Frontend, Backend, Java)',
        'One-question-at-a-time focus mimicking real interview pacing',
        'Multi-vector scoring: Technical correctness, completeness, clarity, relevance',
        'Targeted feedback outlining correct points, missing concepts, and improved sample answers',
      ],
      icon: Sparkles,
    },
    {
      title: 'Topic-Wise Technical & HR Library',
      subtitle: 'Complete practice questions with verified explanations',
      points: [
        'Covers Python, Java, JavaScript, React.js, Flask, FastAPI, SQL, and MongoDB',
        'Essential CS fundamentals: DBMS, Operating Systems, Computer Networks, DSA',
        'Structured behavioral HR questions using the STAR methodology',
        'One-click question bookmarking and status tracking stored in MongoDB Atlas',
      ],
      icon: BrainCircuit,
    },
    {
      title: 'Targeted AI Resume Analyzer',
      subtitle: 'Bridge the gap between your resume and your target job requirements',
      points: [
        'Direct PDF parsing using high-performance pure-Python PDF extractors',
        'Automatic technical skill, framework, and project extraction',
        'Role-specific gap analysis highlighting underrepresented competencies',
        'Actionable resume optimization recommendations and personalized study topics',
      ],
      icon: FileText,
    },
    {
      title: 'Conversational AI Interview Coach',
      subtitle: 'Your 24/7 personal tech and behavioral mentor',
      points: [
        'Ask conceptual questions like "Explain Python decorators with memory diagrams"',
        'Generate structured preparation roadmaps for backend and full-stack positions',
        'Request practice coding puzzles, SQL queries, or mock behavioral questions on-demand',
      ],
      icon: Bot,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16">
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <h1 className="text-4xl sm:text-5xl font-extrabold font-heading text-slate-900 tracking-tight">
          Comprehensive Tools for Every Interview Stage
        </h1>
        <p className="text-lg text-slate-600">
          Intervexa combines modern LLM intelligence with structured full-stack preparation to help you land your dream software engineering role.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {detailedFeatures.map((feat) => {
          const Icon = feat.icon;
          return (
            <div
              key={feat.title}
              className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm flex flex-col justify-between space-y-6"
            >
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-200 text-indigo-600 flex items-center justify-center">
                  <Icon className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold font-heading text-slate-900">{feat.title}</h3>
                  <p className="text-sm text-slate-500 font-medium">{feat.subtitle}</p>
                </div>
                <ul className="space-y-3 pt-2">
                  {feat.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-3 text-sm text-slate-600">
                      <div className="mt-0.5 w-4 h-4 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center flex-shrink-0">
                        <Check className="w-3 h-3" />
                      </div>
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-slate-900 rounded-3xl p-8 sm:p-12 text-center text-white space-y-6">
        <h3 className="text-2xl sm:text-3xl font-bold font-heading">Ready to test your readiness?</h3>
        <p className="text-slate-400 max-w-lg mx-auto text-sm sm:text-base">
          Sign up in seconds and experience real AI mock interviews with instant feedback.
        </p>
        <Link
          to="/register"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm shadow-lg shadow-indigo-600/30"
        >
          Create Free Account
        </Link>
      </div>
    </div>
  );
}
