'use client';

import { useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface StreamingTextProps {
  content: string;
  isStreaming: boolean;
}

export function StreamingText({ content, isStreaming }: StreamingTextProps) {
  const [displayedText, setDisplayedText] = useState(content);

  useEffect(() => {
    setDisplayedText(content);
  }, [content]);

  return (
    <div className="prose prose-invert max-w-none text-slate-100 leading-relaxed font-sans">
      <ReactMarkdown 
        remarkPlugins={[remarkGfm]}
        components={{
          p: ({ children }) => <p className="mb-4 last:mb-0 inline">{children}</p>,
        }}
      >
        {displayedText}
      </ReactMarkdown>
      {isStreaming && (
        <span className="inline-block w-1.5 h-4 bg-cyan-400 ml-1 animate-pulse shadow-[0_0_8px_#22d3ee] align-middle" />
      )}
    </div>
  );
}
