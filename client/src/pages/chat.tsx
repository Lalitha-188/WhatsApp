import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import ConversationsSidebar from "@/components/ConversationsSidebar";
import ActiveChatPanel from "@/components/ActiveChatPanel";
import EmptyState from "@/components/EmptyState";
import { useIsMobile } from "@/hooks/use-mobile";
import type { Conversation } from "@shared/schema";

export default function Chat() {
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [showSidebar, setShowSidebar] = useState(true);
  const isMobile = useIsMobile();

  const { data: conversations = [], isLoading } = useQuery<Conversation[]>({
    queryKey: ["/api/conversations"],
  });

  // Handle mobile navigation
  const handleSelectConversation = (waId: string) => {
    setSelectedConversation(waId);
    if (isMobile) {
      setShowSidebar(false);
    }
  };

  const handleBackToSidebar = () => {
    if (isMobile) {
      setShowSidebar(true);
      setSelectedConversation(null);
    }
  };

  // Reset mobile view on resize
  useEffect(() => {
    if (!isMobile) {
      setShowSidebar(true);
    }
  }, [isMobile]);

  const selectedConv = conversations.find(c => c.wa_id === selectedConversation);

  return (
    <div className="flex h-screen bg-whatsapp-bg font-whatsapp" data-testid="chat-app">
      {/* Sidebar */}
      <div className={`${
        isMobile 
          ? (showSidebar ? 'w-full' : 'hidden') 
          : 'w-80'
      } bg-white border-r border-gray-200 flex flex-col`}>
        <ConversationsSidebar
          conversations={conversations}
          selectedConversation={selectedConversation}
          onSelectConversation={handleSelectConversation}
          isLoading={isLoading}
        />
      </div>

      {/* Chat Panel */}
      <div className={`${
        isMobile 
          ? (showSidebar ? 'hidden' : 'flex-1') 
          : 'flex-1'
      } flex flex-col`}>
        {selectedConversation && selectedConv ? (
          <ActiveChatPanel
            conversation={selectedConv}
            onBack={handleBackToSidebar}
            showBackButton={isMobile}
          />
        ) : (
          <EmptyState />
        )}
      </div>
    </div>
  );
}
