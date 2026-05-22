'use client';

import { cn } from '@/lib/utils';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { motion } from 'framer-motion';

interface MessageBubbleProps {
  role: 'user' | 'assistant';
  content: string;
  isStreaming?: boolean;
}

export function MessageBubble({ role, content, isStreaming }: MessageBubbleProps) {
  const isUser = role === 'user';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={cn('flex w-full', isUser ? 'justify-end' : 'justify-start')}
    >
      <div
        className={cn(
          'max-w-[85%] rounded-2xl px-5 py-3.5 shadow-lg relative group',
          isUser
            ? 'bg-gradient-to-br from-blue-600 to-purple-600 text-white rounded-br-sm'
            : 'glass rounded-bl-sm border-white/10 text-foreground'
        )}
      >
        <div className={cn('prose prose-invert max-w-none text-sm leading-relaxed',
          isUser ? 'prose-p:text-white' : 'prose-p:text-gray-300'
        )}>
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {content}
          </ReactMarkdown>
          {isStreaming && (
            <span className="inline-block w-2 h-4 ml-1 bg-current animate-pulse align-middle" />
          )}
        </div>
        
        {!isUser && !isStreaming && (
          <div className="absolute -left-10 top-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <div className="w-8 h-8 rounded-full bg-[#13131a] border border-white/10 flex items-center justify-center">
              <span className="text-xs">🤖</span>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}
