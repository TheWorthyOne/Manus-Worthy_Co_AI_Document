import { Request, Response } from 'express';
import { stripe } from './stripe';
import { getSubscriptionByStripeId, updateSubscription, createSubscription } from './db';
import { notifyProUpgrade, notifyPaymentFailure, notifySubscriptionCanceled } from './notifications';

export async function handleStripeWebhook(req: Request, res: Response) {
  console.log('[Webhook] Received webhook request');
  const sig = req.headers['stripe-signature'];

  if (!sig) {
    console.error('[Webhook] Missing stripe-signature header');
    return res.status(400).send('Missing signature');
  }

  let event: any;

  try {
    console.log('[Webhook] Constructing event with signature');
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
    console.log('[Webhook] Event constructed successfully:', event.type);
  } catch (err: any) {
    console.error('[Webhook] Signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Handle test events
  if (event.id.startsWith('evt_test_')) {
    console.log('[Webhook] Test event detected, returning verification response');
    return res.json({ 
      verified: true,
    });
  }

  console.log('[Webhook] Processing event:', event.type, event.id);

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object;
        console.log('[Webhook] Checkout session completed:', session.id);
        console.log('[Webhook] Session metadata:', session.metadata);
        
        // Extract user information from metadata
        const userId = parseInt(session.metadata?.user_id || '0');
        const customerEmail = session.metadata?.customer_email || session.customer_email;
        
        console.log('[Webhook] Extracted userId:', userId, 'email:', customerEmail);
        
        if (!userId) {
          console.error('[Webhook] No user_id in session metadata');
          break;
        }
        
        // Create or update subscription
        if (session.mode === 'subscription') {
          const subscriptionId = session.subscription as string;
          const subscriptionData = await stripe.subscriptions.retrieve(subscriptionId);
          
          const existing = await getSubscriptionByStripeId(subscriptionId);
          console.log('[Webhook] Existing subscription:', existing ? 'found' : 'not found');
          
          if (existing) {
            await updateSubscription(userId, {
              tier: 'pro',
              status: 'active',
              stripeCustomerId: session.customer as string,
              stripeSubscriptionId: subscriptionId,
              currentPeriodStart: new Date(((subscriptionData as any).current_period_start || 0) * 1000),
              currentPeriodEnd: new Date(((subscriptionData as any).current_period_end || 0) * 1000),
            });
            console.log('[Webhook] Updated existing subscription to Pro');
          } else {
            console.log('[Webhook] Creating new Pro subscription');
            await createSubscription({
              userId,
              tier: 'pro',
              status: 'active',
              stripeCustomerId: session.customer as string,
              stripeSubscriptionId: subscriptionId,
              currentPeriodStart: new Date(((subscriptionData as any).current_period_start || 0) * 1000),
              currentPeriodEnd: new Date(((subscriptionData as any).current_period_end || 0) * 1000),
              cancelAtPeriodEnd: false,
            });
            console.log('[Webhook] Created new Pro subscription');
          }
          
          // Notify owner of upgrade
          console.log('[Webhook] Sending upgrade notification');
          await notifyProUpgrade(customerEmail, userId, 2900);
          console.log('[Webhook] Upgrade notification sent');
        }
        
        break;
      }

      case 'customer.subscription.updated': {
        const subscription = event.data.object;
        console.log('[Webhook] Subscription updated:', subscription.id);
        
        const existing = await getSubscriptionByStripeId(subscription.id);
        if (existing) {
          await updateSubscription(existing.userId, {
            status: subscription.status as any,
            currentPeriodStart: new Date(subscription.current_period_start * 1000),
            currentPeriodEnd: new Date(subscription.current_period_end * 1000),
            cancelAtPeriodEnd: subscription.cancel_at_period_end,
          });
          
          // Notify owner of cancellation
          if (subscription.cancel_at_period_end) {
            await notifySubscriptionCanceled(
              existing.userId,
              new Date(subscription.current_period_end * 1000)
            );
          }
        }
        
        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object;
        console.log('[Webhook] Subscription deleted:', subscription.id);
        
        const existing = await getSubscriptionByStripeId(subscription.id);
        if (existing) {
          await updateSubscription(existing.userId, {
            tier: 'free',
            status: 'canceled',
          });
          
          // Subscription ended - already notified at cancellation
        }
        
        break;
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object;
        console.log('[Webhook] Payment failed for invoice:', invoice.id);
        
        if (invoice.subscription) {
          const existing = await getSubscriptionByStripeId(invoice.subscription as string);
          if (existing) {
            await updateSubscription(existing.userId, {
              status: 'past_due',
            });
            
            await notifyPaymentFailure(
              existing.userId,
              invoice.amount_due,
              'Payment method declined'
            );
          }
        }
        
        break;
      }

      case 'invoice.payment_succeeded': {
        const invoice = event.data.object;
        console.log('[Webhook] Payment succeeded for invoice:', invoice.id);
        
        if (invoice.subscription) {
          const existing = await getSubscriptionByStripeId(invoice.subscription as string);
          if (existing && existing.status === 'past_due') {
            await updateSubscription(existing.userId, {
              status: 'active',
            });
          }
        }
        
        break;
      }

      default:
        console.log('[Webhook] Unhandled event type:', event.type);
    }

    res.json({ received: true });
  } catch (error) {
    console.error('[Webhook] Error processing event:', error);
    res.status(500).json({ error: 'Webhook processing failed' });
  }
}
