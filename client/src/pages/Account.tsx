import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

import { Link } from "wouter";
import { ArrowLeft, CreditCard, User, Shield, Calendar, FileText, TrendingUp, BarChart3 } from "lucide-react";
import { Progress } from "@/components/ui/progress";

export default function Account() {
  const { user } = useAuth();

  // Get subscription data
  const { data: subscription, isLoading: subLoading } = trpc.subscription.getStatus.useQuery();
  
  // Get document history
  const { data: documents, isLoading: docsLoading } = trpc.documents.list.useQuery();

  // Get portal session mutation
  const portalMutation = trpc.stripe.getPortalSession.useMutation({
    onSuccess: (data) => {
      // Redirect to Stripe billing portal
      window.location.href = data.url;
    },
    onError: (error) => {
      alert(error.message || "Failed to open billing portal");
    },
  });

  const handleManageBilling = () => {
    portalMutation.mutate();
  };

  if (!user) {
    return (
      <div className="container max-w-4xl py-8">
        <p>Please sign in to view your account.</p>
      </div>
    );
  }

  const isPro = subscription?.tier === "pro" && subscription?.status === "active";

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 via-stone-50 to-neutral-50">
      {/* Header */}
      <div className="border-b bg-white/80 backdrop-blur-sm">
        <div className="container max-w-4xl py-4">
          <Link href="/dashboard">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Dashboard
            </Button>
          </Link>
        </div>
      </div>

      <div className="container max-w-4xl py-8 space-y-8">
        {/* Page Header */}
        <div>
          <h1 className="text-3xl font-bold text-stone-900">Account Settings</h1>
          <p className="text-stone-600 mt-2">Manage your account and subscription</p>
        </div>

        {/* Account Information */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <User className="h-5 w-5 text-amber-600" />
              <CardTitle>Account Information</CardTitle>
            </div>
            <CardDescription>Your personal details</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium text-stone-700">Name</label>
              <p className="text-stone-900 mt-1">{user.name || "Not set"}</p>
            </div>
            <Separator />
            <div>
              <label className="text-sm font-medium text-stone-700">Email</label>
              <p className="text-stone-900 mt-1">{user.email || "Not set"}</p>
            </div>
          </CardContent>
        </Card>

        {/* Subscription Information */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-amber-600" />
              <CardTitle>Subscription</CardTitle>
            </div>
            <CardDescription>Manage your subscription and billing</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {subLoading ? (
              <p className="text-stone-600">Loading subscription details...</p>
            ) : subscription ? (
              <>
                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-sm font-medium text-stone-700">Current Plan</label>
                    <div className="flex items-center gap-2 mt-1">
                      <p className="text-2xl font-bold text-stone-900 capitalize">{subscription.tier}</p>
                      {isPro && (
                        <Badge className="bg-amber-600 hover:bg-amber-700">
                          Active
                        </Badge>
                      )}
                      {!isPro && (
                        <Badge variant="outline">
                          Free
                        </Badge>
                      )}
                    </div>
                  </div>
                  {!isPro && (
                    <Link href="/dashboard">
                      <Button className="bg-amber-800 hover:bg-amber-900">
                        Upgrade to Pro
                      </Button>
                    </Link>
                  )}
                </div>

                <Separator />

                {isPro && subscription.currentPeriodEnd && (
                  <div className="flex items-start gap-2">
                    <Calendar className="h-5 w-5 text-stone-600 mt-0.5" />
                    <div>
                      <label className="text-sm font-medium text-stone-700">Billing Period</label>
                      <p className="text-stone-900 mt-1">
                        Renews on {new Date(subscription.currentPeriodEnd).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </p>
                      {subscription.cancelAtPeriodEnd && (
                        <p className="text-amber-600 text-sm mt-1">
                          Your subscription will be canceled at the end of this period
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {isPro && (
                  <>
                    <Separator />
                    <div>
                      <Button
                        onClick={handleManageBilling}
                        disabled={portalMutation.isPending}
                        variant="outline"
                        className="w-full sm:w-auto"
                      >
                        <Shield className="mr-2 h-4 w-4" />
                        {portalMutation.isPending ? "Loading..." : "Manage Billing & Subscription"}
                      </Button>
                      <p className="text-sm text-stone-600 mt-2">
                        Update payment method, view invoices, or cancel your subscription
                      </p>
                    </div>
                  </>
                )}

                {!isPro && (
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                    <h3 className="font-semibold text-stone-900 mb-2">Upgrade to Pro</h3>
                    <ul className="text-sm text-stone-700 space-y-1 mb-4">
                      <li>✓ Unlimited document generation</li>
                      <li>✓ All document types (NDA, SOW, Receipt)</li>
                      <li>✓ Bulk generation via CSV</li>
                      <li>✓ Save and reuse templates</li>
                      <li>✓ Unwatermarked exports</li>
                    </ul>
                    <Link href="/dashboard">
                      <Button className="bg-amber-800 hover:bg-amber-900 w-full">
                        Upgrade Now - $29/month
                      </Button>
                    </Link>
                  </div>
                )}
              </>
            ) : (
              <p className="text-stone-600">No subscription found</p>
            )}
          </CardContent>
        </Card>

        {/* Usage Dashboard */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-amber-600" />
              <CardTitle>Usage Dashboard</CardTitle>
            </div>
            <CardDescription>Your document generation activity</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {docsLoading ? (
              <p className="text-stone-600">Loading usage data...</p>
            ) : (
              <>
                {/* Monthly Usage */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-sm font-medium text-stone-700">Documents This Month</label>
                    <span className="text-2xl font-bold text-stone-900">
                      {subscription?.documentsThisMonth || 0}
                      {subscription?.limit !== -1 && (
                        <span className="text-sm font-normal text-stone-600"> / {subscription?.limit || 3}</span>
                      )}
                    </span>
                  </div>
                  {subscription?.limit !== -1 && (
                    <Progress 
                      value={((subscription?.documentsThisMonth || 0) / (subscription?.limit || 3)) * 100} 
                      className="h-2"
                    />
                  )}
                  {isPro && (
                    <p className="text-sm text-stone-600 mt-2">✓ Unlimited generation available</p>
                  )}
                </div>

                <Separator />

                {/* Total Documents */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-stone-50 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <FileText className="h-4 w-4 text-amber-600" />
                      <span className="text-sm font-medium text-stone-700">Total Documents</span>
                    </div>
                    <p className="text-3xl font-bold text-stone-900">{documents?.length || 0}</p>
                  </div>

                  <div className="bg-stone-50 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <TrendingUp className="h-4 w-4 text-amber-600" />
                      <span className="text-sm font-medium text-stone-700">This Month</span>
                    </div>
                    <p className="text-3xl font-bold text-stone-900">{subscription?.documentsThisMonth || 0}</p>
                  </div>

                  <div className="bg-stone-50 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <FileText className="h-4 w-4 text-amber-600" />
                      <span className="text-sm font-medium text-stone-700">Remaining</span>
                    </div>
                    <p className="text-3xl font-bold text-stone-900">
                      {isPro ? '∞' : Math.max(0, (subscription?.limit || 3) - (subscription?.documentsThisMonth || 0))}
                    </p>
                  </div>
                </div>

                <Separator />

                {/* Document Types Breakdown */}
                <div>
                  <h3 className="text-sm font-medium text-stone-700 mb-3">Most Used Document Types</h3>
                  {documents && documents.length > 0 ? (
                    <div className="space-y-2">
                      {(() => {
                        // Count document types
                        const typeCounts = documents.reduce((acc: Record<string, number>, doc: any) => {
                          acc[doc.type] = (acc[doc.type] || 0) + 1;
                          return acc;
                        }, {});
                        
                        // Sort by count and get top 5
                        const sortedTypes = Object.entries(typeCounts)
                          .sort(([, a], [, b]) => (b as number) - (a as number))
                          .slice(0, 5);
                        
                        const maxCount = sortedTypes[0]?.[1] || 1;
                        
                        return sortedTypes.map(([type, count]) => (
                          <div key={type}>
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-sm text-stone-700 capitalize">{type}</span>
                              <span className="text-sm font-medium text-stone-900">{count}</span>
                            </div>
                            <Progress value={((count as number) / maxCount) * 100} className="h-1.5" />
                          </div>
                        ));
                      })()}
                    </div>
                  ) : (
                    <p className="text-sm text-stone-600">No documents generated yet</p>
                  )}
                </div>

                {/* Recent Activity */}
                <Separator />
                <div>
                  <h3 className="text-sm font-medium text-stone-700 mb-3">Recent Documents</h3>
                  {documents && documents.length > 0 ? (
                    <div className="space-y-2">
                      {documents.slice(0, 5).map((doc: any) => (
                        <div key={doc.id} className="flex items-center justify-between py-2 border-b border-stone-100 last:border-0">
                          <div>
                            <p className="text-sm font-medium text-stone-900">{doc.title}</p>
                            <p className="text-xs text-stone-600 capitalize">{doc.type}</p>
                          </div>
                          <span className="text-xs text-stone-500">
                            {new Date(doc.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-stone-600">No documents yet. Start creating!</p>
                  )}
                  {documents && documents.length > 5 && (
                    <Link href="/my-documents">
                      <Button variant="outline" size="sm" className="w-full mt-3">
                        View All Documents
                      </Button>
                    </Link>
                  )}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
