import {
  DeleteAccountRequestSchema,
  DeleteAccountResponseSchema,
  createKinlightServerClient,
} from "@getkinlight.com/shared";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { stripe } from "@/lib/billing";

function bearerToken(request: Request) {
  const authorization = request.headers.get("authorization");
  return authorization?.startsWith("Bearer ")
    ? authorization.slice(7).trim()
    : null;
}

async function cancelSubscription(
  admin: SupabaseClient,
  userId: string,
): Promise<boolean> {
  const { data: billing, error } = await admin
    .from("billing_subscriptions")
    .select("stripe_subscription_id, status")
    .eq("user_id", userId)
    .maybeSingle<{ stripe_subscription_id: string | null; status: string }>();
  if (error) return false;
  if (!billing?.stripe_subscription_id || billing.status === "canceled") {
    return true;
  }
  const payments = stripe();
  if (!payments) return false;
  try {
    await payments.subscriptions.cancel(billing.stripe_subscription_id);
    return true;
  } catch {
    return false;
  }
}

function errorResponse(message: string, status: number) {
  return NextResponse.json({ ok: false, message }, { status });
}

export async function PATCH(request: Request) {
  const input = DeleteAccountRequestSchema.safeParse(await request.json());
  if (!input.success) {
    return errorResponse("Type DELETE to confirm account deletion.", 400);
  }

  const accessToken = bearerToken(request);
  if (!accessToken) return errorResponse("Your session has expired.", 401);

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey =
    process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !secretKey) {
    return errorResponse("Account deletion is temporarily unavailable.", 503);
  }

  const client = createKinlightServerClient(accessToken);
  const { data: userData, error: userError } =
    await client.auth.getUser(accessToken);
  if (userError || !userData.user) {
    return errorResponse("Your session has expired.", 401);
  }

  const cleanup = await client.rpc("prepare_current_account_deletion");
  if (cleanup.error) {
    const ownershipBlocked =
      cleanup.error.message.includes("Transfer ownership");
    return errorResponse(
      ownershipBlocked
        ? cleanup.error.message
        : "Unable to prepare this account for deletion.",
      ownershipBlocked ? 409 : 400,
    );
  }

  const admin = createClient(supabaseUrl, secretKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  // Stop billing before the account and its billing row disappear. This runs
  // after the ownership check above so a blocked deletion never cancels a plan.
  // If Stripe fails, the person can retry: the cleanup step is repeatable.
  if (!(await cancelSubscription(admin, userData.user.id))) {
    return errorResponse(
      "Your data was removed, but we could not cancel your Family Plus subscription yet. Please try again or contact support.",
      502,
    );
  }

  const { error: deleteError } = await admin.auth.admin.deleteUser(
    userData.user.id,
  );
  if (deleteError) {
    return errorResponse(
      "Your data was removed, but account closure needs support to finish.",
      500,
    );
  }

  return NextResponse.json(
    DeleteAccountResponseSchema.parse({
      ok: true,
      message: "Your Kinlight account and personal data were deleted.",
    }),
  );
}
