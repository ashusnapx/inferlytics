import { Sidebar } from '@/components/layout/sidebar';
import { ConversationList } from '@/components/chat/conversation-list';
import { Header } from '@/components/layout/header';

export default function ChatLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar />
      <ConversationList />
      <div className="flex-1 flex flex-col relative">
        <Header />
        <main className="flex-1 overflow-hidden">{children}</main>
      </div>
    </div>
  );
}
