import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  BookOpen,
  Plus,
  Bookmark,
  CheckCircle2,
  Filter,
  Sparkles,
  HelpCircle,
  RefreshCw,
  Search
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import questionService from '../services/questionService';
import bookmarkService from '../services/bookmarkService';
import QuestionCard from '../components/questions/QuestionCard';
import QuestionFilters from '../components/questions/QuestionFilters';
import AddQuestionModal from '../components/questions/AddQuestionModal';

export default function Preparation() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { isAuthenticated } = useAuth();
  const toast = useToast();

  // Filters state (with initial values from URL params if present)
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [topic, setTopic] = useState(searchParams.get('topic') || 'All');
  const [difficulty, setDifficulty] = useState(searchParams.get('difficulty') || 'All');
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [bookmarkedOnly, setBookmarkedOnly] = useState(searchParams.get('bookmarked') === 'true');

  const [questions, setQuestions] = useState([]);
  const [topics, setTopics] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Sync URL search params
  useEffect(() => {
    const params = {};
    if (category !== 'All') params.category = category;
    if (topic !== 'All') params.topic = topic;
    if (difficulty !== 'All') params.difficulty = difficulty;
    if (search.trim()) params.search = search.trim();
    if (bookmarkedOnly) params.bookmarked = 'true';
    setSearchParams(params, { replace: true });
  }, [category, topic, difficulty, search, bookmarkedOnly, setSearchParams]);

  // Load distinct topics for dropdown
  const loadTopics = useCallback(async () => {
    try {
      const res = await questionService.getTopics(category === 'All' ? null : category);
      if (res.status === 'success') {
        const list = Array.isArray(res.data) ? res.data : res.data?.topics || [];
        setTopics(list);
      }
    } catch (err) {
      console.warn('Could not load topics:', err);
    }
  }, [category]);

  useEffect(() => {
    loadTopics();
  }, [loadTopics]);

  // Fetch filtered questions
  const fetchQuestions = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        category,
        topic,
        difficulty,
        search,
        bookmarked_only: bookmarkedOnly,
      };
      const res = await questionService.getQuestions(params);
      if (res.status === 'success') {
        setQuestions(res.data.questions || []);
        setTotalCount(res.data.total || 0);
      }
    } catch (err) {
      console.error('Fetch questions error:', err);
      toast.error('Failed to load questions from database.');
    } finally {
      setLoading(false);
    }
  }, [category, topic, difficulty, search, bookmarkedOnly, toast]);

  useEffect(() => {
    fetchQuestions();
  }, [fetchQuestions]);

  // Toggle bookmark handler
  const handleBookmarkToggle = async (questionId, currentStatus) => {
    try {
      if (currentStatus) {
        await bookmarkService.removeBookmark(questionId);
        toast.info('Bookmark removed.');
      } else {
        await bookmarkService.addBookmark(questionId);
        toast.success('Question bookmarked!');
      }

      // Optimistically update local state
      setQuestions((prev) =>
        prev.map((q) =>
          (q.id || q._id) === questionId ? { ...q, is_bookmarked: !currentStatus } : q
        )
      );

      // If viewing bookmarked-only tab and item was unbookmarked, remove it from view
      if (bookmarkedOnly && currentStatus) {
        setQuestions((prev) => prev.filter((q) => (q.id || q._id) !== questionId));
        setTotalCount((prev) => Math.max(0, prev - 1));
      }
    } catch (err) {
      toast.error('Failed to update bookmark.');
    }
  };

  // Mark completed handler
  const handleMarkCompleted = async (questionId) => {
    try {
      await questionService.markCompleted(questionId);
      toast.success('Great job! Question marked as practiced.');
      setQuestions((prev) =>
        prev.map((q) =>
          (q.id || q._id) === questionId ? { ...q, is_completed: true } : q
        )
      );
    } catch (err) {
      toast.error('Failed to mark question completed.');
    }
  };

  // Add question handler
  const handleAddQuestion = async (newQuestionData) => {
    try {
      const res = await questionService.createQuestion(newQuestionData);
      if (res.status === 'success') {
        toast.success('Question added successfully!');
        fetchQuestions();
        loadTopics();
        return true;
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add question.');
      return false;
    }
  };

  const completedCount = questions.filter((q) => q.is_completed).length;
  const bookmarkedCount = questions.filter((q) => q.is_bookmarked).length;

  return (
    <div className="space-y-8 pb-16">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-semibold mb-2">
            <BookOpen className="w-3.5 h-3.5" />
            Interview Preparation Library
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-heading text-slate-900 tracking-tight">
            Topic-Wise Practice Questions
          </h1>
          <p className="text-sm text-slate-500">
            Study categorized technical and HR behavioral interview questions with model answers.
          </p>
        </div>

        {isAuthenticated && (
          <button
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs sm:text-sm shadow-md shadow-indigo-600/25 transition-all self-start md:self-auto"
          >
            <Plus className="w-4 h-4" />
            Add Practice Question
          </button>
        )}
      </div>

      {/* Progress & Summary Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-sm flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500 uppercase font-semibold">Total Filtered</p>
            <p className="text-lg font-extrabold text-slate-900">{totalCount}</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200/90 shadow-sm flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500 uppercase font-semibold">Practiced</p>
            <p className="text-lg font-extrabold text-emerald-700">{completedCount}</p>
          </div>
        </div>

        <div className="col-span-2 sm:col-span-1 bg-white p-4 rounded-xl border border-slate-200/90 shadow-sm flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
            <Bookmark className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500 uppercase font-semibold">Bookmarked</p>
            <p className="text-lg font-extrabold text-amber-700">{bookmarkedCount}</p>
          </div>
        </div>
      </div>

      {/* Filter Component */}
      <QuestionFilters
        category={category}
        setCategory={setCategory}
        topic={topic}
        setTopic={setTopic}
        difficulty={difficulty}
        setDifficulty={setDifficulty}
        search={search}
        setSearch={setSearch}
        bookmarkedOnly={bookmarkedOnly}
        setBookmarkedOnly={setBookmarkedOnly}
        topics={topics}
        isLoggedIn={isAuthenticated}
      />

      {/* Questions List */}
      {loading ? (
        <div className="space-y-4 animate-pulse">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-40 bg-slate-200/70 rounded-2xl"></div>
          ))}
        </div>
      ) : questions.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/90 shadow-sm space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
            <HelpCircle className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold font-heading text-slate-900">
              No Questions Found
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 max-w-sm mx-auto">
              No practice questions matched your active filters or search terms. Try clearing your filters or adding a new question.
            </p>
          </div>
          <button
            onClick={() => {
              setCategory('All');
              setTopic('All');
              setDifficulty('All');
              setSearch('');
              setBookmarkedOnly(false);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {questions.map((q) => (
            <QuestionCard
              key={q.id || q._id}
              question={q}
              onBookmarkToggle={handleBookmarkToggle}
              onMarkCompleted={handleMarkCompleted}
              isLoggedIn={isAuthenticated}
            />
          ))}
        </div>
      )}

      {/* Add Question Modal */}
      <AddQuestionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onQuestionAdded={handleAddQuestion}
      />
    </div>
  );
}
