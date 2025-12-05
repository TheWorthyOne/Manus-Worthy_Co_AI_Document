import { COOKIE_NAME } from "@shared/const";
import { stripeRouter } from "./stripeRouters";
import { clientRouter, templateRouter, emailRouter, signatureRouter, paymentRouter } from "./featureRouters";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { invokeLLM } from "./_core/llm";
import { getProposalPrompt, getContractPrompt, getInvoicePrompt } from "./aiPrompts";
import {
  createDocument,
  getDocumentsByUserId,
  getDocumentById,
  updateDocument,
  deleteDocument,
  getSubscriptionByUserId,
  createSubscription,
  getOrCreateUsageTracking,
  incrementUsageCount,
} from "./db";

// Helper to check if user can generate documents based on tier
async function canGenerateDocument(userId: number): Promise<{ allowed: boolean; reason?: string; currentCount?: number; limit?: number }> {
  const now = new Date();
  const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  
  const subscription = await getSubscriptionByUserId(userId);
  const usage = await getOrCreateUsageTracking(userId, month);
  
  // If no subscription exists, create a free tier subscription
  if (!subscription) {
    await createSubscription({
      userId,
      tier: "free",
      status: "active",
    });
    
    // Free tier: 3 documents per month
    if (usage.documentCount >= 3) {
      return { allowed: false, reason: "Free tier limit reached (3 documents/month). Upgrade to Pro for unlimited generations.", currentCount: usage.documentCount, limit: 3 };
    }
    return { allowed: true, currentCount: usage.documentCount, limit: 3 };
  }
  
  // Pro tier: unlimited
  if (subscription.tier === "pro" && subscription.status === "active") {
    return { allowed: true, currentCount: usage.documentCount, limit: -1 }; // -1 means unlimited
  }
  
  // Free tier: 3 documents per month
  if (usage.documentCount >= 3) {
    return { allowed: false, reason: "Free tier limit reached (3 documents/month). Upgrade to Pro for unlimited generations.", currentCount: usage.documentCount, limit: 3 };
  }
  
  return { allowed: true, currentCount: usage.documentCount, limit: 3 };
}

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  stripe: stripeRouter,
  clients: clientRouter,
  templates: templateRouter,
  email: emailRouter,
  signatures: signatureRouter,
  payments: paymentRouter,

  subscription: router({
    getStatus: protectedProcedure.query(async ({ ctx }) => {
      const subscription = await getSubscriptionByUserId(ctx.user.id);
      const now = new Date();
      const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
      const usage = await getOrCreateUsageTracking(ctx.user.id, month);
      
      if (!subscription) {
        // Create default free subscription
        await createSubscription({
          userId: ctx.user.id,
          tier: "free",
          status: "active",
        });
        
        return {
          tier: "free" as const,
          status: "active" as const,
          documentsThisMonth: usage.documentCount,
          limit: 3,
        };
      }
      
      return {
        tier: subscription.tier,
        status: subscription.status,
        documentsThisMonth: usage.documentCount,
        limit: subscription.tier === "pro" ? -1 : 3,
        currentPeriodEnd: subscription.currentPeriodEnd,
        cancelAtPeriodEnd: subscription.cancelAtPeriodEnd,
      };
    }),
  }),

  documents: router({
    generate: protectedProcedure
      .input(z.object({
        type: z.enum(["proposal", "contract", "invoice"]),
        title: z.string(),
        params: z.record(z.string(), z.any()),
      }))
      .mutation(async ({ ctx, input }) => {
        // Check tier limits
        const canGenerate = await canGenerateDocument(ctx.user.id);
        if (!canGenerate.allowed) {
          throw new Error(canGenerate.reason || "Cannot generate document");
        }
        
        // Generate AI content based on type
        let prompt = "";
        if (input.type === "proposal") {
          prompt = getProposalPrompt(input.params as any);
        } else if (input.type === "contract") {
          prompt = getContractPrompt(input.params as any);
        } else if (input.type === "invoice") {
          prompt = getInvoicePrompt(input.params as any);
        }
        
        const response = await invokeLLM({
          messages: [
            { role: "system", content: "You are an expert at creating professional business documents for freelancers. Always format your output in clean, well-structured markdown." },
            { role: "user", content: prompt },
          ],
        });
        
        const messageContent = response.choices[0]?.message?.content;
        const content = typeof messageContent === 'string' ? messageContent : '';
        
        // Save to database
        const insertResult = await createDocument({
          userId: ctx.user.id,
          type: input.type,
          title: input.title,
          content,
          metadata: JSON.stringify(input.params),
        });
        
        // Increment usage count
        const now = new Date();
        const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
        const newCount = await incrementUsageCount(ctx.user.id, month);
        
        return {
          content,
          usage: {
            current: newCount,
            limit: canGenerate.limit,
          },
        };
      }),

    list: protectedProcedure.query(async ({ ctx }) => {
      return await getDocumentsByUserId(ctx.user.id);
    }),

    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ ctx, input }) => {
        return await getDocumentById(input.id, ctx.user.id);
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        content: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        await updateDocument(input.id, ctx.user.id, input.content);
        return { success: true };
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await deleteDocument(input.id, ctx.user.id);
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
