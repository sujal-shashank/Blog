import { initStripe } from '@stripe/stripe-react-native';

// Stripe configuration
const STRIPE_CONFIG = {
  publishableKey: process.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY || 'your-publishable-key',
  merchantIdentifier: 'merchant.com.yourcompany.blogifyx',
  urlScheme: 'blogifyx',
};

// Subscription plans
export const SUBSCRIPTION_PLANS = {
  FREE: {
    id: 'free',
    name: 'Free',
    price: 0,
    currency: 'usd',
    interval: null,
    features: [
      'Create up to 5 blog posts per month',
      'Basic analytics',
      'Standard support',
    ],
    limits: {
      postsPerMonth: 5,
      imageUploads: 10,
      commentsPerDay: 20,
    },
  },
  PREMIUM: {
    id: 'premium',
    name: 'Premium',
    price: 9.99,
    currency: 'usd',
    interval: 'month',
    stripePriceId: 'price_premium_monthly',
    features: [
      'Unlimited blog posts',
      'Advanced analytics',
      'Priority support',
      'Custom domain',
      'Advanced SEO tools',
      'Email newsletter',
      'Social media integration',
    ],
    limits: {
      postsPerMonth: -1, // Unlimited
      imageUploads: 100,
      commentsPerDay: 100,
    },
  },
  PRO: {
    id: 'pro',
    name: 'Pro',
    price: 19.99,
    currency: 'usd',
    interval: 'month',
    stripePriceId: 'price_pro_monthly',
    features: [
      'Everything in Premium',
      'Team collaboration',
      'White-label solution',
      'API access',
      'Custom integrations',
      'Dedicated support',
    ],
    limits: {
      postsPerMonth: -1, // Unlimited
      imageUploads: -1, // Unlimited
      commentsPerDay: -1, // Unlimited
    },
  },
};

// Initialize Stripe
export const initializeStripe = async () => {
  try {
    await initStripe({
      publishableKey: STRIPE_CONFIG.publishableKey,
      merchantIdentifier: STRIPE_CONFIG.merchantIdentifier,
      urlScheme: STRIPE_CONFIG.urlScheme,
    });
    console.log('Stripe initialized successfully');
  } catch (error) {
    console.error('Error initializing Stripe:', error);
    throw error;
  }
};

// Payment methods
export const PAYMENT_METHODS = {
  CARD: 'card',
  APPLE_PAY: 'apple_pay',
  GOOGLE_PAY: 'google_pay',
};

// Payment status
export const PAYMENT_STATUS = {
  PENDING: 'pending',
  SUCCEEDED: 'succeeded',
  FAILED: 'failed',
  CANCELED: 'canceled',
  REQUIRES_PAYMENT_METHOD: 'requires_payment_method',
  REQUIRES_CONFIRMATION: 'requires_confirmation',
  REQUIRES_ACTION: 'requires_action',
};

// Subscription status
export const SUBSCRIPTION_STATUS = {
  ACTIVE: 'active',
  CANCELED: 'canceled',
  PAST_DUE: 'past_due',
  UNPAID: 'unpaid',
  TRIALING: 'trialing',
  INCOMPLETE: 'incomplete',
  INCOMPLETE_EXPIRED: 'incomplete_expired',
};

// Webhook events
export const WEBHOOK_EVENTS = {
  CUSTOMER_SUBSCRIPTION_CREATED: 'customer.subscription.created',
  CUSTOMER_SUBSCRIPTION_UPDATED: 'customer.subscription.updated',
  CUSTOMER_SUBSCRIPTION_DELETED: 'customer.subscription.deleted',
  INVOICE_PAYMENT_SUCCEEDED: 'invoice.payment_succeeded',
  INVOICE_PAYMENT_FAILED: 'invoice.payment_failed',
  PAYMENT_INTENT_SUCCEEDED: 'payment_intent.succeeded',
  PAYMENT_INTENT_FAILED: 'payment_intent.payment_failed',
};

// Default export
export default {
  STRIPE_CONFIG,
  SUBSCRIPTION_PLANS,
  initializeStripe,
  PAYMENT_METHODS,
  PAYMENT_STATUS,
  SUBSCRIPTION_STATUS,
  WEBHOOK_EVENTS,
}; 