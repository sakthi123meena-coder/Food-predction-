import React, { useEffect, useRef, useState } from 'react';
import { Bot, Loader2, Send, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

const PRESET_QUESTIONS = [
  'Is my food still fresh?',
  'What are common signs of food spoilage?',
  'Which food items should I use first?',
];

export function AiAssistantDrawer() {
  const {
    assistantOpen,
    setAssistantOpen,
    chatMessages,
    chatLoading,
    chatError,
    sendChatMessage,
  } = useApp();
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chatMessages, chatLoading, assistantOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    const text = input;
    setInput('');
    void sendChatMessage(text);
  };

  return (
    <>
      {/* Floating Action Button */}
      <button
        type="button"
        onClick={() => setAssistantOpen(!assistantOpen)}
        aria-label={assistantOpen ? 'Close FoodGuard AI Assistant' : 'Open FoodGuard AI Assistant'}
        className="fixed bottom-6 right-6 z-40 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary shadow-lg hover:opacity-95 active:scale-95 transition-all"
      >
        <Bot className="w-5 h-5" aria-hidden="true" />
        <span className="text-sm font-semibold hidden sm:inline whitespace-nowrap">FoodGuard AI</span>
      </button>

      {/* Slide-up Chat Panel */}
      {assistantOpen && (
        <section
          aria-label="FoodGuard AI Assistant Chat"
          className="fixed bottom-24 right-4 sm:right-6 z-50 w-[calc(100vw-2rem)] sm:w-96 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-xl shadow-xl flex flex-col overflow-hidden"
        >
          <header className="bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Bot className="w-5 h-5 shrink-0" aria-hidden="true" />
              <div>
                <h3 className="text-sm font-semibold leading-tight">FoodGuard AI Assistant</h3>
                <p className="text-xs opacity-90">Simple food safety &amp; storage guide</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setAssistantOpen(false)}
              aria-label="Close assistant"
              className="w-8 h-8 rounded-full hover:bg-black/15 flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </header>

          <div
            ref={scrollRef}
            className="p-4 max-h-80 min-h-[220px] overflow-y-auto flex flex-col gap-2.5 bg-light-surface dark:bg-dark-surface"
          >
            {chatMessages.map((msg) => (
              <div
                key={msg.id}
                className={
                  msg.role === 'user'
                    ? 'self-end max-w-[85%] bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary rounded-lg px-3 py-2 text-sm leading-relaxed'
                    : 'self-start max-w-[85%] bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant rounded-lg px-3 py-2 text-sm leading-relaxed text-light-on-surface dark:text-dark-on-surface'
                }
              >
                {msg.text}
              </div>
            ))}

            {chatLoading && (
              <div className="self-start inline-flex items-center gap-2 px-3 py-2 text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <Loader2 className="w-4 h-4 animate-spin text-light-primary dark:text-dark-primary" aria-hidden="true" />
                <span>FoodGuard AI is thinking...</span>
              </div>
            )}

            {chatError && (
              <div
                role="alert"
                className="self-stretch rounded-md bg-status-risk-bg text-on-status-risk-bg px-3 py-2 text-xs"
              >
                {chatError}
              </div>
            )}
          </div>

          <div className="px-3 py-2 bg-light-surface-container-low dark:bg-dark-surface-container border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap gap-1.5">
            {PRESET_QUESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                disabled={chatLoading}
                onClick={() => void sendChatMessage(q)}
                className="px-2.5 py-1 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant text-xs font-semibold text-light-on-surface dark:text-dark-on-surface hover:border-light-primary dark:hover:border-dark-primary transition-colors disabled:opacity-50"
              >
                {q === 'What are common signs of food spoilage?'
                  ? 'Signs of spoilage?'
                  : q === 'Which food items should I use first?'
                  ? 'Use first?'
                  : q}
              </button>
            ))}
          </div>

          <form
            onSubmit={handleSubmit}
            className="p-2.5 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about food safety..."
              className="flex-1 px-3 py-2 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-sm text-light-on-surface dark:text-dark-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            />
            <button
              type="submit"
              disabled={chatLoading || !input.trim()}
              aria-label="Send message"
              className="w-10 h-10 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center hover:opacity-90 disabled:opacity-50 shrink-0"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
            </button>
          </form>
        </section>
      )}
    </>
  );
}
