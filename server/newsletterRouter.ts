import { z } from "zod";
import { router, publicProcedure } from "./_core/trpc";
import { getDb } from "./db";
import { newsletterSubscribers } from "../drizzle/schema";
import { eq } from "drizzle-orm";
// Analytics tracking helper
const trackEvent = (eventName: string, properties: Record<string, any>) => {
  // This would integrate with your analytics service
  console.log(`[Analytics] ${eventName}:`, properties);
};

export const newsletterRouter = router({
  /**
   * Subscribe to newsletter
   */
  subscribe: publicProcedure
    .input(
      z.object({
        email: z.string().email("Please enter a valid email address"),
        source: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database connection failed");

      try {
        // Check if email already exists
        const existing = await db
          .select()
          .from(newsletterSubscribers)
          .where(eq(newsletterSubscribers.email, input.email))
          .limit(1);

        if (existing.length > 0) {
          const subscriber = existing[0];
          
          // If previously unsubscribed, reactivate
          if (subscriber.status === "unsubscribed") {
            await db
              .update(newsletterSubscribers)
              .set({
                status: "active",
                subscribedAt: new Date(),
                unsubscribedAt: null,
              })
              .where(eq(newsletterSubscribers.id, subscriber.id));

            // Track resubscription
            trackEvent("newsletter_resubscribed", {
              email: input.email,
              source: input.source || "unknown",
            });

            return {
              success: true,
              message: "Welcome back! You've been resubscribed to our newsletter.",
            };
          }

          // Already subscribed
          return {
            success: true,
            message: "You're already subscribed to our newsletter!",
          };
        }

        // New subscription
        await db.insert(newsletterSubscribers).values({
          email: input.email,
          source: input.source || "unknown",
          status: "active",
          subscribedAt: new Date(),
        });

        // Track new subscription
        trackEvent("newsletter_subscribed", {
          email: input.email,
          source: input.source || "unknown",
        });

        return {
          success: true,
          message: "Success! You've been subscribed to our weekly freelance tips newsletter.",
        };
      } catch (error: any) {
        console.error("Newsletter subscription error:", error);
        
        // Handle duplicate email error
        if (error.code === "ER_DUP_ENTRY") {
          return {
            success: true,
            message: "You're already subscribed to our newsletter!",
          };
        }

        throw new Error("Failed to subscribe. Please try again.");
      }
    }),

  /**
   * Unsubscribe from newsletter
   */
  unsubscribe: publicProcedure
    .input(
      z.object({
        email: z.string().email(),
      })
    )
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database connection failed");

      const result = await db
        .update(newsletterSubscribers)
        .set({
          status: "unsubscribed",
          unsubscribedAt: new Date(),
        })
        .where(eq(newsletterSubscribers.email, input.email));

      // Track unsubscription
      trackEvent("newsletter_unsubscribed", {
        email: input.email,
      });

      return {
        success: true,
        message: "You've been unsubscribed from our newsletter.",
      };
    }),

  /**
   * Get subscriber count (for display purposes)
   */
  getSubscriberCount: publicProcedure.query(async () => {
    const db = await getDb();
    if (!db) return { count: 0 };

    const result = await db
      .select()
      .from(newsletterSubscribers)
      .where(eq(newsletterSubscribers.status, "active"));

    return { count: result.length };
  }),
});
