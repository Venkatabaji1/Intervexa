import React from 'react';
import { Search, X, Bookmark, Filter } from 'lucide-react';

export default function QuestionFilters({
  category,
  setCategory,
  topic,
  setTopic,
  difficulty,
  setDifficulty,
  search,
  setSearch,
  bookmarkedOnly,
  setBookmarkedOnly,
  topics = [],
  isLoggedIn = true,
}) {
  const categories = ['All', 'Technical', 'HR'];
  const difficulties = ['All', 'Beginner', 'Intermediate', 'Advanced'];

  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-sm space-y-6">
      {/* Top: Category Tabs & Bookmarks Toggle */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => {
                setCategory(cat);
                setTopic('All'); // Reset topic when category changes
              }}
              className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                category === cat
                  ? 'bg-white text-indigo-600 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {cat === 'All' ? 'All Questions' : `${cat} Questions`}
            </button>
          ))}
        </div>

        {isLoggedIn && (
          <button
            onClick={() => setBookmarkedOnly(!bookmarkedOnly)}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-all ${
              bookmarkedOnly
                ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm shadow-indigo-600/30'
                : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300'
            }`}
          >
            <Bookmark className={`w-4 h-4 ${bookmarkedOnly ? 'fill-white' : ''}`} />
            Bookmarked Only
          </button>
        )}
      </div>

      {/* Bottom: Search & Dropdown Selectors */}
      <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {/* Search Input */}
        <div className="sm:col-span-2 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search questions or keywords..."
            className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 text-xs sm:text-sm text-slate-800 placeholder-slate-400 transition-all outline-none"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="p-1 text-slate-400 hover:text-slate-600 absolute right-3 top-1/2 -translate-y-1/2"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Topic Selector */}
        <div>
          <select
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="w-full py-2.5 px-3.5 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 text-xs sm:text-sm text-slate-800 bg-white transition-all outline-none"
          >
            <option value="All">All Topics</option>
            {topics.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        {/* Difficulty Selector */}
        <div>
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            className="w-full py-2.5 px-3.5 rounded-xl border border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 text-xs sm:text-sm text-slate-800 bg-white transition-all outline-none"
          >
            {difficulties.map((diff) => (
              <option key={diff} value={diff}>
                {diff === 'All' ? 'All Difficulties' : diff}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
