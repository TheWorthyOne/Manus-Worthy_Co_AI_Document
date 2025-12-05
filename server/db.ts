import { eq, desc, and, gte, lt } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { notifyNewUserSignup } from './notifications';
import { 
  InsertUser, 
  users, 
  documents, 
  subscriptions, 
  usageTracking, 
  notificationLog,
  clients,
  templates,
  signatures,
  emailDeliveries,
  payments,
  InsertDocument,
  InsertSubscription,
  InsertUsageTracking,
  InsertNotificationLog,
  InsertClient,
  InsertTemplate,
  InsertSignature,
  InsertEmailDelivery,
  InsertPayment,
  rateLimits,
  InsertRateLimit
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    const result = await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
    
    // Notify owner of new user signup (only on first insert, not updates)
    if (result && result[0]?.insertId && user.email) {
      // This is a new user (has insertId)
      await notifyNewUserSignup(user.email, user.name || null, result[0].insertId);
    }
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Document operations
export async function createDocument(doc: InsertDocument) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(documents).values(doc);
  return result;
}

export async function getDocumentsByUserId(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(documents).where(eq(documents.userId, userId)).orderBy(desc(documents.createdAt));
}

export async function getDocumentById(id: number, userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(documents).where(
    and(eq(documents.id, id), eq(documents.userId, userId))
  ).limit(1);
  
  return result.length > 0 ? result[0] : undefined;
}

export async function updateDocument(id: number, userId: number, content: string, s3Key?: string, s3Url?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const updateData: any = { content };
  if (s3Key) updateData.s3Key = s3Key;
  if (s3Url) updateData.s3Url = s3Url;
  
  await db.update(documents).set(updateData).where(
    and(eq(documents.id, id), eq(documents.userId, userId))
  );
}

export async function deleteDocument(id: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.delete(documents).where(
    and(eq(documents.id, id), eq(documents.userId, userId))
  );
}

// Subscription operations
export async function getSubscriptionByUserId(userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(subscriptions).where(eq(subscriptions.userId, userId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createSubscription(sub: InsertSubscription) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.insert(subscriptions).values(sub);
}

export async function updateSubscription(userId: number, updates: Partial<InsertSubscription>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(subscriptions).set(updates).where(eq(subscriptions.userId, userId));
}

export async function getSubscriptionByStripeId(stripeSubscriptionId: string) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(subscriptions).where(
    eq(subscriptions.stripeSubscriptionId, stripeSubscriptionId)
  ).limit(1);
  
  return result.length > 0 ? result[0] : undefined;
}

// Usage tracking operations
export async function getOrCreateUsageTracking(userId: number, month: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const existing = await db.select().from(usageTracking).where(
    and(eq(usageTracking.userId, userId), eq(usageTracking.month, month))
  ).limit(1);
  
  if (existing.length > 0) {
    return existing[0];
  }
  
  const newTracking: InsertUsageTracking = {
    userId,
    month,
    documentCount: 0,
    lastResetAt: new Date(),
  };
  
  await db.insert(usageTracking).values(newTracking);
  
  const created = await db.select().from(usageTracking).where(
    and(eq(usageTracking.userId, userId), eq(usageTracking.month, month))
  ).limit(1);
  
  return created[0];
}

export async function incrementUsageCount(userId: number, month: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const tracking = await getOrCreateUsageTracking(userId, month);
  
  await db.update(usageTracking).set({
    documentCount: tracking.documentCount + 1,
  }).where(
    and(eq(usageTracking.userId, userId), eq(usageTracking.month, month))
  );
  
  return tracking.documentCount + 1;
}

// Notification log operations
export async function logNotification(log: InsertNotificationLog) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.insert(notificationLog).values(log);
}


// ==================== CLIENT MANAGEMENT ====================

export async function createClient(client: InsertClient) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(clients).values(client);
  return result;
}

export async function getClientsByUserId(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(clients).where(eq(clients.userId, userId)).orderBy(desc(clients.createdAt));
}

export async function getClientById(clientId: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(clients).where(eq(clients.id, clientId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateClient(clientId: number, updates: Partial<InsertClient>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(clients).set(updates).where(eq(clients.id, clientId));
}

export async function deleteClient(clientId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.delete(clients).where(eq(clients.id, clientId));
}

// ==================== TEMPLATE MANAGEMENT ====================

export async function createTemplate(template: InsertTemplate) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(templates).values(template);
  return result;
}

export async function getTemplatesByUserId(userId: number, type?: "proposal" | "contract" | "invoice") {
  const db = await getDb();
  if (!db) return [];
  
  if (type) {
    return await db.select().from(templates)
      .where(and(eq(templates.userId, userId), eq(templates.type, type)))
      .orderBy(desc(templates.createdAt));
  }
  
  return await db.select().from(templates)
    .where(eq(templates.userId, userId))
    .orderBy(desc(templates.createdAt));
}

export async function getTemplateById(templateId: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(templates).where(eq(templates.id, templateId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateTemplate(templateId: number, updates: Partial<InsertTemplate>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.update(templates).set(updates).where(eq(templates.id, templateId));
}

export async function deleteTemplate(templateId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.delete(templates).where(eq(templates.id, templateId));
}

// ==================== E-SIGNATURE ====================

export async function createSignature(signature: InsertSignature) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(signatures).values(signature);
  return result;
}

export async function getSignaturesByDocumentId(documentId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(signatures).where(eq(signatures.documentId, documentId)).orderBy(desc(signatures.signedAt));
}

// ==================== EMAIL DELIVERY ====================

export async function createEmailDelivery(delivery: InsertEmailDelivery) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(emailDeliveries).values(delivery);
  return result;
}

export async function getEmailDeliveriesByDocumentId(documentId: number) {
  const db = await getDb();
  if (!db) return [];
  
  return await db.select().from(emailDeliveries).where(eq(emailDeliveries.documentId, documentId)).orderBy(desc(emailDeliveries.sentAt));
}

export async function updateEmailDeliveryStatus(deliveryId: number, status: "sent" | "delivered" | "opened" | "failed", openedAt?: Date) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const updates: any = { status };
  if (openedAt) {
    updates.openedAt = openedAt;
  }
  
  await db.update(emailDeliveries).set(updates).where(eq(emailDeliveries.id, deliveryId));
}

// ==================== PAYMENT TRACKING ====================

export async function createPayment(payment: InsertPayment) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(payments).values(payment);
  return result;
}

export async function getPaymentByDocumentId(documentId: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(payments).where(eq(payments.documentId, documentId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updatePaymentStatus(paymentId: number, status: "pending" | "paid" | "failed" | "refunded", paidAt?: Date) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const updates: any = { status };
  if (paidAt) {
    updates.paidAt = paidAt;
  }
  
  await db.update(payments).set(updates).where(eq(payments.id, paymentId));
}

export async function getPaymentByStripePaymentIntentId(paymentIntentId: string) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(payments).where(eq(payments.stripePaymentIntentId, paymentIntentId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ==================== RATE LIMITING ====================

export async function checkRateLimit(userId: number, action: string, windowMinutes: number) {
  const db = await getDb();
  if (!db) return null;
  
  const windowStart = new Date(Date.now() - windowMinutes * 60 * 1000);
  
  const result = await db.select()
    .from(rateLimits)
    .where(
      and(
        eq(rateLimits.userId, userId),
        eq(rateLimits.action, action),
        gte(rateLimits.windowStart, windowStart)
      )
    )
    .limit(1);
  
  return result.length > 0 ? result[0] : null;
}

export async function incrementRateLimit(userId: number, action: string) {
  const db = await getDb();
  if (!db) return;
  
  const now = new Date();
  const windowMinutes = 60; // 1 hour window
  const windowStart = new Date(now.getTime() - windowMinutes * 60 * 1000);
  
  // Check if there's an existing window
  const existing = await db.select()
    .from(rateLimits)
    .where(
      and(
        eq(rateLimits.userId, userId),
        eq(rateLimits.action, action),
        gte(rateLimits.windowStart, windowStart)
      )
    )
    .limit(1);
  
  if (existing.length > 0) {
    // Increment existing counter
    await db.update(rateLimits)
      .set({ requestCount: existing[0].requestCount + 1 })
      .where(eq(rateLimits.id, existing[0].id));
  } else {
    // Create new rate limit window
    await db.insert(rateLimits).values({
      userId,
      action,
      windowStart: now,
      requestCount: 1,
    });
  }
}

export async function cleanupOldRateLimits(olderThanHours: number = 24) {
  const db = await getDb();
  if (!db) return;
  
  const cutoff = new Date(Date.now() - olderThanHours * 60 * 60 * 1000);
  
  await db.delete(rateLimits).where(
    lt(rateLimits.windowStart, cutoff)
  );
}
