import React, { useState } from 'react';
import { Sparkles, Briefcase, Award, Layers, Hash, Loader2 } from 'lucide-react';

const COMMON_ROLES = [
  'Python Developer',
  'Full-Stack Developer',
  'Frontend Developer',
  'Backend Developer',
  'Java Developer',
  'React Developer',
  'DevOps Engineer'
];

export default function InterviewConfigCard({ onStart, isStarting }) {
  const [jobRole, setJobRole] = useState('Python Developer');
  const [customRole, setCustomRole] = useState('');
  const [experienceLevel, setExperienceLevel] = useState('Mid-Level');
  const [interviewType, setInterviewType] = useState('Technical');
  const [numQuestions, setNumQuestions] = useState(5);
  const [difficulty, setDifficulty] = useState('Intermediate');

  const handleSubmit = (e) => {
    e.preventDefault();
    const finalRole = jobRole === 'Custom' ? customRole.trim() || 'Software Engineer' : jobRole;
    onStart({
      job_role: finalRole,
      experience_level: experienceLevel,
      interview_type: interviewType,
      num_questions: numQuestions,
      difficulty,
    });
  };

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/90 shadow-xl shadow-slate-200/50 space-y-8">
      {/* Header */}
      <div className="space-y-2 text-center">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 to-indigo-500 text-white flex items-center justify-center mx-auto shadow-md shadow-indigo-500/25">
          <Sparkles className="w-6 h-6" />
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold font-heading text-slate-900 tracking-tight">
          Configure Your AI Mock Interview
        </h2>
        <p className="text-sm text-slate-500 max-w-md mx-auto">
          Tailor the questions, difficulty, and job role to match your upcoming real-world interview.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Job Role Selection */}
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
            <Briefcase className="w-4 h-4 text-indigo-600" />
            Target Job Role
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {COMMON_ROLES.map((role) => (
              <button
                type="button"
                key={role}
                onClick={() => setJobRole(role)}
                className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-all text-left ${
                  jobRole === role
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-indigo-300'
                }`}
              >
                {role}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setJobRole('Custom')}
              className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-all text-left ${
                jobRole === 'Custom'
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-indigo-300'
              }`}
            >
              Other Role...
            </button>
          </div>

          {jobRole === 'Custom' && (
            <input
              type="text"
              value={customRole}
              onChange={(e) => setCustomRole(e.target.value)}
              placeholder="e.g. AI Prompt Engineer, Data Scientist"
              required
              className="w-full mt-2 p-3 rounded-xl border border-slate-200 focus:border-indigo-500 text-sm outline-none"
            />
          )}
        </div>

        {/* Experience Level & Category */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
              <Award className="w-4 h-4 text-indigo-600" />
              Experience Level
            </label>
            <select
              value={experienceLevel}
              onChange={(e) => setExperienceLevel(e.target.value)}
              className="w-full py-2.5 px-3.5 rounded-xl border border-slate-200 focus:border-indigo-500 text-xs sm:text-sm text-slate-800 bg-white outline-none"
            >
              <option value="Entry-Level">Entry-Level / Fresh Graduate</option>
              <option value="Mid-Level">Mid-Level (2 - 5 Years)</option>
              <option value="Senior">Senior Level (5+ Years)</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-indigo-600" />
              Interview Category
            </label>
            <select
              value={interviewType}
              onChange={(e) => setInterviewType(e.target.value)}
              className="w-full py-2.5 px-3.5 rounded-xl border border-slate-200 focus:border-indigo-500 text-xs sm:text-sm text-slate-800 bg-white outline-none"
            >
              <option value="Technical">Technical (Coding, Architecture, Core CS)</option>
              <option value="HR">HR & Behavioral (STAR scenarios, Culture)</option>
              <option value="Mixed">Mixed (Technical + Behavioral)</option>
            </select>
          </div>
        </div>

        {/* Questions Count & Difficulty */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
              <Hash className="w-4 h-4 text-indigo-600" />
              Number of Questions
            </label>
            <div className="grid grid-cols-4 gap-2">
              {[3, 5, 7, 10].map((num) => (
                <button
                  type="button"
                  key={num}
                  onClick={() => setNumQuestions(num)}
                  className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                    numQuestions === num
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {num} Qs
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
              Difficulty Tier
            </label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="w-full py-2.5 px-3.5 rounded-xl border border-slate-200 focus:border-indigo-500 text-xs sm:text-sm text-slate-800 bg-white outline-none"
            >
              <option value="Beginner">Beginner (Foundations & Core syntax)</option>
              <option value="Intermediate">Intermediate (Real-world scenarios & Tradeoffs)</option>
              <option value="Advanced">Advanced (High scalability, internals & design)</option>
            </select>
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={isStarting}
          className="w-full flex items-center justify-center gap-2.5 py-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-lg shadow-indigo-600/30 transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-60"
        >
          {isStarting ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              AI Generating Interview Questions...
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5" />
              Start Interactive AI Interview
            </>
          )}
        </button>
      </form>
    </div>
  );
}
