import { protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { stripe } from "./stripe";
import { PRODUCTS } from "./products";
import { getSubscriptionByUserId } from "./db";

export const stripeRouter = router({
  createCheckoutSession: protectedProcedure
    .input(z.object({
      productKey: z.enum(["PRO_MONTHLY"]),
    }))
    .mutation(async ({ ctx, input }) => {
      const product = PRODUCTS[input.productKey];
      const origin = ctx.req.headers.origin || 'http://localhost:3000';
      
      // Check if user already has an active subscription
      const existingSub = await getSubscriptionByUserId(ctx.user.id);
      if (existingSub && existingSub.tier === 'pro' && existingSub.status === 'active') {
        throw new Error('You already have an active Pro subscription');
      }
      
      const session = await stripe.checkout.sessions.create({
        mode: 'subscription',
        // Let Stripe automatically determine available payment methods
        // This enables proper 3D Secure/SCA handling
        payment_method_collection: 'always',
        line_items: [
          {
            price_data: {
              currency: product.currency,
              product_data: {
                name: product.name,
                description: product.description,
              },
              recurring: {
                interval: product.interval,
              },
              unit_amount: product.amount,
            },
            quantity: 1,
          },
        ],
        success_url: `${origin}/dashboard?upgrade=success`,
        cancel_url: `${origin}/dashboard?upgrade=canceled`,
        customer_email: ctx.user.email || undefined,
        client_reference_id: ctx.user.id.toString(),
        metadata: {
          user_id: ctx.user.id.toString(),
          customer_email: ctx.user.email || '',
          customer_name: ctx.user.name || '',
        },
        allow_promotion_codes: true,
        // Enable automatic tax if needed
        // automatic_tax: { enabled: true },
        // Billing address collection for better fraud prevention
        billing_address_collection: 'auto',
      });
      
      return {
        url: session.url,
      };
    }),

  getPortalSession: protectedProcedure
    .mutation(async ({ ctx }) => {
      const subscription = await getSubscriptionByUserId(ctx.user.id);
      
      if (!subscription || !subscription.stripeCustomerId) {
        throw new Error('No active subscription found');
      }
      
      const origin = ctx.req.headers.origin || 'http://localhost:3000';
      
      const session = await stripe.billingPortal.sessions.create({
        customer: subscription.stripeCustomerId,
        return_url: `${origin}/dashboard`,
      });
      
      return {
        url: session.url,
      };
    }),
});
