'use client';

import { ChatContainer } from '@/components/chat/chat-container';
import { use } from 'react';

export default function ConversationPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  
  return <ChatContainer conversationId={resolvedParams.id} />;
}
