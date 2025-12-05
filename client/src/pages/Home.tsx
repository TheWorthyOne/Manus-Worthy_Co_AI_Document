import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileText, FileCheck, Receipt, PenTool, Check, ArrowRight } from "lucide-react";
import { getLoginUrl } from "@/const";
import { Link } from "wouter";

export default function Home() {
  const { user, isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50/30 via-stone-50 to-neutral-100">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <PenTool className="h-6 w-6 text-amber-800" />
            <span className="text-2xl font-brand font-semibold text-amber-900">Worthy & Co.</span>
          </div>
          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <Link href="/dashboard">
                <Button>Go to Dashboard</Button>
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
      <section className="container mx-auto px-4 py-20 md:py-32">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <Badge variant="secondary" className="px-4 py-1.5 text-sm font-medium">
            AI-Powered Document Generation
          </Badge>
          <h1 className="text-5xl md:text-7xl font-bold text-slate-900 leading-tight">
            Professional Documents in{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-700 to-amber-900">
              Seconds
            </span>
          </h1>
          <p className="text-xl md:text-2xl text-slate-600 max-w-2xl mx-auto">
            Generate proposals, contracts, and invoices with AI. Save hours of work and win more clients with professional, legally-sound documents.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4">
            {isAuthenticated ? (
              <Link href="/dashboard">
                <Button size="lg" className="text-lg px-8 py-6">
                  Get Started <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
            ) : (
              <a href={getLoginUrl()}>
                <Button size="lg" className="text-lg px-8 py-6">
                  Start Free Trial <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </a>
            )}
            <Button size="lg" variant="outline" className="text-lg px-8 py-6" asChild>
              <a href="#pricing">View Pricing</a>
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-20 bg-white/50 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-center text-slate-900 mb-4">
            Everything You Need to Close Deals Faster
          </h2>
          <p className="text-xl text-slate-600 text-center mb-16 max-w-2xl mx-auto">
            Stop spending hours on paperwork. Let AI handle the heavy lifting while you focus on what matters.
          </p>
          
          <div className="grid md:grid-cols-3 gap-8">
            <Card className="border-2 hover:border-amber-200 transition-all hover:shadow-lg">
              <CardHeader>
                <div className="h-12 w-12 rounded-lg bg-amber-100 flex items-center justify-center mb-4">
                  <FileText className="h-6 w-6 text-amber-800" />
                </div>
                <CardTitle>AI Proposals</CardTitle>
                <CardDescription>
                  Generate persuasive, professional proposals tailored to your client's needs in seconds.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-2 hover:border-stone-300 transition-all hover:shadow-lg">
              <CardHeader>
                <div className="h-12 w-12 rounded-lg bg-stone-100 flex items-center justify-center mb-4">
                  <FileCheck className="h-6 w-6 text-stone-700" />
                </div>
                <CardTitle>Smart Contracts</CardTitle>
                <CardDescription>
                  Create legally-sound service agreements with all essential clauses and protections.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-2 hover:border-amber-200 transition-all hover:shadow-lg">
              <CardHeader>
                <div className="h-12 w-12 rounded-lg bg-amber-50 flex items-center justify-center mb-4">
                  <Receipt className="h-6 w-6 text-amber-700" />
                </div>
                <CardTitle>Professional Invoices</CardTitle>
                <CardDescription>
                  Generate itemized, professional invoices that get you paid faster.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="container mx-auto px-4 py-20">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-center text-slate-900 mb-4">
            Simple, Transparent Pricing
          </h2>
          <p className="text-xl text-slate-600 text-center mb-16 max-w-2xl mx-auto">
            Start free, upgrade when you need more. No hidden fees, cancel anytime.
          </p>

          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* Free Tier */}
            <Card className="border-2">
              <CardHeader>
                <CardTitle className="text-2xl">Free</CardTitle>
                <CardDescription>Perfect for trying out Worthy & Co.</CardDescription>
                <div className="pt-4">
                  <span className="text-4xl font-bold">$0</span>
                  <span className="text-slate-600">/month</span>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start gap-3">
                  <Check className="h-5 w-5 text-green-600 mt-0.5" />
                  <span className="text-slate-700">3 AI-generated documents per month</span>
                </div>
                <div className="flex items-start gap-3">
                  <Check className="h-5 w-5 text-green-600 mt-0.5" />
                  <span className="text-slate-700">All document types (proposals, contracts, invoices)</span>
                </div>
                <div className="flex items-start gap-3">
                  <Check className="h-5 w-5 text-green-600 mt-0.5" />
                  <span className="text-slate-700">Markdown export</span>
                </div>
                <div className="flex items-start gap-3">
                  <Check className="h-5 w-5 text-green-600 mt-0.5" />
                  <span className="text-slate-700">Watermarked PDF export</span>
                </div>
              </CardContent>
              <CardFooter>
                {isAuthenticated ? (
                  <Link href="/dashboard" className="w-full">
                    <Button variant="outline" className="w-full">Get Started Free</Button>
                  </Link>
                ) : (
                  <a href={getLoginUrl()} className="w-full">
                    <Button variant="outline" className="w-full">Get Started Free</Button>
                  </a>
                )}
              </CardFooter>
            </Card>

            {/* Pro Tier */}
            <Card className="border-2 border-amber-700 relative overflow-hidden shadow-xl">
              <div className="absolute top-0 right-0 bg-amber-800 text-white px-4 py-1 text-sm font-medium">
                Most Popular
              </div>
              <CardHeader>
                <CardTitle className="text-2xl">Pro</CardTitle>
                <CardDescription>For serious freelancers who need unlimited access</CardDescription>
                <div className="pt-4">
                  <span className="text-4xl font-bold">$29</span>
                  <span className="text-slate-600">/month</span>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start gap-3">
                  <Check className="h-5 w-5 text-amber-700 mt-0.5" />
                  <span className="text-slate-700 font-medium">Unlimited AI-generated documents</span>
                </div>
                <div className="flex items-start gap-3">
                  <Check className="h-5 w-5 text-amber-700 mt-0.5" />
                  <span className="text-slate-700">All document types</span>
                </div>
                <div className="flex items-start gap-3">
                  <Check className="h-5 w-5 text-amber-700 mt-0.5" />
                  <span className="text-slate-700">Premium templates</span>
                </div>
                <div className="flex items-start gap-3">
                  <Check className="h-5 w-5 text-amber-700 mt-0.5" />
                  <span className="text-slate-700 font-medium">Unwatermarked PDF & DOCX export</span>
                </div>
                <div className="flex items-start gap-3">
                  <Check className="h-5 w-5 text-amber-700 mt-0.5" />
                  <span className="text-slate-700">Document history & storage</span>
                </div>
                <div className="flex items-start gap-3">
                  <Check className="h-5 w-5 text-amber-700 mt-0.5" />
                  <span className="text-slate-700">Priority support</span>
                </div>
              </CardContent>
              <CardFooter>
                {isAuthenticated ? (
                  <Link href="/dashboard" className="w-full">
                    <Button className="w-full bg-amber-800 hover:bg-amber-900">Upgrade to Pro</Button>
                  </Link>
                ) : (
                  <a href={getLoginUrl()} className="w-full">
                    <Button className="w-full bg-amber-800 hover:bg-amber-900">Start Pro Trial</Button>
                  </a>
                )}
              </CardFooter>
            </Card>
          </div>
        </div>
      </section>

      {/* Document Showcase Section */}
      <section className="container mx-auto px-4 py-20">
        <div className="text-center mb-16">
          <Badge variant="outline" className="mb-4 border-amber-700 text-amber-800">
            See It In Action
          </Badge>
          <h2 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4">
            Real Examples from Our AI
          </h2>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto">
            See the quality and professionalism of documents generated in seconds.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Proposal Example */}
          <Card className="border-2 border-amber-200 hover:shadow-xl transition-all">
            <CardHeader>
              <div className="flex items-center justify-between mb-4">
                <Badge variant="secondary" className="bg-amber-100 text-amber-800">
                  Proposal
                </Badge>
                <FileText className="h-5 w-5 text-amber-700" />
              </div>
              <CardTitle className="text-lg">Website Redesign Proposal</CardTitle>
              <CardDescription>For Acme Corporation</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="bg-stone-50 p-4 rounded-lg text-sm text-slate-700 space-y-2 max-h-64 overflow-y-auto">
                <p className="font-semibold text-amber-900">Executive Summary</p>
                <p>We propose a comprehensive website redesign to modernize your digital presence and improve user engagement by 40%.</p>
                <p className="font-semibold text-amber-900 pt-2">Project Scope</p>
                <p>Complete UI/UX overhaul, responsive design implementation, performance optimization, and SEO enhancement.</p>
                <p className="font-semibold text-amber-900 pt-2">Deliverables</p>
                <p>• Modern responsive website<br/>• Mobile-first design<br/>• SEO-optimized content<br/>• Performance analytics</p>
                <p className="font-semibold text-amber-900 pt-2">Timeline & Investment</p>
                <p>6 weeks | $12,000</p>
              </div>
            </CardContent>
          </Card>

          {/* Contract Example */}
          <Card className="border-2 border-stone-300 hover:shadow-xl transition-all">
            <CardHeader>
              <div className="flex items-center justify-between mb-4">
                <Badge variant="secondary" className="bg-stone-100 text-stone-700">
                  Contract
                </Badge>
                <FileCheck className="h-5 w-5 text-stone-700" />
              </div>
              <CardTitle className="text-lg">Service Agreement</CardTitle>
              <CardDescription>Professional & Legally Sound</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="bg-stone-50 p-4 rounded-lg text-sm text-slate-700 space-y-2 max-h-64 overflow-y-auto">
                <p className="font-semibold text-amber-900">1. Scope of Work</p>
                <p>The Freelancer agrees to provide web development services including design, development, and deployment.</p>
                <p className="font-semibold text-amber-900 pt-2">2. Payment Terms</p>
                <p>50% ($6,000) due upon signing. Remaining 50% due upon project completion and client approval.</p>
                <p className="font-semibold text-amber-900 pt-2">3. Intellectual Property</p>
                <p>Upon full payment, all rights transfer to the Client. Freelancer retains portfolio rights.</p>
                <p className="font-semibold text-amber-900 pt-2">4. Timeline</p>
                <p>Project completion within 6 weeks from contract signing.</p>
              </div>
            </CardContent>
          </Card>

          {/* Invoice Example */}
          <Card className="border-2 border-amber-200 hover:shadow-xl transition-all">
            <CardHeader>
              <div className="flex items-center justify-between mb-4">
                <Badge variant="secondary" className="bg-amber-50 text-amber-700">
                  Invoice
                </Badge>
                <Receipt className="h-5 w-5 text-amber-700" />
              </div>
              <CardTitle className="text-lg">Professional Invoice</CardTitle>
              <CardDescription>INV-2024-001</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="bg-stone-50 p-4 rounded-lg text-sm text-slate-700 space-y-2 max-h-64 overflow-y-auto">
                <div className="flex justify-between font-semibold text-amber-900 border-b pb-2">
                  <span>Description</span>
                  <span>Amount</span>
                </div>
                <div className="flex justify-between">
                  <span>Website Design</span>
                  <span>$4,500</span>
                </div>
                <div className="flex justify-between">
                  <span>Frontend Development</span>
                  <span>$5,000</span>
                </div>
                <div className="flex justify-between">
                  <span>Backend Integration</span>
                  <span>$3,500</span>
                </div>
                <div className="flex justify-between">
                  <span>SEO Optimization</span>
                  <span>$1,500</span>
                </div>
                <div className="flex justify-between font-bold text-amber-900 border-t pt-2 mt-2">
                  <span>Total Due</span>
                  <span>$14,500</span>
                </div>
                <p className="text-xs text-slate-500 pt-2">Payment due: Net 30 days</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-20 bg-gradient-to-r from-amber-800 to-amber-900 rounded-3xl my-20">
        <div className="max-w-3xl mx-auto text-center space-y-6">
          <h2 className="text-4xl md:text-5xl font-bold text-white">
            Ready to Transform Your Freelance Business?
          </h2>
          <p className="text-xl text-amber-100">
            Join thousands of freelancers who save hours every week with AI-powered documents.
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

      {/* Footer */}
      <footer className="border-t bg-white/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
            <PenTool className="h-5 w-5 text-amber-800" />
            <span className="font-brand font-semibold text-amber-900">Worthy & Co.</span>
            </div>
            <p className="text-sm text-slate-600">
              © 2024 Worthy & Co. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
