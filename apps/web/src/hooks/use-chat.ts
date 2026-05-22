import { useState, useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ApiClient, API_URL } from '@/lib/api-client';
import { useChatStore } from '@/stores/chat.store';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
}

export function useChat(conversationId: string) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingContent, setStreamingContent] = useState('');
  
  const selectedProvider = useChatStore((s) => s.selectedProvider);
  const selectedModel = useChatStore((s) => s.selectedModel);

  // Initial load
  useQuery({
    queryKey: ['conversation', conversationId],
    queryFn: async () => {
      if (!conversationId) return null;
      const data = await ApiClient.get<any>(`/chat/conversations/${conversationId}`);
      if (data && data.messages) {
        setMessages(data.messages);
      }
      return data;
    },
    enabled: !!conversationId,
  });

  const sendMessage = useCallback(
    async (content: string) => {
      if (!content.trim() || !conversationId) return;

      // Add optimistic user message
      const userMessage: Message = {
        id: Date.now().toString(),
        role: 'user',
        content,
        createdAt: new Date().toISOString(),
      };
      
      setMessages((prev) => [...prev, userMessage]);
      setIsStreaming(true);
      setStreamingContent('');

      try {
        // We use fetch directly instead of EventSource for better POST/Body support, 
        // but here we are using GET with query params for SSE simplicity as per the NestJS controller.
        const url = new URL(`${API_URL}/chat/conversations/${conversationId}/stream`);
        url.searchParams.append('content', content);
        url.searchParams.append('provider', selectedProvider);
        url.searchParams.append('model', selectedModel);

        const response = await fetch(url.toString(), {
          headers: {
            'Accept': 'text/event-stream',
          },
        });

        if (!response.ok) {
          throw new Error('Failed to start stream');
        }

        const reader = response.body?.getReader();
        const decoder = new TextDecoder();

        if (!reader) return;

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value);
          const lines = chunk.split('\n');
          
          for (const line of lines) {
            if (line.startsWith('data: ')) {
              try {
                const data = JSON.parse(line.slice(6));
                if (data.content) {
                  setStreamingContent((prev) => prev + data.content);
                }
                if (data.done) {
                  break;
                }
                if (data.error) {
                  console.error('Stream error:', data.error);
                }
              } catch (e) {
                // Ignore parse errors on partial chunks
              }
            }
          }
        }

        // Finalize message
        setMessages((prev) => {
          // Instead of keeping streaming content in a separate state, 
          // we wait for it to finish and add the real message.
          // Alternatively, we could append it on the fly. We'll refresh from the server or push local.
          return prev;
        });
        
        // Re-fetch to get actual DB saved message with correct ID
        const finalData = await ApiClient.get<any>(`/chat/conversations/${conversationId}`);
        if (finalData && finalData.messages) {
           setMessages(finalData.messages);
        }

      } catch (error) {
        console.error('Failed to send message:', error);
      } finally {
        setIsStreaming(false);
        setStreamingContent('');
      }
    },
    [conversationId, selectedProvider, selectedModel]
  );

  return {
    messages,
    sendMessage,
    isStreaming,
    streamingContent,
  };
}
