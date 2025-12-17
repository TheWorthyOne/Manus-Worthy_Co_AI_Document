import { useParams, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { ArrowLeft, BookOpen, Clock, Share2 } from "lucide-react";

const resourceContent: Record<string, {
  title: string;
  category: string;
  readTime: string;
  content: string;
}> = {
  "seo-basics": {
    title: "Understanding SEO: A Complete Beginner's Guide",
    category: "SEO",
    readTime: "12 min read",
    content: `
## What is SEO?

**SEO stands for Search Engine Optimization.** It's the practice of making your website appear higher in Google search results when people search for things related to your product. For example, when someone searches "AI proposal generator" or "freelance contract template," you want your site to show up on the first page.

## Why SEO Matters

According to recent data, the first page of Google captures over 90% of all search traffic, with the top three results receiving the majority of clicks. If your site doesn't appear on page one, you're essentially invisible to potential customers who are actively searching for solutions like yours.

## How Search Engines Work

Search engines like Google use automated programs called "crawlers" or "bots" that constantly browse the internet, reading every webpage they can find. They analyze the content, structure, and links on each page to understand what it's about. Then, when someone searches for something, Google uses complex algorithms to decide which pages are most relevant and trustworthy for that search query.

## The Three Pillars of SEO

### 1. Technical SEO

Making sure your website is built in a way that search engines can easily read and understand. This includes things like page speed, mobile-friendliness, proper HTML structure, and having a sitemap.

### 2. On-Page SEO

Optimizing the content on each page to match what people are searching for. This includes using the right keywords in your titles, headings, and content, writing helpful descriptions, and structuring your content logically.

### 3. Off-Page SEO

Building your website's authority and reputation through external signals, primarily backlinks (when other websites link to yours). The more high-quality websites that link to you, the more Google trusts that your content is valuable.

## Getting Started with SEO

Start by identifying the keywords your target audience is searching for. Use free tools like Google Search Console and Ubersuggest to find relevant keywords with good search volume and low competition.

Then, create high-quality content that genuinely helps people solve their problems. Google's algorithms are sophisticated enough to recognize and reward truly helpful content.

## Next Steps

- Set up Google Search Console for your website
- Research keywords related to your business
- Optimize your existing pages with target keywords
- Create new content targeting specific search queries
- Build internal links between related pages
    `,
  },
  "target-audience": {
    title: "Finding Your Target Audience",
    category: "Strategy",
    readTime: "8 min read",
    content: `
## Who Needs Your Product?

Before you can market effectively, you need to know exactly who you're marketing to. Your ideal customers are **freelancers and small business owners** who regularly create professional documents.

## Primary Audience Segments

### Freelance Consultants
Business consultants, marketing consultants, IT consultants who need to send professional proposals and contracts to clients regularly.

### Independent Contractors
Developers, designers, writers, and other skilled professionals who work on a project basis and need NDAs, SOWs, and invoices.

### Solopreneurs and Side Hustlers
People running their own small businesses or side projects who need professional documentation but don't have time to create it from scratch.

### Small Agency Owners
Teams of 1-5 people who need consistent, professional documents for client work.

## Their Pain Points

Understanding what frustrates your audience helps you position your solution effectively:

- **Time waste:** Spending hours creating proposals and contracts from scratch
- **Legal concerns:** Worrying about missing important clauses in NDAs and contracts
- **Inconsistency:** Documents that look different every time, appearing unprofessional
- **Delayed payments:** Not having proper invoicing systems leading to cash flow issues
- **Professionalism:** Looking amateur with poorly formatted documents

## What They're Searching For

Your target audience is actively searching for solutions. Common search queries include:

- "How to write a freelance proposal"
- "Freelance contract template"
- "AI proposal generator"
- "Invoice template for freelancers"
- "NDA template for contractors"
- "Statement of work example"
- "Professional proposal software"

By creating content that answers these searches, you position yourself as the solution they're looking for.

## Creating Customer Personas

Develop 2-3 detailed personas representing your ideal customers. Include:

- Demographics (age, location, industry)
- Goals and motivations
- Challenges and frustrations
- Where they spend time online
- What content they consume

This helps you tailor your messaging and choose the right marketing channels.
    `,
  },
  "content-marketing": {
    title: "Content Marketing for Beginners",
    category: "Content",
    readTime: "15 min read",
    content: `
## What is Content Marketing?

Content marketing means creating valuable, helpful content (like blog posts, guides, videos, or tools) that attracts your target audience and builds trust with them. Instead of directly selling, you're providing value first. When people find your helpful content, they remember your brand and are more likely to become customers later.

## Why Content Marketing Works

People don't trust ads anymore. They trust helpful information from sources that demonstrate expertise. When you consistently create valuable content, you:

- Build authority in your niche
- Attract organic search traffic
- Generate qualified leads
- Educate potential customers
- Create shareable assets

## High-Value Blog Post Topics

### 1. Complete Guide to Writing a Winning Freelance Proposal
A comprehensive 2,500+ word guide covering every aspect of proposal writing. Include step-by-step instructions, examples, and downloadable templates.

**Target keyword:** "how to write a freelance proposal" (8,000 searches/month)

### 2. Freelance Contract Template: Free Download + Customization Guide
Offer a free basic template and explain each section in detail. This positions you as helpful while showcasing your paid solution.

**Target keyword:** "freelance contract template" (12,000 searches/month)

### 3. NDA for Freelancers: When You Need One and How to Use It
Demystify NDAs for freelancers who may be intimidated by legal documents.

**Target keyword:** "freelance NDA template" (3,500 searches/month)

### 4. Statement of Work (SOW) Template and Complete Writing Guide
Explain the difference between SOWs and contracts, when to use each, and provide examples.

**Target keyword:** "statement of work template" (9,000 searches/month)

## Content Formats Beyond Blog Posts

### Downloadable Templates
Free PDF templates for proposals, contracts, invoices that require email signup. This builds your email list while providing value.

### Checklists
Simple, actionable checklists like "Proposal Checklist" or "Contract Review Checklist" that people can reference quickly.

### Comparison Guides
"Proposal vs. Quote: What's the Difference?" or "Contract vs. SOW: Which Do You Need?"

### Case Studies
Real examples of how freelancers have succeeded using your tools or following your advice.

### Video Tutorials
Screen recordings showing how to use your tool. No need to be on camera—just record your screen and add voiceover.

## Content Creation Process

1. **Research:** Find what your audience is searching for using keyword tools
2. **Outline:** Create a detailed outline before writing
3. **Write:** Focus on being helpful, not promotional
4. **Optimize:** Add keywords naturally, create compelling titles
5. **Publish:** Post on your blog with proper formatting
6. **Promote:** Share in relevant communities and on social media
7. **Update:** Refresh old content every 6 months to keep it current

## Consistency is Key

Publish at least 2 blog posts per month. Consistent publishing signals to search engines that your site is active and relevant, improving your rankings over time.
    `,
  },
  "marketing-channels": {
    title: "Marketing Channels That Don't Require Sales Skills",
    category: "Channels",
    readTime: "10 min read",
    content: `
## Marketing Without Being "Salesy"

Good news: most effective marketing happens behind a keyboard, not in person. Here are 6 channels perfect for shy founders.

## 1. Search Engine Traffic (Organic SEO)

**What it is:** People finding your site through Google searches.

**How to do it:**
- Write helpful blog posts targeting specific keywords
- Optimize each post with proper titles, headings, and meta descriptions
- Publish consistently (at least 2 posts per month)
- Update old posts every 6 months with fresh information

**Timeline:** 3-6 months to see significant traffic  
**Effort:** Medium (mostly writing)  
**Cost:** Free (just your time)

## 2. Reddit and Online Communities

**What it is:** Participating in communities where your target audience hangs out.

**How to do it:**
- Join subreddits like r/freelance, r/entrepreneur, r/smallbusiness
- **Don't promote directly** - this gets you banned
- Answer questions and provide genuine help
- When relevant, mention "I use a tool that helps with this" and link to a helpful blog post
- Build karma and trust before any mentions

**Timeline:** Immediate traffic possible, but build trust first  
**Effort:** Low (30 minutes per day)  
**Cost:** Free

## 3. Quora and Answer Sites

**What it is:** Answering questions people ask about topics related to your product.

**How to do it:**
- Search Quora for questions like "How do I write a freelance proposal?"
- Write detailed, helpful answers (300-500 words)
- Link to your relevant blog post for "more details"
- Include a brief mention of your tool at the end if appropriate

**Timeline:** Immediate traffic possible  
**Effort:** Low (20 minutes per answer, 3-5 answers per week)  
**Cost:** Free

## 4. Guest Posting

**What it is:** Writing articles for other websites that your target audience reads.

**How to do it:**
- Identify blogs freelancers read (FreelanceSwitch, Freelancing Hacks, The Write Life)
- Email them: "I'd like to write a guest post about [topic] for your audience"
- Write a high-quality article (1,500+ words)
- Include a brief author bio with a link to your site

**Timeline:** 1-2 months to get published  
**Effort:** Medium (research + writing)  
**Cost:** Free

## 5. Email Newsletter

**What it is:** Building a list of subscribers who receive your content and updates.

**How to do it:**
- Create a "lead magnet" - free resource people get when they subscribe
- Send a weekly or bi-weekly email with tips and new content
- Use a simple format: one tip, one resource, one call-to-action
- Gradually introduce your product to engaged subscribers

**Timeline:** Builds slowly over time  
**Effort:** Low (30 minutes per email)  
**Cost:** Free up to 500-1,000 subscribers

## 6. Product Hunt Launch

**What it is:** A community where people discover new products.

**How to do it:**
- Create a Product Hunt account
- Prepare screenshots, description, tagline, and maker story
- Launch on a Tuesday, Wednesday, or Thursday (best days)
- Engage with comments throughout the day

**Timeline:** One-day event, can bring hundreds of visitors  
**Effort:** Medium (preparation + launch day engagement)  
**Cost:** Free

## Choosing Your Channels

Don't try all 6 at once. Start with 2-3 that feel most comfortable:

- **If you like writing:** Focus on SEO and guest posting
- **If you're helpful by nature:** Try Reddit and Quora
- **If you want quick wins:** Launch on Product Hunt
- **If you're patient:** Build an email list

Remember: You're not selling, you're helping. Your product is just a natural extension of that help.
    `,
  },
  "email-marketing": {
    title: "Email Marketing 101",
    category: "Email",
    readTime: "9 min read",
    content: `
## Why Email Marketing Matters

Email is one of the highest-ROI marketing channels. For every $1 spent on email marketing, the average return is $42. Unlike social media where algorithms control who sees your content, with email you own the relationship with your subscribers.

## Building Your Email List

### Create a Lead Magnet

A lead magnet is a free resource people get in exchange for their email address. For FreelanceFlow AI, effective lead magnets include:

- Free proposal template + writing guide
- Contract review checklist
- "10 Email Templates for Following Up on Invoices"
- "Freelancer's Legal Document Starter Kit"

The key is making it immediately valuable and relevant to your product.

### Where to Collect Emails

- Blog post popups (after someone scrolls 50%)
- Exit-intent popups (when they're about to leave)
- Dedicated landing page for your lead magnet
- Footer signup form on every page
- End of each blog post

## Email Drip Campaigns

A drip campaign is a series of automated emails sent to new subscribers over time. Here's an effective sequence for FreelanceFlow AI:

**Day 1: Welcome + Deliver Lead Magnet**
- Thank them for subscribing
- Deliver the promised resource
- Set expectations for future emails

**Day 3: Educational Content**
- Share a helpful blog post
- No product mention yet

**Day 5: Social Proof**
- Share a case study or testimonial
- Show how others have benefited

**Day 7: Soft Product Introduction**
- "Here's how we can help you even more"
- Explain your product's value
- Offer a discount code for new subscribers

**Day 10: Last Chance**
- Final reminder about discount
- Create urgency

## Newsletter Best Practices

### Keep It Simple

Your newsletter doesn't need fancy design. A simple text-based email often performs better. Use this format:

1. **Personal greeting:** "Hey [First Name],"
2. **One tip:** Share one actionable piece of advice
3. **One resource:** Link to a blog post or tool
4. **One CTA:** Clear next step (read article, try product, etc.)
5. **Sign-off:** Keep it friendly and personal

### Consistency Over Perfection

It's better to send a simple email every week than to stress about creating the "perfect" newsletter once a month. Pick a schedule (weekly or bi-weekly) and stick to it.

### Segment Your List

Not all subscribers are the same. Segment based on:

- Free users vs. paying customers
- Interests (proposals vs. contracts vs. invoices)
- Engagement level (opens emails vs. doesn't)

Send targeted content to each segment for better results.

## Email Tools to Use

**Free Options:**
- Mailchimp (free up to 500 subscribers)
- ConvertKit (free up to 1,000 subscribers)

**Paid Options (if you grow):**
- ConvertKit ($29/month) - Best for creators
- EmailOctopus ($20/month) - Budget-friendly
- ActiveCampaign ($29/month) - Advanced automation

## Measuring Success

Track these metrics:

- **Open rate:** Percentage who open your emails (aim for 20-30%)
- **Click-through rate:** Percentage who click links (aim for 2-5%)
- **Unsubscribe rate:** Should be under 1%
- **Conversion rate:** Percentage who take desired action

Improve your open rates with better subject lines. Improve click-through rates with clearer CTAs and more valuable content.

## Getting Started

1. Choose an email service (start with Mailchimp or ConvertKit free tier)
2. Create your lead magnet
3. Add signup forms to your website
4. Write your welcome email sequence
5. Plan your first newsletter
6. Send consistently

Email marketing is a long-term investment. Your list grows slowly at first, but compounds over time into one of your most valuable assets.
    `,
  },
  "conversion-optimization": {
    title: "Conversion Optimization Basics",
    category: "Conversion",
    readTime: "11 min read",
    content: `
## What is Conversion Optimization?

Conversion optimization means getting more of your website visitors to take desired actions—signing up, upgrading to paid, or completing a purchase. Even small improvements in conversion rate can dramatically increase revenue.

For example, if you have 1,000 monthly visitors and a 2% signup rate, you get 20 signups. Improving to 4% doubles that to 40 signups—with the same traffic.

## Understanding Your Conversion Funnel

Your current funnel likely looks like this:

**Homepage → Dashboard → Generate Document → Upgrade Prompt → Payment**

At each step, some people drop off. Your goal is to reduce drop-off at every stage.

## Key Conversion Optimization Strategies

### 1. Add Social Proof

People trust what others say more than what you say about yourself. Add:

**Testimonials**
Get quotes from early users. Even if you have to give free Pro accounts to get them, it's worth it. Display them prominently on your homepage and pricing page.

**Usage Statistics**
- "X documents generated this month"
- "Trusted by freelancers in X countries"
- "Avg. time saved: 45 minutes per document"

**Logos**
If any recognizable companies or publications have mentioned you, display their logos.

### 2. Improve Your Value Proposition

Your homepage headline is the first thing visitors see. Make it specific and benefit-focused:

**Weak:** "Professional Documents in Seconds"  
**Better:** "Generate Proposals, Contracts & Invoices in 60 Seconds (Not 60 Minutes)"

**Weak:** "AI Document Generation"  
**Better:** "Stop Spending Hours on Paperwork. Let AI Write Your Documents."

Include specific time or money savings when possible.

### 3. Optimize Your Free Trial

You offer 3 free documents—that's good. Make it more prominent:

- Add "Try it free - no credit card required" to your main CTA
- Show exactly what they get (3 documents, all types except Pro features)
- Add a progress indicator showing how many free documents they have left

### 4. Reduce Friction

Every extra step or required field reduces conversions. Audit your signup flow:

- Can users try the product before creating an account?
- Do you ask for only essential information?
- Is the first document generation experience smooth?

### 5. Use Exit-Intent Popups

When someone is about to leave your site, show a popup offering value:

- "Wait! Get our free proposal template before you go"
- Captures email even if they don't sign up yet
- Gives you another chance to convert them later

### 6. Create Urgency (Ethically)

Urgency encourages action, but don't be manipulative:

**Good urgency:**
- "Limited-time discount for new users"
- "Only 2 free documents remaining"
- "Pro features unlock 3 more document types"

**Bad urgency:**
- Fake countdown timers
- "Only 3 spots left" when it's not true
- Pressure tactics

### 7. Improve Your Pricing Page

Make it crystal clear what each plan includes:

- Use a comparison table
- Highlight the most popular plan
- Show annual pricing savings
- Include FAQ section addressing common objections

### 8. A/B Testing

Test one change at a time to see what works:

- Different headlines
- CTA button colors and text
- Pricing display (monthly vs. annual first)
- Testimonial placement

Use Google Optimize (free) or similar tools to run tests.

## Common Conversion Killers

Avoid these mistakes:

**Slow page load times:** If your site takes more than 3 seconds to load, you're losing visitors. Optimize images and code.

**Unclear CTAs:** Every page should have one clear next step. Don't give too many options.

**No mobile optimization:** Over 50% of traffic is mobile. Your site must work perfectly on phones.

**Hidden pricing:** Don't make people hunt for pricing information. Be transparent.

**Too many form fields:** Only ask for what you absolutely need. Every field reduces conversions by ~5%.

## Measuring Conversion Rates

Track these metrics:

- **Homepage → Signup:** What percentage of homepage visitors create an account?
- **Signup → First Document:** Do new users successfully generate their first document?
- **Free → Paid:** What percentage of free users upgrade to Pro?
- **Pricing Page → Purchase:** How many people who view pricing actually buy?

Use Google Analytics and your built-in Manus analytics to track these funnels.

## Quick Wins to Implement Today

1. Add 2-3 testimonials to your homepage
2. Make your free trial more prominent in the header
3. Add an exit-intent popup with a lead magnet
4. Simplify your signup form (remove any non-essential fields)
5. Add a "What you get" checklist to your pricing page

Start with these, measure the results, then iterate based on data.

## Remember

Conversion optimization is an ongoing process, not a one-time fix. Make small improvements consistently, and they compound over time into significant revenue increases.
    `,
  },
};

export default function ResourceArticle() {
  const params = useParams();
  const slug = params.slug as string;
  const resource = resourceContent[slug];

  if (!resource) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-stone-900 mb-4">Resource Not Found</h1>
          <Link href="/resources">
            <Button>Back to Resources</Button>
          </Link>
        </div>
      </div>
    );
  }

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: resource.title,
          url: window.location.href,
        });
      } catch (err) {
        console.log("Share failed:", err);
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert("Link copied to clipboard!");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 via-stone-50 to-neutral-50">
      {/* Header */}
      <div className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="container py-4">
          <div className="flex items-center justify-between">
            <Link href="/">
              <div className="flex items-center gap-2 cursor-pointer">
                <BookOpen className="h-6 w-6 text-amber-800" />
                <span className="text-xl font-bold text-stone-900">Worthy & Co.</span>
              </div>
            </Link>
            <Link href="/resources">
              <Button variant="ghost">
                <ArrowLeft className="mr-2 h-4 w-4" />
                All Resources
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Article Header */}
      <div className="container py-12">
        <div className="max-w-3xl mx-auto">
          <Link href="/resources">
            <Button variant="ghost" className="mb-6">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Resources
            </Button>
          </Link>

          <Badge className="bg-amber-100 text-amber-900 hover:bg-amber-200 mb-4">
            {resource.category}
          </Badge>

          <h1 className="text-4xl md:text-5xl font-bold text-stone-900 mb-4">
            {resource.title}
          </h1>

          <div className="flex items-center gap-4 text-stone-600 mb-8">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              <span>{resource.readTime}</span>
            </div>
            <Button variant="outline" size="sm" onClick={handleShare}>
              <Share2 className="h-4 w-4 mr-2" />
              Share
            </Button>
          </div>
        </div>
      </div>

      {/* Article Content */}
      <div className="container pb-16">
        <Card className="max-w-3xl mx-auto">
          <div className="p-8 md:p-12">
            <div 
              className="prose prose-stone max-w-none prose-headings:text-stone-900 prose-p:text-stone-700 prose-strong:text-stone-900 prose-a:text-amber-800 hover:prose-a:text-amber-900"
              dangerouslySetInnerHTML={{ 
                __html: resource.content
                  .split('\n')
                  .map(line => {
                    // Convert markdown-style headers
                    if (line.startsWith('### ')) {
                      return `<h3 class="text-xl font-bold mt-8 mb-4">${line.slice(4)}</h3>`;
                    }
                    if (line.startsWith('## ')) {
                      return `<h2 class="text-2xl font-bold mt-12 mb-6">${line.slice(3)}</h2>`;
                    }
                    // Convert bold text
                    line = line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
                    // Regular paragraphs
                    if (line.trim()) {
                      return `<p class="mb-4">${line}</p>`;
                    }
                    return '';
                  })
                  .join('')
              }}
            />
          </div>
        </Card>
      </div>

      {/* CTA Section */}
      <div className="bg-amber-800 text-white py-16">
        <div className="container max-w-3xl text-center space-y-6">
          <h2 className="text-3xl font-bold">Ready to Put This Into Practice?</h2>
          <p className="text-amber-100 text-lg">
            Start generating professional documents for your freelance business today.
          </p>
          <Link href="/dashboard">
            <Button size="lg" className="bg-white text-amber-900 hover:bg-amber-50">
              Try FreelanceFlow AI Free
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
