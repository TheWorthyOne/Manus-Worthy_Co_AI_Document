import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, boolean } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Subscription tiers and status for users
 */
export const subscriptions = mysqlTable("subscriptions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  tier: mysqlEnum("tier", ["free", "pro"]).default("free").notNull(),
  status: mysqlEnum("status", ["active", "canceled", "past_due", "trialing"]).default("active").notNull(),
  stripeCustomerId: varchar("stripeCustomerId", { length: 255 }),
  stripeSubscriptionId: varchar("stripeSubscriptionId", { length: 255 }),
  currentPeriodStart: timestamp("currentPeriodStart"),
  currentPeriodEnd: timestamp("currentPeriodEnd"),
  cancelAtPeriodEnd: boolean("cancelAtPeriodEnd").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Subscription = typeof subscriptions.$inferSelect;
export type InsertSubscription = typeof subscriptions.$inferInsert;

/**
 * Document types supported by the system
 */
export const DOCUMENT_TYPES = ["proposal", "contract", "invoice", "nda", "sow", "receipt"] as const;
export type DocumentType = typeof DOCUMENT_TYPES[number];

/**
 * Generated documents (proposals, contracts, invoices, NDAs, SOWs, receipts)
 */
export const documents = mysqlTable("documents", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  type: mysqlEnum("type", ["proposal", "contract", "invoice", "nda", "sow", "receipt"]).notNull(),
  title: varchar("title", { length: 500 }).notNull(),
  content: text("content").notNull(),
  metadata: text("metadata"), // JSON string for storing input parameters
  s3Key: varchar("s3Key", { length: 500 }), // S3 storage key for PDF
  s3Url: varchar("s3Url", { length: 1000 }), // S3 URL for PDF
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Document = typeof documents.$inferSelect;
export type InsertDocument = typeof documents.$inferInsert;

/**
 * Usage tracking for tier limitations
 */
export const usageTracking = mysqlTable("usageTracking", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  month: varchar("month", { length: 7 }).notNull(), // Format: YYYY-MM
  documentCount: int("documentCount").default(0).notNull(),
  lastResetAt: timestamp("lastResetAt").defaultNow().notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type UsageTracking = typeof usageTracking.$inferSelect;
export type InsertUsageTracking = typeof usageTracking.$inferInsert;

/**
 * Notification log for tracking sent notifications
 */
export const notificationLog = mysqlTable("notificationLog", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId"),
  type: mysqlEnum("type", ["email", "owner"]).notNull(),
  category: varchar("category", { length: 100 }).notNull(), // e.g., "document_generated", "tier_limit_warning", "signup", "upgrade"
  recipient: varchar("recipient", { length: 320 }).notNull(),
  subject: varchar("subject", { length: 500 }),
  content: text("content"),
  status: mysqlEnum("status", ["sent", "failed"]).notNull(),
  errorMessage: text("errorMessage"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type NotificationLog = typeof notificationLog.$inferSelect;
export type InsertNotificationLog = typeof notificationLog.$inferInsert;

/**
 * Client management - store client information for reuse
 */
export const clients = mysqlTable("clients", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 320 }),
  company: varchar("company", { length: 255 }),
  phone: varchar("phone", { length: 50 }),
  address: text("address"),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Client = typeof clients.$inferSelect;
export type InsertClient = typeof clients.$inferInsert;

/**
 * Document templates - save reusable document configurations
 */
export const templates = mysqlTable("templates", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  type: mysqlEnum("type", ["proposal", "contract", "invoice", "nda", "sow", "receipt"]).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  templateData: text("templateData").notNull(), // JSON string of form inputs
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Template = typeof templates.$inferSelect;
export type InsertTemplate = typeof templates.$inferInsert;

/**
 * E-signatures for contracts
 */
export const signatures = mysqlTable("signatures", {
  id: int("id").autoincrement().primaryKey(),
  documentId: int("documentId").notNull(),
  signerName: varchar("signerName", { length: 255 }).notNull(),
  signerEmail: varchar("signerEmail", { length: 320 }).notNull(),
  signatureData: text("signatureData").notNull(), // Base64 encoded signature image
  ipAddress: varchar("ipAddress", { length: 45 }),
  signedAt: timestamp("signedAt").defaultNow().notNull(),
});

export type Signature = typeof signatures.$inferSelect;
export type InsertSignature = typeof signatures.$inferInsert;

/**
 * Email delivery tracking
 */
export const emailDeliveries = mysqlTable("emailDeliveries", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(), // User who sent the email
  documentId: int("documentId").notNull(),
  recipientEmail: varchar("recipientEmail", { length: 320 }).notNull(),
  recipientName: varchar("recipientName", { length: 255 }),
  ccEmails: text("ccEmails"), // JSON array of CC email addresses
  bccEmails: text("bccEmails"), // JSON array of BCC email addresses
  subject: varchar("subject", { length: 500 }).notNull(),
  message: text("message").notNull(), // Custom message from sender
  documentUrl: varchar("documentUrl", { length: 1000 }).notNull(), // URL to the document
  trackingId: varchar("trackingId", { length: 100 }).notNull().unique(), // Unique ID for tracking
  status: mysqlEnum("status", ["pending", "sent", "delivered", "opened", "failed", "bounced"]).default("pending").notNull(),
  sentAt: timestamp("sentAt"),
  deliveredAt: timestamp("deliveredAt"),
  openedAt: timestamp("openedAt"), // First time email was opened
  openCount: int("openCount").default(0).notNull(), // Number of times opened
  clickedAt: timestamp("clickedAt"), // First time link was clicked
  clickCount: int("clickCount").default(0).notNull(), // Number of times clicked
  errorMessage: text("errorMessage"), // Error details if failed
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type EmailDelivery = typeof emailDeliveries.$inferSelect;
export type InsertEmailDelivery = typeof emailDeliveries.$inferInsert;

/**
 * Payment tracking for invoices
 */
export const payments = mysqlTable("payments", {
  id: int("id").autoincrement().primaryKey(),
  documentId: int("documentId").notNull(),
  stripePaymentIntentId: varchar("stripePaymentIntentId", { length: 255 }),
  stripePaymentLinkId: varchar("stripePaymentLinkId", { length: 255 }),
  amount: int("amount").notNull(), // Amount in cents
  currency: varchar("currency", { length: 3 }).default("usd").notNull(),
  status: mysqlEnum("status", ["pending", "paid", "failed", "refunded"]).default("pending").notNull(),
  paidAt: timestamp("paidAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Payment = typeof payments.$inferSelect;
export type InsertPayment = typeof payments.$inferInsert;

/**
 * Rate limiting for API abuse prevention
 */
export const rateLimits = mysqlTable("rateLimits", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  action: varchar("action", { length: 50 }).notNull(), // e.g., "document_generate"
  windowStart: timestamp("windowStart").notNull(),
  requestCount: int("requestCount").default(1).notNull(),
});

export type RateLimit = typeof rateLimits.$inferSelect;
export type InsertRateLimit = typeof rateLimits.$inferInsert;

/**
 * Bulk document generation jobs
 */
export const bulkGenerations = mysqlTable("bulkGenerations", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  documentType: varchar("documentType", { length: 20 }).notNull(), // proposal, contract, invoice, nda, sow, receipt
  status: mysqlEnum("status", ["pending", "processing", "completed", "failed"]).default("pending").notNull(),
  totalCount: int("totalCount").notNull(), // Total number of documents to generate
  successCount: int("successCount").default(0).notNull(), // Successfully generated documents
  failureCount: int("failureCount").default(0).notNull(), // Failed documents
  csvFileName: varchar("csvFileName", { length: 255 }).notNull(),
  errorLog: text("errorLog"), // JSON array of error messages
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  completedAt: timestamp("completedAt"),
});

export type BulkGeneration = typeof bulkGenerations.$inferSelect;
export type InsertBulkGeneration = typeof bulkGenerations.$inferInsert;


/**
 * Blog posts for content marketing and SEO
 */
export const blogPosts = mysqlTable("blogPosts", {
  id: int("id").autoincrement().primaryKey(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  title: varchar("title", { length: 500 }).notNull(),
  excerpt: text("excerpt").notNull(), // Short description for listing pages
  content: text("content").notNull(), // Full markdown content
  coverImage: varchar("coverImage", { length: 500 }), // URL to cover image
  authorId: int("authorId").notNull(),
  category: varchar("category", { length: 100 }).notNull(), // e.g., "Tips", "Guides", "News"
  tags: text("tags"), // JSON array of tags
  metaTitle: varchar("metaTitle", { length: 150 }), // SEO title tag
  metaDescription: varchar("metaDescription", { length: 320 }), // SEO meta description
  readTimeMinutes: int("readTimeMinutes").default(5).notNull(),
  viewCount: int("viewCount").default(0).notNull(),
  published: boolean("published").default(false).notNull(),
  publishedAt: timestamp("publishedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type BlogPost = typeof blogPosts.$inferSelect;
export type InsertBlogPost = typeof blogPosts.$inferInsert;


/**
 * Document templates for Pro users to save and reuse
 */
export const documentTemplates = mysqlTable("documentTemplates", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 255 }).notNull(), // User-friendly template name
  description: text("description"), // Optional description
  documentType: mysqlEnum("documentType", DOCUMENT_TYPES).notNull(),
  templateData: text("templateData").notNull(), // JSON string of form fields
  isDefault: boolean("isDefault").default(false).notNull(), // Mark as default template for this doc type
  usageCount: int("usageCount").default(0).notNull(), // Track how many times used
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type DocumentTemplate = typeof documentTemplates.$inferSelect;
export type InsertDocumentTemplate = typeof documentTemplates.$inferInsert;

/**
 * Newsletter subscribers for weekly freelance tips
 */
export const newsletterSubscribers = mysqlTable("newsletterSubscribers", {
  id: int("id").autoincrement().primaryKey(),
  email: varchar("email", { length: 320 }).notNull().unique(),
  status: mysqlEnum("status", ["pending", "active", "unsubscribed"]).default("active").notNull(),
  source: varchar("source", { length: 100 }), // e.g., "blog_article", "blog_listing", "landing_page"
  subscribedAt: timestamp("subscribedAt").defaultNow().notNull(),
  unsubscribedAt: timestamp("unsubscribedAt"),
  confirmationToken: varchar("confirmationToken", { length: 64 }), // For double opt-in
  confirmedAt: timestamp("confirmedAt"),
});

export type NewsletterSubscriber = typeof newsletterSubscribers.$inferSelect;
export type InsertNewsletterSubscriber = typeof newsletterSubscribers.$inferInsert;
