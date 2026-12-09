import { beforeEach, describe, expect, it, vi } from "vitest";
import Stripe from "stripe";
import { createSupabaseMock } from "@/test/supabase-mock";

const mocks = vi.hoisted(() => ({
  admin: vi.fn(),
  retrieve: vi.fn(),
}));

vi.mock("@/lib/supabase/admin", () => ({ createAdminClient: mocks.admin }));

const real = new Stripe("sk_test_dummy");
vi.mock("@/lib/billing", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/billing")>()),
  stripe: () => ({
    webhooks: real.webhooks,
    subscriptions: { retrieve: mocks.retrieve },
  }),
}));

import { POST } from "./route";

const secret = "whsec_test";

function signed(event: unknown) {
  const payload = JSON.stringify(event);
  const header = real.webhooks.generateTestHeaderString({ payload, secret });
  return new Request("http://localhost/api/stripe/webhook", {
    method: "POST",
    headers: { "stripe-signature": header },
    body: payload,
  });
}

function subscription(overrides: Record<string, unknown> = {}) {
  return {
    id: "sub_1",
    customer: "cus_1",
    status: "trialing",
    cancel_at_period_end: false,
    cancel_at: null,
    trial_start: 1_765_000_000,
    metadata: { user_id: "user-1" },
    items: {
      data: [
        {
          current_period_end: 1_766_000_000,
          price: { id: "price_month", recurring: { interval: "month" } },
        },
      ],
    },
    ...overrides,
  };
}

describe("Stripe webhook", () => {
  let admin: ReturnType<typeof createSupabaseMock>;

  beforeEach(() => {
    vi.clearAllMocks();
    process.env.STRIPE_WEBHOOK_SECRET = secret;
    process.env.STRIPE_PRICE_PLUS_MONTHLY = "price_month";
    process.env.STRIPE_PRICE_PLUS_YEARLY = "price_year";
    admin = createSupabaseMock({
      billing_subscriptions: { data: null, error: null },
    });
    mocks.admin.mockReturnValue(admin.client);
    mocks.retrieve.mockResolvedValue(subscription());
  });

  it("rejects an unsigned request", async () => {
    const response = await POST(
      new Request("http://localhost/api/stripe/webhook", {
        method: "POST",
        headers: { "stripe-signature": "t=1,v1=bad" },
        body: "{}",
      }),
    );
    expect(response.status).toBe(400);
  });

  it("stores the current subscription state", async () => {
    const response = await POST(
      signed({
        id: "evt_1",
        type: "customer.subscription.updated",
        data: { object: { object: "subscription", id: "sub_1" } },
      }),
    );
    expect(response.status).toBe(200);
    const upsert = admin.calls.find((call) => call.method === "upsert");
    expect(upsert?.args[0]).toMatchObject({
      user_id: "user-1",
      stripe_customer_id: "cus_1",
      stripe_subscription_id: "sub_1",
      status: "trialing",
      billing_interval: "month",
      trial_used: true,
    });
  });

  it("ignores subscriptions for other products", async () => {
    mocks.retrieve.mockResolvedValue(
      subscription({
        items: {
          data: [
            {
              current_period_end: 1,
              price: { id: "price_other", recurring: null },
            },
          ],
        },
      }),
    );
    const response = await POST(
      signed({
        id: "evt_2",
        type: "customer.subscription.created",
        data: { object: { object: "subscription", id: "sub_1" } },
      }),
    );
    expect(await response.json()).toMatchObject({ ignored: true });
    expect(admin.calls.some((call) => call.method === "upsert")).toBe(false);
  });

  it("does not let an old subscription replace a newer active one", async () => {
    admin = createSupabaseMock({
      billing_subscriptions: {
        data: {
          user_id: "user-1",
          trial_used: true,
          stripe_subscription_id: "sub_new",
          status: "active",
        },
        error: null,
      },
    });
    mocks.admin.mockReturnValue(admin.client);
    mocks.retrieve.mockResolvedValue(subscription({ status: "canceled" }));
    const response = await POST(
      signed({
        id: "evt_3",
        type: "customer.subscription.deleted",
        data: { object: { object: "subscription", id: "sub_1" } },
      }),
    );
    expect(await response.json()).toMatchObject({ ignored: true });
  });

  it("ignores unrelated events", async () => {
    const response = await POST(
      signed({ id: "evt_4", type: "invoice.paid", data: { object: {} } }),
    );
    expect(await response.json()).toMatchObject({ ignored: true });
    expect(mocks.retrieve).not.toHaveBeenCalled();
  });
});
