import { beforeEach, describe, expect, it, vi } from "vitest";
import { createSupabaseMock } from "@/test/supabase-mock";

const mocks = vi.hoisted(() => ({
  createServerClient: vi.fn(),
  admin: vi.fn(),
  stripe: vi.fn(),
}));

vi.mock("@getkinlight.com/shared", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@getkinlight.com/shared")>()),
  createKinlightServerClient: mocks.createServerClient,
}));
vi.mock("@/lib/supabase/admin", () => ({ createAdminClient: mocks.admin }));
vi.mock("@/lib/billing", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/billing")>()),
  stripe: mocks.stripe,
}));

import { GET, POST } from "./route";

function request(method: "GET" | "POST", body?: unknown) {
  return new Request("http://localhost/api/billing", {
    method,
    headers: {
      authorization: "Bearer token",
      "content-type": "application/json",
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
}

const checkoutCreate = vi.fn(async () => ({
  url: "https://checkout.stripe.com/c/1",
}));
const portalCreate = vi.fn(async () => ({
  url: "https://billing.stripe.com/p/1",
}));
const customerCreate = vi.fn(async () => ({ id: "cus_new" }));

describe("billing API route", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.STRIPE_PRICE_PLUS_MONTHLY = "price_month";
    process.env.STRIPE_PRICE_PLUS_YEARLY = "price_year";
    mocks.createServerClient.mockReturnValue(createSupabaseMock({}).client);
    mocks.stripe.mockReturnValue({
      checkout: { sessions: { create: checkoutCreate } },
      billingPortal: { sessions: { create: portalCreate } },
      customers: { create: customerCreate },
    });
  });

  it("reports the free plan when there is no billing record", async () => {
    mocks.createServerClient.mockReturnValue(
      createSupabaseMock({ billing_subscriptions: { data: null, error: null } })
        .client,
    );
    const response = await GET(request("GET"));
    expect(await response.json()).toMatchObject({
      plan: "free",
      trialAvailable: true,
      hasBillingAccount: false,
    });
  });

  it("reports Family Plus while trialing", async () => {
    mocks.createServerClient.mockReturnValue(
      createSupabaseMock({
        billing_subscriptions: {
          data: {
            stripe_customer_id: "cus_1",
            status: "trialing",
            billing_interval: "month",
            current_period_end: "2026-12-22T00:00:00.000Z",
            cancel_at_period_end: false,
            trial_used: true,
          },
          error: null,
        },
      }).client,
    );
    const response = await GET(request("GET"));
    expect(await response.json()).toMatchObject({
      plan: "plus",
      interval: "month",
      trialAvailable: false,
    });
  });

  it("starts a trial checkout for a new customer", async () => {
    mocks.admin.mockReturnValue(
      createSupabaseMock({ billing_subscriptions: { data: null, error: null } })
        .client,
    );
    const response = await POST(
      request("POST", { action: "checkout", interval: "year" }),
    );
    expect(await response.json()).toEqual({
      ok: true,
      url: "https://checkout.stripe.com/c/1",
    });
    expect(customerCreate).toHaveBeenCalled();
    expect(checkoutCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        customer: "cus_new",
        line_items: [{ price: "price_year", quantity: 1 }],
        payment_method_collection: "always",
        subscription_data: expect.objectContaining({ trial_period_days: 14 }),
      }),
    );
  });

  it("skips the trial when it was already used", async () => {
    mocks.admin.mockReturnValue(
      createSupabaseMock({
        billing_subscriptions: {
          data: {
            stripe_customer_id: "cus_1",
            status: "canceled",
            trial_used: true,
          },
          error: null,
        },
      }).client,
    );
    await POST(request("POST", { action: "checkout", interval: "month" }));
    const params = (
      checkoutCreate.mock.calls[0] as unknown as [
        { subscription_data: Record<string, unknown> },
      ]
    )[0];
    expect(params.subscription_data.trial_period_days).toBeUndefined();
    expect(customerCreate).not.toHaveBeenCalled();
  });

  it("refuses a second subscription", async () => {
    mocks.admin.mockReturnValue(
      createSupabaseMock({
        billing_subscriptions: {
          data: {
            stripe_customer_id: "cus_1",
            status: "active",
            trial_used: true,
          },
          error: null,
        },
      }).client,
    );
    const response = await POST(
      request("POST", { action: "checkout", interval: "month" }),
    );
    expect(response.status).toBe(409);
    expect(checkoutCreate).not.toHaveBeenCalled();
  });

  it("opens the billing portal for an existing customer", async () => {
    mocks.admin.mockReturnValue(
      createSupabaseMock({
        billing_subscriptions: {
          data: {
            stripe_customer_id: "cus_1",
            status: "active",
            trial_used: true,
          },
          error: null,
        },
      }).client,
    );
    const response = await POST(request("POST", { action: "portal" }));
    expect(await response.json()).toMatchObject({
      url: "https://billing.stripe.com/p/1",
    });
    expect(portalCreate).toHaveBeenCalledWith(
      expect.objectContaining({ customer: "cus_1" }),
    );
  });

  it("is unavailable without Stripe configuration", async () => {
    mocks.stripe.mockReturnValue(null);
    mocks.admin.mockReturnValue(createSupabaseMock({}).client);
    const response = await POST(request("POST", { action: "portal" }));
    expect(response.status).toBe(503);
  });
});
