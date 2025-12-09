import { z } from "zod";
import { protectedProcedure, router } from "./_core/trpc";
import {
  createClient,
  getClientsByUserId,
  getClientById,
  updateClient,
  deleteClient,
  createTemplate,
  getTemplatesByUserId,
  getTemplateById,
  updateTemplate,
  deleteTemplate,
  createSignature,
  getSignaturesByDocumentId,
  createEmailDelivery,
  getEmailDeliveriesByDocumentId,
  updateEmailDeliveryStatus,
  createPayment,
  getPaymentByDocumentId,
  updatePaymentStatus,
  getDocumentById,
  getDb,
} from "./db";
import { emailDeliveries } from "../drizzle/schema";
import { eq, desc } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import Stripe from "stripe";
import { ENV } from "./_core/env";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "", {
  apiVersion: "2025-11-17.clover",
});

// ==================== CLIENT MANAGEMENT ROUTER ====================

export const clientRouter = router({
  // List all clients for the current user
  list: protectedProcedure.query(async ({ ctx }) => {
    return await getClientsByUserId(ctx.user.id);
  }),

  // Get a single client by ID
  get: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ ctx, input }) => {
      const client = await getClientById(input.id);
      
      if (!client) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Client not found" });
      }
      
      // Verify ownership
      if (client.userId !== ctx.user.id) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Access denied" });
      }
      
      return client;
    }),

  // Create a new client
  create: protectedProcedure
    .input(
      z.object({
        name: z.string().min(1),
        email: z.string().email().optional(),
        company: z.string().optional(),
        phone: z.string().optional(),
        address: z.string().optional(),
        notes: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      await createClient({
        userId: ctx.user.id,
        ...input,
      });
      
      return { success: true };
    }),

  // Update an existing client
  update: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        name: z.string().min(1).optional(),
        email: z.string().email().optional(),
        company: z.string().optional(),
        phone: z.string().optional(),
        address: z.string().optional(),
        notes: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { id, ...updates } = input;
      
      // Verify ownership
      const client = await getClientById(id);
      if (!client || client.userId !== ctx.user.id) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Access denied" });
      }
      
      await updateClient(id, updates);
      return { success: true };
    }),

  // Delete a client
  delete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      // Verify ownership
      const client = await getClientById(input.id);
      if (!client || client.userId !== ctx.user.id) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Access denied" });
      }
      
      await deleteClient(input.id);
      return { success: true };
    }),
});

// ==================== TEMPLATE ROUTER ====================

export const templateRouter = router({
  // List all templates for the current user
  list: protectedProcedure
    .input(
      z.object({
        type: z.enum(["proposal", "contract", "invoice"]).optional(),
      }).optional()
    )
    .query(async ({ ctx, input }) => {
      return await getTemplatesByUserId(ctx.user.id, input?.type);
    }),

  // Get a single template by ID
  get: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ ctx, input }) => {
      const template = await getTemplateById(input.id);
      
      if (!template) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Template not found" });
      }
      
      // Verify ownership
      if (template.userId !== ctx.user.id) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Access denied" });
      }
      
      return template;
    }),

  // Create a new template
  create: protectedProcedure
    .input(
      z.object({
        type: z.enum(["proposal", "contract", "invoice"]),
        name: z.string().min(1),
        description: z.string().optional(),
        templateData: z.string(), // JSON string of form inputs
      })
    )
    .mutation(async ({ ctx, input }) => {
      await createTemplate({
        userId: ctx.user.id,
        ...input,
      });
      
      return { success: true };
    }),

  // Update an existing template
  update: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        name: z.string().min(1).optional(),
        description: z.string().optional(),
        templateData: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { id, ...updates } = input;
      
      // Verify ownership
      const template = await getTemplateById(id);
      if (!template || template.userId !== ctx.user.id) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Access denied" });
      }
      
      await updateTemplate(id, updates);
      return { success: true };
    }),

  // Delete a template
  delete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      // Verify ownership
      const template = await getTemplateById(input.id);
      if (!template || template.userId !== ctx.user.id) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Access denied" });
      }
      
      await deleteTemplate(input.id);
      return { success: true };
    }),
});

// ==================== EMAIL DELIVERY ROUTER ====================

// Import email service functions
import { sendDocumentEmail, generateTrackingId } from "./emailService";

export const emailRouter = router({
  /**
   * Send a document via email with full tracking
   */
  send: protectedProcedure
    .input(
      z.object({
        documentId: z.number(),
        recipientEmail: z.string().email(),
        recipientName: z.string().optional(),
        ccEmails: z.array(z.string().email()).optional(),
        bccEmails: z.array(z.string().email()).optional(),
        subject: z.string().min(1).max(500),
        message: z.string().min(1),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      // Get the document
      const document = await getDocumentById(input.documentId, ctx.user.id);
      if (!document) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Document not found or access denied" });
      }

      // Generate tracking ID
      const trackingId = generateTrackingId();

      // Create email delivery record
      await db.insert(emailDeliveries).values({
        userId: ctx.user.id,
        documentId: input.documentId,
        recipientEmail: input.recipientEmail,
        recipientName: input.recipientName,
        ccEmails: input.ccEmails ? JSON.stringify(input.ccEmails) : null,
        bccEmails: input.bccEmails ? JSON.stringify(input.bccEmails) : null,
        subject: input.subject,
        message: input.message,
        documentUrl: document.s3Url || "",
        trackingId,
        status: "pending",
      });

      // Send the email
      const result = await sendDocumentEmail({
        to: input.recipientEmail,
        toName: input.recipientName,
        cc: input.ccEmails,
        bcc: input.bccEmails,
        subject: input.subject,
        message: input.message,
        documentUrl: document.s3Url || "",
        documentName: `${document.type} - ${document.createdAt.toLocaleDateString()}`,
        trackingId,
      });

      // Update delivery status
      if (result.success) {
        await db
          .update(emailDeliveries)
          .set({
            status: "sent",
            sentAt: new Date(),
          })
          .where(eq(emailDeliveries.trackingId, trackingId));
      } else {
        await db
          .update(emailDeliveries)
          .set({
            status: "failed",
            errorMessage: result.error,
          })
          .where(eq(emailDeliveries.trackingId, trackingId));
      }

      return {
        success: result.success,
        trackingId,
        error: result.error,
      };
    }),

  /**
   * Get email delivery history for a document
   */
  getByDocument: protectedProcedure
    .input(z.object({ documentId: z.number() }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      // Verify document ownership
      const document = await getDocumentById(input.documentId, ctx.user.id);
      if (!document) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Document not found" });
      }

      return await db
        .select()
        .from(emailDeliveries)
        .where(eq(emailDeliveries.documentId, input.documentId))
        .orderBy(desc(emailDeliveries.createdAt));
    }),

  /**
   * Get all email deliveries for current user
   */
  getHistory: protectedProcedure
    .input(
      z.object({
        limit: z.number().min(1).max(100).default(50),
        offset: z.number().min(0).default(0),
      })
    )
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      return await db
        .select()
        .from(emailDeliveries)
        .where(eq(emailDeliveries.userId, ctx.user.id))
        .orderBy(desc(emailDeliveries.createdAt))
        .limit(input.limit)
        .offset(input.offset);
    }),

  /**
   * Get delivery statistics
   */
  getStats: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

    const deliveries = await db
      .select()
      .from(emailDeliveries)
      .where(eq(emailDeliveries.userId, ctx.user.id));

    const stats = {
      total: deliveries.length,
      sent: deliveries.filter((d: any) => d.status === "sent" || d.status === "delivered" || d.status === "opened").length,
      opened: deliveries.filter((d: any) => d.status === "opened").length,
      failed: deliveries.filter((d: any) => d.status === "failed").length,
      openRate: 0,
      clickRate: 0,
    };

    if (stats.sent > 0) {
      stats.openRate = Math.round((stats.opened / stats.sent) * 100);
    }

    const clicked = deliveries.filter((d: any) => (d.clickCount || 0) > 0).length;
    if (stats.opened > 0) {
      stats.clickRate = Math.round((clicked / stats.opened) * 100);
    }

    return stats;
  }),
});

// ==================== E-SIGNATURE ROUTER ====================

export const signatureRouter = router({
  // Get signatures for a document
  getByDocument: protectedProcedure
    .input(z.object({ documentId: z.number() }))
    .query(async ({ ctx, input }) => {
      // Verify document ownership
      const document = await getDocumentById(input.documentId, ctx.user.id);
      if (!document) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Document not found" });
      }
      
      return await getSignaturesByDocumentId(input.documentId);
    }),

  // Create a signature (public endpoint for clients to sign)
  create: protectedProcedure
    .input(
      z.object({
        documentId: z.number(),
        signerName: z.string().min(1),
        signerEmail: z.string().email(),
        signatureData: z.string(), // Base64 encoded signature image
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Note: In production, this should be a public procedure with a secure token
      // For now, we'll allow authenticated users to sign
      
      const ipAddress = (ctx.req.headers["x-forwarded-for"] as string) || ctx.req.socket.remoteAddress || "unknown";
      
      await createSignature({
        documentId: input.documentId,
        signerName: input.signerName,
        signerEmail: input.signerEmail,
        signatureData: input.signatureData,
        ipAddress,
      });
      
      return { success: true };
    }),
});

// ==================== PAYMENT ROUTER ====================

export const paymentRouter = router({
  // Create a Stripe payment link for an invoice
  createPaymentLink: protectedProcedure
    .input(
      z.object({
        documentId: z.number(),
        amount: z.number().positive(), // Amount in dollars
        description: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Verify document ownership and type
      const document = await getDocumentById(input.documentId, ctx.user.id);
      if (!document) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Document not found" });
      }
      
      if (document.type !== "invoice") {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Payment links can only be created for invoices" });
      }
      
      // Check if payment already exists
      const existingPayment = await getPaymentByDocumentId(input.documentId);
      if (existingPayment) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Payment link already exists for this invoice" });
      }
      
      // Create Stripe payment link
      const paymentLink = await stripe.paymentLinks.create({
        line_items: [
          {
            price_data: {
              currency: "usd",
              product_data: {
                name: input.description,
              },
              unit_amount: Math.round(input.amount * 100), // Convert to cents
            },
            quantity: 1,
          },
        ],
        metadata: {
          documentId: input.documentId.toString(),
          userId: ctx.user.id.toString(),
        },
      });
      
      // Store payment record
      await createPayment({
        documentId: input.documentId,
        stripePaymentLinkId: paymentLink.id,
        amount: Math.round(input.amount * 100),
        currency: "usd",
        status: "pending",
      });
      
      return {
        success: true,
        paymentLink: paymentLink.url,
      };
    }),

  // Get payment status for an invoice
  getByDocument: protectedProcedure
    .input(z.object({ documentId: z.number() }))
    .query(async ({ ctx, input }) => {
      // Verify document ownership
      const document = await getDocumentById(input.documentId, ctx.user.id);
      if (!document) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Document not found" });
      }
      
      return await getPaymentByDocumentId(input.documentId);
    }),
});


// ==================== NEWSLETTER ROUTER ====================

export { newsletterRouter } from "./newsletterRouter";
