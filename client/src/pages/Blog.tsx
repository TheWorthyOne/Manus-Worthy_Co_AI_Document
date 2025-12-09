import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PenTool, Clock, ArrowRight, Calendar } from "lucide-react";
import { getLoginUrl } from "@/const";
import { NewsletterSubscribe } from "@/components/NewsletterSubscribe";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { Helmet } from "react-helmet-async";

export default function Blog() {
  const { isAuthenticated } = useAuth();
  const { data: posts, isLoading } = trpc.blog.list.useQuery({ published: true });

  return (
    <>
      <Helmet>
        <title>Blog - Worthy & Co. | Freelance Business Tips & Guides</title>
        <meta name="description" content="Expert tips, guides, and insights for freelancers, consultants, and agencies. Learn how to write better proposals, create professional contracts, and grow your business." />
        <meta property="og:title" content="Blog - Worthy & Co. | Freelance Business Tips & Guides" />
        <meta property="og:description" content="Expert tips, guides, and insights for freelancers, consultants, and agencies." />
        <meta property="og:type" content="website" />
        <link rel="canonical" href="https://freelanceai-afrdaotc.manus.space/blog" />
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

        {/* Hero Section */}
        <section className="container mx-auto px-4 py-16 md:py-24">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <Badge variant="secondary" className="px-4 py-1.5 text-sm font-medium">
              Blog & Resources
            </Badge>
            <h1 className="text-4xl md:text-6xl font-bold text-slate-900 leading-tight">
              Grow Your{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-700 to-amber-900">
                Freelance Business
              </span>
            </h1>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto">
              Expert tips, guides, and insights to help you win more clients, create better documents, and scale your freelance career.
            </p>
          </div>
        </section>

        {/* Blog Posts Grid */}
        <section className="container mx-auto px-4 py-12 pb-20">
          {isLoading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <Card key={i} className="border-2 animate-pulse">
                  <div className="h-48 bg-slate-200 rounded-t-lg"></div>
                  <CardHeader>
                    <div className="h-4 bg-slate-200 rounded w-3/4 mb-4"></div>
                    <div className="h-6 bg-slate-200 rounded w-full mb-2"></div>
                    <div className="h-4 bg-slate-200 rounded w-full"></div>
                  </CardHeader>
                </Card>
              ))}
            </div>
          ) : posts && posts.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
              {posts.map((post: any) => (
                <Link key={post.id} href={`/blog/${post.slug}`}>
                  <Card className="border-2 hover:border-amber-200 transition-all hover:shadow-lg cursor-pointer h-full">
                    {post.coverImage && (
                      <div className="h-48 overflow-hidden rounded-t-lg">
                        <img 
                          src={post.coverImage} 
                          alt={post.title}
                          className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                    )}
                    <CardHeader>
                      <div className="flex items-center gap-2 mb-3">
                        <Badge variant="outline" className="border-amber-700 text-amber-800">
                          {post.category}
                        </Badge>
                        <div className="flex items-center gap-1 text-sm text-slate-500">
                          <Clock className="h-4 w-4" />
                          <span>{post.readTimeMinutes} min read</span>
                        </div>
                      </div>
                      <CardTitle className="text-xl line-clamp-2 hover:text-amber-800 transition-colors">
                        {post.title}
                      </CardTitle>
                      <CardDescription className="line-clamp-3">
                        {post.excerpt}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between text-sm text-slate-500">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          <span>{new Date(post.publishedAt!).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                        </div>
                        <div className="flex items-center gap-1 text-amber-800 font-medium">
                          Read more <ArrowRight className="h-4 w-4" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-20">
              <p className="text-xl text-slate-600">No blog posts yet. Check back soon!</p>
            </div>
          )}
        </section>

        {/* CTA Section */}
        <section className="container mx-auto px-4 py-16 mb-20">
          <div className="max-w-4xl mx-auto bg-gradient-to-r from-amber-800 to-amber-900 rounded-3xl p-12 text-center space-y-6">
            <h2 className="text-3xl md:text-4xl font-bold text-white">
              Ready to Create Professional Documents?
            </h2>
            <p className="text-xl text-amber-100">
              Stop wasting time on paperwork. Generate proposals, contracts, and invoices in seconds with AI.
            </p>
            {isAuthenticated ? (
              <Link href="/dashboard">
                <Button size="lg" variant="secondary" className="text-lg px-8 py-6">
                  Go to Dashboard <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
            ) : (
              <a href={getLoginUrl()}>
                <Button size="lg" variant="secondary" className="text-lg px-8 py-6">
                  Start Free Today <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </a>
            )}
          </div>
        </section>

        {/* Newsletter Subscription */}
        <section className="container mx-auto px-4 py-16">
          <NewsletterSubscribe source="blog_listing" variant="default" />
        </section>

        {/* Footer */}
        <footer className="border-t bg-white/80 backdrop-blur-sm">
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
