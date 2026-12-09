import { beforeEach, describe, expect, it, vi } from "vitest";

const email = vi.hoisted(() => ({
  configured: true,
  sendEmail: vi.fn(),
  cancelEmail: vi.fn(),
}));

vi.mock("@/lib/email", () => ({
  emailConfigured: () => email.configured,
  sendEmail: email.sendEmail,
  cancelEmail: email.cancelEmail,
}));

type Result = { data?: unknown; error?: unknown };

// A stand-in for the service-role client. Each query takes the next queued
// result; inserts and updates are recorded so tests can check what was saved.
const db = vi.hoisted(() => ({
  available: true,
  results: [] as Result[],
  inserts: [] as unknown[],
  updates: [] as unknown[],
}));

vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: () => {
    if (!db.available) return null;
    const next = () => Promise.resolve(db.results.shift() ?? {});
    const query = {
      select: () => query,
      eq: () => query,
      insert: (row: unknown) => {
        db.inserts.push(row);
        return query;
      },
      update: (row: unknown) => {
        db.updates.push(row);
        return { eq: next };
      },
      maybeSingle: next,
      single: next,
    };
    return { from: () => query };
  },
}));

import {
  confirmLead,
  sendContactMessage,
  subscribeLead,
  unsubscribeLead,
} from "./leads";

const TOKEN = "6f1c8f0e-2b1a-4c1e-9d55-0d5a3f1a2b3c";

function post(body: unknown, url = "http://localhost/api/v1/leads") {
  return new Request(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

function lead(overrides: Record<string, unknown> = {}) {
  return {
    id: "lead-1",
    email: "sam@example.com",
    token: TOKEN,
    confirmed_at: null,
    unsubscribed_at: null,
    wants_tips: false,
    scheduled_email_ids: [],
    ...overrides,
  };
}

beforeEach(() => {
  email.configured = true;
  email.sendEmail.mockReset().mockResolvedValue("email-id");
  email.cancelEmail.mockReset().mockResolvedValue(undefined);
  db.available = true;
  db.results = [];
  db.inserts = [];
  db.updates = [];
  process.env.SUPPORT_INBOX = "support@example.com";
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});

describe("subscribeLead", () => {
  const valid = { email: "Sam@Example.com", source: "checklist", utm: {} };

  it("rejects an invalid email", async () => {
    const response = await subscribeLead(post({ ...valid, email: "nope" }));
    expect(response.status).toBe(400);
  });

  it("quietly accepts honeypot submissions without saving or sending", async () => {
    const response = await subscribeLead(
      post({ ...valid, website: "https://spam.example" }),
    );
    expect(response.status).toBe(200);
    expect(db.inserts).toHaveLength(0);
    expect(email.sendEmail).not.toHaveBeenCalled();
  });

  it("returns 503 when email or the database is not configured", async () => {
    email.configured = false;
    expect((await subscribeLead(post(valid))).status).toBe(503);
    email.configured = true;
    db.available = false;
    expect((await subscribeLead(post(valid))).status).toBe(503);
  });

  it("saves a new lead in lower case and sends a confirmation", async () => {
    db.results = [{ data: null }, { data: lead() }];
    const response = await subscribeLead(post({ ...valid, wantsTips: true }));
    expect(response.status).toBe(200);
    expect(db.inserts[0]).toMatchObject({
      email: "sam@example.com",
      source: "checklist",
      wants_tips: true,
    });
    const sent = email.sendEmail.mock.calls[0][0];
    expect(sent.to).toBe("sam@example.com");
    expect(sent.idempotencyKey).toMatch(/^confirm-lead-1-/);
  });

  it("sends the checklist again to someone already confirmed", async () => {
    db.results = [{ data: lead({ confirmed_at: "2026-12-01T00:00:00Z" }) }];
    const response = await subscribeLead(post(valid));
    expect(await response.json()).toMatchObject({
      message: expect.stringContaining("again"),
    });
    expect(email.sendEmail.mock.calls[0][0].headers).toHaveProperty(
      "List-Unsubscribe",
    );
  });

  it("asks a returning unsubscriber to confirm and records their new choice", async () => {
    db.results = [
      {
        data: lead({
          confirmed_at: "2026-11-01T00:00:00Z",
          unsubscribed_at: "2026-11-05T00:00:00Z",
        }),
      },
      { error: null },
    ];
    const response = await subscribeLead(post({ ...valid, wantsTips: true }));
    expect(response.status).toBe(200);
    expect(db.updates[0]).toEqual({ wants_tips: true });
    expect(email.sendEmail.mock.calls[0][0].idempotencyKey).toMatch(
      /^confirm-/,
    );
  });

  it("reports database and email failures", async () => {
    db.results = [{ error: new Error("down") }];
    expect((await subscribeLead(post(valid))).status).toBe(500);

    db.results = [{ data: null }, { error: new Error("insert failed") }];
    expect((await subscribeLead(post(valid))).status).toBe(500);

    db.results = [{ data: lead() }];
    email.sendEmail.mockRejectedValueOnce(new Error("provider down"));
    expect((await subscribeLead(post(valid))).status).toBe(502);
  });
});

describe("confirmLead", () => {
  it("rejects a malformed token and an unknown one", async () => {
    expect((await confirmLead(post({ token: "x" }))).status).toBe(400);
    db.results = [{ data: null }];
    expect((await confirmLead(post({ token: TOKEN }))).status).toBe(404);
  });

  it("does nothing more for someone already confirmed", async () => {
    db.results = [{ data: lead({ confirmed_at: "2026-12-01T00:00:00Z" }) }];
    const response = await confirmLead(post({ token: TOKEN }));
    expect(response.status).toBe(200);
    expect(email.sendEmail).not.toHaveBeenCalled();
  });

  it("sends the checklist and schedules tips when asked for", async () => {
    db.results = [{ data: lead({ wants_tips: true }) }, { error: null }];
    const response = await confirmLead(post({ token: TOKEN }));
    expect(response.status).toBe(200);
    const calls = email.sendEmail.mock.calls.map(([message]) => message);
    expect(calls).toHaveLength(3);
    expect(calls[0].scheduledAt).toBeUndefined();
    expect(calls[1].scheduledAt).toBeDefined();
    expect(db.updates[0]).toMatchObject({
      unsubscribed_at: null,
      scheduled_email_ids: ["email-id", "email-id"],
    });
  });

  it("sends again to someone who unsubscribed and signed up again", async () => {
    db.results = [
      {
        data: lead({
          confirmed_at: "2026-11-01T00:00:00Z",
          unsubscribed_at: "2026-11-05T00:00:00Z",
        }),
      },
      { error: null },
    ];
    await confirmLead(post({ token: TOKEN }));
    expect(email.sendEmail).toHaveBeenCalledTimes(1);
    expect(email.sendEmail.mock.calls[0][0].idempotencyKey).toContain(
      "2026-11-05",
    );
  });

  it("cancels scheduled tips if a later send fails", async () => {
    db.results = [{ data: lead({ wants_tips: true }) }];
    email.sendEmail
      .mockResolvedValueOnce("checklist")
      .mockResolvedValueOnce("tip-1")
      .mockRejectedValueOnce(new Error("provider down"));
    const response = await confirmLead(post({ token: TOKEN }));
    expect(response.status).toBe(502);
    expect(email.cancelEmail).toHaveBeenCalledWith("tip-1");
    expect(db.updates).toHaveLength(0);
  });
});

describe("unsubscribeLead", () => {
  it("accepts the token from a one-click URL", async () => {
    db.results = [
      { data: { id: "lead-1", scheduled_email_ids: ["a", "b"] } },
      { error: null },
    ];
    const request = new Request(
      `http://localhost/api/v1/leads/unsubscribe?token=${TOKEN}`,
      {
        method: "POST",
        headers: { "content-type": "application/x-www-form-urlencoded" },
        body: "List-Unsubscribe=One-Click",
      },
    );
    const response = await unsubscribeLead(request);
    expect(response.status).toBe(200);
    expect(email.cancelEmail).toHaveBeenCalledTimes(2);
    expect(db.updates[0]).toMatchObject({
      wants_tips: false,
      scheduled_email_ids: [],
    });
  });

  it("gives the same answer for an unknown token", async () => {
    db.results = [{ data: null }];
    const response = await unsubscribeLead(post({ token: TOKEN }));
    expect(response.status).toBe(200);
    expect(db.updates).toHaveLength(0);
  });

  it("rejects a missing token and reports failures", async () => {
    expect((await unsubscribeLead(post({}))).status).toBe(400);
    db.available = false;
    expect((await unsubscribeLead(post({ token: TOKEN }))).status).toBe(503);
    db.available = true;
    db.results = [{ error: new Error("down") }];
    expect((await unsubscribeLead(post({ token: TOKEN }))).status).toBe(500);
    db.results = [
      { data: { id: "lead-1", scheduled_email_ids: [] } },
      { error: new Error("update failed") },
    ];
    expect((await unsubscribeLead(post({ token: TOKEN }))).status).toBe(500);
  });
});

describe("sendContactMessage", () => {
  const message = {
    name: "Sam",
    email: "sam@example.com",
    topic: "Billing",
    message: "Can I pay yearly?",
  };

  it("sends to the support inbox with the sender as reply-to", async () => {
    const response = await sendContactMessage(post(message));
    expect(response.status).toBe(200);
    expect(email.sendEmail.mock.calls[0][0]).toMatchObject({
      to: "support@example.com",
      replyTo: "sam@example.com",
    });
  });

  it("validates input, ignores bots, and reports failures", async () => {
    expect(
      (await sendContactMessage(post({ ...message, message: "hi" }))).status,
    ).toBe(400);

    expect(
      (await sendContactMessage(post({ ...message, website: "spam" }))).status,
    ).toBe(200);
    expect(email.sendEmail).not.toHaveBeenCalled();

    delete process.env.SUPPORT_INBOX;
    expect((await sendContactMessage(post(message))).status).toBe(503);

    process.env.SUPPORT_INBOX = "support@example.com";
    email.sendEmail.mockRejectedValueOnce(new Error("provider down"));
    expect((await sendContactMessage(post(message))).status).toBe(502);
  });
});
