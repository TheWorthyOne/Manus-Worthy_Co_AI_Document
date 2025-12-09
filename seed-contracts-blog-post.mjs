import { readFileSync } from 'fs';
import mysql from 'mysql2/promise';

const content = readFileSync('./blog_article_freelance_contracts.md', 'utf-8');

const article = {
  title: 'How to Write Contracts That Protect Your Freelance Business',
  slug: 'how-to-write-contracts-protect-freelance-business',
  excerpt: 'Learn how to create comprehensive freelance contracts that protect your business, ensure timely payment, and establish clear client boundaries. Includes essential clauses, common mistakes to avoid, and industry-specific considerations.',
  content: content,
  category: 'Business',
  author: 'Worthy & Co. Team',
  publishedAt: new Date().toISOString(),
  metaTitle: 'How to Write Contracts That Protect Your Freelance Business | Worthy & Co.',
  metaDescription: 'Comprehensive guide to writing freelance contracts that protect your business. Learn essential clauses, avoid common mistakes, and ensure you get paid on time.',
  readTime: 18,
  featured: false,
};

async function seedBlogPost() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
  });

  try {
    const [result] = await connection.execute(
      `INSERT INTO blogPosts (title, slug, excerpt, content, category, author, publishedAt, metaTitle, metaDescription, readTime, featured, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
      [
        article.title,
        article.slug,
        article.excerpt,
        article.content,
        article.category,
        article.author,
        article.publishedAt,
        article.metaTitle,
        article.metaDescription,
        article.readTime,
        article.featured,
      ]
    );

    console.log('✅ Blog post seeded successfully!');
    console.log(`   Title: ${article.title}`);
    console.log(`   Slug: ${article.slug}`);
    console.log(`   ID: ${result.insertId}`);
  } catch (error) {
    console.error('❌ Error seeding blog post:', error.message);
    throw error;
  } finally {
    await connection.end();
  }
}

seedBlogPost();
