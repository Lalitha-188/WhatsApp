import { z } from "zod";

// Zod schemas for validation
export const insertUserSchema = z.object({
  username: z.string(),
  password: z.string(),
});

export const insertConversationSchema = z.object({
  wa_id: z.string(),
  name: z.string(),
  phone: z.string().optional(),
  avatar: z.string().optional(),
  lastMessage: z.string().optional(),
  lastMessageTime: z.date().optional(),
  unreadCount: z.string().default("0"),
});

export const insertProcessedMessageSchema = z.object({
  wa_id: z.string(),
  messageId: z.string().optional(),
  metaMsgId: z.string().optional(),
  text: z.string(),
  type: z.enum(["received", "sent"]),
  status: z.enum(["sent", "delivered", "read"]).default("sent"),
  timestamp: z.date().optional(),
  webhookData: z.any().optional(),
});

export const insertWebhookPayloadSchema = z.object({
  type: z.string(),
  payload: z.any(),
  processed: z.boolean().default(false),
});

// TypeScript types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertConversation = z.infer<typeof insertConversationSchema>;
export type InsertProcessedMessage = z.infer<typeof insertProcessedMessageSchema>;
export type InsertWebhookPayload = z.infer<typeof insertWebhookPayloadSchema>;

export interface User {
  _id: string;
  username: string;
  password: string;
}

export interface Conversation {
  _id: string;
  wa_id: string;
  name: string;
  phone?: string;
  avatar?: string;
  lastMessage?: string;
  lastMessageTime?: Date;
  unreadCount: string;
  createdAt: Date;
}

export interface ProcessedMessage {
  _id: string;
  wa_id: string;
  messageId?: string;
  metaMsgId?: string;
  text: string;
  type: "received" | "sent";
  status: "sent" | "delivered" | "read";
  timestamp?: Date;
  webhookData?: any;
  createdAt: Date;
}

export interface WebhookPayload {
  _id: string;
  type: string;
  payload: any;
  processed: boolean;
  createdAt: Date;
}
