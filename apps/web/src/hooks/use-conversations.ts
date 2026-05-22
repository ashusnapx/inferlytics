import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ApiClient } from '@/lib/api-client';
import { useChatStore } from '@/stores/chat.store';

export function useConversations() {
  const queryClient = useQueryClient();
  const sessionId = useChatStore((s) => s.sessionId);

  const { data: conversations, isLoading } = useQuery({
    queryKey: ['conversations', sessionId],
    queryFn: () => ApiClient.get<any[]>(`/chat/conversations?sessionId=${sessionId}`),
    enabled: !!sessionId,
  });

  const createMutation = useMutation({
    mutationFn: (title?: string) =>
      ApiClient.post<{ id: string }>('/chat/conversations', { sessionId, title }),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['conversations', sessionId] });
    },
  });

  return {
    conversations,
    isLoading,
    createConversation: createMutation.mutateAsync,
    isCreating: createMutation.isPending,
  };
}
