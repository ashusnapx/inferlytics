'use client';

import { useState, KeyboardEvent } from 'react';
import { Send, Square } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MessageInputProps {
  onSend: (message: string) => void;
  disabled?: boolean;
}

export function MessageInput({ onSend, disabled }: MessageInputProps) {
  const [content, setContent] = useState('');

  const handleSend = () => {
    if (content.trim() && !disabled) {
      onSend(content);
      setContent('');
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="relative group glass-panel rounded-2xl transition-shadow focus-within:shadow-[0_0_30px_rgba(59,130,246,0.15)]">
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Send a message..."
        className="w-full bg-transparent border-none focus:ring-0 resize-none py-4 pl-4 pr-14 max-h-[200px] min-h-[56px] text-sm text-foreground placeholder:text-muted-foreground outline-none rounded-2xl"
        rows={1}
      />
      <div className="absolute right-2 bottom-2">
        <button
          onClick={handleSend}
          disabled={!content.trim() && !disabled}
          className={cn(
            'p-2 rounded-xl transition-all duration-200 flex items-center justify-center',
            content.trim() || disabled
              ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-md'
              : 'bg-white/5 text-muted-foreground cursor-not-allowed'
          )}
        >
          {disabled ? <Square size={18} fill="currentColor" /> : <Send size={18} className="translate-x-[1px]" />}
        </button>
      </div>
    </div>
  );
}
