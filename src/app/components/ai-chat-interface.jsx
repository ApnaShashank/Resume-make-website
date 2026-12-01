import React, { useState, useRef, useEffect } from 'react';
import { Send, Loader2, Paperclip } from 'lucide-react';
import { Button } from './ui/button';

const QUICK_CHIPS = [
  'Improve my summary',
  'Add metrics to my bullets',
  'Match this job description',
];

export function AiChatInterface({ messages, onSendMessage, onFileUpload, isTyping }) {
  const [inputValue, setInputValue] = useState('');
  const endRef = useRef(null);
  const fileRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSend = () => {
    if (inputValue.trim() && !isTyping) {
      onSendMessage(inputValue.trim());
      setInputValue('');
    }
  };

  return (
    <div className="flex flex-col h-[560px] bg-white border-2 border-ink rounded-[16px] shadow-[6px_6px_0_#101828] overflow-hidden">
      <div className="bg-ink-band text-white px-5 py-3.5 border-b-2 border-ink flex items-center justify-between">
        <div>
          <h2 className="font-display text-base font-bold">AI Resume Assistant</h2>
          <p className="text-xs text-slate-300">Powered by Cohere • Review suggestions before applying</p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-paper">
        {messages.map((msg, idx) => {
          const isUser = msg.role === 'user';
          return (
            <div key={idx} className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[85%] rounded-[14px] px-4 py-3 text-sm leading-relaxed border-2 border-ink ${
                  isUser ? 'bg-navy text-white' : 'bg-white text-ink'
                }`}
              >
                <p className="whitespace-pre-wrap">{msg.content}</p>
              </div>
            </div>
          );
        })}

        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-white border-2 border-ink rounded-[14px] px-4 py-3 text-xs font-semibold text-ink-muted flex items-center gap-2">
              <Loader2 className="w-3.5 h-3.5 animate-spin" /> Thinking...
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Quick Action Chips */}
      <div className="px-4 py-2 bg-white border-t border-ink/15 flex flex-wrap gap-1.5">
        {QUICK_CHIPS.map((chip) => (
          <button
            key={chip}
            type="button"
            onClick={() => onSendMessage(chip)}
            className="px-2.5 py-1 rounded-full border-[1.5px] border-ink bg-paper text-xs font-semibold text-ink hover:bg-tag cursor-pointer"
          >
            {chip}
          </button>
        ))}
      </div>

      {/* Input */}
      <div className="p-3 bg-white border-t-2 border-ink flex items-center gap-2">
        <input
          type="file"
          ref={fileRef}
          accept=".pdf,.docx,.doc,.txt"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f && onFileUpload) onFileUpload(f);
            e.target.value = '';
          }}
          className="sr-only"
        />
        {onFileUpload && (
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            aria-label="Upload resume"
            className="min-h-[44px] min-w-[44px] rounded-[10px] border-[1.5px] border-ink bg-paper flex items-center justify-center hover:bg-tag"
          >
            <Paperclip className="w-4 h-4" />
          </button>
        )}
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSend();
            }
          }}
          placeholder="Ask for summary rewrites, bullet metrics, or JD tailoring..."
          className="flex-1 min-h-[44px] px-3.5 rounded-[10px] border-[1.5px] border-ink bg-paper text-sm text-ink focus:outline-none focus:ring-2 focus:ring-navy"
        />
        <Button variant="primary" onClick={handleSend} disabled={!inputValue.trim() || isTyping}>
          <Send className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}
