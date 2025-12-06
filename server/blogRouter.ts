import { router, publicProcedure, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import { getDb } from "./db";
import { blogPosts } from "../drizzle/schema";
import { eq, desc, and } from "drizzle-orm";

export const blogRouter = router({
  /**
   * List all published blog posts
   */
  list: publicProcedure
    .input(
      z.object({
        published: z.boolean().optional(),
        category: z.string().optional(),
        limit: z.number().min(1).max(100).optional().default(50),
      })
    )
    .query(async ({ input }) => {
      const conditions = [];
      
      if (input.published !== undefined) {
        conditions.push(eq(blogPosts.published, input.published));
      }
      
      if (input.category) {
        conditions.push(eq(blogPosts.category, input.category));
      }

      const db = await getDb();
      if (!db) throw new Error("Database connection failed");
      const posts = await db
        .select()
        .from(blogPosts)
        .where(conditions.length > 0 ? and(...conditions) : undefined)
        .orderBy(desc(blogPosts.publishedAt))
        .limit(input.limit);

      return posts;
    }),

  /**
   * Get a single blog post by slug
   */
  getBySlug: publicProcedure
    .input(z.object({ slug: z.string() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database connection failed");
      const [post] = await db
        .select()
        .from(blogPosts)
        .where(eq(blogPosts.slug, input.slug))
        .limit(1);

      if (!post) {
        throw new Error("Blog post not found");
      }

      // Increment view count
      await db
        .update(blogPosts)
        .set({ viewCount: post.viewCount + 1 })
        .where(eq(blogPosts.id, post.id));

      return { ...post, viewCount: post.viewCount + 1 };
    }),

  /**
   * Create a new blog post (admin only)
   */
  create: protectedProcedure
    .input(
      z.object({
        slug: z.string().min(1).max(255),
        title: z.string().min(1).max(500),
        excerpt: z.string().min(1),
        content: z.string().min(1),
        coverImage: z.string().url().optional(),
        category: z.string().min(1).max(100),
        tags: z.array(z.string()).optional(),
        metaTitle: z.string().max(150).optional(),
        metaDescription: z.string().max(320).optional(),
        readTimeMinutes: z.number().min(1).optional().default(5),
        published: z.boolean().optional().default(false),
        publishedAt: z.date().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Only admins can create blog posts
      if (ctx.user.role !== "admin") {
        throw new Error("Only admins can create blog posts");
      }

      const db = await getDb();
      if (!db) throw new Error("Database connection failed");
      const [post] = await db.insert(blogPosts).values({
        ...input,
        authorId: ctx.user.id,
        tags: input.tags ? JSON.stringify(input.tags) : null,
        publishedAt: input.published ? (input.publishedAt || new Date()) : null,
      });

      return { success: true, postId: post.insertId };
    }),

  /**
   * Update an existing blog post (admin only)
   */
  update: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        slug: z.string().min(1).max(255).optional(),
        title: z.string().min(1).max(500).optional(),
        excerpt: z.string().min(1).optional(),
        content: z.string().min(1).optional(),
        coverImage: z.string().url().optional(),
        category: z.string().min(1).max(100).optional(),
        tags: z.array(z.string()).optional(),
        metaTitle: z.string().max(150).optional(),
        metaDescription: z.string().max(320).optional(),
        readTimeMinutes: z.number().min(1).optional(),
        published: z.boolean().optional(),
        publishedAt: z.date().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Only admins can update blog posts
      if (ctx.user.role !== "admin") {
        throw new Error("Only admins can update blog posts");
      }

      const { id, ...updates } = input;

      const db = await getDb();
      if (!db) throw new Error("Database connection failed");
      await db
        .update(blogPosts)
        .set({
          ...updates,
          tags: updates.tags ? JSON.stringify(updates.tags) : undefined,
          publishedAt: updates.published ? (updates.publishedAt || new Date()) : undefined,
        })
        .where(eq(blogPosts.id, id));

      return { success: true };
    }),

  /**
   * Delete a blog post (admin only)
   */
  delete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      // Only admins can delete blog posts
      if (ctx.user.role !== "admin") {
        throw new Error("Only admins can delete blog posts");
      }

      const db = await getDb();
      if (!db) throw new Error("Database connection failed");
      await db.delete(blogPosts).where(eq(blogPosts.id, input.id));

      return { success: true };
    }),
});
