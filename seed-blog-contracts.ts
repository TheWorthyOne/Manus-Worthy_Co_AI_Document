import { readFileSync } from 'fs';
import { getDb } from './server/db';
import { blogPosts } from './drizzle/schema';

const content = readFileSync('./blog_article_freelance_contracts.md', 'utf-8');

const db = await getDb();

const result = await db.insert(blogPosts).values({
  title: 'How to Write Contracts That Protect Your Freelance Business',
  slug: 'how-to-write-contracts-protect-freelance-business',
  excerpt: 'Learn how to create comprehensive freelance contracts that protect your business, ensure timely payment, and establish clear client boundaries. Includes essential clauses, common mistakes to avoid, and industry-specific considerations.',
  content: content,
  category: 'Business',
  authorId: 1,
  publishedAt: new Date(),
  metaTitle: 'How to Write Contracts That Protect Your Freelance Business | Worthy & Co.',
  metaDescription: 'Comprehensive guide to writing freelance contracts that protect your business. Learn essential clauses, avoid common mistakes, and ensure you get paid on time.',
  readTimeMinutes: 18,
  published: true,
});

console.log('✅ Blog post inserted successfully!');
console.log('Result:', result);
process.exit(0);
