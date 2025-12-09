import { z } from "zod";
import { router, protectedProcedure, publicProcedure } from "./_core/trpc";
import { getDb } from "./db";
import { emailDeliveries, documents } from "../drizzle/schema";
import { eq, and, desc } from "drizzle-orm";
import {
  sendDocumentEmail,
  generateTrackingId,
  generateEmailHTML,
  generateEmailText,
} from "./emailService";

export const emailRouter = router({
  /**
   * Send a document via email
   */
  sendDocument: protectedProcedure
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
      if (!db) throw new Error("Database not available");

      // Get the document
      const [document] = await db
        .select()
        .from(documents)
        .where(
          and(
            eq(documents.id, input.documentId),
            eq(documents.userId, ctx.user.id)
          )
        )
        .limit(1);

      if (!document) {
        throw new Error("Document not found or access denied");
      }

      // Generate tracking ID
      const trackingId = generateTrackingId();

      // Create email delivery record
      const [emailDelivery] = await db.insert(emailDeliveries).values({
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
   * Get email delivery history for current user
   */
  getDeliveryHistory: protectedProcedure
    .input(
      z.object({
        limit: z.number().min(1).max(100).default(50),
        offset: z.number().min(0).default(0),
      })
    )
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const deliveries = await db
        .select()
        .from(emailDeliveries)
        .where(eq(emailDeliveries.userId, ctx.user.id))
        .orderBy(desc(emailDeliveries.createdAt))
        .limit(input.limit)
        .offset(input.offset);

      return deliveries;
    }),

  /**
   * Get delivery details by tracking ID
   */
  getDeliveryDetails: protectedProcedure
    .input(z.object({ trackingId: z.string() }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");

      const [delivery] = await db
        .select()
        .from(emailDeliveries)
        .where(
          and(
            eq(emailDeliveries.trackingId, input.trackingId),
            eq(emailDeliveries.userId, ctx.user.id)
          )
        )
        .limit(1);

      if (!delivery) {
        throw new Error("Delivery not found");
      }

      return delivery;
    }),

  /**
   * Track email open (public endpoint, called by tracking pixel)
   */
  trackOpen: publicProcedure
    .input(z.object({ trackingId: z.string() }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) return { success: false };

      const [delivery] = await db
        .select()
        .from(emailDeliveries)
        .where(eq(emailDeliveries.trackingId, input.trackingId))
        .limit(1);

      if (!delivery) {
        return { success: false };
      }

      // Update open tracking
      await db
        .update(emailDeliveries)
        .set({
          status: "opened",
          openedAt: delivery.openedAt || new Date(),
          openCount: (delivery.openCount || 0) + 1,
        })
        .where(eq(emailDeliveries.trackingId, input.trackingId));

      return { success: true };
    }),

  /**
   * Track link click (public endpoint, called by tracked links)
   */
  trackClick: publicProcedure
    .input(z.object({ trackingId: z.string() }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) return { success: false };

      const [delivery] = await db
        .select()
        .from(emailDeliveries)
        .where(eq(emailDeliveries.trackingId, input.trackingId))
        .limit(1);

      if (!delivery) {
        return { success: false };
      }

      // Update click tracking
      await db
        .update(emailDeliveries)
        .set({
          clickedAt: delivery.clickedAt || new Date(),
          clickCount: (delivery.clickCount || 0) + 1,
        })
        .where(eq(emailDeliveries.trackingId, input.trackingId));

      return { success: true };
    }),

  /**
   * Get email delivery statistics for current user
   */
  getDeliveryStats: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    const deliveries = await db
      .select()
      .from(emailDeliveries)
      .where(eq(emailDeliveries.userId, ctx.user.id));

    const stats = {
      total: deliveries.length,
      sent: deliveries.filter((d) => d.status === "sent" || d.status === "delivered" || d.status === "opened").length,
      opened: deliveries.filter((d) => d.status === "opened").length,
      failed: deliveries.filter((d) => d.status === "failed").length,
      openRate: 0,
      clickRate: 0,
    };

    if (stats.sent > 0) {
      stats.openRate = Math.round((stats.opened / stats.sent) * 100);
    }

    const clicked = deliveries.filter((d) => (d.clickCount || 0) > 0).length;
    if (stats.opened > 0) {
      stats.clickRate = Math.round((clicked / stats.opened) * 100);
    }

    return stats;
  }),
});
