import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertProcessedMessageSchema, insertWebhookPayloadSchema, insertConversationSchema } from "@shared/schema";
import { processWebhookPayload } from "./webhook-processor";

export async function registerRoutes(app: Express): Promise<Server> {
  // Get all conversations
  app.get("/api/conversations", async (req, res) => {
    try {
      const conversations = await storage.getConversations();
      res.json(conversations);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch conversations" });
    }
  });

  // Get messages for a specific conversation
  app.get("/api/conversations/:waId/messages", async (req, res) => {
    try {
      const { waId } = req.params;
      const messages = await storage.getMessagesByWaId(waId);
      res.json(messages);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch messages" });
    }
  });

  // Send a new message
  app.post("/api/messages", async (req, res) => {
    try {
      const messageData = insertProcessedMessageSchema.parse(req.body);
      
      // Ensure conversation exists
      let conversation = await storage.getConversation(messageData.wa_id);
      if (!conversation) {
        // Create new conversation if it doesn't exist
        const newConversation = await storage.createConversation({
          wa_id: messageData.wa_id,
          name: messageData.wa_id, // Default to phone number
          phone: messageData.wa_id,
          avatar: messageData.wa_id.slice(-2).toUpperCase(),
        });
        conversation = newConversation;
      }

      const message = await storage.createMessage({
        ...messageData,
        timestamp: new Date(),
      });
      
      res.json(message);
    } catch (error) {
      console.error("Error creating message:", error);
      res.status(400).json({ error: "Invalid message data" });
    }
  });

  // Webhook endpoint for receiving WhatsApp Business API webhooks
  app.post("/api/webhook", async (req, res) => {
    try {
      const webhookData = req.body;
      
      // Store the webhook payload
      const payload = await storage.createWebhookPayload({
        type: webhookData.entry?.[0]?.changes?.[0]?.field || "unknown",
        payload: webhookData,
        processed: false,
      });

      // Process the webhook payload
      await processWebhookPayload(payload, storage);
      
      res.status(200).json({ success: true });
    } catch (error) {
      console.error("Webhook processing error:", error);
      res.status(500).json({ error: "Webhook processing failed" });
    }
  });

  // Process unprocessed webhook payloads (can be called manually or via cron)
  app.post("/api/process-webhooks", async (req, res) => {
    try {
      const unprocessed = await storage.getUnprocessedWebhookPayloads();
      let processedCount = 0;

      for (const payload of unprocessed) {
        try {
          await processWebhookPayload(payload, storage);
          processedCount++;
        } catch (error) {
          console.error(`Failed to process webhook ${payload.id}:`, error);
        }
      }

      res.json({ processed: processedCount, total: unprocessed.length });
    } catch (error) {
      res.status(500).json({ error: "Failed to process webhooks" });
    }
  });

  // Update message status
  app.patch("/api/messages/:messageId/status", async (req, res) => {
    try {
      const { messageId } = req.params;
      const { status } = req.body;

      if (!["sent", "delivered", "read"].includes(status)) {
        return res.status(400).json({ error: "Invalid status" });
      }

      const message = await storage.updateMessageStatus(messageId, status);
      if (!message) {
        return res.status(404).json({ error: "Message not found" });
      }

      res.json(message);
    } catch (error) {
      res.status(500).json({ error: "Failed to update message status" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
