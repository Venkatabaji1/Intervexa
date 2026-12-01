import React from 'react';
import { Sparkles, Target, Compass, Award, CheckCircle } from 'lucide-react';

export default function About() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16">
      <div className="text-center space-y-4 max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-semibold">
          <Sparkles className="w-4 h-4" /> About Intervexa
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold font-heading text-slate-900 tracking-tight">
          Democratizing Interview Excellence with AI
        </h1>
        <p className="text-slate-600 text-lg">
          We believe every candidate deserves targeted, constructive feedback before walking into the interview room.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
            <Target className="w-5 h-5" />
          </div>
          <h3 className="text-lg font-bold font-heading text-slate-900">Our Mission</h3>
          <p className="text-slate-600 text-sm leading-relaxed">
            To provide student and professional developers with an accessible, intelligent preparation environment that reduces anxiety and builds genuine competence.
          </p>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
            <Compass className="w-5 h-5" />
          </div>
          <h3 className="text-lg font-bold font-heading text-slate-900">Practical Philosophy</h3>
          <p className="text-slate-600 text-sm leading-relaxed">
            AI feedback should be structured, constructive, and role-specific—pointing out both strengths and missing technical concepts without superficial fluff.
          </p>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
            <Award className="w-5 h-5" />
          </div>
          <h3 className="text-lg font-bold font-heading text-slate-900">Clean Architecture</h3>
          <p className="text-slate-600 text-sm leading-relaxed">
            Built using a monolithic Python Flask backend, React 18 frontend, and MongoDB Atlas. Engineered for speed, maintainability, and data security.
          </p>
        </div>
      </div>
    </div>
  );
}
