import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import type { Conversation } from "@shared/schema";

interface ConversationsSidebarProps {
  conversations: Conversation[];
  selectedConversation: string | null;
  onSelectConversation: (waId: string) => void;
  isLoading: boolean;
}

export default function ConversationsSidebar({
  conversations,
  selectedConversation,
  onSelectConversation,
  isLoading
}: ConversationsSidebarProps) {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredConversations = conversations.filter(conv =>
    conv.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    conv.phone?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const formatTime = (date: Date | null) => {
    if (!date) return "";
    const dateObj = new Date(date);
    const now = new Date();
    const isToday = dateObj.toDateString() === now.toDateString();
    const isYesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000).toDateString() === dateObj.toDateString();
    
    if (isToday) {
      return dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (isYesterday) {
      return "Yesterday";
    } else {
      return dateObj.toLocaleDateString([], { month: 'short', day: 'numeric' });
    }
  };

  return (
    <>
      {/* Header */}
      <div className="bg-whatsapp-bg px-4 py-3 border-b border-gray-200 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Avatar className="w-10 h-10">
            <AvatarFallback className="bg-whatsapp-green text-white">
              <i className="fas fa-user text-sm"></i>
            </AvatarFallback>
          </Avatar>
          <span className="font-medium text-whatsapp-text">WhatsApp Web</span>
        </div>
        
        <div className="flex items-center space-x-4 text-whatsapp-secondary">
          <i className="fas fa-users cursor-pointer hover:text-whatsapp-text transition-colors" data-testid="button-groups"></i>
          <i className="fas fa-comment-alt cursor-pointer hover:text-whatsapp-text transition-colors" data-testid="button-new-chat"></i>
          <i className="fas fa-ellipsis-v cursor-pointer hover:text-whatsapp-text transition-colors" data-testid="button-menu"></i>
        </div>
      </div>

      {/* Search Bar */}
      <div className="px-3 py-2 bg-white">
        <div className="relative">
          <i className="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-whatsapp-secondary text-sm"></i>
          <Input
            type="text"
            placeholder="Search or start new chat"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2 bg-whatsapp-bg border-none rounded-lg text-sm focus-visible:ring-2 focus-visible:ring-whatsapp-green"
            data-testid="input-search"
          />
        </div>
      </div>

      {/* Conversations List */}
      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="space-y-3 p-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center space-x-3">
                <Skeleton className="w-12 h-12 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredConversations.length === 0 ? (
          <div className="p-8 text-center text-whatsapp-secondary">
            <i className="fas fa-search text-4xl mb-4 block"></i>
            <p>No conversations found</p>
          </div>
        ) : (
          filteredConversations.map((conversation) => (
            <div
              key={conversation.wa_id}
              onClick={() => onSelectConversation(conversation.wa_id)}
              className={`conversation-item px-3 py-3 cursor-pointer border-b border-gray-100 hover:bg-gray-50 ${
                selectedConversation === conversation.wa_id ? 'bg-whatsapp-selected' : ''
              }`}
              data-testid={`conversation-${conversation.wa_id}`}
            >
              <div className="flex items-center space-x-3">
                <Avatar className="w-12 h-12 flex-shrink-0">
                  <AvatarFallback className="bg-gradient-to-br from-blue-400 to-blue-600 text-white font-medium">
                    {conversation.avatar || conversation.name.slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h3 className="font-medium text-whatsapp-text truncate" data-testid={`text-name-${conversation.wa_id}`}>
                      {conversation.name}
                    </h3>
                    <span className="text-xs text-whatsapp-secondary" data-testid={`text-time-${conversation.wa_id}`}>
                      {formatTime(conversation.lastMessageTime ? new Date(conversation.lastMessageTime) : null)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between mt-1">
                    <p className="text-sm text-whatsapp-secondary truncate" data-testid={`text-lastmessage-${conversation.wa_id}`}>
                      {conversation.lastMessage || "No messages yet"}
                    </p>
                    {conversation.unreadCount && conversation.unreadCount !== "0" && (
                      <span className="bg-whatsapp-green text-white text-xs rounded-full px-2 py-1 min-w-[20px] text-center" data-testid={`text-unread-${conversation.wa_id}`}>
                        {conversation.unreadCount}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </>
  );
}
