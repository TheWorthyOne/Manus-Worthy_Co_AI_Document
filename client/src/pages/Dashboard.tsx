import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { FileText, FileCheck, Receipt, PenTool, Crown, ArrowRight, Users, Lock, Settings, LogOut, ChevronDown } from "lucide-react";
import { getLoginUrl } from "@/const";
import { Link, Redirect } from "wouter";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function Dashboard() {
  const { user, isAuthenticated, loading, logout } = useAuth();
  const { data: subscription, isLoading: subLoading } = trpc.subscription.getStatus.useQuery();
  const createCheckout = trpc.stripe.createCheckoutSession.useMutation();

  if (loading || subLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-800"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    window.location.href = getLoginUrl();
    return null;
  }

  const handleUpgrade = async () => {
    try {
      const result = await createCheckout.mutateAsync({ productKey: "PRO_MONTHLY" });
      if (result.url) {
        window.open(result.url, '_blank');
      }
      toast.success("Redirecting to checkout...");
    } catch (error: any) {
      toast.error(error.message || "Failed to create checkout session");
    }
  };

  const usagePercentage = subscription?.limit === -1 ? 0 : ((subscription?.documentsThisMonth || 0) / (subscription?.limit || 3)) * 100;
  const isPro = subscription?.tier === 'pro';

  return (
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
            <Link href="/clients">
              <Button variant="ghost" className="text-amber-800 hover:text-amber-900 hover:bg-amber-50">
                <Users className="w-4 h-4 mr-2" />
                Clients
              </Button>
            </Link>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="text-slate-600 hover:bg-amber-50">
                  Welcome, {user?.name || user?.email}
                  <ChevronDown className="ml-2 h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <Link href="/account">
                  <DropdownMenuItem className="cursor-pointer">
                    <Settings className="mr-2 h-4 w-4" />
                    <span>Account Settings</span>
                  </DropdownMenuItem>
                </Link>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={logout}
                  className="cursor-pointer text-destructive focus:text-destructive"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Sign Out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Usage & Upgrade Banner */}
        <div className="mb-8">
          {isPro ? (
            <Card className="border-2 border-amber-200 bg-gradient-to-r from-amber-50 to-stone-50">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Crown className="h-6 w-6 text-amber-800" />
                    <div>
                      <CardTitle>Pro Plan</CardTitle>
                      <CardDescription>Unlimited document generation</CardDescription>
                    </div>
                  </div>
                  <Badge variant="secondary" className="bg-amber-800 text-white">
                    Active
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-slate-600">
                  You've generated <strong>{subscription?.documentsThisMonth || 0}</strong> documents this month.
                </p>
              </CardContent>
            </Card>
          ) : (
            <Card className="border-2 border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Free Plan</CardTitle>
                    <CardDescription>
                      {subscription?.documentsThisMonth || 0} of {subscription?.limit || 3} documents used this month
                    </CardDescription>
                  </div>
                  <Button onClick={handleUpgrade} disabled={createCheckout.isPending}>
                    <Crown className="mr-2 h-4 w-4" />
                    Upgrade to Pro
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <Progress value={usagePercentage} className="h-2" />
                <p className="text-sm text-slate-600">
                  Upgrade to Pro for unlimited generations, premium templates, and unwatermarked exports.
                </p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Main Content */}
        <Tabs defaultValue="generate" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="generate">Generate Document</TabsTrigger>
            <TabsTrigger value="history">Document History</TabsTrigger>
          </TabsList>

          <TabsContent value="generate" className="space-y-6">
            <div className="grid md:grid-cols-3 gap-6">
              <Link href="/generate/proposal">
                <Card className="border-2 hover:border-amber-700 transition-all cursor-pointer hover:shadow-lg">
                  <CardHeader>
                    <div className="h-12 w-12 rounded-lg bg-amber-100 flex items-center justify-center mb-4">
                      <FileText className="h-6 w-6 text-amber-800" />
                    </div>
                    <CardTitle>Create Proposal</CardTitle>
                    <CardDescription>
                      Generate a persuasive project proposal with AI
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button variant="ghost" className="w-full justify-between">
                      Get Started
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </CardContent>
                </Card>
              </Link>

              <Link href="/generate/contract">
                <Card className="border-2 hover:border-stone-600 transition-all cursor-pointer hover:shadow-lg">
                  <CardHeader>
                    <div className="h-12 w-12 rounded-lg bg-stone-100 flex items-center justify-center mb-4">
                      <FileCheck className="h-6 w-6 text-stone-700" />
                    </div>
                    <CardTitle>Create Contract</CardTitle>
                    <CardDescription>
                      Generate a legally-sound service agreement
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button variant="ghost" className="w-full justify-between">
                      Get Started
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </CardContent>
                </Card>
              </Link>

              <Link href="/generate/invoice">
                <Card className="border-2 hover:border-amber-700 transition-all cursor-pointer hover:shadow-lg">
                  <CardHeader>
                    <div className="h-12 w-12 rounded-lg bg-amber-50 flex items-center justify-center mb-4">
                      <Receipt className="h-6 w-6 text-amber-700" />
                    </div>
                    <CardTitle>Create Invoice</CardTitle>
                    <CardDescription>
                      Generate a professional itemized invoice
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button variant="ghost" className="w-full justify-between">
                      Get Started
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </CardContent>
                </Card>
              </Link>

              <Link href="/generate/nda">
                <Card className="border-2 hover:border-stone-600 transition-all cursor-pointer hover:shadow-lg relative">
                  {!isPro && (
                    <Badge className="absolute top-3 right-3 bg-amber-800 text-white">
                      <Crown className="h-3 w-3 mr-1" />
                      Pro
                    </Badge>
                  )}
                  <CardHeader>
                    <div className="h-12 w-12 rounded-lg bg-stone-100 flex items-center justify-center mb-4">
                      <FileCheck className="h-6 w-6 text-stone-700" />
                    </div>
                    <CardTitle className="flex items-center gap-2">
                      Create NDA
                      {!isPro && <Lock className="h-4 w-4 text-amber-800" />}
                    </CardTitle>
                    <CardDescription>
                      Generate a comprehensive non-disclosure agreement
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button variant="ghost" className="w-full justify-between">
                      {isPro ? "Get Started" : "Upgrade to Access"}
                      {isPro ? <ArrowRight className="h-4 w-4" /> : <Crown className="h-4 w-4" />}
                    </Button>
                  </CardContent>
                </Card>
              </Link>

              <Link href="/generate/sow">
                <Card className="border-2 hover:border-amber-700 transition-all cursor-pointer hover:shadow-lg relative">
                  {!isPro && (
                    <Badge className="absolute top-3 right-3 bg-amber-800 text-white">
                      <Crown className="h-3 w-3 mr-1" />
                      Pro
                    </Badge>
                  )}
                  <CardHeader>
                    <div className="h-12 w-12 rounded-lg bg-amber-100 flex items-center justify-center mb-4">
                      <FileText className="h-6 w-6 text-amber-800" />
                    </div>
                    <CardTitle className="flex items-center gap-2">
                      Create Statement of Work
                      {!isPro && <Lock className="h-4 w-4 text-amber-800" />}
                    </CardTitle>
                    <CardDescription>
                      Generate a detailed project statement of work
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button variant="ghost" className="w-full justify-between">
                      {isPro ? "Get Started" : "Upgrade to Access"}
                      {isPro ? <ArrowRight className="h-4 w-4" /> : <Crown className="h-4 w-4" />}
                    </Button>
                  </CardContent>
                </Card>
              </Link>

              <Link href="/generate/receipt">
                <Card className="border-2 hover:border-amber-700 transition-all cursor-pointer hover:shadow-lg relative">
                  {!isPro && (
                    <Badge className="absolute top-3 right-3 bg-amber-800 text-white">
                      <Crown className="h-3 w-3 mr-1" />
                      Pro
                    </Badge>
                  )}
                  <CardHeader>
                    <div className="h-12 w-12 rounded-lg bg-amber-50 flex items-center justify-center mb-4">
                      <Receipt className="h-6 w-6 text-amber-700" />
                    </div>
                    <CardTitle className="flex items-center gap-2">
                      Create Receipt
                      {!isPro && <Lock className="h-4 w-4 text-amber-800" />}
                    </CardTitle>
                    <CardDescription>
                      Generate a professional payment receipt
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button variant="ghost" className="w-full justify-between">
                      {isPro ? "Get Started" : "Upgrade to Access"}
                      {isPro ? <ArrowRight className="h-4 w-4" /> : <Crown className="h-4 w-4" />}
                    </Button>
                  </CardContent>
                </Card>
              </Link>

              {/* Bulk Generation Card - Pro Feature */}
              <Link href="/bulk-generation">
                <Card className="border-2 border-dashed hover:border-amber-800 transition-all cursor-pointer hover:shadow-lg relative bg-gradient-to-br from-amber-50 to-amber-100">
                  <Badge className="absolute top-3 right-3 bg-amber-800 text-white">
                    <Crown className="h-3 w-3 mr-1" />
                    Pro
                  </Badge>
                  <CardHeader>
                    <div className="h-12 w-12 rounded-lg bg-amber-200 flex items-center justify-center mb-4">
                      <FileText className="h-6 w-6 text-amber-900" />
                    </div>
                    <CardTitle className="flex items-center gap-2">
                      Bulk Generation
                      {!isPro && <Lock className="h-4 w-4 text-amber-800" />}
                    </CardTitle>
                    <CardDescription>
                      Generate multiple documents at once from CSV
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button variant="ghost" className="w-full justify-between bg-white/50 hover:bg-white">
                      {isPro ? "Get Started" : "Upgrade to Access"}
                      {isPro ? <ArrowRight className="h-4 w-4" /> : <Crown className="h-4 w-4" />}
                    </Button>
                  </CardContent>
                </Card>
              </Link>

              {/* Templates Card - Pro Feature */}
              <Link href="/templates">
                <Card className="border-2 border-dashed hover:border-amber-800 transition-all cursor-pointer hover:shadow-lg relative bg-gradient-to-br from-purple-50 to-purple-100">
                  <Badge className="absolute top-3 right-3 bg-purple-800 text-white">
                    <Crown className="h-3 w-3 mr-1" />
                    Pro
                  </Badge>
                  <CardHeader>
                    <div className="h-12 w-12 rounded-lg bg-purple-200 flex items-center justify-center mb-4">
                      <FileText className="h-6 w-6 text-purple-900" />
                    </div>
                    <CardTitle className="flex items-center gap-2">
                      My Templates
                      {!isPro && <Lock className="h-4 w-4 text-purple-800" />}
                    </CardTitle>
                    <CardDescription>
                      Save and reuse your favorite document configurations
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button variant="ghost" className="w-full justify-between bg-white/50 hover:bg-white">
                      {isPro ? "View Templates" : "Upgrade to Access"}
                      {isPro ? <ArrowRight className="h-4 w-4" /> : <Crown className="h-4 w-4" />}
                    </Button>
                  </CardContent>
                </Card>
              </Link>

              {/* My Documents Card */}
              <Link href="/my-documents">
                <Card className="border-2 hover:border-amber-600 transition-all cursor-pointer hover:shadow-lg bg-gradient-to-br from-blue-50 to-blue-100">
                  <CardHeader>
                    <div className="h-12 w-12 rounded-lg bg-blue-200 flex items-center justify-center mb-4">
                      <FileText className="h-6 w-6 text-blue-900" />
                    </div>
                    <CardTitle className="flex items-center gap-2">
                      My Documents
                    </CardTitle>
                    <CardDescription>
                      View, download, and share all your generated documents
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button variant="ghost" className="w-full justify-between bg-white/50 hover:bg-white">
                      View All Documents
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </CardContent>
                </Card>
              </Link>
            </div>
          </TabsContent>

          <TabsContent value="history">
            <Card>
              <CardHeader>
                <CardTitle>Document History</CardTitle>
                <CardDescription>View and manage your generated documents</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-center text-slate-500 py-12">
                  Your document history will appear here after you generate your first document.
                </p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
