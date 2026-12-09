import { NextResponse } from "next/server";
import { z } from "zod";
import { cancelEmail, emailConfigured, sendEmail } from "@/lib/email";
import {
  checklistEmail,
  confirmEmail,
  contactEmail,
  followUpEmails,
  listHeaders,
} from "@/lib/email-templates";
import { createAdminClient } from "@/lib/supabase/admin";

const utmSchema = z
  .record(z.string().max(40), z.string().max(120))
  .refine((value) => Object.keys(value).length <= 8)
  .default({});

const SubscribeSchema = z.object({
  email: z.email().max(254),
  source: z.string().trim().min(1).max(80),
  wantsTips: z.boolean().default(false),
  utm: utmSchema,
  // Honeypot: real people never see or fill this field. Anything in it is
  // accepted here and then quietly dropped, so bots learn nothing.
  website: z.string().max(500).optional(),
});

const TokenSchema = z.object({ token: z.uuid() });

const ContactSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.email().max(254),
  topic: z.string().trim().min(1).max(80),
  message: z.string().trim().min(10).max(5000),
  website: z.string().max(500).optional(),
});

type Lead = {
  id: string;
  token: string;
  confirmed_at: string | null;
  unsubscribed_at: string | null;
  wants_tips: boolean;
  scheduled_email_ids: string[];
};

function json(body: Record<string, unknown>, status = 200) {
  return NextResponse.json(body, { status });
}

function unavailable() {
  return json(
    {
      ok: false,
      message: "This is unavailable right now. Please try again later.",
    },
    503,
  );
}

function logError(type: string, error: unknown) {
  console.error(
    JSON.stringify({
      type,
      message: error instanceof Error ? error.message : "Unknown error",
    }),
  );
}

const SENT = {
  ok: true,
  message: "Check your inbox. We sent a link to confirm your email.",
};

export async function subscribeLead(request: Request) {
  const input = SubscribeSchema.safeParse(
    await request.json().catch(() => null),
  );
  if (!input.success) {
    return json({ ok: false, message: "Enter a valid email address." }, 400);
  }
  // Quietly accept bot submissions so they learn nothing.
  if (input.data.website) return json(SENT);

  const admin = createAdminClient();
  if (!admin || !emailConfigured()) return unavailable();

  const email = input.data.email.toLowerCase();
  const { data: existing, error: lookupError } = await admin
    .from("marketing_leads")
    .select(
      "id, token, confirmed_at, unsubscribed_at, wants_tips, scheduled_email_ids",
    )
    .eq("email", email)
    .maybeSingle<Lead>();
  if (lookupError)
    return json({ ok: false, message: "Please try again." }, 500);

  let lead = existing;
  if (!lead) {
    const { data, error } = await admin
      .from("marketing_leads")
      .insert({
        email,
        source: input.data.source,
        utm: input.data.utm,
        wants_tips: input.data.wantsTips,
      })
      .select(
        "id, token, confirmed_at, unsubscribed_at, wants_tips, scheduled_email_ids",
      )
      .single<Lead>();
    if (error || !data)
      return json({ ok: false, message: "Please try again." }, 500);
    lead = data;
  } else if (lead.unsubscribed_at) {
    // Coming back after unsubscribing: honour today's choice about tips.
    const { error } = await admin
      .from("marketing_leads")
      .update({ wants_tips: input.data.wantsTips })
      .eq("id", lead.id);
    if (error) return json({ ok: false, message: "Please try again." }, 500);
    lead = { ...lead, wants_tips: input.data.wantsTips };
  }

  try {
    if (lead.confirmed_at && !lead.unsubscribed_at) {
      // Already confirmed: just send the checklist again.
      const message = checklistEmail(lead.token);
      await sendEmail({
        to: email,
        ...message,
        headers: listHeaders(lead.token),
        idempotencyKey: `checklist-resend-${lead.id}-${new Date().toISOString().slice(0, 13)}`,
      });
      return json({
        ok: true,
        message: "Check your inbox. We sent the checklist again.",
      });
    }
    // Hourly key: one confirmation email per address per hour at most.
    await sendEmail({
      to: email,
      ...confirmEmail(lead.token),
      idempotencyKey: `confirm-${lead.id}-${new Date().toISOString().slice(0, 13)}`,
    });
  } catch (error) {
    logError("leads.send.error", error);
    return json(
      { ok: false, message: "We could not send the email. Please try again." },
      502,
    );
  }

  return json(SENT);
}

export async function confirmLead(request: Request) {
  const input = TokenSchema.safeParse(await request.json().catch(() => null));
  if (!input.success)
    return json({ ok: false, message: "This link is not valid." }, 400);

  const admin = createAdminClient();
  if (!admin || !emailConfigured()) return unavailable();

  const { data: lead, error } = await admin
    .from("marketing_leads")
    .select(
      "id, email, token, confirmed_at, unsubscribed_at, wants_tips, scheduled_email_ids",
    )
    .eq("token", input.data.token)
    .maybeSingle<Lead & { email: string }>();
  if (error) return json({ ok: false, message: "Please try again." }, 500);
  if (!lead)
    return json({ ok: false, message: "This link is not valid." }, 404);
  // A person who unsubscribed and signed up again confirms afresh.
  if (lead.confirmed_at && !lead.unsubscribed_at) {
    return json({
      ok: true,
      message: "You are confirmed. The checklist is in your inbox.",
    });
  }

  const scheduled: string[] = [];
  try {
    await sendEmail({
      to: lead.email,
      ...checklistEmail(lead.token),
      headers: listHeaders(lead.token),
      idempotencyKey: `checklist-${lead.id}-${lead.unsubscribed_at ?? "first"}`,
    });
    if (lead.wants_tips) {
      for (const followUp of followUpEmails(lead.token)) {
        scheduled.push(
          await sendEmail({
            to: lead.email,
            subject: followUp.subject,
            html: followUp.html,
            text: followUp.text,
            headers: listHeaders(lead.token),
            scheduledAt: new Date(
              Date.now() + followUp.days * 86_400_000,
            ).toISOString(),
            idempotencyKey: `followup-${followUp.days}-${lead.id}-${lead.unsubscribed_at ?? "first"}`,
          }),
        );
      }
    }
  } catch (sendError) {
    logError("leads.confirm.send.error", sendError);
    for (const id of scheduled) await cancelEmail(id);
    return json(
      {
        ok: false,
        message: "We could not send the checklist. Please try again.",
      },
      502,
    );
  }

  const { error: updateError } = await admin
    .from("marketing_leads")
    .update({
      confirmed_at: new Date().toISOString(),
      unsubscribed_at: null,
      scheduled_email_ids: scheduled,
    })
    .eq("id", lead.id);
  if (updateError) logError("leads.confirm.update.error", updateError);

  return json({
    ok: true,
    message: "You are confirmed. The checklist is on its way.",
  });
}

export async function unsubscribeLead(request: Request) {
  // One-click unsubscribe (RFC 8058) sends the token in the URL; the page
  // sends it in the body.
  const url = new URL(request.url);
  const body = (await request
    .clone()
    .json()
    .catch(() => null)) as { token?: unknown } | null;
  const input = TokenSchema.safeParse({
    token: url.searchParams.get("token") ?? body?.token,
  });
  if (!input.success)
    return json({ ok: false, message: "This link is not valid." }, 400);

  const admin = createAdminClient();
  if (!admin) return unavailable();

  const { data: lead, error } = await admin
    .from("marketing_leads")
    .select("id, scheduled_email_ids")
    .eq("token", input.data.token)
    .maybeSingle<Pick<Lead, "id" | "scheduled_email_ids">>();
  if (error) return json({ ok: false, message: "Please try again." }, 500);

  if (lead) {
    await Promise.all(lead.scheduled_email_ids.map((id) => cancelEmail(id)));
    const { error: updateError } = await admin
      .from("marketing_leads")
      .update({
        unsubscribed_at: new Date().toISOString(),
        wants_tips: false,
        scheduled_email_ids: [],
      })
      .eq("id", lead.id);
    if (updateError)
      return json({ ok: false, message: "Please try again." }, 500);
  }

  // Same answer either way, so tokens cannot be probed.
  return json({
    ok: true,
    message: "You will not get any more emails from us.",
  });
}

export async function sendContactMessage(request: Request) {
  const input = ContactSchema.safeParse(await request.json().catch(() => null));
  if (!input.success) {
    return json(
      {
        ok: false,
        message:
          "Please fill in your name, a valid email, and a message of at least 10 characters.",
      },
      400,
    );
  }
  const received = {
    ok: true,
    message: "Thank you. We got your message and will reply by email.",
  };
  if (input.data.website) return json(received);

  const inbox = process.env.SUPPORT_INBOX;
  if (!inbox || !emailConfigured()) return unavailable();

  try {
    await sendEmail({
      to: inbox,
      ...contactEmail(input.data),
      replyTo: input.data.email,
    });
  } catch (error) {
    logError("contact.send.error", error);
    return json(
      {
        ok: false,
        message: "We could not send your message. Please try again.",
      },
      502,
    );
  }
  return json(received);
}
