import type { Metadata } from "next";

import { JsonLd, SectionHead } from "@/components/marketing/blocks";
import { CtaBand } from "@/components/marketing/cta-band";
import { MarketingPage } from "@/components/marketing/decor";
import { PricingPlans } from "@/components/marketing/pricing-plans";
import { PLAN_LIMITS, PLUS_PRICE, PLUS_TRIAL_DAYS } from "@/lib/plans";
import { pageMetadata } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";
import styles from "@/styles/pages/marketing/marketing.module.scss";

export const metadata: Metadata = pageMetadata({
  title: "Pricing",
  description: `Kinlight is free for one household of up to ${PLAN_LIMITS.free.membersPerHousehold} people. Family Plus is $${PLUS_PRICE.monthly} a month or $${PLUS_PRICE.yearly} a year, with a ${PLUS_TRIAL_DAYS}-day free trial.`,
  path: "/pricing",
});

const questions = [
  {
    q: "Who pays for Family Plus?",
    a: "The person who owns the household. Everyone they invite gets the Plus features in that household at no extra cost.",
  },
  {
    q: "What happens after the free trial?",
    a: `After ${PLUS_TRIAL_DAYS} days your card is charged for the plan you chose. We email you before the trial ends. Cancel any time before then and you pay nothing.`,
  },
  {
    q: "Can I cancel?",
    a: "Yes, at any time from Settings, then Plan and billing. You keep Family Plus until the end of the period you paid for.",
  },
  {
    q: "What if I go back to the free plan?",
    a: `Nothing is deleted. If you have more than ${PLAN_LIMITS.free.membersPerHousehold} people or more than one household, everything stays readable, but you cannot add more until you are within the free limits again.`,
  },
  {
    q: "What counts as an AI request?",
    a: "Each question you ask Kinlight AI, each brief it writes, and each document it reads counts as one. A brief that is already made for today does not count again.",
  },
];

export default function PricingPage() {
  return (
    <MarketingPage>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Product",
          name: "Kinlight Family Plus",
          description:
            "Shared family care space with more households, unlimited people, and more AI help.",
          brand: { "@type": "Brand", name: "Kinlight" },
          offers: [
            {
              "@type": "Offer",
              price: PLUS_PRICE.monthly,
              priceCurrency: "USD",
              url: `${SITE_URL}/pricing`,
              availability: "https://schema.org/InStock",
            },
            {
              "@type": "Offer",
              price: PLUS_PRICE.yearly,
              priceCurrency: "USD",
              url: `${SITE_URL}/pricing`,
              availability: "https://schema.org/InStock",
            },
          ],
        }}
      />

      <section className={`${styles.hero} ${styles.heroCentered}`}>
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}>Pricing</p>
          <h1 className={styles.display}>Free to start. Simple to grow.</h1>
          <p className={styles.lead}>
            Most families never need to pay. Family Plus is there when your care
            circle gets bigger.
          </p>
        </div>
      </section>

      <PricingPlans />

      <section>
        <SectionHead title="Questions about plans" />
        <div className={styles.faq}>
          {questions.map((item) => (
            <details
              key={item.q}
              className={`${styles.card} ${styles.faqItem}`}
            >
              <summary>{item.q}</summary>
              <p className={styles.faqAnswer}>{item.a}</p>
            </details>
          ))}
        </div>
        <p className={styles.formNote}>
          Caring as a larger team or organization?{" "}
          <a href="/contact">Tell us what you need</a>.
        </p>
      </section>

      <CtaBand />
    </MarketingPage>
  );
}
