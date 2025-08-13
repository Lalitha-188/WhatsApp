import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import MessageBubble from "./MessageBubble";
import type { Conversation, ProcessedMessage } from "@shared/schema";

interface ActiveChatPanelProps {
  conversation: Conversation;
  onBack: () => void;
  showBackButton: boolean;
}

export default function ActiveChatPanel({
  conversation,
  onBack,
  showBackButton
}: ActiveChatPanelProps) {
  const [messageText, setMessageText] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const { data: messages = [], isLoading } = useQuery<ProcessedMessage[]>({
    queryKey: ["/api/conversations", conversation.wa_id, "messages"],
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (text: string) => {
      const response = await apiRequest("POST", "/api/messages", {
        wa_id: conversation.wa_id,
        text: text,
        type: "sent",
        status: "sent",
        messageId: `msg_${Date.now()}`,
        metaMsgId: `meta_${Date.now()}`,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
      queryClient.invalidateQueries({ queryKey: ["/api/conversations", conversation.wa_id, "messages"] });
      setMessageText("");
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      });
      console.error("Send message error:", error);
    },
  });

  const handleSendMessage = () => {
    const trimmedText = messageText.trim();
    if (!trimmedText) return;
    
    sendMessageMutation.mutate(trimmedText);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className="flex flex-col h-full bg-whatsapp-chat chat-pattern">
      {/* Chat Header */}
      <div className="bg-whatsapp-bg px-4 py-3 border-b border-gray-200 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          {showBackButton && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onBack}
              className="text-whatsapp-secondary hover:text-whatsapp-text p-2"
              data-testid="button-back"
            >
              <i className="fas fa-arrow-left"></i>
            </Button>
          )}
          <Avatar className="w-10 h-10">
            <AvatarFallback className="bg-gradient-to-br from-blue-400 to-blue-600 text-white font-medium">
              {conversation.avatar || conversation.name.slice(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div>
            <h3 className="font-medium text-whatsapp-text" data-testid="text-chat-name">
              {conversation.name}
            </h3>
            <p className="text-sm text-whatsapp-secondary" data-testid="text-chat-phone">
              {conversation.phone}
            </p>
          </div>
        </div>
        
        <div className="flex items-center space-x-4 text-whatsapp-secondary">
          <Button variant="ghost" size="sm" className="hover:text-whatsapp-text p-2" data-testid="button-search">
            <i className="fas fa-search"></i>
          </Button>
          <Button variant="ghost" size="sm" className="hover:text-whatsapp-text p-2" data-testid="button-options">
            <i className="fas fa-ellipsis-v"></i>
          </Button>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4" data-testid="messages-container">
        {isLoading ? (
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className={`flex ${i % 2 === 0 ? 'justify-start' : 'justify-end'}`}>
                <div className="max-w-xs lg:max-w-md">
                  <Skeleton className="h-16 rounded-lg" />
                </div>
              </div>
            ))}
          </div>
        ) : messages.length === 0 ? (
          <div className="flex items-center justify-center h-full text-whatsapp-secondary">
            <div className="text-center">
              <i className="fas fa-comments text-6xl mb-4 block opacity-50"></i>
              <p>No messages yet. Start a conversation!</p>
            </div>
          </div>
        ) : (
          messages.map((message) => (
            <MessageBubble key={message._id} message={message} />
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <div className="bg-whatsapp-bg px-4 py-3 border-t border-gray-200">
        <div className="flex items-center space-x-3">
          <Button variant="ghost" size="sm" className="text-whatsapp-secondary hover:text-whatsapp-text p-2" data-testid="button-attach">
            <i className="fas fa-paperclip"></i>
          </Button>
          
          <div className="flex-1 relative">
            <Input
              type="text"
              placeholder="Type a message"
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={sendMessageMutation.isPending}
              className="pr-12 bg-white rounded-full border border-gray-200 focus-visible:ring-2 focus-visible:ring-whatsapp-green text-sm"
              data-testid="input-message"
            />
            <Button variant="ghost" size="sm" className="absolute right-3 top-1/2 transform -translate-y-1/2 text-whatsapp-secondary hover:text-whatsapp-text p-1" data-testid="button-emoji">
              <i className="fas fa-smile"></i>
            </Button>
          </div>
          
          <Button 
            onClick={handleSendMessage}
            disabled={!messageText.trim() || sendMessageMutation.isPending}
            className="bg-whatsapp-green text-white p-2 rounded-full hover:bg-whatsapp-dark transition-colors disabled:opacity-50"
            data-testid="button-send"
          >
            {sendMessageMutation.isPending ? (
              <i className="fas fa-spinner fa-spin text-sm"></i>
            ) : (
              <i className="fas fa-paper-plane text-sm"></i>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
