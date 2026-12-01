import React, { useState, useEffect, useRef } from 'react';
import {
  Bot,
  Sparkles,
  Trash2,
  AlertCircle,
  Database,
  BookOpen,
  FileText,
  Compass,
  Code2,
  Users,
  ArrowUpRight,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import aiService from '../services/aiService';
import ChatMessage from '../components/assistant/ChatMessage';
import QuickPromptPills from '../components/assistant/QuickPromptPills';
import ChatInput from '../components/assistant/ChatInput';

const LOCAL_STORAGE_KEY = 'intervexa_chat_history';

const COACHING_MODES = [
  { id: 'general', label: 'Balanced Coach', icon: Compass, prefix: '' },
  { id: 'technical', label: 'Technical Deep-Dive', icon: Code2, prefix: '[Technical Deep-Dive] ' },
  { id: 'behavioral', label: 'HR & STAR Method', icon: Users, prefix: '[HR Behavioral STAR] ' },
  { id: 'resume', label: 'Resume-Grounded', icon: FileText, prefix: '[Based on my Resume] ' },
];

export default function AIAssistant() {
  const { user } = useAuth();
  const [messages, setMessages] = useState(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [input, setInput] = useState('');
  const [selectedMode, setSelectedMode] = useState('general');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [ragStatus, setRagStatus] = useState(null);

  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(messages));
    } catch {
      // Ignore storage quota issues
    }
  }, [messages]);

  useEffect(() => {
    aiService
      .getRagStatus()
      .then((status) => setRagStatus(status))
      .catch(() => setRagStatus(null));
  }, []);

  const handleSendMessage = async (textToSend = null) => {
    const rawContent = (textToSend || input).trim();
    if (!rawContent || isLoading) return;

    const modeObj = COACHING_MODES.find((m) => m.id === selectedMode);
    const outgoingContent =
      !textToSend && modeObj?.prefix && !rawContent.startsWith('[')
        ? `${modeObj.prefix}${rawContent}`
        : rawContent;

    setError(null);
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const userMessage = {
      role: 'user',
      content: rawContent,
      timestamp: now,
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInput('');
    setIsLoading(true);

    try {
      const historyPayload = updatedMessages.map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const res = await aiService.chatWithAssistant(outgoingContent, historyPayload);

      const assistantMessage = {
        role: 'assistant',
        content: res.reply,
        suggested_followups: res.suggested_followups || [],
        rag_sources: res.rag_sources || [],
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err) {
      setError(err.response?.data?.message || 'AI Assistant is currently unavailable. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearChat = () => {
    if (window.confirm('Clear your current AI Assistant conversation?')) {
      setMessages([]);
      localStorage.removeItem(LOCAL_STORAGE_KEY);
      setError(null);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row gap-5 h-[calc(100vh-7.5rem)]">
      {/* Left Studio Sidebar: RAG Context & Coaching Modes */}
      <aside className="lg:w-72 flex-shrink-0 flex flex-col gap-4">
        {/* Coaching Modes Card */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-4 h-4 text-indigo-600" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Coaching Mode
            </h2>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-1 gap-1.5">
            {COACHING_MODES.map((mode) => {
              const Icon = mode.icon;
              const active = selectedMode === mode.id;
              return (
                <button
                  key={mode.id}
                  onClick={() => setSelectedMode(mode.id)}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all text-left ${
                    active
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Icon className={`w-4 h-4 flex-shrink-0 ${active ? 'text-white' : 'text-indigo-500'}`} />
                  <span className="truncate">{mode.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Live MongoDB RAG Context Card */}
        <div className="hidden lg:flex flex-col bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex-1 justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Database className="w-4 h-4 text-indigo-600" />
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  MongoDB RAG Context
                </h2>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                Active
              </span>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed mb-4">
              Every reply retrieves relevant chunks from your MongoDB vector store before generating guidance.
            </p>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <span className="flex items-center gap-2 text-slate-600 font-medium">
                  <BookOpen className="w-3.5 h-3.5 text-indigo-500" />
                  Knowledge Base
                </span>
                <span className="font-mono font-bold text-slate-900">
                  {ragStatus ? ragStatus.knowledge_base_chunks : '—'}
                </span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <span className="flex items-center gap-2 text-slate-600 font-medium">
                  <Database className="w-3.5 h-3.5 text-purple-500" />
                  Question Bank
                </span>
                <span className="font-mono font-bold text-slate-900">
                  {ragStatus ? ragStatus.question_bank_chunks : '—'}
                </span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <span className="flex items-center gap-2 text-slate-600 font-medium">
                  <FileText className="w-3.5 h-3.5 text-emerald-500" />
                  Your Resume
                </span>
                <span className="font-mono font-bold text-slate-900">
                  {ragStatus ? ragStatus.user_resume_chunks : '—'}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100">
            <Link
              to="/resume-analyzer"
              className="flex items-center justify-between text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              <span>
                {ragStatus?.user_resume_chunks > 0 ? 'Update Resume Context' : 'Index PDF Resume for RAG'}
              </span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </aside>

      {/* Main Conversation Workspace */}
      <section className="flex-1 flex flex-col bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden min-h-0">
        {/* Chat Header */}
        <header className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100 bg-white flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-500 flex items-center justify-center text-white shadow-sm shadow-indigo-500/20">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-bold font-heading text-slate-900">
                  AI Interview Coach
                </h1>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100">
                  RAG Enabled
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Tailored for <span className="font-semibold text-slate-700">{user?.name || 'Candidate'}</span>
              </p>
            </div>
          </div>

          {messages.length > 0 && (
            <button
              onClick={handleClearChat}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-500 hover:text-rose-600 hover:bg-rose-50 border border-slate-200 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear</span>
            </button>
          )}
        </header>

        {/* Scrollable Message Thread */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 space-y-5 bg-slate-50/40">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-6 px-2">
              <div className="w-14 h-14 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 mb-4">
                <Sparkles className="w-7 h-7" />
              </div>
              <h2 className="text-xl font-bold font-heading text-slate-900 mb-1.5">
                What would you like to practice today?
              </h2>
              <p className="text-sm text-slate-500 max-w-md mb-6">
                Ask technical questions, run an HR STAR mock round, or query insights grounded in your uploaded resume and MongoDB knowledge base.
              </p>
              <div className="w-full max-w-3xl">
                <QuickPromptPills onSelectPrompt={(promptText) => handleSendMessage(promptText)} />
              </div>
            </div>
          ) : (
            <>
              {messages.map((msg, idx) => (
                <ChatMessage
                  key={idx}
                  message={msg}
                  onSelectFollowup={(followup) => handleSendMessage(followup)}
                />
              ))}

              {isLoading && (
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100 flex items-center justify-center flex-shrink-0">
                    <Bot className="w-4 h-4 animate-pulse" />
                  </div>
                  <div className="bg-slate-50 border border-slate-200 rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-2.5">
                    <div className="flex space-x-1">
                      <span className="w-2 h-2 rounded-full bg-indigo-500 animate-bounce [animation-delay:-0.3s]" />
                      <span className="w-2 h-2 rounded-full bg-indigo-500 animate-bounce [animation-delay:-0.15s]" />
                      <span className="w-2 h-2 rounded-full bg-indigo-500 animate-bounce" />
                    </div>
                    <span className="text-xs text-slate-500 font-medium">
                      Retrieving RAG context & composing answer...
                    </span>
                  </div>
                </div>
              )}

              {error && (
                <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <div ref={messagesEndRef} />
            </>
          )}
        </div>

        {/* Docked Composer */}
        <div className="p-3 sm:p-4 border-t border-slate-100 bg-white flex-shrink-0">
          <ChatInput
            input={input}
            setInput={setInput}
            onSend={() => handleSendMessage()}
            isLoading={isLoading}
          />
        </div>
      </section>
    </div>
  );
}
