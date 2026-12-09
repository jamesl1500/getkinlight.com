import { CHECKLIST_TITLE } from "@/content/checklist";
import { SITE_NAME, SITE_URL, SUPPORT_EMAIL } from "@/lib/site";

// Plain, high-contrast emails: large text, one clear button, a text version for
// every message, and nothing that relies on images loading.

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

type Message = { subject: string; html: string; text: string };

function layout(options: {
  heading: string;
  paragraphs: string[];
  button?: { label: string; href: string };
  footer: string;
}) {
  const body = options.paragraphs
    .map(
      (p) =>
        `<p style="margin:0 0 16px;font-size:18px;line-height:1.6;color:#14283a">${escapeHtml(p)}</p>`,
    )
    .join("");
  const button = options.button
    ? `<p style="margin:24px 0"><a href="${escapeHtml(options.button.href)}" style="display:inline-block;background:#0f625e;color:#ffffff;font-size:18px;font-weight:700;text-decoration:none;padding:14px 24px;border-radius:10px">${escapeHtml(options.button.label)}</a></p><p style="margin:0 0 16px;font-size:15px;line-height:1.5;color:#3d5263">Or copy this link: ${escapeHtml(options.button.href)}</p>`
    : "";
  return `<!doctype html><html lang="en"><body style="margin:0;background:#fbf8f3;font-family:Verdana,Arial,sans-serif"><div style="max-width:560px;margin:0 auto;padding:32px 24px"><p style="margin:0 0 24px;font-size:20px;font-weight:700;color:#0f625e">${SITE_NAME}</p><h1 style="margin:0 0 16px;font-size:26px;line-height:1.3;color:#14283a">${escapeHtml(options.heading)}</h1>${body}${button}<hr style="border:none;border-top:1px solid #ded6c8;margin:32px 0 16px"><p style="margin:0;font-size:14px;line-height:1.6;color:#3d5263">${options.footer}</p></div></body></html>`;
}

function textVersion(
  heading: string,
  paragraphs: string[],
  link?: string,
  footer?: string,
) {
  return [
    heading,
    "",
    ...paragraphs,
    ...(link ? ["", link] : []),
    "",
    footer ?? "",
  ]
    .join("\n")
    .trim();
}

export function unsubscribeUrl(token: string) {
  return `${SITE_URL}/guides/unsubscribe?token=${encodeURIComponent(token)}`;
}

export function oneClickUnsubscribeUrl(token: string) {
  return `${SITE_URL}/api/v1/leads/unsubscribe?token=${encodeURIComponent(token)}`;
}

export function listHeaders(token: string) {
  return {
    "List-Unsubscribe": `<${oneClickUnsubscribeUrl(token)}>`,
    "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
  };
}

export function confirmEmail(token: string): Message {
  const link = `${SITE_URL}/guides/confirm?token=${encodeURIComponent(token)}`;
  const heading = "Confirm your email to get the checklist";
  const paragraphs = [
    `Someone asked us to send "${CHECKLIST_TITLE}" to this address.`,
    "If that was you, press the button below and we will send it straight away.",
  ];
  const footer =
    "If you did not ask for this, you can ignore this email. We will not write again.";
  return {
    subject: "Please confirm your email",
    html: layout({
      heading,
      paragraphs,
      button: { label: "Yes, send the checklist", href: link },
      footer,
    }),
    text: textVersion(heading, paragraphs, link, footer),
  };
}

function marketingFooter(token: string) {
  return `You are getting this because you asked for the ${SITE_NAME} checklist. <a href="${escapeHtml(unsubscribeUrl(token))}" style="color:#0f625e">Stop these emails</a>. Questions? Write to ${SUPPORT_EMAIL}.`;
}

function marketingTextFooter(token: string) {
  return `You are getting this because you asked for the ${SITE_NAME} checklist.\nStop these emails: ${unsubscribeUrl(token)}`;
}

export function checklistEmail(token: string): Message {
  const link = `${SITE_URL}/guides/care-handoff-checklist/print`;
  const heading = "Here is your care handoff checklist";
  const paragraphs = [
    "Open it, print it, or save it to your phone. It works best filled in together, before the next handover.",
    "Tip: start with the people to call. It takes five minutes and helps the most.",
  ];
  return {
    subject: CHECKLIST_TITLE,
    html: layout({
      heading,
      paragraphs,
      button: { label: "Open the checklist", href: link },
      footer: marketingFooter(token),
    }),
    text: textVersion(heading, paragraphs, link, marketingTextFooter(token)),
  };
}

export function followUpEmails(
  token: string,
): Array<Message & { days: number }> {
  const first = {
    heading: "Did the checklist help?",
    paragraphs: [
      "Most families find the hardest part is keeping the list current once more than one person is helping.",
      `That is what ${SITE_NAME} is for: one shared place for updates, appointments, medicines, and supplies, easy to read on any phone.`,
      "It is free for one household of up to five people.",
    ],
    button: {
      label: "See how it works",
      href: `${SITE_URL}/how-it-works?utm_source=email&utm_medium=lead&utm_campaign=checklist_day3`,
    },
  };
  const second = {
    heading: "Three small habits that make handovers easier",
    paragraphs: [
      "1. Write the date on every update, even short ones.",
      "2. Copy medicine names exactly from the label, never from memory.",
      "3. Agree who checks in next before you hang up.",
      `If you would like a shared place to keep all of this, you can start ${SITE_NAME} for free.`,
    ],
    button: {
      label: "Start free",
      href: `${SITE_URL}/auth/sign-up?utm_source=email&utm_medium=lead&utm_campaign=checklist_day7`,
    },
  };
  return [
    { days: 3, ...first },
    { days: 7, ...second },
  ].map((email) => ({
    days: email.days,
    subject: email.heading,
    html: layout({ ...email, footer: marketingFooter(token) }),
    text: textVersion(
      email.heading,
      email.paragraphs,
      email.button.href,
      marketingTextFooter(token),
    ),
  }));
}

export function contactEmail(input: {
  name: string;
  email: string;
  topic: string;
  message: string;
}): Message {
  const heading = `New message: ${input.topic}`;
  const paragraphs = [
    `From: ${input.name} <${input.email}>`,
    `Topic: ${input.topic}`,
    ...input.message.split(/\n{2,}/),
  ];
  return {
    subject: `[Contact] ${input.topic} from ${input.name}`.slice(0, 200),
    html: layout({
      heading,
      paragraphs,
      footer: "Sent from the contact form. Reply to answer them directly.",
    }),
    text: textVersion(heading, paragraphs),
  };
}
