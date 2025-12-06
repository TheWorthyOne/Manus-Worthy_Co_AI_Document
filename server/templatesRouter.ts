import { z } from "zod";
import { router, protectedProcedure } from "./_core/trpc";
import { getDb, getSubscriptionByUserId } from "./db";
import { documentTemplates, DOCUMENT_TYPES } from "../drizzle/schema";
import { eq, and, desc } from "drizzle-orm";
import { TRPCError } from "@trpc/server";

export const templatesRouter = router({
  // List all templates for the current user
  list: protectedProcedure
    .input(z.object({
      documentType: z.enum(DOCUMENT_TYPES).optional(),
    }).optional())
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      // Check if user is Pro
      const subscription = await getSubscriptionByUserId(ctx.user.id);
      if (!subscription || subscription.tier !== "pro") {
        throw new TRPCError({ 
          code: "FORBIDDEN", 
          message: "Templates are a Pro feature. Upgrade to access templates." 
        });
      }

      let query = db
        .select()
        .from(documentTemplates)
        .where(eq(documentTemplates.userId, ctx.user.id))
        .orderBy(desc(documentTemplates.updatedAt));

      const results = await query;

      // Filter by document type if specified
      if (input?.documentType) {
        return results.filter(t => t.documentType === input.documentType);
      }

      return results;
    }),

  // Get a single template by ID
  getById: protectedProcedure
    .input(z.object({
      id: z.number(),
    }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      // Check if user is Pro
      const subscription = await getSubscriptionByUserId(ctx.user.id);
      if (!subscription || subscription.tier !== "pro") {
        throw new TRPCError({ 
          code: "FORBIDDEN", 
          message: "Templates are a Pro feature." 
        });
      }

      const [template] = await db
        .select()
        .from(documentTemplates)
        .where(
          and(
            eq(documentTemplates.id, input.id),
            eq(documentTemplates.userId, ctx.user.id)
          )
        )
        .limit(1);

      if (!template) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Template not found" });
      }

      return template;
    }),

  // Create a new template
  create: protectedProcedure
    .input(z.object({
      name: z.string().min(1).max(255),
      description: z.string().optional(),
      documentType: z.enum(DOCUMENT_TYPES),
      templateData: z.string(), // JSON string
      isDefault: z.boolean().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      // Check if user is Pro
      const subscription = await getSubscriptionByUserId(ctx.user.id);
      if (!subscription || subscription.tier !== "pro") {
        throw new TRPCError({ 
          code: "FORBIDDEN", 
          message: "Templates are a Pro feature. Upgrade to Pro to save templates." 
        });
      }

      // If setting as default, unset other defaults for this document type
      if (input.isDefault) {
        await db
          .update(documentTemplates)
          .set({ isDefault: false })
          .where(
            and(
              eq(documentTemplates.userId, ctx.user.id),
              eq(documentTemplates.documentType, input.documentType)
            )
          );
      }

      const result = await db.insert(documentTemplates).values({
        userId: ctx.user.id,
        name: input.name,
        description: input.description || null,
        documentType: input.documentType,
        templateData: input.templateData,
        isDefault: input.isDefault || false,
      });

      const insertId = (result as any).insertId || 0;
      return {
        id: Number(insertId),
        message: "Template saved successfully",
      };
    }),

  // Update an existing template
  update: protectedProcedure
    .input(z.object({
      id: z.number(),
      name: z.string().min(1).max(255).optional(),
      description: z.string().optional(),
      templateData: z.string().optional(),
      isDefault: z.boolean().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      // Check if user is Pro
      const subscription = await getSubscriptionByUserId(ctx.user.id);
      if (!subscription || subscription.tier !== "pro") {
        throw new TRPCError({ code: "FORBIDDEN", message: "Templates are a Pro feature." });
      }

      // Verify ownership
      const [existing] = await db
        .select()
        .from(documentTemplates)
        .where(
          and(
            eq(documentTemplates.id, input.id),
            eq(documentTemplates.userId, ctx.user.id)
          )
        )
        .limit(1);

      if (!existing) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Template not found" });
      }

      // If setting as default, unset other defaults
      if (input.isDefault) {
        await db
          .update(documentTemplates)
          .set({ isDefault: false })
          .where(
            and(
              eq(documentTemplates.userId, ctx.user.id),
              eq(documentTemplates.documentType, existing.documentType)
            )
          );
      }

      const updateData: any = {};
      if (input.name !== undefined) updateData.name = input.name;
      if (input.description !== undefined) updateData.description = input.description;
      if (input.templateData !== undefined) updateData.templateData = input.templateData;
      if (input.isDefault !== undefined) updateData.isDefault = input.isDefault;

      await db
        .update(documentTemplates)
        .set(updateData)
        .where(eq(documentTemplates.id, input.id));

      return { message: "Template updated successfully" };
    }),

  // Delete a template
  delete: protectedProcedure
    .input(z.object({
      id: z.number(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      // Check if user is Pro
      const subscription = await getSubscriptionByUserId(ctx.user.id);
      if (!subscription || subscription.tier !== "pro") {
        throw new TRPCError({ code: "FORBIDDEN", message: "Templates are a Pro feature." });
      }

      // Verify ownership before deleting
      const [existing] = await db
        .select()
        .from(documentTemplates)
        .where(
          and(
            eq(documentTemplates.id, input.id),
            eq(documentTemplates.userId, ctx.user.id)
          )
        )
        .limit(1);

      if (!existing) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Template not found" });
      }

      await db
        .delete(documentTemplates)
        .where(eq(documentTemplates.id, input.id));

      return { message: "Template deleted successfully" };
    }),

  // Increment usage count when template is used
  incrementUsage: protectedProcedure
    .input(z.object({
      id: z.number(),
    }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Database not available" });

      // Verify ownership
      const [existing] = await db
        .select()
        .from(documentTemplates)
        .where(
          and(
            eq(documentTemplates.id, input.id),
            eq(documentTemplates.userId, ctx.user.id)
          )
        )
        .limit(1);

      if (!existing) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Template not found" });
      }

      await db
        .update(documentTemplates)
        .set({ usageCount: existing.usageCount + 1 })
        .where(eq(documentTemplates.id, input.id));

      return { message: "Usage tracked" };
    }),
});
