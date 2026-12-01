import React, { useRef, useEffect } from 'react';
import { Send, Loader2 } from 'lucide-react';

export default function ChatInput({ input, setInput, onSend, isLoading }) {
  const textareaRef = useRef(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 160)}px`;
    }
  }, [input]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!isLoading && input.trim()) {
        onSend();
      }
    }
  };

  return (
    <div className="w-full bg-white rounded-2xl border border-slate-200 focus-within:border-indigo-400 focus-within:ring-4 focus-within:ring-indigo-500/10 p-2.5 shadow-sm transition-all">
      <div className="flex items-end gap-2">
        <textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask about technical concepts, coding patterns, HR STAR answers, or your resume..."
          disabled={isLoading}
          maxLength={2000}
          rows={1}
          className="flex-1 bg-transparent text-slate-800 placeholder-slate-400 text-sm resize-none outline-none focus:ring-0 leading-relaxed max-h-40 py-2 px-3"
        />

        <button
          onClick={onSend}
          disabled={isLoading || !input.trim()}
          className={`p-2.5 rounded-xl flex items-center justify-center transition-all flex-shrink-0 ${
            isLoading || !input.trim()
              ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
              : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm shadow-indigo-600/20'
          }`}
          title="Send message"
        >
          {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
        </button>
      </div>

      <div className="flex items-center justify-between mt-1.5 pt-1.5 border-t border-slate-100 px-3 text-[11px] text-slate-400">
        <span>
          <kbd className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-mono text-[10px] border border-slate-200">Enter</kbd> to send •{' '}
          <kbd className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-mono text-[10px] border border-slate-200">Shift + Enter</kbd> new line
        </span>
        <span>{input.length} / 2000</span>
      </div>
    </div>
  );
}
