import { useEffect } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PenTool, Clock, Calendar, ArrowLeft, Share2 } from "lucide-react";
import { getLoginUrl } from "@/const";
import { Link, useParams } from "wouter";
import { trpc } from "@/lib/trpc";
import { Helmet } from "react-helmet-async";
import { Streamdown } from "streamdown";
import { trackBlogView } from "@/lib/analytics";
import { NewsletterSubscribe } from "@/components/NewsletterSubscribe";

export default function BlogArticle() {
  const { isAuthenticated } = useAuth();
  const params = useParams();
  const slug = params.slug as string;
  
  const { data: post, isLoading } = trpc.blog.getBySlug.useQuery({ slug });

  // Track blog article view
  useEffect(() => {
    if (post) {
      trackBlogView(post.slug, post.title, post.category);
    }
  }, [post]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50/30 via-stone-50 to-neutral-100">
        <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
          <div className="container mx-auto px-4 py-4 flex items-center justify-between">
            <Link href="/">
              <div className="flex items-center gap-2 cursor-pointer">
                <PenTool className="h-6 w-6 text-amber-800" />
                <span className="text-2xl font-brand font-semibold text-amber-900">Worthy & Co.</span>
              </div>
            </Link>
          </div>
        </header>
        <div className="container mx-auto px-4 py-20 text-center">
          <p className="text-xl text-slate-600">Loading article...</p>
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50/30 via-stone-50 to-neutral-100">
        <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
          <div className="container mx-auto px-4 py-4 flex items-center justify-between">
            <Link href="/">
              <div className="flex items-center gap-2 cursor-pointer">
                <PenTool className="h-6 w-6 text-amber-800" />
                <span className="text-2xl font-brand font-semibold text-amber-900">Worthy & Co.</span>
              </div>
            </Link>
          </div>
        </header>
        <div className="container mx-auto px-4 py-20 text-center">
          <h1 className="text-3xl font-bold text-slate-900 mb-4">Article Not Found</h1>
          <p className="text-xl text-slate-600 mb-8">The article you're looking for doesn't exist.</p>
          <Link href="/blog">
            <Button>Back to Blog</Button>
          </Link>
        </div>
      </div>
    );
  }

  const publishedDate = post.publishedAt ? new Date(post.publishedAt) : new Date();
  const tags = post.tags ? JSON.parse(post.tags as string) : [];

  // JSON-LD schema for SEO
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "headline": post.title,
    "description": post.excerpt,
    "image": post.coverImage || "",
    "datePublished": publishedDate.toISOString(),
    "dateModified": post.updatedAt ? new Date(post.updatedAt).toISOString() : publishedDate.toISOString(),
    "author": {
      "@type": "Organization",
      "name": "Worthy & Co."
    },
    "publisher": {
      "@type": "Organization",
      "name": "Worthy & Co.",
      "logo": {
        "@type": "ImageObject",
        "url": "https://freelanceai-afrdaotc.manus.space/logo.png"
      }
    }
  };

  return (
    <>
      <Helmet>
        <title>{post.metaTitle || post.title} - Worthy & Co.</title>
        <meta name="description" content={post.metaDescription || post.excerpt} />
        <meta property="og:title" content={post.title} />
        <meta property="og:description" content={post.excerpt} />
        <meta property="og:type" content="article" />
        {post.coverImage && <meta property="og:image" content={post.coverImage} />}
        <meta property="article:published_time" content={publishedDate.toISOString()} />
        <link rel="canonical" href={`https://freelanceai-afrdaotc.manus.space/blog/${post.slug}`} />
        <script type="application/ld+json">
          {JSON.stringify(articleSchema)}
        </script>
      </Helmet>

      <div className="min-h-screen bg-gradient-to-br from-amber-50/30 via-stone-50 to-neutral-100">
        {/* Header */}
        <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
          <div className="container mx-auto px-4 py-4 flex items-center justify-between">
            <Link href="/">
              <div className="flex items-center gap-2 cursor-pointer">
                <PenTool className="h-6 w-6 text-amber-800" />
                <span className="text-2xl font-brand font-semibold text-amber-900">Worthy & Co.</span>
              </div>
            </Link>
            <div className="flex items-center gap-4">
              <Link href="/blog">
                <Button variant="ghost">Blog</Button>
              </Link>
              {isAuthenticated ? (
                <Link href="/dashboard">
                  <Button>Dashboard</Button>
                </Link>
              ) : (
                <a href={getLoginUrl()}>
                  <Button>Sign In</Button>
                </a>
              )}
            </div>
          </div>
        </header>

        {/* Article Content */}
        <article className="container mx-auto px-4 py-12">
          <div className="max-w-4xl mx-auto">
            {/* Back Button */}
            <Link href="/blog">
              <Button variant="ghost" className="mb-8">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Blog
              </Button>
            </Link>

            {/* Article Header */}
            <div className="mb-8">
              <div className="flex items-center gap-3 mb-4">
                <Badge variant="outline" className="border-amber-700 text-amber-800">
                  {post.category}
                </Badge>
                <div className="flex items-center gap-1 text-sm text-slate-500">
                  <Clock className="h-4 w-4" />
                  <span>{post.readTimeMinutes} min read</span>
                </div>
                <div className="flex items-center gap-1 text-sm text-slate-500">
                  <Calendar className="h-4 w-4" />
                  <span>{publishedDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
                </div>
              </div>

              <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6 leading-tight">
                {post.title}
              </h1>

              <p className="text-xl text-slate-600 mb-6">
                {post.excerpt}
              </p>

              {/* Share Button */}
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  if (navigator.share) {
                    navigator.share({
                      title: post.title,
                      text: post.excerpt,
                      url: window.location.href,
                    });
                  } else {
                    navigator.clipboard.writeText(window.location.href);
                    alert('Link copied to clipboard!');
                  }
                }}
              >
                <Share2 className="mr-2 h-4 w-4" />
                Share
              </Button>
            </div>

            {/* Cover Image */}
            {post.coverImage && (
              <div className="mb-12 rounded-xl overflow-hidden shadow-xl">
                <img 
                  src={post.coverImage} 
                  alt={post.title}
                  className="w-full h-auto"
                />
              </div>
            )}

            {/* Article Body */}
            <div className="prose prose-lg prose-slate max-w-none mb-12">
              <Streamdown>{post.content}</Streamdown>
            </div>

            {/* Tags */}
            {tags.length > 0 && (
              <div className="mb-12 pb-12 border-b">
                <h3 className="text-sm font-semibold text-slate-900 mb-3">Tags</h3>
                <div className="flex flex-wrap gap-2">
                  {tags.map((tag: string, index: number) => (
                    <Badge key={index} variant="secondary">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Newsletter Subscription */}
            <div className="mb-12">
              <NewsletterSubscribe source="blog_article" variant="default" />
            </div>

            {/* CTA Section */}
            <div className="bg-gradient-to-r from-amber-800 to-amber-900 rounded-2xl p-8 text-center space-y-4">
              <h2 className="text-2xl md:text-3xl font-bold text-white">
                Ready to Put These Tips Into Action?
              </h2>
              <p className="text-lg text-amber-100">
                Generate professional proposals, contracts, and invoices in seconds with Worthy & Co.
              </p>
              {isAuthenticated ? (
                <Link href="/dashboard">
                  <Button size="lg" variant="secondary">
                    Go to Dashboard
                  </Button>
                </Link>
              ) : (
                <a href={getLoginUrl()}>
                  <Button size="lg" variant="secondary">
                    Start Free Today
                  </Button>
                </a>
              )}
            </div>
          </div>
        </article>

        {/* Footer */}
        <footer className="border-t bg-white/80 backdrop-blur-sm mt-20">
          <div className="container mx-auto px-4 py-8">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
              <div className="flex items-center gap-2">
                <PenTool className="h-5 w-5 text-amber-800" />
                <span className="font-brand font-semibold text-amber-900">Worthy & Co.</span>
              </div>
              <p className="text-sm text-slate-600">
                © 2025 Worthy & Co. All rights reserved.
              </p>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}
