import Link from "next/link";

import { JsonLd, SectionHead } from "@/components/marketing/blocks";
import { CtaBand } from "@/components/marketing/cta-band";
import { MarketingPage } from "@/components/marketing/decor";
import { PLAN_LIMITS, PLUS_PRICE, PLUS_TRIAL_DAYS } from "@/lib/plans";
import { pageMetadata } from "@/lib/seo";
import { SUPPORT_EMAIL } from "@/lib/site";
import styles from "@/styles/pages/marketing/marketing.module.scss";

export const metadata = pageMetadata({
  title: "Common questions",
  description:
    "Answers about Kinlight: who it is for, privacy, roles, AI summaries, cost, cancelling, and accessibility.",
  path: "/faq",
});

const groups = [
  {
    heading: "Getting started",
    items: [
      {
        q: "Who is Kinlight for?",
        a: "Families and caregivers looking after someone: an aging parent, a child with additional needs, or a partner recovering from illness.",
      },
      {
        q: "Does the person being cared for need an account?",
        a: "No. The people helping can keep the record. They can have an account if they would like one.",
      },
      {
        q: "I find small text hard to read. Can I change it?",
        a: "Yes. Press Display at the top of the page to make text bigger, raise the contrast, underline links, or reduce movement.",
      },
    ],
  },
  {
    heading: "Privacy",
    items: [
      {
        q: "Who can see our family’s information?",
        a: "The people you invite to your household. The database checks membership on every request.",
      },
      { q: "Do you sell our information?", a: "No." },
      {
        q: "What does the AI see?",
        a: "When Kinlight AI writes a summary or answers a question, the records needed for that request are sent to our AI provider, Anthropic. On the free plan this happens only when you ask. With Family Plus, a daily brief is also written when you open your dashboard.",
      },
      {
        q: "Can we delete our account?",
        a: "Yes, from Settings. Shared household records may stay with another owner so other members do not lose them.",
      },
    ],
  },
  {
    heading: "Cost",
    items: [
      {
        q: "What is free?",
        a: `One household with up to ${PLAN_LIMITS.free.membersPerHousehold} people, all the planning tools, and ${PLAN_LIMITS.free.aiRequestsPerMonth} AI requests a month.`,
      },
      {
        q: "What does Family Plus cost?",
        a: `$${PLUS_PRICE.monthly} a month or $${PLUS_PRICE.yearly} a year, with a ${PLUS_TRIAL_DAYS}-day free trial. It covers up to ${PLAN_LIMITS.plus.households} households with no limit on members, and up to ${PLAN_LIMITS.plus.aiRequestsPerMonth} AI requests a month.`,
      },
      {
        q: "How do I cancel?",
        a: "Go to Settings, then Plan and billing, then Manage billing. You keep Family Plus until the end of the period you have paid for. If you cancel during the trial you are not charged.",
      },
      {
        q: "What happens to our records if we stop paying?",
        a: "Nothing is deleted. You move to the free plan and cannot add more households or members beyond its limits.",
      },
    ],
  },
  {
    heading: "Help",
    items: [
      {
        q: "Is Kinlight a medical service?",
        a: "No. It helps your family stay organized. It does not diagnose or give medical advice. In an emergency, call your local emergency number.",
      },
      {
        q: "How do I get help?",
        a: `Email ${SUPPORT_EMAIL} or use the contact page.`,
      },
    ],
  },
];

export default function FaqPage() {
  return (
    <MarketingPage>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: groups
            .flatMap((group) => group.items)
            .map((item) => ({
              "@type": "Question",
              name: item.q,
              acceptedAnswer: { "@type": "Answer", text: item.a },
            })),
        }}
      />
      <section className={styles.hero}>
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}>Questions</p>
          <h1 className={styles.display}>Common questions</h1>
          <p className={styles.lead}>
            Not here?{" "}
            <Link href="/contact" className={styles.textLink}>
              Ask us
            </Link>
          </p>
        </div>
      </section>

      {groups.map((group) => (
        <section key={group.heading}>
          <SectionHead title={group.heading} />
          <div className={styles.faq}>
            {group.items.map((item) => (
              <details
                key={item.q}
                className={`${styles.card} ${styles.faqItem}`}
              >
                <summary>{item.q}</summary>
                <p className={styles.faqAnswer}>{item.a}</p>
              </details>
            ))}
          </div>
        </section>
      ))}

      <CtaBand secondaryHref="/pricing" secondaryLabel="See pricing" />
    </MarketingPage>
  );
}
