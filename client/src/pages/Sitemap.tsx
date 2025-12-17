import { Link } from "wouter";
import { FileText, BookOpen, Lightbulb, Home, DollarSign, Users } from "lucide-react";

export default function Sitemap() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 to-white">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/">
            <div className="flex items-center gap-2 cursor-pointer">
              <svg className="h-8 w-8 text-amber-800" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 19l7-7 3 3-7 7-3-3z" />
                <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
                <path d="M2 2l7.586 7.586" />
              </svg>
              <span className="text-2xl font-brand font-bold text-amber-900">Worthy & Co.</span>
            </div>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4">
            Sitemap
          </h1>
          <p className="text-lg text-slate-600 mb-12">
            Navigate through all pages and resources on Worthy & Co.
          </p>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Main Pages */}
            <div className="bg-white rounded-lg border border-slate-200 p-6">
              <div className="flex items-center gap-2 mb-4">
                <Home className="h-5 w-5 text-amber-800" />
                <h2 className="text-xl font-semibold text-slate-900">Main Pages</h2>
              </div>
              <ul className="space-y-3">
                <li>
                  <Link href="/">
                    <a className="text-amber-800 hover:text-amber-900 hover:underline">
                      Home
                    </a>
                  </Link>
                </li>
                <li>
                  <Link href="/dashboard">
                    <a className="text-amber-800 hover:text-amber-900 hover:underline">
                      Dashboard
                    </a>
                  </Link>
                </li>
                <li>
                  <Link href="/account">
                    <a className="text-amber-800 hover:text-amber-900 hover:underline">
                      Account Settings
                    </a>
                  </Link>
                </li>
              </ul>
            </div>

            {/* Document Types */}
            <div className="bg-white rounded-lg border border-slate-200 p-6">
              <div className="flex items-center gap-2 mb-4">
                <FileText className="h-5 w-5 text-amber-800" />
                <h2 className="text-xl font-semibold text-slate-900">Document Types</h2>
              </div>
              <ul className="space-y-3">
                <li className="text-slate-700">Proposals</li>
                <li className="text-slate-700">Contracts</li>
                <li className="text-slate-700">Invoices</li>
                <li className="text-slate-700">NDAs <span className="text-xs text-amber-800">(Pro)</span></li>
                <li className="text-slate-700">Statements of Work <span className="text-xs text-amber-800">(Pro)</span></li>
                <li className="text-slate-700">Receipts <span className="text-xs text-amber-800">(Pro)</span></li>
              </ul>
            </div>

            {/* Blog Posts */}
            <div className="bg-white rounded-lg border border-slate-200 p-6">
              <div className="flex items-center gap-2 mb-4">
                <BookOpen className="h-5 w-5 text-amber-800" />
                <h2 className="text-xl font-semibold text-slate-900">Blog</h2>
              </div>
              <ul className="space-y-3">
                <li>
                  <Link href="/blog">
                    <a className="text-amber-800 hover:text-amber-900 hover:underline">
                      All Blog Posts
                    </a>
                  </Link>
                </li>
                <li>
                  <Link href="/blog/ultimate-guide-freelance-contracts">
                    <a className="text-amber-800 hover:text-amber-900 hover:underline text-sm">
                      The Ultimate Guide to Freelance Contracts
                    </a>
                  </Link>
                </li>
                <li>
                  <Link href="/blog/write-winning-freelance-proposals-2025">
                    <a className="text-amber-800 hover:text-amber-900 hover:underline text-sm">
                      How to Write Winning Freelance Proposals
                    </a>
                  </Link>
                </li>
                <li>
                  <Link href="/blog/freelance-invoicing-get-paid-faster">
                    <a className="text-amber-800 hover:text-amber-900 hover:underline text-sm">
                      Freelance Invoicing 101
                    </a>
                  </Link>
                </li>
                <li>
                  <Link href="/blog/invoice-best-practices-freelancers">
                    <a className="text-amber-800 hover:text-amber-900 hover:underline text-sm">
                      Invoice Best Practices for Freelancers
                    </a>
                  </Link>
                </li>
                <li>
                  <Link href="/blog/red-flags-client-contracts">
                    <a className="text-amber-800 hover:text-amber-900 hover:underline text-sm">
                      5 Red Flags in Client Contracts
                    </a>
                  </Link>
                </li>
                <li>
                  <Link href="/blog/freelance-contract-writing-guide">
                    <a className="text-amber-800 hover:text-amber-900 hover:underline text-sm">
                      How to Write Contracts That Protect Your Business
                    </a>
                  </Link>
                </li>
                <li>
                  <Link href="/blog/proposal-writing-tips-2025">
                    <a className="text-amber-800 hover:text-amber-900 hover:underline text-sm">
                      10 Proposal Writing Tips That Win More Clients
                    </a>
                  </Link>
                </li>
              </ul>
            </div>

            {/* Resources */}
            <div className="bg-white rounded-lg border border-slate-200 p-6">
              <div className="flex items-center gap-2 mb-4">
                <Lightbulb className="h-5 w-5 text-amber-800" />
                <h2 className="text-xl font-semibold text-slate-900">Resources</h2>
              </div>
              <ul className="space-y-3">
                <li>
                  <Link href="/resources">
                    <a className="text-amber-800 hover:text-amber-900 hover:underline">
                      All Marketing Resources
                    </a>
                  </Link>
                </li>
                <li>
                  <Link href="/resources/seo-basics">
                    <a className="text-amber-800 hover:text-amber-900 hover:underline text-sm">
                      SEO Basics for Freelancers
                    </a>
                  </Link>
                </li>
                <li>
                  <Link href="/resources/content-marketing">
                    <a className="text-amber-800 hover:text-amber-900 hover:underline text-sm">
                      Content Marketing Strategy
                    </a>
                  </Link>
                </li>
                <li>
                  <Link href="/resources/email-marketing">
                    <a className="text-amber-800 hover:text-amber-900 hover:underline text-sm">
                      Email Marketing for Freelancers
                    </a>
                  </Link>
                </li>
                <li>
                  <Link href="/resources/social-media">
                    <a className="text-amber-800 hover:text-amber-900 hover:underline text-sm">
                      Social Media Marketing Channels
                    </a>
                  </Link>
                </li>
                <li>
                  <Link href="/resources/conversion-optimization">
                    <a className="text-amber-800 hover:text-amber-900 hover:underline text-sm">
                      Conversion Optimization Tips
                    </a>
                  </Link>
                </li>
              </ul>
            </div>

            {/* Pricing & Account */}
            <div className="bg-white rounded-lg border border-slate-200 p-6">
              <div className="flex items-center gap-2 mb-4">
                <DollarSign className="h-5 w-5 text-amber-800" />
                <h2 className="text-xl font-semibold text-slate-900">Pricing & Plans</h2>
              </div>
              <ul className="space-y-3">
                <li className="text-slate-700">Free Plan - 3 document types</li>
                <li className="text-slate-700">Pro Plan ($29/month) - All features</li>
              </ul>
            </div>

            {/* Legal & Support */}
            <div className="bg-white rounded-lg border border-slate-200 p-6">
              <div className="flex items-center gap-2 mb-4">
                <Users className="h-5 w-5 text-amber-800" />
                <h2 className="text-xl font-semibold text-slate-900">Legal & Support</h2>
              </div>
              <ul className="space-y-3">
                <li>
                  <a href="/sitemap.xml" target="_blank" rel="noopener noreferrer" className="text-amber-800 hover:text-amber-900 hover:underline">
                    XML Sitemap (for search engines)
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t bg-white/80 backdrop-blur-sm mt-20">
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <svg className="h-5 w-5 text-amber-800" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 19l7-7 3 3-7 7-3-3z" />
                <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
                <path d="M2 2l7.586 7.586" />
              </svg>
              <span className="font-brand font-semibold text-amber-900">Worthy & Co.</span>
            </div>
            <div className="flex items-center gap-6 text-sm text-slate-600">
              <Link href="/sitemap">
                <a className="hover:text-amber-800 transition-colors">
                  Sitemap
                </a>
              </Link>
              <a href="/sitemap.xml" target="_blank" rel="noopener noreferrer" className="hover:text-amber-800 transition-colors">
                XML Sitemap
              </a>
              <span>© 2025 Worthy & Co. All rights reserved.</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
