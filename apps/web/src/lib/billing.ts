import type { BillingInterval } from "@getkinlight.com/shared";
import Stripe from "stripe";

let client: Stripe | null = null;

/** Lazily created so builds without Stripe keys still succeed. */
export function stripe() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  client ??= new Stripe(key, { maxNetworkRetries: 2, timeout: 20_000 });
  return client;
}

export function plusPriceId(interval: BillingInterval) {
  return interval === "year"
    ? process.env.STRIPE_PRICE_PLUS_YEARLY
    : process.env.STRIPE_PRICE_PLUS_MONTHLY;
}

function isPlusPrice(priceId: string | undefined) {
  return (
    !!priceId &&
    (priceId === process.env.STRIPE_PRICE_PLUS_MONTHLY ||
      priceId === process.env.STRIPE_PRICE_PLUS_YEARLY)
  );
}

export type SubscriptionRow = {
  stripe_subscription_id: string;
  status: string;
  billing_interval: BillingInterval | null;
  current_period_end: string | null;
  cancel_at_period_end: boolean;
  trial_used: boolean;
};

/**
 * Maps a Stripe subscription to the columns the database stores. Returns null
 * for subscriptions that are not for Family Plus, so other products never grant
 * access.
 */
export function subscriptionRow(
  subscription: Stripe.Subscription,
): SubscriptionRow | null {
  const item = subscription.items.data.find((entry) =>
    isPlusPrice(entry.price.id),
  );
  if (!item) return null;
  const interval: string | undefined = item.price.recurring?.interval;
  let billingInterval: BillingInterval | null = null;
  if (interval === "month" || interval === "year") billingInterval = interval;
  return {
    stripe_subscription_id: subscription.id,
    status: subscription.status,
    billing_interval: billingInterval,
    current_period_end: item.current_period_end
      ? new Date(item.current_period_end * 1000).toISOString()
      : null,
    cancel_at_period_end:
      subscription.cancel_at_period_end || subscription.cancel_at !== null,
    trial_used: subscription.trial_start !== null,
  };
}

export const PLUS_STATUSES = new Set(["trialing", "active", "past_due"]);
