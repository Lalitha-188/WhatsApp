import type { ProcessedMessage } from "@shared/schema";

interface MessageBubbleProps {
  message: ProcessedMessage;
}

export default function MessageBubble({ message }: MessageBubbleProps) {
  const formatTime = (date: Date | null) => {
    if (!date) return "";
    return new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "sent":
        return <i className="fas fa-check text-whatsapp-secondary text-xs"></i>;
      case "delivered":
        return <i className="fas fa-check-double text-whatsapp-secondary text-xs"></i>;
      case "read":
        return <i className="fas fa-check-double text-blue-500 text-xs"></i>;
      default:
        return null;
    }
  };

  const isReceived = message.type === "received";

  return (
    <div className={`flex ${isReceived ? 'justify-start' : 'justify-end'}`} data-testid={`message-${message._id}`}>
      <div className={`message-bubble relative max-w-xs lg:max-w-md rounded-lg px-3 py-2 shadow-sm ${
        isReceived 
          ? 'message-received bg-white' 
          : 'message-sent bg-whatsapp-light'
      }`}>
        <p className="text-whatsapp-text text-sm" data-testid={`text-content-${message._id}`}>
          {message.text}
        </p>
        <div className="flex items-center justify-end mt-1 space-x-1">
          <span className="text-xs text-whatsapp-secondary" data-testid={`text-time-${message._id}`}>
            {formatTime(message.timestamp)}
          </span>
          {!isReceived && (
            <span data-testid={`status-${message._id}`}>
              {getStatusIcon(message.status || "sent")}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
