import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cancelEmail, emailConfigured, sendEmail } from "./email";

const fetchMock = vi.fn();

beforeEach(() => {
  process.env.RESEND_API_KEY = "re_test";
  process.env.EMAIL_FROM = "Kinlight <hello@example.com>";
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

const message = {
  to: "sam@example.com",
  subject: "Hello",
  html: "<p>Hi</p>",
  text: "Hi",
};

describe("email", () => {
  it("knows whether it is configured", () => {
    expect(emailConfigured()).toBe(true);
    delete process.env.EMAIL_FROM;
    expect(emailConfigured()).toBe(false);
  });

  it("refuses to send without configuration", async () => {
    delete process.env.RESEND_API_KEY;
    await expect(sendEmail(message)).rejects.toThrow("not configured");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("sends with optional fields mapped to the provider's names", async () => {
    fetchMock.mockResolvedValue(Response.json({ id: "email-1" }));
    const id = await sendEmail({
      ...message,
      replyTo: "pat@example.com",
      scheduledAt: "2026-12-12T09:00:00.000Z",
      headers: { "List-Unsubscribe": "<https://example.com>" },
      idempotencyKey: "key-1",
    });
    expect(id).toBe("email-1");
    const [, init] = fetchMock.mock.calls[0];
    expect(init.headers["Idempotency-Key"]).toBe("key-1");
    expect(JSON.parse(init.body)).toMatchObject({
      to: ["sam@example.com"],
      reply_to: "pat@example.com",
      scheduled_at: "2026-12-12T09:00:00.000Z",
      headers: { "List-Unsubscribe": "<https://example.com>" },
    });
  });

  it("leaves out optional fields that were not given", async () => {
    fetchMock.mockResolvedValue(Response.json({ id: "email-2" }));
    await sendEmail(message);
    const [, init] = fetchMock.mock.calls[0];
    expect(init.headers).not.toHaveProperty("Idempotency-Key");
    expect(JSON.parse(init.body)).not.toHaveProperty("reply_to");
  });

  it("throws on provider errors and missing ids", async () => {
    fetchMock.mockResolvedValueOnce(new Response("nope", { status: 422 }));
    await expect(sendEmail(message)).rejects.toThrow("422");
    fetchMock.mockResolvedValueOnce(Response.json({}));
    await expect(sendEmail(message)).rejects.toThrow("no id");
  });

  it("cancels scheduled emails and ignores failures", async () => {
    fetchMock.mockRejectedValueOnce(new Error("offline"));
    await expect(cancelEmail("email/1")).resolves.toBeUndefined();
    expect(fetchMock.mock.calls[0][0]).toContain("email%2F1/cancel");

    delete process.env.RESEND_API_KEY;
    await cancelEmail("email-2");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
