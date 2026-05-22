import { create } from 'zustand';

interface ChatState {
  sessionId: string;
  setSessionId: (id: string) => void;
  activeConversationId: string | null;
  setActiveConversationId: (id: string | null) => void;
  selectedProvider: string;
  setSelectedProvider: (provider: string) => void;
  selectedModel: string;
  setSelectedModel: (model: string) => void;
}

export const useChatStore = create<ChatState>((set) => ({
  sessionId: '', // Hydrated on mount
  setSessionId: (id) => set({ sessionId: id }),
  activeConversationId: null,
  setActiveConversationId: (id) => set({ activeConversationId: id }),
  selectedProvider: 'GEMINI',
  setSelectedProvider: (provider) => set({ selectedProvider: provider }),
  selectedModel: 'gemini-2.5-flash',
  setSelectedModel: (model) => set({ selectedModel: model }),
}));
