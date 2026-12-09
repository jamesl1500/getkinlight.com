import { CalendarDays, Check, Heart, ListChecks } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import {
  ExamplePanel,
  JsonLd,
  SectionHead,
} from "@/components/marketing/blocks";
import { CtaBand } from "@/components/marketing/cta-band";
import { MarketingPage } from "@/components/marketing/decor";
import { TrackedLink } from "@/components/marketing/tracked-link";
import { audiences, getAudience } from "@/content/audiences";
import { pageMetadata } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";
import styles from "@/styles/pages/marketing/marketing.module.scss";

type Props = { params: Promise<{ audience: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return audiences.map((audience) => ({ audience: audience.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const audience = getAudience((await params).audience);
  if (!audience) return {};
  return pageMetadata({
    title: audience.metaTitle,
    description: audience.metaDescription,
    path: `/for/${audience.slug}`,
  });
}

const icons = [Heart, CalendarDays, ListChecks];

export default async function AudiencePage({ params }: Props) {
  const audience = getAudience((await params).audience);
  if (!audience) notFound();

  return (
    <MarketingPage>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                {
                  "@type": "ListItem",
                  position: 1,
                  name: "Home",
                  item: SITE_URL,
                },
                {
                  "@type": "ListItem",
                  position: 2,
                  name: audience.navLabel,
                  item: `${SITE_URL}/for/${audience.slug}`,
                },
              ],
            },
            {
              "@type": "FAQPage",
              mainEntity: audience.questions.map((item) => ({
                "@type": "Question",
                name: item.q,
                acceptedAnswer: { "@type": "Answer", text: item.a },
              })),
            },
          ],
        }}
      />

      <section className={`${styles.hero} ${styles.heroSplit}`}>
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}>{audience.eyebrow}</p>
          <h1 className={styles.display}>{audience.headline}</h1>
          <p className={styles.lead}>{audience.lead}</p>
          <div className={styles.actions}>
            <TrackedLink
              href="/auth/sign-up"
              className={styles.btnPrimary}
              placement={`audience-${audience.slug}`}
            >
              Start free
            </TrackedLink>
            <Link
              href={`/guides/care-handoff-checklist?from=${audience.slug}`}
              className={styles.btnGhost}
            >
              Get the free checklist
            </Link>
          </div>
          <ul className={styles.checks}>
            <li>
              <Check size={20} aria-hidden />
              No card needed
            </li>
            <li>
              <Check size={20} aria-hidden />
              Private to your family
            </li>
          </ul>
        </div>
        <ExamplePanel
          caption="An example of what you might see"
          items={audience.example.map((item, index) => ({
            ...item,
            icon: icons[index % icons.length],
          }))}
        />
      </section>

      <section>
        <SectionHead title="Sound familiar?" />
        <ul className={styles.grid}>
          {audience.problems.map((problem) => (
            <li key={problem.title} className={`${styles.card} ${styles.tile}`}>
              <h3 className={styles.cardTitle}>{problem.title}</h3>
              <p>{problem.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <SectionHead title="Questions people ask" />
        <div className={styles.faq}>
          {audience.questions.map((item) => (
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

      <CtaBand secondaryHref="/pricing" secondaryLabel="See pricing" />
    </MarketingPage>
  );
}
