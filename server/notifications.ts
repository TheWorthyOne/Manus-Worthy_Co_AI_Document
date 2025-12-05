import { notifyOwner } from './_core/notification';
import { logNotification } from './db';

/**
 * Send notification to owner about new user signup
 */
export async function notifyNewUserSignup(userEmail: string, userName: string | null, userId: number) {
  try {
    const success = await notifyOwner({
      title: '🎉 New User Signup!',
      content: `New user joined Worthy & Co.:\n\nName: ${userName || 'Not provided'}\nEmail: ${userEmail}\nUser ID: ${userId}\n\nTotal users are growing!`,
    });

    await logNotification({
      userId,
      type: 'owner',
      category: 'signup',
      recipient: 'owner',
      subject: 'New User Signup',
      content: `${userName || userEmail} (ID: ${userId})`,
      status: success ? 'sent' : 'failed',
      errorMessage: success ? null : 'Notification service unavailable',
    });

    return success;
  } catch (error) {
    console.error('[Notifications] Failed to send new user signup notification:', error);
    return false;
  }
}

/**
 * Send notification to owner about Pro subscription upgrade
 */
export async function notifyProUpgrade(userEmail: string, userId: number, amount: number) {
  try {
    const success = await notifyOwner({
      title: '💰 New Pro Subscription!',
      content: `User ${userEmail} (ID: ${userId}) just upgraded to Pro!\n\nMonthly Revenue: $${(amount / 100).toFixed(2)}\n\nYour MRR is growing!`,
    });

    await logNotification({
      userId,
      type: 'owner',
      category: 'upgrade',
      recipient: 'owner',
      subject: 'Pro Subscription Upgrade',
      content: `${userEmail} - $${(amount / 100).toFixed(2)}`,
      status: success ? 'sent' : 'failed',
      errorMessage: success ? null : 'Notification service unavailable',
    });

    return success;
  } catch (error) {
    console.error('[Notifications] Failed to send Pro upgrade notification:', error);
    return false;
  }
}

/**
 * Send notification to owner about payment failure
 */
export async function notifyPaymentFailure(userId: number, amount: number, reason?: string) {
  try {
    const success = await notifyOwner({
      title: '⚠️ Payment Failed',
      content: `Payment failed for User ID ${userId}\n\nAmount: $${(amount / 100).toFixed(2)}\nReason: ${reason || 'Unknown'}\n\nAction may be required to prevent churn.`,
    });

    await logNotification({
      userId,
      type: 'owner',
      category: 'payment_failure',
      recipient: 'owner',
      subject: 'Payment Failure Alert',
      content: `User ${userId} - $${(amount / 100).toFixed(2)} - ${reason || 'Unknown'}`,
      status: success ? 'sent' : 'failed',
      errorMessage: success ? null : 'Notification service unavailable',
    });

    return success;
  } catch (error) {
    console.error('[Notifications] Failed to send payment failure notification:', error);
    return false;
  }
}

/**
 * Send notification to owner about subscription cancellation
 */
export async function notifySubscriptionCanceled(userId: number, cancelAtPeriodEnd: Date) {
  try {
    const success = await notifyOwner({
      title: '📉 Subscription Canceled',
      content: `User ID ${userId} has canceled their Pro subscription.\n\nWill downgrade on: ${cancelAtPeriodEnd.toLocaleDateString()}\n\nConsider reaching out to understand why.`,
    });

    await logNotification({
      userId,
      type: 'owner',
      category: 'cancellation',
      recipient: 'owner',
      subject: 'Subscription Cancellation',
      content: `User ${userId} - Ends ${cancelAtPeriodEnd.toLocaleDateString()}`,
      status: success ? 'sent' : 'failed',
      errorMessage: success ? null : 'Notification service unavailable',
    });

    return success;
  } catch (error) {
    console.error('[Notifications] Failed to send cancellation notification:', error);
    return false;
  }
}
