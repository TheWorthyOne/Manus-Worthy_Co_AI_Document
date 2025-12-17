import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { FileText, FileCheck, Receipt, PenTool, Check, ArrowRight, Users, Star, Clock, Frown, DollarSign, Briefcase, Building2, Rocket } from "lucide-react";
import { getLoginUrl } from "@/const";
import { trackCTA, trackPricingView } from "@/lib/analytics";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  const createCheckout = trpc.stripe.createCheckoutSession.useMutation();

  const handleUpgrade = async () => {
    try {
      const result = await createCheckout.mutateAsync({ productKey: "PRO_MONTHLY" });
      if (result.url) {
        window.location.href = result.url;
      }
      toast.success("Redirecting to checkout...");
    } catch (error: any) {
      toast.error(error.message || "Failed to create checkout session");
    }
  };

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
            <a href="#features">
              <Button variant="ghost">Features</Button>
            </a>
            <a href="#pricing">
              <Button variant="ghost">Pricing</Button>
            </a>
            <Link href="/blog">
              <Button variant="ghost">Blog</Button>
            </Link>
            <Link href="/resources">
              <Button variant="ghost">Resources</Button>
            </Link>
            {isAuthenticated ? (
              <Link href="/dashboard">
                <Button>Go to Dashboard</Button>
              </Link>
            ) : (
              <>
                <a href={getLoginUrl()}>
                  <Button variant="ghost">Sign In</Button>
                </a>
                <a href={getLoginUrl()}>
                  <Button className="bg-amber-600 hover:bg-amber-700">Sign Up Free</Button>
                </a>
              </>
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
                <Button size="lg" className="text-lg px-8 py-6" onClick={() => trackCTA('Hero', 'Get Started')}>
                  Start Free Trial <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </a>
            )}
            <a href="#pricing">
              <Button size="lg" variant="outline" className="text-lg px-8 py-6" onClick={() => trackPricingView()}>
                View Pricing
              </Button>
            </a>
          </div>
        </div>
      </section>

      {/* Social Proof Bar */}
      <section className="bg-white/60 backdrop-blur-sm py-8 border-y">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-center gap-8 text-center md:text-left">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-amber-800" />
              <span className="text-slate-900 font-semibold">Trusted by 1,000+ freelancers</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star key={i} className="h-5 w-5 fill-amber-500 text-amber-500" />
                ))}
              </div>
              <span className="text-slate-900 font-semibold">4.9/5 rating</span>
            </div>
          </div>
        </div>
      </section>

      {/* Problem Statement */}
      <section className="container mx-auto px-4 py-20">
        <h2 className="text-4xl md:text-5xl font-bold text-slate-900 text-center mb-12">
          Stop Wasting Hours on Document Creation
        </h2>
        
        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          <Card className="text-center border-2 hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="mx-auto mb-4 h-16 w-16 rounded-full bg-red-100 flex items-center justify-center">
                <Clock className="h-8 w-8 text-red-600" />
              </div>
              <CardTitle className="text-xl">Time-Consuming</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-600">
                Spending 2-3 hours creating each proposal from scratch
              </p>
            </CardContent>
          </Card>

          <Card className="text-center border-2 hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="mx-auto mb-4 h-16 w-16 rounded-full bg-orange-100 flex items-center justify-center">
                <Frown className="h-8 w-8 text-orange-600" />
              </div>
              <CardTitle className="text-xl">Inconsistent Quality</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-600">
                Worried about missing important legal clauses or terms
              </p>
            </CardContent>
          </Card>

          <Card className="text-center border-2 hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="mx-auto mb-4 h-16 w-16 rounded-full bg-amber-100 flex items-center justify-center">
                <DollarSign className="h-8 w-8 text-amber-600" />
              </div>
              <CardTitle className="text-xl">Lost Opportunities</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-600">
                Losing clients because you can't respond fast enough
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="container mx-auto px-4 py-20">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <Badge variant="outline" className="mb-4 border-amber-700 text-amber-800">
              Simple Process
            </Badge>
            <h2 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4">
              How It Works
            </h2>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto">
              Three simple steps to professional documents. No design skills required.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-12 relative">
            {/* Connecting Lines (hidden on mobile) */}
            <div className="hidden md:block absolute top-16 left-1/4 right-1/4 h-0.5 bg-gradient-to-r from-amber-200 via-amber-300 to-amber-200" style={{transform: 'translateY(-50%)'}}></div>
            
            {/* Step 1 */}
            <div className="relative">
              <div className="flex flex-col items-center text-center space-y-4">
                {/* Step Number Badge */}
                <div className="relative">
                  <div className="w-20 h-20 rounded-full bg-gradient-to-br from-amber-100 to-amber-200 flex items-center justify-center border-4 border-white shadow-lg z-10 relative">
                    <span className="text-2xl font-bold text-amber-900">1</span>
                  </div>
                </div>
                
                {/* Icon */}
                <div className="w-16 h-16 rounded-2xl bg-amber-50 flex items-center justify-center">
                  <svg className="w-8 h-8 text-amber-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                
                {/* Content */}
                <div>
                  <h3 className="text-xl font-bold text-slate-900 mb-2">Fill Simple Form</h3>
                  <p className="text-slate-600">
                    Enter basic details like client name, project scope, and deliverables. Takes less than 2 minutes.
                  </p>
                </div>
              </div>
            </div>

            {/* Step 2 */}
            <div className="relative">
              <div className="flex flex-col items-center text-center space-y-4">
                {/* Step Number Badge */}
                <div className="relative">
                  <div className="w-20 h-20 rounded-full bg-gradient-to-br from-amber-200 to-amber-300 flex items-center justify-center border-4 border-white shadow-lg z-10 relative">
                    <span className="text-2xl font-bold text-amber-900">2</span>
                  </div>
                </div>
                
                {/* Icon */}
                <div className="w-16 h-16 rounded-2xl bg-amber-100 flex items-center justify-center">
                  <svg className="w-8 h-8 text-amber-800" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                
                {/* Content */}
                <div>
                  <h3 className="text-xl font-bold text-slate-900 mb-2">AI Generates Document</h3>
                  <p className="text-slate-600">
                    Our AI instantly creates a professional, persuasive document tailored to your inputs. Magic happens in seconds.
                  </p>
                </div>
              </div>
            </div>

            {/* Step 3 */}
            <div className="relative">
              <div className="flex flex-col items-center text-center space-y-4">
                {/* Step Number Badge */}
                <div className="relative">
                  <div className="w-20 h-20 rounded-full bg-gradient-to-br from-amber-300 to-amber-400 flex items-center justify-center border-4 border-white shadow-lg z-10 relative">
                    <span className="text-2xl font-bold text-amber-900">3</span>
                  </div>
                </div>
                
                {/* Icon */}
                <div className="w-16 h-16 rounded-2xl bg-amber-100 flex items-center justify-center">
                  <svg className="w-8 h-8 text-amber-800" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                </div>
                
                {/* Content */}
                <div>
                  <h3 className="text-xl font-bold text-slate-900 mb-2">Download & Send</h3>
                  <p className="text-slate-600">
                    Review, customize if needed, then download as PDF or Markdown. Send to clients and close deals faster.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* CTA Button */}
          <div className="text-center mt-16">
            {isAuthenticated ? (
              <Link href="/dashboard">
                <Button size="lg" className="bg-amber-800 hover:bg-amber-900 text-lg px-8 py-6">
                  Start Generating Now <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
            ) : (
              <a href={getLoginUrl()}>
                <Button size="lg" className="bg-amber-800 hover:bg-amber-900 text-lg px-8 py-6">
                  Get Started Free <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </a>
            )}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="container mx-auto px-4 py-20 bg-white/50 backdrop-blur-sm">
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

      {/* Use Cases / Target Personas */}
      <section className="container mx-auto px-4 py-20">
        <h2 className="text-4xl md:text-5xl font-bold text-slate-900 text-center mb-12">
          Built for Professionals Like You
        </h2>
        
        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          <Card className="border-2 hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="h-16 w-16 rounded-full bg-blue-100 flex items-center justify-center mb-4">
                <Briefcase className="h-8 w-8 text-blue-600" />
              </div>
              <CardTitle className="text-2xl">Freelancers</CardTitle>
              <CardDescription className="text-lg font-semibold text-slate-900">Win More Projects</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-slate-600">
                <li>• Respond to client requests in minutes, not hours</li>
                <li>• Professional proposals that stand out</li>
                <li>• Spend more time on billable work</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="border-2 hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="h-16 w-16 rounded-full bg-purple-100 flex items-center justify-center mb-4">
                <Building2 className="h-8 w-8 text-purple-600" />
              </div>
              <CardTitle className="text-2xl">Small Agencies</CardTitle>
              <CardDescription className="text-lg font-semibold text-slate-900">Scale Your Operations</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-slate-600">
                <li>• Generate documents for multiple clients simultaneously</li>
                <li>• Maintain consistency across all client communications</li>
                <li>• Onboard new team members faster</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="border-2 hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="h-16 w-16 rounded-full bg-green-100 flex items-center justify-center mb-4">
                <Rocket className="h-8 w-8 text-green-600" />
              </div>
              <CardTitle className="text-2xl">Consultants</CardTitle>
              <CardDescription className="text-lg font-semibold text-slate-900">Close Deals Faster</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-slate-600">
                <li>• Create compelling proposals on the spot</li>
                <li>• Legal protection with professional contracts</li>
                <li>• Get paid faster with professional invoices</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="bg-gradient-to-br from-amber-50 to-stone-100 py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-16">
              <Badge variant="secondary" className="px-4 py-1.5 text-sm font-medium mb-4">
                Testimonials
              </Badge>
              <h2 className="text-4xl font-bold text-slate-900 mb-4">
                Loved by Freelancers Everywhere
              </h2>
              <p className="text-xl text-slate-600 max-w-2xl mx-auto">
                See what our users have to say about Worthy & Co.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              {/* Testimonial 1 */}
              <Card className="bg-white hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-white font-bold text-lg">
                      SM
                    </div>
                    <div>
                      <CardTitle className="text-base">Sarah Martinez</CardTitle>
                      <CardDescription className="text-sm">Marketing Consultant</CardDescription>
                    </div>
                  </div>
                  <div className="flex gap-1 mb-3">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-slate-700 italic">
                    "This tool saved me hours! I used to spend 2-3 hours writing proposals. Now it takes 5 minutes. Game changer for my consulting business."
                  </p>
                </CardContent>
              </Card>

              {/* Testimonial 2 */}
              <Card className="bg-white hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white font-bold text-lg">
                      JC
                    </div>
                    <div>
                      <CardTitle className="text-base">James Chen</CardTitle>
                      <CardDescription className="text-sm">Web Developer</CardDescription>
                    </div>
                  </div>
                  <div className="flex gap-1 mb-3">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-slate-700 italic">
                    "The contracts are legally sound and professional. I feel confident sending them to clients. Worth every penny of the Pro plan."
                  </p>
                </CardContent>
              </Card>

              {/* Testimonial 3 */}
              <Card className="bg-white hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-400 to-purple-600 flex items-center justify-center text-white font-bold text-lg">
                      EP
                    </div>
                    <div>
                      <CardTitle className="text-base">Emily Parker</CardTitle>
                      <CardDescription className="text-sm">Graphic Designer</CardDescription>
                    </div>
                  </div>
                  <div className="flex gap-1 mb-3">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-slate-700 italic">
                    "As someone who hates paperwork, this is a lifesaver. Professional invoices in seconds. My clients are always impressed."
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* CTA */}
            <div className="text-center mt-12">
              {isAuthenticated ? (
                <Link href="/dashboard">
                  <Button size="lg" className="bg-amber-800 hover:bg-amber-900">
                    Start Creating Documents <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
              ) : (
                <a href={getLoginUrl()}>
                  <Button size="lg" className="bg-amber-800 hover:bg-amber-900" onClick={() => trackCTA('Testimonials', 'Get Started')}>
                    Try It Free <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </a>
              )}
            </div>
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
                  <Button 
                    className="w-full bg-amber-800 hover:bg-amber-900" 
                    onClick={handleUpgrade}
                    disabled={createCheckout.isPending}
                  >
                    {createCheckout.isPending ? "Loading..." : "Upgrade to Pro"}
                  </Button>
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

      {/* Testimonials */}
      <section className="bg-white/60 backdrop-blur-sm py-20">
        <div className="container mx-auto px-4">
          <h2 className="text-4xl md:text-5xl font-bold text-slate-900 text-center mb-12">
            Loved by Thousands of Professionals
          </h2>
          
          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            <Card className="border-2">
              <CardContent className="pt-6">
                <div className="flex mb-4">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Star key={i} className="h-5 w-5 fill-amber-500 text-amber-500" />
                  ))}
                </div>
                <p className="text-slate-900 mb-4 italic">
                  "Worthy & Co. cut my proposal creation time from 3 hours to 10 minutes. I've closed 40% more deals since I started using it."
                </p>
                <div className="border-t pt-4">
                  <p className="font-semibold text-slate-900">Sarah Chen</p>
                  <p className="text-sm text-slate-600">Freelance Designer</p>
                </div>
              </CardContent>
            </Card>

            <Card className="border-2">
              <CardContent className="pt-6">
                <div className="flex mb-4">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Star key={i} className="h-5 w-5 fill-amber-500 text-amber-500" />
                  ))}
                </div>
                <p className="text-slate-900 mb-4 italic">
                  "The bulk generation feature is a game-changer. We generate 50+ contracts per week now without breaking a sweat."
                </p>
                <div className="border-t pt-4">
                  <p className="font-semibold text-slate-900">Marcus Rodriguez</p>
                  <p className="text-sm text-slate-600">Agency Owner</p>
                </div>
              </CardContent>
            </Card>

            <Card className="border-2">
              <CardContent className="pt-6">
                <div className="flex mb-4">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Star key={i} className="h-5 w-5 fill-amber-500 text-amber-500" />
                  ))}
                </div>
                <p className="text-slate-900 mb-4 italic">
                  "Finally, a tool that understands what freelancers actually need. Clean, simple, and incredibly powerful."
                </p>
                <div className="border-t pt-4">
                  <p className="font-semibold text-slate-900">Emily Thompson</p>
                  <p className="text-sm text-slate-600">Marketing Consultant</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="container mx-auto px-4 py-20">
        <h2 className="text-4xl md:text-5xl font-bold text-slate-900 text-center mb-12">
          Frequently Asked Questions
        </h2>
        
        <Accordion type="single" collapsible className="max-w-3xl mx-auto">
          <AccordionItem value="item-1">
            <AccordionTrigger className="text-left text-lg">
              Is Worthy & Co. really free?
            </AccordionTrigger>
            <AccordionContent className="text-slate-600">
              Yes! Our free plan includes 3 document generations per month with access to basic document types (proposals, contracts, invoices). Perfect for getting started.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="item-2">
            <AccordionTrigger className="text-left text-lg">
              Are the documents legally binding?
            </AccordionTrigger>
            <AccordionContent className="text-slate-600">
              Our AI generates professional, legally-sound documents based on industry best practices. However, we recommend having important contracts reviewed by a legal professional for your specific situation.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="item-3">
            <AccordionTrigger className="text-left text-lg">
              Can I customize the generated documents?
            </AccordionTrigger>
            <AccordionContent className="text-slate-600">
              Absolutely! All documents are generated in editable formats (PDF and Markdown) so you can make any adjustments before sending to clients.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="item-4">
            <AccordionTrigger className="text-left text-lg">
              What's included in the Pro plan?
            </AccordionTrigger>
            <AccordionContent className="text-slate-600">
              Pro includes unlimited document generation, advanced document types (NDA, SOW, Receipt), bulk CSV generation, priority support, and upcoming features like custom templates.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="item-5">
            <AccordionTrigger className="text-left text-lg">
              How does bulk generation work?
            </AccordionTrigger>
            <AccordionContent className="text-slate-600">
              Upload a CSV file with your client data, and Worthy & Co. will automatically generate documents for all entries. Perfect for agencies managing multiple clients.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="item-6">
            <AccordionTrigger className="text-left text-lg">
              Can I cancel my Pro subscription anytime?
            </AccordionTrigger>
            <AccordionContent className="text-slate-600">
              Yes, you can cancel anytime. No long-term contracts or commitments.
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="item-7">
            <AccordionTrigger className="text-left text-lg">
              Is my data secure?
            </AccordionTrigger>
            <AccordionContent className="text-slate-600">
              Yes, we use industry-standard encryption and security practices. Your data is never shared with third parties.
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </section>

      {/* Document Showcase Section */}
      <section className="container mx-auto px-4 py-20">
        <div className="text-center mb-16">
          <Badge variant="outline" className="mb-4 border-amber-700 text-amber-800">
            See It In Action
          </Badge>
          <h2 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4">
            Real AI-Generated Documents
          </h2>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto">
            These are actual examples of what our AI creates for you in seconds.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Proposal Example - Document Style */}
          <div className="group relative">
            <div className="absolute -top-3 left-4 z-10">
              <Badge className="bg-amber-800 text-white shadow-lg">
                AI-Generated Proposal
              </Badge>
            </div>
            <div className="bg-white border-2 border-amber-200 rounded-lg shadow-xl overflow-hidden hover:shadow-2xl transition-all">
              {/* Document Header */}
              <div className="bg-gradient-to-r from-amber-50 to-stone-50 px-6 py-4 border-b-2 border-amber-200">
                <div className="flex items-center gap-2 mb-2">
                  <PenTool className="h-5 w-5 text-amber-800" />
                  <span className="font-brand text-lg text-amber-900">Worthy & Co.</span>
                </div>
                <p className="text-xs text-slate-500">Professional Proposal</p>
              </div>
              
              {/* Document Content */}
              <div className="p-6 space-y-4 max-h-96 overflow-y-auto bg-white">
                <div>
                  <h3 className="text-xl font-bold text-slate-900 mb-2">Website Redesign Proposal</h3>
                  <p className="text-sm text-slate-500">Prepared for: Acme Corporation</p>
                  <p className="text-sm text-slate-500">Date: {new Date().toLocaleDateString()}</p>
                </div>
                
                <div className="border-t pt-4">
                  <h4 className="font-semibold text-amber-900 mb-2">Executive Summary</h4>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    We propose a comprehensive website redesign to modernize your digital presence, 
                    enhance user experience, and drive a projected 40% increase in customer engagement. 
                    Our solution combines cutting-edge design principles with proven conversion strategies.
                  </p>
                </div>

                <div className="border-t pt-4">
                  <h4 className="font-semibold text-amber-900 mb-2">Project Scope</h4>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    Complete UI/UX overhaul, responsive design implementation across all devices, 
                    performance optimization for sub-2-second load times, comprehensive SEO enhancement, 
                    and integration of modern analytics tracking.
                  </p>
                </div>

                <div className="border-t pt-4">
                  <h4 className="font-semibold text-amber-900 mb-2">Key Deliverables</h4>
                  <ul className="text-sm text-slate-700 space-y-1 ml-4">
                    <li>• Modern, conversion-optimized homepage</li>
                    <li>• Mobile-first responsive design</li>
                    <li>• SEO-optimized content structure</li>
                    <li>• Performance analytics dashboard</li>
                    <li>• 30 days post-launch support</li>
                  </ul>
                </div>

                <div className="border-t pt-4 bg-amber-50 -mx-6 px-6 py-4 mt-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-sm text-slate-600">Timeline</p>
                      <p className="font-semibold text-slate-900">6 weeks</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-slate-600">Investment</p>
                      <p className="text-2xl font-bold text-amber-900">$12,000</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Contract Example - Document Style */}
          <div className="group relative">
            <div className="absolute -top-3 left-4 z-10">
              <Badge className="bg-stone-700 text-white shadow-lg">
                AI-Generated Contract
              </Badge>
            </div>
            <div className="bg-white border-2 border-stone-300 rounded-lg shadow-xl overflow-hidden hover:shadow-2xl transition-all">
              {/* Document Header */}
              <div className="bg-gradient-to-r from-stone-50 to-slate-50 px-6 py-4 border-b-2 border-stone-300">
                <h3 className="font-bold text-lg text-slate-900">SERVICE AGREEMENT</h3>
                <p className="text-xs text-slate-500 mt-1">Freelance Services Contract</p>
              </div>
              
              {/* Document Content */}
              <div className="p-6 space-y-4 max-h-96 overflow-y-auto bg-white text-sm">
                <div className="space-y-2">
                  <p className="text-slate-700"><strong>Contract Date:</strong> {new Date().toLocaleDateString()}</p>
                  <p className="text-slate-700"><strong>Between:</strong> Jane Smith (Freelancer)</p>
                  <p className="text-slate-700"><strong>And:</strong> Acme Corporation (Client)</p>
                </div>

                <div className="border-t pt-4">
                  <h4 className="font-semibold text-stone-800 mb-2">1. SCOPE OF WORK</h4>
                  <p className="text-slate-700 leading-relaxed">
                    The Freelancer agrees to provide professional web development services including, 
                    but not limited to: website design, frontend and backend development, quality assurance testing, 
                    and deployment to production servers. All work shall be performed in accordance with industry 
                    best practices and client specifications.
                  </p>
                </div>

                <div className="border-t pt-4">
                  <h4 className="font-semibold text-stone-800 mb-2">2. PAYMENT TERMS</h4>
                  <p className="text-slate-700 leading-relaxed">
                    Total project fee: $12,000 USD. Payment schedule: 50% ($6,000) due upon contract signing, 
                    remaining 50% ($6,000) due upon project completion and client approval. Late payments 
                    shall incur a 1.5% monthly interest charge.
                  </p>
                </div>

                <div className="border-t pt-4">
                  <h4 className="font-semibold text-stone-800 mb-2">3. INTELLECTUAL PROPERTY RIGHTS</h4>
                  <p className="text-slate-700 leading-relaxed">
                    Upon receipt of full payment, all intellectual property rights, including copyrights and 
                    source code, shall transfer to the Client. The Freelancer retains the right to display 
                    the work in their professional portfolio.
                  </p>
                </div>

                <div className="border-t pt-4">
                  <h4 className="font-semibold text-stone-800 mb-2">4. PROJECT TIMELINE</h4>
                  <p className="text-slate-700 leading-relaxed">
                    Project shall be completed within 6 weeks from the contract signing date. Timeline 
                    extensions due to client delays or scope changes shall be documented and agreed upon in writing.
                  </p>
                </div>

                <div className="border-t pt-4">
                  <h4 className="font-semibold text-stone-800 mb-2">5. TERMINATION CLAUSE</h4>
                  <p className="text-slate-700 leading-relaxed">
                    Either party may terminate this agreement with 14 days written notice. Client shall 
                    compensate Freelancer for all work completed up to the termination date.
                  </p>
                </div>

                <div className="border-t pt-4 mt-6">
                  <div className="grid grid-cols-2 gap-4 text-xs text-slate-500">
                    <div>
                      <p>_______________________</p>
                      <p className="mt-1">Freelancer Signature</p>
                    </div>
                    <div>
                      <p>_______________________</p>
                      <p className="mt-1">Client Signature</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Invoice Example - Document Style */}
          <div className="group relative">
            <div className="absolute -top-3 left-4 z-10">
              <Badge className="bg-amber-800 text-white shadow-lg">
                AI-Generated Invoice
              </Badge>
            </div>
            <div className="bg-white border-2 border-amber-200 rounded-lg shadow-xl overflow-hidden hover:shadow-2xl transition-all">
              {/* Document Header */}
              <div className="bg-gradient-to-r from-amber-800 to-amber-900 px-6 py-6 text-white">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-2xl font-bold font-brand">INVOICE</h3>
                    <p className="text-amber-100 text-sm mt-1">Worthy & Co.</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-amber-100">Invoice #</p>
                    <p className="font-mono font-bold">INV-2025-001</p>
                  </div>
                </div>
              </div>
              
              {/* Document Content */}
              <div className="p-6 space-y-4 max-h-96 overflow-y-auto bg-white">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-xs text-slate-500 uppercase font-semibold mb-1">Bill To</p>
                    <p className="font-semibold text-slate-900">Acme Corporation</p>
                    <p className="text-slate-600">123 Business Ave</p>
                    <p className="text-slate-600">New York, NY 10001</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-500 uppercase font-semibold mb-1">Invoice Date</p>
                    <p className="text-slate-900">{new Date().toLocaleDateString()}</p>
                    <p className="text-xs text-slate-500 uppercase font-semibold mt-2 mb-1">Due Date</p>
                    <p className="text-slate-900">{new Date(Date.now() + 30*24*60*60*1000).toLocaleDateString()}</p>
                  </div>
                </div>

                <div className="border-t-2 border-amber-200 pt-4 mt-4">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-stone-200">
                        <th className="text-left py-2 text-slate-600 font-semibold">Description</th>
                        <th className="text-right py-2 text-slate-600 font-semibold">Qty</th>
                        <th className="text-right py-2 text-slate-600 font-semibold">Rate</th>
                        <th className="text-right py-2 text-slate-600 font-semibold">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="text-slate-700">
                      <tr className="border-b border-stone-100">
                        <td className="py-3">Website Design & Mockups</td>
                        <td className="text-right">1</td>
                        <td className="text-right">$4,500</td>
                        <td className="text-right font-semibold">$4,500</td>
                      </tr>
                      <tr className="border-b border-stone-100">
                        <td className="py-3">Frontend Development</td>
                        <td className="text-right">1</td>
                        <td className="text-right">$5,000</td>
                        <td className="text-right font-semibold">$5,000</td>
                      </tr>
                      <tr className="border-b border-stone-100">
                        <td className="py-3">Backend Integration</td>
                        <td className="text-right">1</td>
                        <td className="text-right">$3,500</td>
                        <td className="text-right font-semibold">$3,500</td>
                      </tr>
                      <tr className="border-b border-stone-100">
                        <td className="py-3">SEO Optimization</td>
                        <td className="text-right">1</td>
                        <td className="text-right">$1,500</td>
                        <td className="text-right font-semibold">$1,500</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="bg-amber-50 -mx-6 px-6 py-4 mt-4 border-t-2 border-amber-200">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-700 font-semibold">Subtotal</span>
                    <span className="text-slate-900 font-semibold">$14,500</span>
                  </div>
                  <div className="flex justify-between items-center mt-2 pt-2 border-t border-amber-200">
                    <span className="text-lg font-bold text-amber-900">TOTAL DUE</span>
                    <span className="text-2xl font-bold text-amber-900">$14,500</span>
                  </div>
                </div>

                <div className="text-xs text-slate-500 mt-4 pt-4 border-t">
                  <p className="font-semibold mb-1">Payment Terms: Net 30 days</p>
                  <p>Please make payment via bank transfer or check. Thank you for your business!</p>
                </div>
              </div>
            </div>
          </div>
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
            <div className="flex items-center gap-6 text-sm text-slate-600">
              <a href="/sitemap.xml" target="_blank" rel="noopener noreferrer" className="hover:text-amber-800 transition-colors">
                Sitemap
              </a>
              <span>© 2025 Worthy & Co. All rights reserved.</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
