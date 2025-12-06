# Google Analytics Setup Guide

This project is fully integrated with Google Analytics 4 (GA4) to track user behavior, blog traffic, and conversion events.

## Setup Instructions

### 1. Create a Google Analytics 4 Property

1. Go to [Google Analytics](https://analytics.google.com/)
2. Click "Admin" (gear icon in the bottom left)
3. Under "Property", click "Create Property"
4. Follow the setup wizard to create a GA4 property
5. Copy your **Measurement ID** (format: `G-XXXXXXXXXX`)

### 2. Add Measurement ID to Environment Variables

The Measurement ID should be added through the Manus platform:

1. Open the **Management UI** in Manus
2. Navigate to **Settings → Secrets**
3. Add a new environment variable:
   - **Key**: `VITE_GA_MEASUREMENT_ID`
   - **Value**: Your GA4 Measurement ID (e.g., `G-XXXXXXXXXX`)
4. Save the changes
5. Restart the development server for changes to take effect

### 3. Verify Tracking is Working

1. Open your website in a browser
2. Open the browser's Developer Tools (F12)
3. Go to the Console tab
4. You should see: `Google Analytics initialized successfully`
5. Navigate to different pages and perform actions
6. Check Google Analytics Real-Time reports to see events coming in

## Tracked Events

### Automatic Tracking

- **Page Views**: Automatically tracked on every route change
- **Blog Article Views**: Tracked with article title, slug, and category

### Conversion Events

- **Sign Up**: Tracked when users create an account
- **Document Generation**: Tracked for each document type (proposal, contract, invoice, NDA, SOW, receipt)
- **Upgrade to Pro**: Tracked when users upgrade to Pro tier
- **Bulk Generation**: Tracked with document type and count

### Engagement Events

- **CTA Clicks**: Tracked for all call-to-action buttons with location context
- **Pricing View**: Tracked when users view pricing information
- **Outbound Links**: Tracked when users click external links
- **Feature Interactions**: Tracked for key feature usage

## Custom Events Reference

All tracking functions are available in `client/src/lib/analytics.ts`:

```typescript
// Page tracking
trackPageView(path, title)

// Blog tracking
trackBlogView(articleSlug, articleTitle, category)

// Conversion tracking
trackSignUp(method)
trackDocumentGeneration(documentType)
trackUpgradeToPro(source)
trackBulkGeneration(documentType, count)

// Engagement tracking
trackCTA(location, ctaText)
trackPricingView()
trackOutboundLink(url, label)
trackFeatureInteraction(featureName, action)
```

## Analytics Dashboard

Once tracking is active, you can view reports in Google Analytics:

1. **Real-Time**: See current active users and their actions
2. **Engagement → Pages and screens**: View most popular pages
3. **Engagement → Events**: See all tracked events
4. **Monetization → Conversions**: Track conversion goals

## Setting Up Conversion Goals

To track conversions in GA4:

1. Go to **Admin → Events**
2. Click "Create event" or mark existing events as conversions
3. Recommended conversion events:
   - `sign_up`
   - `generate_document`
   - `upgrade_to_pro`
   - `bulk_generation`

## Troubleshooting

### Analytics not tracking

1. Check that `VITE_GA_MEASUREMENT_ID` is set correctly
2. Verify the Measurement ID format (should start with `G-`)
3. Check browser console for initialization messages
4. Ensure ad blockers are disabled for testing
5. Check GA4 Real-Time reports (data may take 24-48 hours to appear in standard reports)

### Events not appearing

1. Events may take a few minutes to appear in Real-Time reports
2. Check browser console for error messages
3. Verify the event is being called in the code
4. Test in an incognito window to avoid cached code

## Privacy Considerations

- Google Analytics respects user privacy settings
- Consider adding a cookie consent banner for GDPR compliance
- Analytics tracking can be disabled by not setting the `VITE_GA_MEASUREMENT_ID` variable
- No personally identifiable information (PII) is tracked by default

## Additional Resources

- [Google Analytics 4 Documentation](https://support.google.com/analytics/answer/10089681)
- [GA4 Event Tracking Guide](https://support.google.com/analytics/answer/9322688)
- [react-ga4 Documentation](https://github.com/codler/react-ga4)
