import { CalendarDays, Check, Heart, ListChecks } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ExamplePanel, SectionHead } from "@/components/marketing/blocks";
import { MarketingPage } from "@/components/marketing/decor";
import { TrackedLink } from "@/components/marketing/tracked-link";
import { campaigns, getCampaign } from "@/content/campaigns";
import { PLAN_LIMITS } from "@/lib/plans";
import { pageMetadata } from "@/lib/seo";
import styles from "@/styles/pages/marketing/marketing.module.scss";

type Props = { params: Promise<{ campaign: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return campaigns.map((campaign) => ({ campaign: campaign.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const campaign = getCampaign((await params).campaign);
  if (!campaign) return {};
  return pageMetadata({
    title: campaign.headline,
    description: campaign.lead,
    path: `/start/${campaign.slug}`,
    // Ad pages duplicate the audience pages; keep them out of search results.
    index: false,
  });
}

const icons = [Heart, CalendarDays, ListChecks];

export default async function CampaignPage({ params }: Props) {
  const campaign = getCampaign((await params).campaign);
  if (!campaign) notFound();
  const signUp = `/auth/sign-up`;

  return (
    <MarketingPage>
      <section className={`${styles.hero} ${styles.heroSplit}`}>
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}>{campaign.details.eyebrow}</p>
          <h1 className={styles.display}>{campaign.headline}</h1>
          <p className={styles.lead}>{campaign.lead}</p>
          <div className={styles.actions}>
            <TrackedLink
              href={signUp}
              className={styles.btnPrimary}
              placement={`ad-${campaign.slug}-hero`}
            >
              {campaign.cta}
            </TrackedLink>
          </div>
          <ul className={styles.checks}>
            <li>
              <Check size={20} aria-hidden />
              Free for up to {PLAN_LIMITS.free.membersPerHousehold} people
            </li>
            <li>
              <Check size={20} aria-hidden />
              No card needed
            </li>
            <li>
              <Check size={20} aria-hidden />
              Large, clear text on any phone
            </li>
          </ul>
        </div>
        <ExamplePanel
          caption="An example of what your family might see"
          items={campaign.details.example.map((item, index) => ({
            ...item,
            icon: icons[index % icons.length],
          }))}
        />
      </section>

      <section>
        <SectionHead title="How Kinlight helps" />
        <ul className={styles.grid}>
          {campaign.details.problems.map((problem) => (
            <li key={problem.title} className={`${styles.card} ${styles.tile}`}>
              <h3 className={styles.cardTitle}>{problem.title}</h3>
              <p>{problem.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <SectionHead title="Questions" />
        <div className={styles.faq}>
          {campaign.details.questions.map((item) => (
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

      <section className={`${styles.card} ${styles.cta}`}>
        <h2 className={styles.title}>Ready when you are</h2>
        <p className={styles.prose}>
          Set up your household in a couple of minutes, then invite the people
          who help.
        </p>
        <div className={styles.actions}>
          <TrackedLink
            href={signUp}
            className={styles.btnPrimary}
            placement={`ad-${campaign.slug}-footer`}
          >
            {campaign.cta}
          </TrackedLink>
        </div>
      </section>
    </MarketingPage>
  );
}
