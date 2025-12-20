import { useEffect } from "react";
import { useLocation } from "wouter";
import { Analytics as VercelAnalytics } from "@vercel/analytics/react";
import { initGA, trackPageView } from "@/lib/analytics";

export default function Analytics() {
  const [location] = useLocation();

  // Initialize GA on mount
  useEffect(() => {
    initGA();
  }, []);

  // Track page views on route changes
  useEffect(() => {
    trackPageView(location);
  }, [location]);

  return <VercelAnalytics />; // Vercel Web Analytics component
}
