import mysql from 'mysql2/promise';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Read the blog article content
const articleContent = fs.readFileSync(join(__dirname, 'blog_article_10_proposal_tips.md'), 'utf-8');

// Database connection
const connection = await mysql.createConnection(process.env.DATABASE_URL);

try {
  // Get the admin user ID (assuming the first user is admin)
  const [users] = await connection.execute('SELECT id FROM users WHERE role = ? LIMIT 1', ['admin']);
  
  let authorId;
  if (users.length > 0) {
    authorId = users[0].id;
  } else {
    // If no admin exists, use the first user
    const [allUsers] = await connection.execute('SELECT id FROM users LIMIT 1');
    authorId = allUsers.length > 0 ? allUsers[0].id : 1;
  }

  // Check if the blog post already exists
  const [existing] = await connection.execute(
    'SELECT id FROM blogPosts WHERE slug = ?',
    ['10-proposal-writing-tips-win-clients-2024']
  );

  if (existing.length > 0) {
    console.log('Blog post already exists. Updating...');
    await connection.execute(
      `UPDATE blogPosts SET 
        title = ?,
        excerpt = ?,
        content = ?,
        category = ?,
        tags = ?,
        metaTitle = ?,
        metaDescription = ?,
        readTimeMinutes = ?,
        published = ?,
        publishedAt = ?,
        updatedAt = NOW()
      WHERE slug = ?`,
      [
        '10 Proposal Writing Tips That Win More Clients in 2024',
        'Master the art of proposal writing with these 10 proven strategies that help freelancers and agencies win 40% more contracts. Learn how to research clients, craft compelling executive summaries, and close deals faster.',
        articleContent,
        'Tips',
        JSON.stringify(['Proposals', 'Freelancing', 'Business Development', 'Sales', 'Client Acquisition']),
        '10 Proposal Writing Tips That Win More Clients in 2024 | Worthy & Co.',
        'Discover 10 proven proposal writing strategies that help freelancers win 40% more contracts. Learn research techniques, pricing strategies, and follow-up tactics that close deals.',
        12,
        true,
        new Date(),
        '10-proposal-writing-tips-win-clients-2024'
      ]
    );
    console.log('✅ Blog post updated successfully!');
  } else {
    console.log('Creating new blog post...');
    await connection.execute(
      `INSERT INTO blogPosts (
        slug,
        title,
        excerpt,
        content,
        coverImage,
        authorId,
        category,
        tags,
        metaTitle,
        metaDescription,
        readTimeMinutes,
        viewCount,
        published,
        publishedAt,
        createdAt,
        updatedAt
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
      [
        '10-proposal-writing-tips-win-clients-2024',
        '10 Proposal Writing Tips That Win More Clients in 2024',
        'Master the art of proposal writing with these 10 proven strategies that help freelancers and agencies win 40% more contracts. Learn how to research clients, craft compelling executive summaries, and close deals faster.',
        articleContent,
        null, // No cover image for now
        authorId,
        'Tips',
        JSON.stringify(['Proposals', 'Freelancing', 'Business Development', 'Sales', 'Client Acquisition']),
        '10 Proposal Writing Tips That Win More Clients in 2024 | Worthy & Co.',
        'Discover 10 proven proposal writing strategies that help freelancers win 40% more contracts. Learn research techniques, pricing strategies, and follow-up tactics that close deals.',
        12,
        0,
        true,
        new Date()
      ]
    );
    console.log('✅ Blog post created successfully!');
  }

  console.log('\n📝 Blog post details:');
  console.log('Title: 10 Proposal Writing Tips That Win More Clients in 2024');
  console.log('Slug: 10-proposal-writing-tips-win-clients-2024');
  console.log('Category: Tips');
  console.log('Read time: 12 minutes');
  console.log('Status: Published');
  console.log('\n🌐 View at: https://freelanceai-afrdaotc.manus.space/blog/10-proposal-writing-tips-win-clients-2024');

} catch (error) {
  console.error('❌ Error seeding blog post:', error);
  process.exit(1);
} finally {
  await connection.end();
}
