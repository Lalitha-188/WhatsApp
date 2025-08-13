import mongoose from "mongoose";
import { type User, type InsertUser, type Conversation, type InsertConversation, type ProcessedMessage, type InsertProcessedMessage, type WebhookPayload, type InsertWebhookPayload } from "@shared/schema";
import { User as UserModel, Conversation as ConversationModel, ProcessedMessage as ProcessedMessageModel, WebhookPayload as WebhookPayloadModel } from "./models";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Conversations
  getConversations(): Promise<Conversation[]>;
  getConversation(waId: string): Promise<Conversation | undefined>;
  createConversation(conversation: InsertConversation): Promise<Conversation>;
  updateConversation(waId: string, updates: Partial<Conversation>): Promise<Conversation | undefined>;
  
  // Messages
  getMessagesByWaId(waId: string): Promise<ProcessedMessage[]>;
  createMessage(message: InsertProcessedMessage): Promise<ProcessedMessage>;
  updateMessageStatus(messageId: string, status: string): Promise<ProcessedMessage | undefined>;
  updateMessageStatusByMetaId(metaMsgId: string, status: string): Promise<ProcessedMessage | undefined>;
  
  // Webhooks
  createWebhookPayload(payload: InsertWebhookPayload): Promise<WebhookPayload>;
  getUnprocessedWebhookPayloads(): Promise<WebhookPayload[]>;
  markWebhookProcessed(id: string): Promise<void>;
}

// MongoDB Storage Implementation
export class MongoStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const user = await UserModel.findById(id);
    return user ? { _id: user._id.toString(), username: user.username, password: user.password } : undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const user = await UserModel.findOne({ username });
    return user ? { _id: user._id.toString(), username: user.username, password: user.password } : undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const user = new UserModel(insertUser);
    const saved = await user.save();
    return { _id: saved._id.toString(), username: saved.username, password: saved.password };
  }

  async getConversations(): Promise<Conversation[]> {
    const conversations = await ConversationModel.find().sort({ lastMessageTime: -1 });
    return conversations.map(conv => ({
      _id: conv._id.toString(),
      wa_id: conv.wa_id,
      name: conv.name,
      phone: conv.phone,
      avatar: conv.avatar,
      lastMessage: conv.lastMessage,
      lastMessageTime: conv.lastMessageTime,
      unreadCount: conv.unreadCount,
      createdAt: conv.createdAt,
    }));
  }

  async getConversation(waId: string): Promise<Conversation | undefined> {
    const conversation = await ConversationModel.findOne({ wa_id: waId });
    return conversation ? {
      _id: conversation._id.toString(),
      wa_id: conversation.wa_id,
      name: conversation.name,
      phone: conversation.phone,
      avatar: conversation.avatar,
      lastMessage: conversation.lastMessage,
      lastMessageTime: conversation.lastMessageTime,
      unreadCount: conversation.unreadCount,
      createdAt: conversation.createdAt,
    } : undefined;
  }

  async createConversation(insertConversation: InsertConversation): Promise<Conversation> {
    const conversation = new ConversationModel(insertConversation);
    const saved = await conversation.save();
    return {
      _id: saved._id.toString(),
      wa_id: saved.wa_id,
      name: saved.name,
      phone: saved.phone,
      avatar: saved.avatar,
      lastMessage: saved.lastMessage,
      lastMessageTime: saved.lastMessageTime,
      unreadCount: saved.unreadCount,
      createdAt: saved.createdAt,
    };
  }

  async updateConversation(waId: string, updates: Partial<Conversation>): Promise<Conversation | undefined> {
    const conversation = await ConversationModel.findOneAndUpdate({ wa_id: waId }, updates, { new: true });
    return conversation ? {
      _id: conversation._id.toString(),
      wa_id: conversation.wa_id,
      name: conversation.name,
      phone: conversation.phone,
      avatar: conversation.avatar,
      lastMessage: conversation.lastMessage,
      lastMessageTime: conversation.lastMessageTime,
      unreadCount: conversation.unreadCount,
      createdAt: conversation.createdAt,
    } : undefined;
  }

  async getMessagesByWaId(waId: string): Promise<ProcessedMessage[]> {
    const messages = await ProcessedMessageModel.find({ wa_id: waId }).sort({ timestamp: 1 });
    return messages.map(msg => ({
      _id: msg._id.toString(),
      wa_id: msg.wa_id,
      messageId: msg.messageId,
      metaMsgId: msg.metaMsgId,
      text: msg.text,
      type: msg.type as "received" | "sent",
      status: msg.status as "sent" | "delivered" | "read",
      timestamp: msg.timestamp,
      webhookData: msg.webhookData,
      createdAt: msg.createdAt,
    }));
  }

  async createMessage(insertMessage: InsertProcessedMessage): Promise<ProcessedMessage> {
    const message = new ProcessedMessageModel(insertMessage);
    const saved = await message.save();
    
    // Update conversation's last message
    await this.updateConversation(saved.wa_id, {
      lastMessage: saved.text,
      lastMessageTime: saved.timestamp || saved.createdAt,
    });
    
    return {
      _id: saved._id.toString(),
      wa_id: saved.wa_id,
      messageId: saved.messageId,
      metaMsgId: saved.metaMsgId,
      text: saved.text,
      type: saved.type as "received" | "sent",
      status: saved.status as "sent" | "delivered" | "read",
      timestamp: saved.timestamp,
      webhookData: saved.webhookData,
      createdAt: saved.createdAt,
    };
  }

  async updateMessageStatus(messageId: string, status: string): Promise<ProcessedMessage | undefined> {
    const message = await ProcessedMessageModel.findOneAndUpdate(
      { messageId },
      { status },
      { new: true }
    );
    return message ? {
      _id: message._id.toString(),
      wa_id: message.wa_id,
      messageId: message.messageId,
      metaMsgId: message.metaMsgId,
      text: message.text,
      type: message.type as "received" | "sent",
      status: message.status as "sent" | "delivered" | "read",
      timestamp: message.timestamp,
      webhookData: message.webhookData,
      createdAt: message.createdAt,
    } : undefined;
  }

  async updateMessageStatusByMetaId(metaMsgId: string, status: string): Promise<ProcessedMessage | undefined> {
    const message = await ProcessedMessageModel.findOneAndUpdate(
      { metaMsgId },
      { status },
      { new: true }
    );
    return message ? {
      _id: message._id.toString(),
      wa_id: message.wa_id,
      messageId: message.messageId,
      metaMsgId: message.metaMsgId,
      text: message.text,
      type: message.type as "received" | "sent",
      status: message.status as "sent" | "delivered" | "read",
      timestamp: message.timestamp,
      webhookData: message.webhookData,
      createdAt: message.createdAt,
    } : undefined;
  }

  async createWebhookPayload(insertPayload: InsertWebhookPayload): Promise<WebhookPayload> {
    const payload = new WebhookPayloadModel(insertPayload);
    const saved = await payload.save();
    return {
      _id: saved._id.toString(),
      type: saved.type,
      payload: saved.payload,
      processed: saved.processed,
      createdAt: saved.createdAt,
    };
  }

  async getUnprocessedWebhookPayloads(): Promise<WebhookPayload[]> {
    const payloads = await WebhookPayloadModel.find({ processed: false });
    return payloads.map(p => ({
      _id: p._id.toString(),
      type: p.type,
      payload: p.payload,
      processed: p.processed,
      createdAt: p.createdAt,
    }));
  }

  async markWebhookProcessed(id: string): Promise<void> {
    await WebhookPayloadModel.findByIdAndUpdate(id, { processed: true });
  }
}

// In-memory storage for development (keeping as fallback)
export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private conversations: Map<string, Conversation>;
  private messages: Map<string, ProcessedMessage>;
  private webhookPayloads: Map<string, WebhookPayload>;

  constructor() {
    this.users = new Map();
    this.conversations = new Map();
    this.messages = new Map();
    this.webhookPayloads = new Map();
    
    // Initialize with some sample conversations
    this.initializeSampleData();
  }

  private initializeSampleData() {
    const sampleConversations: Conversation[] = [
      {
        _id: "1",
        wa_id: "+1234567890",
        name: "John Smith",
        phone: "+1 (234) 567-8900",
        avatar: "JS",
        lastMessage: "Hey, how are you doing today?",
        lastMessageTime: new Date("2024-01-15T14:34:00"),
        unreadCount: "3",
        createdAt: new Date(),
      },
      {
        _id: "2",
        wa_id: "+1987654321",
        name: "Sarah Anderson",
        phone: "+1 (987) 654-3210",
        avatar: "SA",
        lastMessage: "Thanks for the update!",
        lastMessageTime: new Date("2024-01-15T12:15:00"),
        unreadCount: "0",
        createdAt: new Date(),
      },
      {
        _id: "3",
        wa_id: "+1122334455",
        name: "Mike Johnson",
        phone: "+1 (112) 233-4455",
        avatar: "MJ",
        lastMessage: "See you tomorrow for the meeting",
        lastMessageTime: new Date("2024-01-14T16:20:00"),
        unreadCount: "0",
        createdAt: new Date(),
      },
    ];

    sampleConversations.forEach(conv => {
      this.conversations.set(conv.wa_id, conv);
    });

    // Add sample messages for first conversation
    const sampleMessages: ProcessedMessage[] = [
      {
        _id: "msg1",
        wa_id: "+1234567890",
        messageId: "msg_001",
        metaMsgId: "meta_001",
        text: "Hey there! How are you doing today?",
        type: "received",
        status: "read",
        timestamp: new Date("2024-01-15T14:30:00"),
        webhookData: null,
        createdAt: new Date(),
      },
      {
        _id: "msg2",
        wa_id: "+1234567890",
        messageId: "msg_002",
        metaMsgId: "meta_002",
        text: "I'm doing great, thanks for asking! How about you?",
        type: "sent",
        status: "read",
        timestamp: new Date("2024-01-15T14:32:00"),
        webhookData: null,
        createdAt: new Date(),
      },
      {
        _id: "msg3",
        wa_id: "+1234567890",
        messageId: "msg_003",
        metaMsgId: "meta_003",
        text: "That's wonderful to hear! I was thinking about our project discussion. Are you free this weekend?",
        type: "received",
        status: "read",
        timestamp: new Date("2024-01-15T14:33:00"),
        webhookData: null,
        createdAt: new Date(),
      },
      {
        _id: "msg4",
        wa_id: "+1234567890",
        messageId: "msg_004",
        metaMsgId: "meta_004",
        text: "Yes, absolutely! Saturday afternoon works best for me.",
        type: "sent",
        status: "delivered",
        timestamp: new Date("2024-01-15T14:34:00"),
        webhookData: null,
        createdAt: new Date(),
      },
    ];

    sampleMessages.forEach(msg => {
      this.messages.set(msg._id, msg);
    });
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = Math.random().toString(36).substring(7);
    const user: User = { ...insertUser, _id: id };
    this.users.set(id, user);
    return user;
  }

  async getConversations(): Promise<Conversation[]> {
    return Array.from(this.conversations.values()).sort((a, b) => {
      const timeA = a.lastMessageTime?.getTime() || 0;
      const timeB = b.lastMessageTime?.getTime() || 0;
      return timeB - timeA;
    });
  }

  async getConversation(waId: string): Promise<Conversation | undefined> {
    return this.conversations.get(waId);
  }

  async createConversation(insertConversation: InsertConversation): Promise<Conversation> {
    const id = Math.random().toString(36).substring(7);
    const conversation: Conversation = {
      ...insertConversation,
      _id: id,
      createdAt: new Date(),
    };
    this.conversations.set(conversation.wa_id, conversation);
    return conversation;
  }

  async updateConversation(waId: string, updates: Partial<Conversation>): Promise<Conversation | undefined> {
    const conversation = this.conversations.get(waId);
    if (!conversation) return undefined;
    
    const updated = { ...conversation, ...updates };
    this.conversations.set(waId, updated);
    return updated;
  }

  async getMessagesByWaId(waId: string): Promise<ProcessedMessage[]> {
    return Array.from(this.messages.values())
      .filter(msg => msg.wa_id === waId)
      .sort((a, b) => {
        const timeA = a.timestamp?.getTime() || 0;
        const timeB = b.timestamp?.getTime() || 0;
        return timeA - timeB;
      });
  }

  async createMessage(insertMessage: InsertProcessedMessage): Promise<ProcessedMessage> {
    const id = Math.random().toString(36).substring(7);
    const message: ProcessedMessage = {
      ...insertMessage,
      _id: id,
      createdAt: new Date(),
    };
    this.messages.set(id, message);
    
    // Update conversation's last message
    await this.updateConversation(message.wa_id, {
      lastMessage: message.text,
      lastMessageTime: message.timestamp,
    });
    
    return message;
  }

  async updateMessageStatus(messageId: string, status: string): Promise<ProcessedMessage | undefined> {
    const message = Array.from(this.messages.values()).find(msg => msg.messageId === messageId);
    if (!message) return undefined;
    
    const updated = { ...message, status: status as "sent" | "delivered" | "read" };
    this.messages.set(message._id, updated);
    return updated;
  }

  async updateMessageStatusByMetaId(metaMsgId: string, status: string): Promise<ProcessedMessage | undefined> {
    const message = Array.from(this.messages.values()).find(msg => msg.metaMsgId === metaMsgId);
    if (!message) return undefined;
    
    const updated = { ...message, status: status as "sent" | "delivered" | "read" };
    this.messages.set(message._id, updated);
    return updated;
  }

  async createWebhookPayload(insertPayload: InsertWebhookPayload): Promise<WebhookPayload> {
    const id = Math.random().toString(36).substring(7);
    const payload: WebhookPayload = {
      ...insertPayload,
      _id: id,
      createdAt: new Date(),
    };
    this.webhookPayloads.set(id, payload);
    return payload;
  }

  async getUnprocessedWebhookPayloads(): Promise<WebhookPayload[]> {
    return Array.from(this.webhookPayloads.values()).filter(p => !p.processed);
  }

  async markWebhookProcessed(id: string): Promise<void> {
    const payload = this.webhookPayloads.get(id);
    if (payload) {
      const updated = { ...payload, processed: true };
      this.webhookPayloads.set(id, updated);
    }
  }
}

// Initialize storage (use MongoDB if connection string provided, otherwise use in-memory)
const initializeStorage = async () => {
  if (process.env.MONGODB_URI) {
    try {
      await mongoose.connect(process.env.MONGODB_URI);
      console.log('Connected to MongoDB');
      return new MongoStorage();
    } catch (error) {
      console.error('Failed to connect to MongoDB:', error);
      console.log('Falling back to in-memory storage');
      return new MemStorage();
    }
  } else {
    console.log('No MongoDB URI provided, using in-memory storage');
    return new MemStorage();
  }
};

export let storage: IStorage;

// Initialize storage
initializeStorage().then((storageInstance) => {
  storage = storageInstance;
});