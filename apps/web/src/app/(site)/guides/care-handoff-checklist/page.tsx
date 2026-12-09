import { Check } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { JsonLd, SectionHead } from "@/components/marketing/blocks";
import { CtaBand } from "@/components/marketing/cta-band";
import { MarketingPage } from "@/components/marketing/decor";
import { LeadForm } from "@/components/marketing/lead-form";
import {
  CHECKLIST_SUMMARY,
  CHECKLIST_TITLE,
  checklist,
} from "@/content/checklist";
import { pageMetadata } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";
import styles from "@/styles/pages/marketing/marketing.module.scss";

export const metadata: Metadata = pageMetadata({
  title: "Free care handoff checklist for families",
  description:
    "A free, printable checklist for handing over care to a sibling, friend, or paid helper: contacts, medicines, routines, appointments, and supplies.",
  path: "/guides/care-handoff-checklist",
});

export default function ChecklistLandingPage() {
  return (
    <MarketingPage>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "HowTo",
          name: CHECKLIST_TITLE,
          description: CHECKLIST_SUMMARY,
          url: `${SITE_URL}/guides/care-handoff-checklist`,
          step: checklist.map((section, index) => ({
            "@type": "HowToStep",
            position: index + 1,
            name: section.title,
            text: section.items.join(". "),
          })),
        }}
      />

      <section className={`${styles.hero} ${styles.heroSplit}`}>
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}>Free printable guide</p>
          <h1 className={styles.display}>{CHECKLIST_TITLE}</h1>
          <p className={styles.lead}>{CHECKLIST_SUMMARY}</p>
          <ul className={styles.checks}>
            <li>
              <Check size={20} aria-hidden />
              Six short sections, large print
            </li>
            <li>
              <Check size={20} aria-hidden />
              Works on paper or on your phone
            </li>
            <li>
              <Check size={20} aria-hidden />
              Free, with nothing to install
            </li>
          </ul>
          <p>
            <Link
              href="/guides/care-handoff-checklist/print"
              className={styles.textLink}
            >
              Prefer to open it now? View the printable checklist
            </Link>
          </p>
        </div>
        <LeadForm source="checklist" />
      </section>

      <section>
        <SectionHead title="What is inside">
          Each section takes a few minutes. Fill in what you know and leave the
          rest for later.
        </SectionHead>
        <ol className={styles.grid}>
          {checklist.map((section) => (
            <li key={section.title} className={`${styles.card} ${styles.tile}`}>
              <h3 className={styles.cardTitle}>{section.title}</h3>
              <p>{section.why}</p>
            </li>
          ))}
        </ol>
      </section>

      <CtaBand
        title="Keep the checklist up to date, together"
        body="Kinlight keeps contacts, medicines, appointments, and supplies in one shared place your whole family can read."
        secondaryHref="/how-it-works"
        secondaryLabel="See how it works"
      />
    </MarketingPage>
  );
}
