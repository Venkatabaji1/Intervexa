import React from 'react';
import { Code2, Database, Users, MapPin, Layers, FileText } from 'lucide-react';

const STARTER_PROMPTS = [
  {
    icon: Code2,
    category: 'Backend / Node.js',
    text: 'Explain the Node.js Event Loop and microtask vs macrotask priority.',
  },
  {
    icon: Code2,
    category: 'Frontend / React',
    text: 'Give me 5 React interview questions on hooks and reconciliation.',
  },
  {
    icon: Database,
    category: 'MongoDB & RAG',
    text: 'How do MongoDB compound indexes and the ESR rule optimize queries?',
  },
  {
    icon: Layers,
    category: 'System Design',
    text: 'How do you design a resilient REST API with JWT and rate limiting?',
  },
  {
    icon: Users,
    category: 'HR Behavioral',
    text: 'Ask me a conflict management behavioral question and critique my STAR answer.',
  },
  {
    icon: FileText,
    category: 'Resume Coaching',
    text: 'Based on my uploaded resume, what technical topics should I review first?',
  },
];

export default function QuickPromptPills({ onSelectPrompt }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 w-full">
      {STARTER_PROMPTS.map((prompt, idx) => {
        const Icon = prompt.icon;
        return (
          <button
            key={idx}
            onClick={() => onSelectPrompt(prompt.text)}
            className="flex items-start gap-3 p-3.5 text-left rounded-2xl bg-white hover:bg-indigo-50/50 border border-slate-200 hover:border-indigo-300 transition-all group shadow-xs"
          >
            <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors flex-shrink-0">
              <Icon className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider block mb-0.5">
                {prompt.category}
              </span>
              <p className="text-xs text-slate-600 group-hover:text-slate-900 line-clamp-2 leading-relaxed font-medium">
                {prompt.text}
              </p>
            </div>
          </button>
        );
      })}
    </div>
  );
}
