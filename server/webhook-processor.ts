import { type WebhookPayload, type IStorage } from "./storage";

export async function processWebhookPayload(payload: WebhookPayload, storage: IStorage): Promise<void> {
  try {
    const webhookData = payload.payload as any;
    
    if (!webhookData.entry || !webhookData.entry[0] || !webhookData.entry[0].changes) {
      console.log("Invalid webhook structure");
      await storage.markWebhookProcessed(payload.id);
      return;
    }

    const changes = webhookData.entry[0].changes[0];
    
    if (changes.field === "messages") {
      await processMessagesWebhook(changes.value, storage);
    }
    
    await storage.markWebhookProcessed(payload.id);
  } catch (error) {
    console.error("Error processing webhook payload:", error);
    throw error;
  }
}

async function processMessagesWebhook(value: any, storage: IStorage): Promise<void> {
  // Process incoming messages
  if (value.messages) {
    for (const message of value.messages) {
      await processIncomingMessage(message, value.metadata, storage);
    }
  }

  // Process message statuses
  if (value.statuses) {
    for (const status of value.statuses) {
      await processMessageStatus(status, storage);
    }
  }
}

async function processIncomingMessage(message: any, metadata: any, storage: IStorage): Promise<void> {
  try {
    const waId = message.from;
    const messageText = message.text?.body || message.image?.caption || message.document?.filename || "[Media]";
    
    // Ensure conversation exists
    let conversation = await storage.getConversation(waId);
    if (!conversation) {
      // Create new conversation
      conversation = await storage.createConversation({
        wa_id: waId,
        name: message.profile?.name || waId,
        phone: waId,
        avatar: (message.profile?.name || waId).slice(0, 2).toUpperCase(),
      });
    }

    // Create the message
    await storage.createMessage({
      wa_id: waId,
      messageId: message.id,
      metaMsgId: message.id,
      text: messageText,
      type: "received",
      status: "read", // Incoming messages are automatically read
      timestamp: new Date(parseInt(message.timestamp) * 1000),
      webhookData: message,
    });

    console.log(`Processed incoming message from ${waId}: ${messageText}`);
  } catch (error) {
    console.error("Error processing incoming message:", error);
  }
}

async function processMessageStatus(status: any, storage: IStorage): Promise<void> {
  try {
    const statusValue = status.status; // sent, delivered, read, failed
    const messageId = status.id;
    
    // Try to update by message ID first, then by meta message ID
    let updated = await storage.updateMessageStatus(messageId, statusValue);
    if (!updated) {
      updated = await storage.updateMessageStatusByMetaId(messageId, statusValue);
    }

    if (updated) {
      console.log(`Updated message ${messageId} status to ${statusValue}`);
    } else {
      console.log(`Message ${messageId} not found for status update`);
    }
  } catch (error) {
    console.error("Error processing message status:", error);
  }
}
