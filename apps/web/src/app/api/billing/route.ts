import {
  BillingSessionRequestSchema,
  BillingSessionResponseSchema,
  BillingStatusResponseSchema,
  createKinlightServerClient,
} from "@getkinlight.com/shared";
import { NextResponse } from "next/server";
import { PLUS_STATUSES, plusPriceId, stripe } from "@/lib/billing";
import { PLUS_TRIAL_DAYS } from "@/lib/plans";
import { SITE_URL } from "@/lib/site";
import { createAdminClient } from "@/lib/supabase/admin";

type BillingRecord = {
  stripe_customer_id: string;
  stripe_subscription_id: string | null;
  status: string;
  billing_interval: "month" | "year" | null;
  current_period_end: string | null;
  cancel_at_period_end: boolean;
  trial_used: boolean;
};

function bearerToken(request: Request) {
  const authorization = request.headers.get("authorization");
  return authorization?.startsWith("Bearer ")
    ? authorization.slice(7).trim()
    : null;
}

function errorResponse(message: string, status: number) {
  return NextResponse.json({ ok: false, message }, { status });
}

async function currentUser(request: Request) {
  const accessToken = bearerToken(request);
  if (!accessToken) return null;
  const client = createKinlightServerClient(accessToken);
  const { data, error } = await client.auth.getUser(accessToken);
  if (error || !data.user) return null;
  return { user: data.user, client };
}

export async function GET(request: Request) {
  const session = await currentUser(request);
  if (!session) return errorResponse("Your session has expired.", 401);

  // Users can read their own row through RLS; no service role needed.
  const { data, error } = await session.client
    .from("billing_subscriptions")
    .select(
      "stripe_customer_id, stripe_subscription_id, status, billing_interval, current_period_end, cancel_at_period_end, trial_used",
    )
    .eq("user_id", session.user.id)
    .maybeSingle<BillingRecord>();
  if (error) return errorResponse("Unable to load your plan.", 500);

  return NextResponse.json(
    BillingStatusResponseSchema.parse({
      ok: true,
      plan: data && PLUS_STATUSES.has(data.status) ? "plus" : "free",
      status: data?.status ?? "none",
      interval: data?.billing_interval ?? null,
      currentPeriodEnd: data?.current_period_end ?? null,
      cancelAtPeriodEnd: data?.cancel_at_period_end ?? false,
      trialAvailable: !data?.trial_used,
      hasBillingAccount: !!data,
    }),
  );
}

export async function POST(request: Request) {
  const input = BillingSessionRequestSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!input.success) return errorResponse("Choose a billing option.", 400);

  const session = await currentUser(request);
  if (!session) return errorResponse("Your session has expired.", 401);

  const payments = stripe();
  const admin = createAdminClient();
  if (!payments || !admin) {
    return errorResponse("Billing is temporarily unavailable.", 503);
  }

  const { data: existing, error: lookupError } = await admin
    .from("billing_subscriptions")
    .select("stripe_customer_id, status, trial_used")
    .eq("user_id", session.user.id)
    .maybeSingle<
      Pick<BillingRecord, "stripe_customer_id" | "status" | "trial_used">
    >();
  if (lookupError) return errorResponse("Unable to load your plan.", 500);

  const returnUrl = `${SITE_URL}/settings/billing`;

  if (input.data.action === "portal") {
    if (!existing) {
      return errorResponse("There is no billing account to manage yet.", 409);
    }
    const portal = await payments.billingPortal.sessions.create({
      customer: existing.stripe_customer_id,
      return_url: returnUrl,
    });
    return NextResponse.json(
      BillingSessionResponseSchema.parse({ ok: true, url: portal.url }),
    );
  }

  if (existing && PLUS_STATUSES.has(existing.status)) {
    return errorResponse(
      "You already have Family Plus. Use Manage billing to change it.",
      409,
    );
  }

  const price = plusPriceId(input.data.interval);
  if (!price) return errorResponse("Billing is temporarily unavailable.", 503);

  let customerId = existing?.stripe_customer_id;
  if (!customerId) {
    const customer = await payments.customers.create(
      {
        email: session.user.email,
        metadata: { user_id: session.user.id },
      },
      { idempotencyKey: `kinlight-customer-${session.user.id}` },
    );
    customerId = customer.id;
    const { error: insertError } = await admin
      .from("billing_subscriptions")
      .upsert(
        { user_id: session.user.id, stripe_customer_id: customerId },
        { onConflict: "user_id", ignoreDuplicates: true },
      );
    if (insertError) return errorResponse("Unable to start checkout.", 500);
  }

  const checkout = await payments.checkout.sessions.create({
    mode: "subscription",
    customer: customerId,
    client_reference_id: session.user.id,
    line_items: [{ price, quantity: 1 }],
    payment_method_collection: "always",
    allow_promotion_codes: true,
    automatic_tax: { enabled: process.env.STRIPE_AUTOMATIC_TAX === "true" },
    customer_update:
      process.env.STRIPE_AUTOMATIC_TAX === "true"
        ? { address: "auto" }
        : undefined,
    subscription_data: {
      metadata: { user_id: session.user.id },
      ...(existing?.trial_used
        ? {}
        : {
            trial_period_days: PLUS_TRIAL_DAYS,
            trial_settings: {
              end_behavior: { missing_payment_method: "cancel" },
            },
          }),
    },
    success_url: `${returnUrl}?checkout=success`,
    cancel_url: `${returnUrl}?checkout=cancelled`,
  });

  if (!checkout.url) return errorResponse("Unable to start checkout.", 500);
  return NextResponse.json(
    BillingSessionResponseSchema.parse({ ok: true, url: checkout.url }),
  );
}
