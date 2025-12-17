import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, BookOpen, TrendingUp, Users, Mail, FileText, Target } from "lucide-react";

const resources = [
  {
    id: "seo-basics",
    title: "Understanding SEO: A Complete Beginner's Guide",
    description: "Learn what SEO is, why it matters, and how search engines work. Perfect for founders with zero marketing experience.",
    category: "SEO",
    icon: TrendingUp,
    slug: "seo-basics",
    readTime: "12 min read",
  },
  {
    id: "target-audience",
    title: "Finding Your Target Audience",
    description: "Identify who needs your product, understand their pain points, and discover what they're searching for online.",
    category: "Strategy",
    icon: Target,
    slug: "target-audience",
    readTime: "8 min read",
  },
  {
    id: "content-marketing",
    title: "Content Marketing for Beginners",
    description: "Create valuable content that attracts customers without being salesy. Includes blog post ideas and content formats.",
    category: "Content",
    icon: FileText,
    slug: "content-marketing",
    readTime: "15 min read",
  },
  {
    id: "marketing-channels",
    title: "Marketing Channels That Don't Require Sales Skills",
    description: "Discover 6 marketing channels you can use from your computer, perfect for shy founders. Includes Reddit, Quora, and more.",
    category: "Channels",
    icon: Users,
    slug: "marketing-channels",
    readTime: "10 min read",
  },
  {
    id: "email-marketing",
    title: "Email Marketing 101",
    description: "Build an email list, create lead magnets, and set up automated drip campaigns to convert subscribers into customers.",
    category: "Email",
    icon: Mail,
    slug: "email-marketing",
    readTime: "9 min read",
  },
  {
    id: "conversion-optimization",
    title: "Conversion Optimization Basics",
    description: "Turn more website visitors into customers with social proof, clear CTAs, and strategic messaging.",
    category: "Conversion",
    icon: TrendingUp,
    slug: "conversion-optimization",
    readTime: "11 min read",
  },
];

const categories = ["All", "SEO", "Strategy", "Content", "Channels", "Email", "Conversion"];

export default function Resources() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const filteredResources = resources.filter((resource) => {
    const matchesSearch =
      resource.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      resource.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "All" || resource.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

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
            <div className="flex items-center gap-4">
              <Link href="/blog">
                <Button variant="ghost">Blog</Button>
              </Link>
              <Link href="/dashboard">
                <Button className="bg-amber-800 hover:bg-amber-900">Dashboard</Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Hero Section */}
      <div className="container py-16">
        <div className="max-w-3xl mx-auto text-center space-y-6">
          <Badge className="bg-amber-100 text-amber-900 hover:bg-amber-200">
            Free Marketing Resources
          </Badge>
          <h1 className="text-4xl md:text-5xl font-bold text-stone-900">
            Marketing Resources for Freelancers
          </h1>
          <p className="text-xl text-stone-600">
            Everything you need to grow your freelance business, explained in plain English. 
            No jargon, no sales pressure—just practical guides for founders who are new to marketing.
          </p>

          {/* Search Bar */}
          <div className="relative max-w-xl mx-auto mt-8">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-stone-400" />
            <Input
              type="text"
              placeholder="Search resources..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-12 text-base"
            />
          </div>
        </div>
      </div>

      {/* Category Filters */}
      <div className="container pb-8">
        <div className="flex flex-wrap gap-2 justify-center">
          {categories.map((category) => (
            <Button
              key={category}
              variant={selectedCategory === category ? "default" : "outline"}
              onClick={() => setSelectedCategory(category)}
              className={
                selectedCategory === category
                  ? "bg-amber-800 hover:bg-amber-900"
                  : "hover:bg-amber-50"
              }
            >
              {category}
            </Button>
          ))}
        </div>
      </div>

      {/* Resources Grid */}
      <div className="container pb-16">
        {filteredResources.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-stone-600 text-lg">No resources found matching your search.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {filteredResources.map((resource) => {
              const Icon = resource.icon;
              return (
                <Link key={resource.id} href={`/resources/${resource.slug}`}>
                  <Card className="h-full hover:shadow-lg transition-shadow cursor-pointer group">
                    <CardHeader>
                      <div className="flex items-start justify-between mb-2">
                        <div className="p-2 bg-amber-100 rounded-lg group-hover:bg-amber-200 transition-colors">
                          <Icon className="h-5 w-5 text-amber-800" />
                        </div>
                        <Badge variant="outline" className="text-xs">
                          {resource.category}
                        </Badge>
                      </div>
                      <CardTitle className="text-xl group-hover:text-amber-800 transition-colors">
                        {resource.title}
                      </CardTitle>
                      <CardDescription className="text-sm text-stone-600">
                        {resource.readTime}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <p className="text-stone-700">{resource.description}</p>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        )}
      </div>

      {/* CTA Section */}
      <div className="bg-amber-800 text-white py-16">
        <div className="container max-w-3xl text-center space-y-6">
          <h2 className="text-3xl font-bold">Ready to Put These Strategies Into Action?</h2>
          <p className="text-amber-100 text-lg">
            Start generating professional documents for your freelance business in seconds.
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
