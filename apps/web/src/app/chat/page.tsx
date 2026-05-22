'use client';

import { useEffect } from 'react';
import { useConversations } from '@/hooks/use-conversations';
import { useRouter } from 'next/navigation';
import { useChatStore } from '@/stores/chat.store';
import { Loader2 } from 'lucide-react';

export default function ChatIndexPage() {
  const router = useRouter();
  const { conversations, createConversation, isCreating } = useConversations();
  const setActiveConversationId = useChatStore((s) => s.setActiveConversationId);

  useEffect(() => {
    // If we have conversations, redirect to the first one. Otherwise, create one.
    if (conversations !== undefined) {
      if (conversations.length > 0) {
        const id = conversations[0].id;
        setActiveConversationId(id);
        router.replace(`/chat/${id}`);
      } else if (!isCreating) {
        // Auto-create initial conversation
        createConversation('New Conversation').then((res) => {
          setActiveConversationId(res.id);
          router.replace(`/chat/${res.id}`);
        });
      }
    }
  }, [conversations, isCreating, createConversation, router, setActiveConversationId]);

  return (
    <div className="h-full flex items-center justify-center bg-[#0a0a0f]">
      <div className="flex flex-col items-center text-muted-foreground">
        <Loader2 className="w-8 h-8 animate-spin mb-4 text-blue-500" />
        <p>Loading conversation...</p>
      </div>
    </div>
  );
}
