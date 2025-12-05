import { eq, and, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { notifyNewUserSignup } from './notifications';
import { 
  InsertUser, 
  users, 
  documents, 
  subscriptions, 
  usageTracking, 
  notificationLog,
  InsertDocument,
  InsertSubscription,
  InsertUsageTracking,
  InsertNotificationLog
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
