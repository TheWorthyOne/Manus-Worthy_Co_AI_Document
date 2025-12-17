import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Get the deployed domain from environment or use default
const DOMAIN = process.env.VITE_APP_DOMAIN || 'https://freelanceai-afrdaotc.manus.space';

// Define all your pages
const pages = [
  { url: '/', changefreq: 'weekly', priority: '1.0' },
  { url: '/dashboard', changefreq: 'daily', priority: '0.9' },
  { url: '/blog', changefreq: 'weekly', priority: '0.8' },
  { url: '/resources', changefreq: 'weekly', priority: '0.8' },
  { url: '/account', changefreq: 'monthly', priority: '0.6' },
  
  // Blog posts
  { url: '/blog/5-red-flags-in-client-contracts', changefreq: 'monthly', priority: '0.7' },
  { url: '/blog/invoice-best-practices-for-freelancers', changefreq: 'monthly', priority: '0.7' },
  { url: '/blog/how-to-write-contracts', changefreq: 'monthly', priority: '0.7' },
  { url: '/blog/10-proposal-writing-tips', changefreq: 'monthly', priority: '0.7' },
  
  // Resource pages
  { url: '/resources/seo-basics', changefreq: 'monthly', priority: '0.7' },
  { url: '/resources/target-audience', changefreq: 'monthly', priority: '0.7' },
  { url: '/resources/content-marketing', changefreq: 'monthly', priority: '0.7' },
  { url: '/resources/marketing-channels', changefreq: 'monthly', priority: '0.7' },
  { url: '/resources/email-marketing', changefreq: 'monthly', priority: '0.7' },
  { url: '/resources/conversion-optimization', changefreq: 'monthly', priority: '0.7' },
];

// Generate XML sitemap
const generateSitemap = () => {
  const today = new Date().toISOString().split('T')[0];
  
  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
  xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';
  
  pages.forEach(page => {
    xml += '  <url>\n';
    xml += `    <loc>${DOMAIN}${page.url}</loc>\n`;
    xml += `    <lastmod>${today}</lastmod>\n`;
    xml += `    <changefreq>${page.changefreq}</changefreq>\n`;
    xml += `    <priority>${page.priority}</priority>\n`;
    xml += '  </url>\n';
  });
  
  xml += '</urlset>';
  
  return xml;
};

// Write sitemap to public directory
const sitemap = generateSitemap();
const publicDir = path.join(__dirname, 'client', 'public');

// Ensure public directory exists
if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
}

fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), sitemap);
console.log('✅ Sitemap generated successfully at client/public/sitemap.xml');
