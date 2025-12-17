import { drizzle } from 'drizzle-orm/mysql2';
import mysql from 'mysql2/promise';
import { users, blogPosts } from './drizzle/schema.ts';
import * as fs from 'fs';

const connection = await mysql.createConnection(process.env.DATABASE_URL);
const db = drizzle(connection);

// Read blog content files
const contractGuide = fs.readFileSync('/home/ubuntu/blog_freelance_contract_guide.md', 'utf8');
const proposalGuide = fs.readFileSync('/home/ubuntu/blog_winning_proposals.md', 'utf8');
const invoicingGuide = fs.readFileSync('/home/ubuntu/blog_invoicing_guide.md', 'utf8');

// Get the first user as author
const userList = await db.select().from(users).limit(1);
const authorId = userList[0].id;

const newPosts = [
  {
    title: 'The Ultimate Guide to Freelance Contracts: Templates, Tips, and Legal Protection',
    slug: 'ultimate-guide-freelance-contracts',
    excerpt: 'Learn how to create bulletproof freelance contracts that protect your business. Includes free template recommendations, essential clauses, and common mistakes to avoid.',
    content: contractGuide,
    category: 'Legal',
    readTimeMinutes: 18,
    published: true,
    authorId: authorId,
    publishedAt: new Date('2025-12-17')
  },
  {
    title: 'How to Write Freelance Proposals That Actually Win Clients (2025 Guide)',
    slug: 'write-winning-freelance-proposals-2025',
    excerpt: 'Master the art of freelance proposal writing with proven strategies, templates, and examples. Learn how to stand out from competitors and close more deals.',
    content: proposalGuide,
    category: 'Business',
    readTimeMinutes: 16,
    published: true,
    authorId: authorId,
    publishedAt: new Date('2025-12-17')
  },
  {
    title: 'Freelance Invoicing 101: How to Get Paid Faster and Avoid Late Payments',
    slug: 'freelance-invoicing-get-paid-faster',
    excerpt: 'Master freelance invoicing with this complete guide. Learn how to create professional invoices, set payment terms, handle late payments, and get paid faster.',
    content: invoicingGuide,
    category: 'Business',
    readTimeMinutes: 15,
    published: true,
    authorId: authorId,
    publishedAt: new Date('2025-12-17')
  }
];

for (const post of newPosts) {
  await db.insert(blogPosts).values(post);
  console.log(`✅ Added: ${post.title}`);
}

console.log('\n🎉 All 3 marketing blog posts added successfully!');
await connection.end();
