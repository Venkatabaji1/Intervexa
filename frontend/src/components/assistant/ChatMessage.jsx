import React, { useState } from 'react';
import { Bot, User, Copy, Check, Sparkles, BookOpen, FileText, Database } from 'lucide-react';

function MarkdownRenderer({ content }) {
  if (!content) return null;

  const codeBlockRegex = /```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g;
  const parts = [];
  let lastIndex = 0;
  let match;

  while ((match = codeBlockRegex.exec(content)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ type: 'text', data: content.substring(lastIndex, match.index) });
    }
    parts.push({
      type: 'code',
      language: match[1] || 'code',
      code: match[2].trim(),
    });
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < content.length) {
    parts.push({ type: 'text', data: content.substring(lastIndex) });
  }

  return (
    <div className="space-y-2.5 leading-relaxed text-[14.5px] text-slate-700">
      {parts.map((part, idx) =>
        part.type === 'code' ? (
          <CodeSnippetBlock key={idx} language={part.language} code={part.code} />
        ) : (
          <TextParagraphs key={idx} text={part.data} />
        )
      )}
    </div>
  );
}

function CodeSnippetBlock({ language, code }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="rounded-xl overflow-hidden border border-slate-800 bg-slate-950 my-3 shadow-sm">
      <div className="flex items-center justify-between px-4 py-2 bg-slate-900 border-b border-slate-800 text-xs text-slate-400">
        <span className="font-mono uppercase font-semibold text-indigo-400">{language || 'code'}</span>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-emerald-400 font-medium">Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="p-4 overflow-x-auto text-xs font-mono text-slate-100 leading-relaxed">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function TextParagraphs({ text }) {
  const lines = text.split('\n');
  return (
    <>
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={idx} className="h-1.5" />;

        if (trimmed.startsWith('#### ')) {
          return (
            <h5 key={idx} className="text-sm font-bold text-indigo-700 mt-2.5 mb-1">
              {formatInlineStyles(trimmed.slice(5))}
            </h5>
          );
        }
        if (trimmed.startsWith('### ')) {
          return (
            <h4 key={idx} className="text-[15px] font-bold text-slate-900 mt-3 mb-1">
              {formatInlineStyles(trimmed.slice(4))}
            </h4>
          );
        }
        if (trimmed.startsWith('## ')) {
          return (
            <h3 key={idx} className="text-base font-bold text-slate-900 mt-3.5 mb-1.5 border-b border-slate-100 pb-1">
              {formatInlineStyles(trimmed.slice(3))}
            </h3>
          );
        }

        if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
          return (
            <div key={idx} className="flex items-start gap-2.5 my-1 ml-1 text-slate-700">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-indigo-500 mt-2 flex-shrink-0" />
              <span>{formatInlineStyles(trimmed.slice(2))}</span>
            </div>
          );
        }

        const numMatch = trimmed.match(/^(\d+)\.\s+(.*)$/);
        if (numMatch) {
          return (
            <div key={idx} className="flex items-start gap-2.5 my-1 ml-1 text-slate-700">
              <span className="font-semibold text-indigo-600 font-mono text-xs mt-0.5 min-w-[18px]">
                {numMatch[1]}.
              </span>
              <span>{formatInlineStyles(numMatch[2])}</span>
            </div>
          );
        }

        return (
          <p key={idx} className="text-slate-700">
            {formatInlineStyles(trimmed)}
          </p>
        );
      })}
    </>
  );
}

function formatInlineStyles(text) {
  const boldRegex = /\*\*(.*?)\*\*/g;
  const inlineCodeRegex = /`([^`]+)`/g;
  const segments = [];
  let lastIndex = 0;
  let codeMatch;

  while ((codeMatch = inlineCodeRegex.exec(text)) !== null) {
    if (codeMatch.index > lastIndex) {
      segments.push({ type: 'text', val: text.substring(lastIndex, codeMatch.index) });
    }
    segments.push({ type: 'code', val: codeMatch[1] });
    lastIndex = codeMatch.index + codeMatch[0].length;
  }
  if (lastIndex < text.length) {
    segments.push({ type: 'text', val: text.substring(lastIndex) });
  }

  return segments.map((seg, sIdx) => {
    if (seg.type === 'code') {
      return (
        <code
          key={sIdx}
          className="px-1.5 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-100 font-mono text-xs font-semibold mx-0.5"
        >
          {seg.val}
        </code>
      );
    }

    const parts = seg.val.split(boldRegex);
    return (
      <React.Fragment key={sIdx}>
        {parts.map((p, pIdx) =>
          pIdx % 2 === 1 ? (
            <strong key={pIdx} className="font-semibold text-slate-900">
              {p}
            </strong>
          ) : (
            p
          )
        )}
      </React.Fragment>
    );
  });
}

function SourceIcon({ type }) {
  if (type === 'resume') return <FileText className="w-3 h-3 text-emerald-600" />;
  if (type === 'question_bank') return <Database className="w-3 h-3 text-purple-600" />;
  return <BookOpen className="w-3 h-3 text-indigo-600" />;
}

export default function ChatMessage({ message, onSelectFollowup }) {
  const isUser = message.role === 'user';
  const [copied, setCopied] = useState(false);

  const handleCopyMessage = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={`flex gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
      {/* Avatar */}
      <div
        className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 mt-1 shadow-sm ${
          isUser
            ? 'bg-gradient-to-tr from-indigo-600 to-indigo-500 text-white'
            : 'bg-indigo-50 text-indigo-600 border border-indigo-100'
        }`}
      >
        {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
      </div>

      {/* Bubble Container */}
      <div className={`flex flex-col max-w-[88%] md:max-w-[78%] ${isUser ? 'items-end' : 'items-start'}`}>
        <div className="flex items-center gap-2 mb-1 px-1 text-[11px] text-slate-400">
          <span className="font-semibold text-slate-600">
            {isUser ? 'You' : 'Intervexa AI Coach'}
          </span>
          {message.timestamp && <span>• {message.timestamp}</span>}
        </div>

        <div
          className={`rounded-2xl px-4 py-3.5 ${
            isUser
              ? 'bg-indigo-600 text-white rounded-tr-sm shadow-sm shadow-indigo-600/20'
              : 'bg-slate-50/80 text-slate-800 border border-slate-200/80 rounded-tl-sm'
          }`}
        >
          {isUser ? (
            <p className="whitespace-pre-wrap leading-relaxed text-[14.5px]">{message.content}</p>
          ) : (
            <MarkdownRenderer content={message.content} />
          )}

          {/* RAG Sources + Copy footer */}
          {!isUser && (
            <div className="mt-3 pt-2.5 border-t border-slate-200/70 flex flex-wrap items-center justify-between gap-2">
              {message.rag_sources && message.rag_sources.length > 0 ? (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mr-1">
                    RAG Context:
                  </span>
                  {message.rag_sources.slice(0, 3).map((src, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[11px] text-slate-600 font-medium"
                      title={`Relevance: ${src.score}`}
                    >
                      <SourceIcon type={src.source_type} />
                      <span className="truncate max-w-[140px]">{src.title}</span>
                    </span>
                  ))}
                </div>
              ) : (
                <span />
              )}

              <button
                onClick={handleCopyMessage}
                className="flex items-center gap-1 text-[11px] text-slate-500 hover:text-slate-800 transition-colors py-1 px-2 rounded-lg hover:bg-slate-200/60"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-emerald-600 font-medium">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>

        {/* Suggested Follow-ups */}
        {!isUser && message.suggested_followups && message.suggested_followups.length > 0 && (
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {message.suggested_followups.map((followup, idx) => (
              <button
                key={idx}
                onClick={() => onSelectFollowup && onSelectFollowup(followup)}
                className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-xl bg-white hover:bg-indigo-50 text-indigo-700 border border-indigo-200/80 hover:border-indigo-300 transition-all shadow-xs text-left"
              >
                <Sparkles className="w-3 h-3 text-indigo-500 flex-shrink-0" />
                <span>{followup}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
