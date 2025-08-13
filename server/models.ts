import mongoose from "mongoose";

// User Schema
const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type: String,
    required: true,
  },
});

// Conversation Schema
const conversationSchema = new mongoose.Schema({
  wa_id: {
    type: String,
    required: true,
    unique: true,
  },
  name: {
    type: String,
    required: true,
  },
  phone: String,
  avatar: String,
  lastMessage: String,
  lastMessageTime: Date,
  unreadCount: {
    type: String,
    default: "0",
  },
}, { timestamps: { createdAt: true, updatedAt: false } });

// Processed Message Schema
const processedMessageSchema = new mongoose.Schema({
  wa_id: {
    type: String,
    required: true,
  },
  messageId: String,
  metaMsgId: String,
  text: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    enum: ["received", "sent"],
    required: true,
  },
  status: {
    type: String,
    enum: ["sent", "delivered", "read"],
    default: "sent",
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
  webhookData: mongoose.Schema.Types.Mixed,
}, { timestamps: { createdAt: true, updatedAt: false } });

// Webhook Payload Schema
const webhookPayloadSchema = new mongoose.Schema({
  type: {
    type: String,
    required: true,
  },
  payload: {
    type: mongoose.Schema.Types.Mixed,
    required: true,
  },
  processed: {
    type: Boolean,
    default: false,
  },
}, { timestamps: { createdAt: true, updatedAt: false } });

// Export models
export const User = mongoose.model("User", userSchema);
export const Conversation = mongoose.model("Conversation", conversationSchema);
export const ProcessedMessage = mongoose.model("ProcessedMessage", processedMessageSchema);
export const WebhookPayload = mongoose.model("WebhookPayload", webhookPayloadSchema);