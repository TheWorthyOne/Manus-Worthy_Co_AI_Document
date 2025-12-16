import { getDb } from "./server/db";
import { blogPosts } from "./drizzle/schema";
import * as fs from "fs";

async function seedBlogPosts() {
  const db = await getDb();
  if (!db) {
    console.error("Failed to connect to database");
    process.exit(1);
  }

  // Read blog post content from files
  const invoiceContent = fs.readFileSync("./blog_article_invoice_best_practices.md", "utf-8");
  const redFlagsContent = fs.readFileSync("./blog_article_contract_red_flags.md", "utf-8");

  const posts = [
    {
      title: "Invoice Best Practices for Freelancers: Get Paid Faster in 2025",
      slug: "invoice-best-practices-freelancers-2025",
      excerpt: "Over 70% of freelancers experience late payments. Learn the essential invoicing practices that will help you get paid on time, every time.",
      content: invoiceContent,
      category: "Business",
      tags: JSON.stringify(["invoicing", "payments", "freelancing", "business tips", "cash flow"]),
      authorId: 1, // System author
      published: true,
      readTimeMinutes: 14,
      metaTitle: "Invoice Best Practices for Freelancers: Get Paid Faster | Worthy & Co.",
      metaDescription: "Learn professional invoicing practices that reduce late payments and help freelancers get paid faster. Includes templates, tips, and common mistakes to avoid.",
      publishedAt: new Date("2025-12-12"),
    },
    {
      title: "5 Red Flags in Client Contracts Every Freelancer Must Watch For",
      slug: "5-red-flags-client-contracts-freelancers",
      excerpt: "Learn to spot dangerous contract terms before you sign. These five red flags could cost you thousands—here's how to identify and negotiate them.",
      content: redFlagsContent,
      category: "Legal",
      tags: JSON.stringify(["contracts", "legal", "freelancing", "negotiation", "client management"]),
      authorId: 1, // System author
      published: true,
      readTimeMinutes: 16,
      metaTitle: "5 Red Flags in Client Contracts for Freelancers | Worthy & Co.",
      metaDescription: "Protect your freelance business by learning to spot these 5 dangerous contract red flags. Includes negotiation tips and alternative language.",
      publishedAt: new Date("2025-12-14"),
    },
  ];

  for (const post of posts) {
    try {
      await db.insert(blogPosts).values(post);
      console.log(`✅ Added: ${post.title}`);
    } catch (error: any) {
      if (error.code === "ER_DUP_ENTRY") {
        console.log(`⏭️ Skipped (already exists): ${post.title}`);
      } else {
        console.error(`❌ Error adding ${post.title}:`, error.message);
      }
    }
  }

  console.log("\nBlog posts seeding complete!");
  process.exit(0);
}

seedBlogPosts();
