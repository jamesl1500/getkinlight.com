import type Stripe from "stripe";
import { NextResponse } from "next/server";
import { PLUS_STATUSES, stripe, subscriptionRow } from "@/lib/billing";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

const SUBSCRIPTION_EVENTS = new Set([
  "checkout.session.completed",
  "customer.subscription.created",
  "customer.subscription.updated",
  "customer.subscription.deleted",
  "customer.subscription.paused",
  "customer.subscription.resumed",
]);

function log(type: string, detail: Record<string, unknown>) {
  console.info(JSON.stringify({ type: `stripe.webhook.${type}`, ...detail }));
}

function subscriptionIdFrom(event: Stripe.Event) {
  const object = event.data.object as
    Stripe.Checkout.Session | Stripe.Subscription;
  if (object.object === "checkout.session") {
    return typeof object.subscription === "string"
      ? object.subscription
      : (object.subscription?.id ?? null);
  }
  return object.id;
}

export async function POST(request: Request) {
  const payments = stripe();
  const admin = createAdminClient();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!payments || !admin || !secret) {
    return NextResponse.json({ ok: false }, { status: 503 });
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) return NextResponse.json({ ok: false }, { status: 400 });

  let event: Stripe.Event;
  try {
    event = payments.webhooks.constructEvent(
      await request.text(),
      signature,
      secret,
    );
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  if (!SUBSCRIPTION_EVENTS.has(event.type)) {
    return NextResponse.json({ ok: true, ignored: true });
  }

  const subscriptionId = subscriptionIdFrom(event);
  if (!subscriptionId) return NextResponse.json({ ok: true, ignored: true });

  // Events can arrive out of order, so read the subscription as it is now
  // rather than trusting the snapshot in the event.
  const subscription = await payments.subscriptions.retrieve(subscriptionId);
  const row = subscriptionRow(subscription);
  if (!row) {
    log("ignored", { eventId: event.id, reason: "not_family_plus" });
    return NextResponse.json({ ok: true, ignored: true });
  }

  const customerId =
    typeof subscription.customer === "string"
      ? subscription.customer
      : subscription.customer.id;

  const { data: existing, error: lookupError } = await admin
    .from("billing_subscriptions")
    .select("user_id, trial_used, stripe_subscription_id, status")
    .eq("stripe_customer_id", customerId)
    .maybeSingle<{
      user_id: string;
      trial_used: boolean;
      stripe_subscription_id: string | null;
      status: string;
    }>();
  if (lookupError) {
    return NextResponse.json({ ok: false }, { status: 500 });
  }

  // A late event for an old, ended subscription must not replace a newer one.
  if (
    existing?.stripe_subscription_id &&
    existing.stripe_subscription_id !== subscription.id &&
    PLUS_STATUSES.has(existing.status) &&
    !PLUS_STATUSES.has(row.status)
  ) {
    log("ignored", { eventId: event.id, reason: "superseded" });
    return NextResponse.json({ ok: true, ignored: true });
  }

  const userId = existing?.user_id ?? subscription.metadata.user_id;
  if (!userId) {
    log("unmatched", { eventId: event.id });
    return NextResponse.json({ ok: true, ignored: true });
  }

  const { error } = await admin.from("billing_subscriptions").upsert(
    {
      user_id: userId,
      stripe_customer_id: customerId,
      ...row,
      // Once a trial is used it stays used, even after cancelling.
      trial_used: row.trial_used || (existing?.trial_used ?? false),
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id" },
  );
  if (error) {
    // A non-2xx makes Stripe retry later.
    return NextResponse.json({ ok: false }, { status: 500 });
  }

  log("applied", {
    eventId: event.id,
    eventType: event.type,
    status: row.status,
  });
  return NextResponse.json({ ok: true });
}
