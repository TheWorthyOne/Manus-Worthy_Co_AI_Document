# Vercel Web Analytics Setup Guide

This guide will help you get started with using Vercel Web Analytics on this project, showing you how to enable it, add the package to your project, deploy your app to Vercel, and view your data in the dashboard.

## Prerequisites

- A Vercel account. If you don't have one, you can [sign up for free](https://vercel.com/signup).
- A Vercel project. If you don't have one, you can [create a new project](https://vercel.com/new).
- The Vercel CLI installed. If you don't have it, you can install it using the following command:

```bash
pnpm add vercel
```

Or using other package managers:
```bash
# npm
npm install vercel

# yarn
yarn add vercel

# bun
bun add vercel
```

## Getting Started

### Step 1: Enable Web Analytics in Vercel Dashboard

1. Go to the [Vercel dashboard](https://vercel.com/dashboard)
2. Select your project
3. Click the **Analytics** tab
4. Click **Enable** from the dialog

> **💡 Note:** Enabling Web Analytics will add new routes (scoped at `/_vercel/insights/*`) after your next deployment.

### Step 2: Add @vercel/analytics to Your Project

Using pnpm (the package manager for this project), add the `@vercel/analytics` package:

```bash
pnpm add @vercel/analytics
```

Or using other package managers:
```bash
# npm
npm install @vercel/analytics

# yarn
yarn add @vercel/analytics

# bun
bun add @vercel/analytics
```

### Step 3: Integrate Vercel Analytics into Your React App

This is a React/Vite project using Wouter for routing. The `@vercel/analytics` package provides a React component for integration.

Add the `Analytics` component to your root app file (`client/src/App.tsx`):

```tsx
import { Analytics as VercelAnalytics } from "@vercel/analytics/react";

function App() {
  return (
    <ErrorBoundary>
      <HelmetProvider>
        <ThemeProvider defaultTheme="light">
          <TooltipProvider>
            <VercelAnalytics />  {/* Add this component */}
            <Analytics />  {/* Google Analytics */}
            <Toaster />
            <Router />
          </TooltipProvider>
        </ThemeProvider>
      </HelmetProvider>
    </ErrorBoundary>
  );
}

export default App;
```

The `Analytics` component works with any React router and will automatically track:
- **Page views** on every route change
- **Web vitals** (Core Web Vitals metrics)
- **User interactions** 

> **💡 Note:** The component name is `Analytics` from `@vercel/analytics/react`. To avoid naming conflicts with the existing Google Analytics component, import it as `VercelAnalytics` as shown above.

### Step 4: Deploy Your App to Vercel

Deploy your app using the Vercel CLI:

```bash
vercel deploy
```

Or if you've connected your Git repository to Vercel, simply push your changes to your main branch and Vercel will automatically deploy them.

After deployment, the analytics tracking will automatically start collecting data from your users.

> **💡 Note:** If everything is set up properly, you should be able to see a Fetch/XHR request in your browser's Network tab from `/_vercel/insights/view` when you visit any page.

### Step 5: View Your Data in the Dashboard

Once your app is deployed and users have visited your site:

1. Go to your [Vercel dashboard](https://vercel.com/dashboard)
2. Select your project
3. Click the **Analytics** tab

After a few days of visitors, you'll be able to start exploring your data by viewing and filtering the panels.

**Pro and Enterprise plan features:**
- Add custom events to track user interactions such as button clicks, form submissions, or purchases
- More advanced analytics features and longer data retention

## Features

### Automatic Tracking

Vercel Web Analytics automatically tracks:

- **Page Views**: Every page your users visit
- **Web Vitals**: Core Web Vitals metrics (LCP, FID, CLS, FCP, TTFB)
- **Browser Information**: Browser type, device type, and OS
- **Geo-location**: Visitor's country
- **Referrers**: Where your traffic comes from

### Custom Events (Pro/Enterprise)

If you're on a Pro or Enterprise plan, you can track custom events:

```typescript
import { track } from '@vercel/analytics/react';

// Track a custom event
track('button_click', {
  button_name: 'signup',
  location: 'header'
});
```

## Comparison with Google Analytics

This project uses both Vercel Web Analytics and Google Analytics 4:

| Feature | Vercel Analytics | Google Analytics 4 |
|---------|------------------|-------------------|
| Setup | Built-in on Vercel | Separate setup required |
| Page Views | ✅ Automatic | ✅ Automatic |
| Web Vitals | ✅ Yes | ✅ Yes (with GA script) |
| Custom Events | ✅ (Pro/Enterprise) | ✅ Free |
| Privacy-focused | ✅ Yes | Configurable |
| Cost | Free (with Pro/Enterprise) | Free |
| Real-time reporting | ✅ Yes | ✅ Yes |

Both can be used together for complementary analytics:
- **Vercel Analytics**: Great for Core Web Vitals and deployment-level insights
- **Google Analytics**: Great for detailed user behavior, conversions, and custom events

See [GOOGLE_ANALYTICS_SETUP.md](./GOOGLE_ANALYTICS_SETUP.md) for Google Analytics integration details.

## Troubleshooting

### Analytics not showing data

1. Check that Web Analytics is enabled in your Vercel project settings
2. Verify you've deployed to Vercel (not running locally)
3. Check your browser's Network tab for requests to `/_vercel/insights/view`
4. Data may take a few minutes to appear in the dashboard
5. Try accessing your site from an incognito/private window

### No Web Vitals data

1. Core Web Vitals data requires users to complete page navigation
2. Web Vitals may take a few hours to start appearing
3. Ensure the `Analytics` component is properly imported and included in your App

### Performance concerns

The Vercel Analytics package is designed to be lightweight:
- Only ~3KB gzipped
- Asynchronous loading to not impact performance
- No impact on Core Web Vitals

## Privacy Considerations

Vercel Web Analytics is built with privacy in mind:
- No cookies by default
- No cross-site tracking
- GDPR and CCPA compliant
- No personally identifiable information (PII) collected

For more details on privacy, see [Vercel's Privacy Policy](https://vercel.com/legal/privacy-policy).

## Next Steps

1. Deploy your app to Vercel
2. Wait for user traffic
3. Check the Analytics dashboard for insights
4. For Pro/Enterprise plans, consider adding custom events for key conversions
5. Compare insights with Google Analytics to get a complete picture

## Additional Resources

- [Vercel Web Analytics Documentation](https://vercel.com/docs/analytics)
- [@vercel/analytics Package](https://github.com/vercel/analytics)
- [Vercel CLI Documentation](https://vercel.com/docs/cli)
- [Vercel Deployment Guide](https://vercel.com/docs/deployments/overview)
