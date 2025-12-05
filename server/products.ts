/**
 * Stripe product and price configuration for Worthy & Co.
 */

export const PRODUCTS = {
  PRO_MONTHLY: {
    name: "Worthy & Co. Pro",
    description: "Unlimited AI-generated documents, premium templates, unwatermarked exports",
    priceId: process.env.STRIPE_PRICE_PRO_MONTHLY || "price_pro_monthly", // Will be created in Stripe
    amount: 2900, // $29.00 in cents
    currency: "usd",
    interval: "month" as const,
  },
} as const;

export type ProductKey = keyof typeof PRODUCTS;
