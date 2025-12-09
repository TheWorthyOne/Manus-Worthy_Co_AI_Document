import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Mail, CheckCircle2, Loader2 } from "lucide-react";
// Using browser alert for simplicity - can be replaced with toast library later

interface NewsletterSubscribeProps {
  source?: string;
  variant?: "default" | "compact" | "inline";
  title?: string;
  description?: string;
}

export function NewsletterSubscribe({
  source = "blog",
  variant = "default",
  title = "Get Weekly Freelance Tips",
  description = "Join thousands of freelancers getting expert tips on proposals, contracts, and growing their business. Delivered every Monday.",
}: NewsletterSubscribeProps) {
  const [email, setEmail] = useState("");
  const [isSubscribed, setIsSubscribed] = useState(false);


  const subscribeMutation = trpc.newsletter.subscribe.useMutation({
    onSuccess: (data) => {
      setIsSubscribed(true);
      setEmail("");
      // Show success message
      alert(data.message);
    },
    onError: (error) => {
      // Show error message
      alert(error.message || "Subscription failed. Please try again later.");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    subscribeMutation.mutate({ email, source });
  };

  if (isSubscribed) {
    return (
      <Card className="p-6 bg-gradient-to-br from-amber-50 to-orange-50 border-amber-200">
        <div className="flex items-center gap-3 text-amber-900">
          <CheckCircle2 className="h-6 w-6 flex-shrink-0" />
          <div>
            <p className="font-semibold">You're subscribed!</p>
            <p className="text-sm text-amber-700">
              Check your inbox for a welcome email.
            </p>
          </div>
        </div>
      </Card>
    );
  }

  if (variant === "inline") {
    return (
      <form onSubmit={handleSubmit} className="flex gap-2 max-w-md">
        <Input
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="flex-1"
          disabled={subscribeMutation.isPending}
        />
        <Button
          type="submit"
          disabled={subscribeMutation.isPending}
          className="bg-amber-600 hover:bg-amber-700"
        >
          {subscribeMutation.isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            "Subscribe"
          )}
        </Button>
      </form>
    );
  }

  if (variant === "compact") {
    return (
      <Card className="p-4 bg-gradient-to-br from-amber-50 to-orange-50 border-amber-200">
        <div className="flex items-start gap-3">
          <Mail className="h-5 w-5 text-amber-600 flex-shrink-0 mt-1" />
          <div className="flex-1 space-y-2">
            <div>
              <p className="font-semibold text-sm text-gray-900">{title}</p>
              <p className="text-xs text-gray-600 mt-0.5">{description}</p>
            </div>
            <form onSubmit={handleSubmit} className="flex gap-2">
              <Input
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="flex-1 h-9 text-sm"
                disabled={subscribeMutation.isPending}
              />
              <Button
                type="submit"
                size="sm"
                disabled={subscribeMutation.isPending}
                className="bg-amber-600 hover:bg-amber-700 h-9"
              >
                {subscribeMutation.isPending ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : (
                  "Subscribe"
                )}
              </Button>
            </form>
          </div>
        </div>
      </Card>
    );
  }

  // Default variant
  return (
    <Card className="p-8 bg-gradient-to-br from-amber-50 to-orange-50 border-amber-200">
      <div className="max-w-2xl mx-auto text-center space-y-4">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-amber-100">
          <Mail className="h-6 w-6 text-amber-600" />
        </div>
        <div>
          <h3 className="text-2xl font-bold text-gray-900">{title}</h3>
          <p className="text-gray-600 mt-2">{description}</p>
        </div>
        <form onSubmit={handleSubmit} className="flex gap-3 max-w-md mx-auto">
          <Input
            type="email"
            placeholder="Enter your email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="flex-1"
            disabled={subscribeMutation.isPending}
          />
          <Button
            type="submit"
            disabled={subscribeMutation.isPending}
            className="bg-amber-600 hover:bg-amber-700 px-6"
          >
            {subscribeMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              "Subscribe"
            )}
          </Button>
        </form>
        <p className="text-xs text-gray-500">
          No spam. Unsubscribe anytime. We respect your privacy.
        </p>
      </div>
    </Card>
  );
}
