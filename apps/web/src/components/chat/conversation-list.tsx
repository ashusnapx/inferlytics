'use client';

import { useConversations } from '@/hooks/use-conversations';
import { useChatStore } from '@/stores/chat.store';
import { Plus, MessageSquare } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { v4 as uuidv4 } from 'uuid';
import { useEffect } from 'react';

export function ConversationList() {
  const router = useRouter();
  const { sessionId, setSessionId, activeConversationId, setActiveConversationId } = useChatStore();
  
  useEffect(() => {
    if (!sessionId) {
      setSessionId(uuidv4());
    }
  }, [sessionId, setSessionId]);

  const { conversations, createConversation, isCreating } = useConversations();

  const handleNewChat = async () => {
    const res = await createConversation('New Conversation');
    setActiveConversationId(res.id);
    router.push(`/chat/${res.id}`);
  };

  const handleSelect = (id: string) => {
    setActiveConversationId(id);
    router.push(`/chat/${id}`);
  };

  return (
    <div className="w-64 border-r border-white/10 bg-[#0a0a0f] flex flex-col h-full hidden md:flex">
      <div className="p-4">
        <button
          onClick={handleNewChat}
          disabled={isCreating}
          className="w-full flex items-center justify-center space-x-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg py-2.5 transition-colors text-sm font-medium"
        >
          <Plus size={16} />
          <span>New Chat</span>
        </button>
      </div>
      <div className="flex-1 overflow-y-auto px-2 pb-4 space-y-1">
        {conversations?.map((conv: any) => (
          <button
            key={conv.id}
            onClick={() => handleSelect(conv.id)}
            className={cn(
              'w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-left transition-colors',
              activeConversationId === conv.id
                ? 'bg-blue-500/20 text-blue-400'
                : 'text-gray-400 hover:bg-white/5 hover:text-gray-200'
            )}
          >
            <MessageSquare size={16} />
            <span className="truncate text-sm font-medium">{conv.title || 'New Conversation'}</span>
          </button>
        ))}
        {conversations?.length === 0 && (
          <div className="text-center text-xs text-muted-foreground mt-10 px-4">
            No conversations yet. Start a new chat!
          </div>
        )}
      </div>
    </div>
  );
}
