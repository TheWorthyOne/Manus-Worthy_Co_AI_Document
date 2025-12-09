import { readFileSync } from 'fs';
import { getDb } from './server/db.ts';

const content = readFileSync('./blog_article_freelance_contracts.md', 'utf-8');

const db = await getDb();

const result = await db.insert({
  title: 'How to Write Contracts That Protect Your Freelance Business',
  slug: 'how-to-write-contracts-protect-freelance-business',
  excerpt: 'Learn how to create comprehensive freelance contracts that protect your business, ensure timely payment, and establish clear client boundaries. Includes essential clauses, common mistakes to avoid, and industry-specific considerations.',
  content: content,
  category: 'Business',
  author: 'Worthy & Co. Team',
  publishedAt: new Date(),
  metaTitle: 'How to Write Contracts That Protect Your Freelance Business | Worthy & Co.',
  metaDescription: 'Comprehensive guide to writing freelance contracts that protect your business. Learn essential clauses, avoid common mistakes, and ensure you get paid on time.',
  readTime: 18,
  featured: false,
  createdAt: new Date(),
  updatedAt: new Date(),
}).into('blogPosts');

console.log('Blog post inserted!', result);
