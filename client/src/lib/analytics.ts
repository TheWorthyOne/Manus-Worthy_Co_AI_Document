import ReactGA from "react-ga4";

// Initialize Google Analytics
let isInitialized = false;

export const initGA = () => {
  const measurementId = import.meta.env.VITE_GA_MEASUREMENT_ID;
  
  if (!measurementId) {
    console.warn("Google Analytics Measurement ID not found. Analytics tracking is disabled.");
    return;
  }

  if (isInitialized) {
    return;
  }

  try {
    ReactGA.initialize(measurementId, {
      gaOptions: {
        siteSpeedSampleRate: 100,
      },
    });
    isInitialized = true;
    console.log("Google Analytics initialized successfully");
  } catch (error) {
    console.error("Failed to initialize Google Analytics:", error);
  }
};

// Track page views
export const trackPageView = (path: string, title?: string) => {
  if (!isInitialized) return;

  try {
    ReactGA.send({
      hitType: "pageview",
      page: path,
      title: title || document.title,
    });
  } catch (error) {
    console.error("Failed to track page view:", error);
  }
};

// Track custom events
export const trackEvent = (
  category: string,
  action: string,
  label?: string,
  value?: number
) => {
  if (!isInitialized) return;

  try {
    ReactGA.event({
      category,
      action,
      label,
      value,
    });
  } catch (error) {
    console.error("Failed to track event:", error);
  }
};

// Track blog article views with metadata
export const trackBlogView = (articleSlug: string, articleTitle: string, category: string) => {
  trackEvent("Blog", "View Article", articleTitle);
  trackEvent("Blog Category", category, articleSlug);
};

// Track conversion events
export const trackSignUp = (method: string = "email") => {
  trackEvent("Conversion", "Sign Up", method);
};

export const trackDocumentGeneration = (documentType: string) => {
  trackEvent("Conversion", "Generate Document", documentType);
};

export const trackUpgradeToPro = (source: string = "unknown") => {
  trackEvent("Conversion", "Upgrade to Pro", source);
};

export const trackBulkGeneration = (documentType: string, count: number) => {
  trackEvent("Conversion", "Bulk Generation", documentType, count);
};

// Track outbound link clicks
export const trackOutboundLink = (url: string, label?: string) => {
  trackEvent("Outbound Link", "Click", label || url);
};

// Track CTA button clicks
export const trackCTA = (location: string, ctaText: string) => {
  trackEvent("CTA", "Click", `${location} - ${ctaText}`);
};

// Track pricing view
export const trackPricingView = () => {
  trackEvent("Engagement", "View Pricing");
};

// Track feature interaction
export const trackFeatureInteraction = (featureName: string, action: string) => {
  trackEvent("Feature", action, featureName);
};
