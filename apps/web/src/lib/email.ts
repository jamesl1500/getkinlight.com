// Minimal Resend client. Uses the REST API directly so there is no extra SDK to
// keep up to date. Configure RESEND_API_KEY and EMAIL_FROM (a verified sender).

const RESEND_URL = "https://api.resend.com/emails";

export type OutgoingEmail = {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
  /** ISO time, at most 30 days ahead. */
  scheduledAt?: string;
  headers?: Record<string, string>;
  idempotencyKey?: string;
};

export function emailConfigured() {
  return !!process.env.RESEND_API_KEY && !!process.env.EMAIL_FROM;
}

export async function sendEmail(email: OutgoingEmail): Promise<string> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!key || !from) throw new Error("Email is not configured.");

  const response = await fetch(RESEND_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      ...(email.idempotencyKey
        ? { "Idempotency-Key": email.idempotencyKey.slice(0, 256) }
        : {}),
    },
    body: JSON.stringify({
      from,
      to: [email.to],
      subject: email.subject,
      html: email.html,
      text: email.text,
      ...(email.replyTo ? { reply_to: email.replyTo } : {}),
      ...(email.scheduledAt ? { scheduled_at: email.scheduledAt } : {}),
      ...(email.headers ? { headers: email.headers } : {}),
    }),
  });

  if (!response.ok) {
    throw new Error(`Email provider returned ${response.status}.`);
  }
  const payload = (await response.json()) as { id?: string };
  if (!payload.id) throw new Error("Email provider returned no id.");
  return payload.id;
}

/** Cancels a scheduled email. Failures are ignored: it may already be sent. */
export async function cancelEmail(id: string) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return;
  await fetch(`${RESEND_URL}/${encodeURIComponent(id)}/cancel`, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}` },
  }).catch(() => undefined);
}
