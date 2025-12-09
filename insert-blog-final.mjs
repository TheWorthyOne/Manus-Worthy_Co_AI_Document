import { readFileSync } from 'fs';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const dotenv = require('dotenv');
dotenv.config();

// Read the blog content
const content = readFileSync('./blog_article_freelance_contracts.md', 'utf-8');

// Use fetch to call the tRPC endpoint (simpler than direct DB)
const apiUrl = process.env.VITE_FRONTEND_FORGE_API_URL || 'http://localhost:3000';

console.log('Inserting blog post via API...');
console.log('Content length:', content.length);
console.log('First 100 chars:', content.substring(0, 100));

// Since we can't easily call tRPC from here, let's just output SQL
const escapedContent = content.replace(/'/g, "''");
const sql = `INSERT INTO blogPosts (title, slug, excerpt, content, category, publishedAt, metaTitle, metaDescription, readTime, featured, createdAt, updatedAt) VALUES (
  'How to Write Contracts That Protect Your Freelance Business',
  'how-to-write-contracts-protect-freelance-business',
  'Learn how to create comprehensive freelance contracts that protect your business, ensure timely payment, and establish clear client boundaries. Includes essential clauses, common mistakes to avoid, and industry-specific considerations.',
  '${escapedContent}',
  'Business',
  NOW(),
  'How to Write Contracts That Protect Your Freelance Business | Worthy & Co.',
  'Comprehensive guide to writing freelance contracts that protect your business. Learn essential clauses, avoid common mistakes, and ensure you get paid on time.',
  18,
  0,
  NOW(),
  NOW()
);`;

console.log('\n\nSQL Query ready. Length:', sql.length);
writeFileSync('./insert-blog.sql', sql);
console.log('SQL written to insert-blog.sql');
