'use client';

import { useChat } from '@/hooks/use-chat';
import { MessageBubble } from './message-bubble';
import { MessageInput } from './message-input';
import { useEffect, useRef } from 'react';
import { useChatStore } from '@/stores/chat.store';

export function ChatContainer({ conversationId }: { conversationId: string }) {
  const { messages, sendMessage, isStreaming, streamingContent } = useChat(conversationId);
  const bottomRef = useRef<HTMLDivElement>(null);
  
  const setSelectedProvider = useChatStore((s) => s.setSelectedProvider);
  const setSelectedModel = useChatStore((s) => s.setSelectedModel);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streamingContent]);

  return (
    <div className="flex flex-col h-full bg-[#0a0a0f] relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] rounded-full bg-blue-500/10 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-5%] w-[500px] h-[500px] rounded-full bg-purple-500/10 blur-[100px] pointer-events-none" />

      {/* Model Selector Bar */}
      <div className="h-14 border-b border-white/5 bg-white/5 backdrop-blur-md flex items-center justify-center space-x-4 z-10 px-4">
        <select 
          onChange={(e) => setSelectedProvider(e.target.value)}
          className="bg-[#13131a] border border-white/10 rounded-md px-3 py-1.5 text-sm outline-none focus:border-blue-500 transition-colors"
        >
          <option value="GEMINI">Google Gemini</option>
          <option value="OPENAI">OpenAI</option>
          <option value="ANTHROPIC">Anthropic</option>
        </select>
        <select 
          onChange={(e) => setSelectedModel(e.target.value)}
          className="bg-[#13131a] border border-white/10 rounded-md px-3 py-1.5 text-sm outline-none focus:border-blue-500 transition-colors"
        >
          <option value="gemini-2.5-flash">Gemini 2.5 Flash</option>
          <option value="gemini-2.5-pro">Gemini 2.5 Pro</option>
        </select>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-4 md:p-8 z-10">
        <div className="max-w-3xl mx-auto space-y-6">
          {messages.length === 0 && !isStreaming ? (
            <div className="flex flex-col items-center justify-center h-[50vh] text-muted-foreground space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center shadow-2xl">
                <span className="text-2xl">✨</span>
              </div>
              <h2 className="text-xl font-medium text-foreground">How can I help you today?</h2>
              <p className="text-sm text-center max-w-sm">
                Start a conversation to see Inferlytics track latency, tokens, and cost in real-time.
              </p>
            </div>
          ) : (
            <>
              {messages.map((m) => (
                <MessageBubble key={m.id} role={m.role} content={m.content} />
              ))}
              
              {isStreaming && (
                <MessageBubble 
                  role="assistant" 
                  content={streamingContent || '...'} 
                  isStreaming 
                />
              )}
            </>
          )}
          <div ref={bottomRef} />
        </div>
      </div>

      {/* Input Area */}
      <div className="p-4 bg-gradient-to-t from-[#0a0a0f] to-transparent z-10">
        <div className="max-w-3xl mx-auto">
          <MessageInput onSend={sendMessage} disabled={isStreaming} />
          <p className="text-center text-xs text-muted-foreground mt-3">
            AI responses are logged via the Inferlytics ingestion pipeline.
          </p>
        </div>
      </div>
    </div>
  );
}
