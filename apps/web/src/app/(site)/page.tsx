import {
  CalendarDays,
  Check,
  ClipboardList,
  Heart,
  MessageCircle,
  Package,
  Sparkles,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import {
  ExamplePanel,
  FeatureGrid,
  JsonLd,
  SectionHead,
} from "@/components/marketing/blocks";
import { CtaBand } from "@/components/marketing/cta-band";
import { MarketingPage } from "@/components/marketing/decor";
import { TrackedLink } from "@/components/marketing/tracked-link";
import { audiences } from "@/content/audiences";
import {
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_URL,
  SUPPORT_EMAIL,
} from "@/lib/site";
import styles from "@/styles/pages/marketing/marketing.module.scss";

export const metadata: Metadata = {
  title: { absolute: "Kinlight: a shared family care organizer" },
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    title: "Kinlight: a shared family care organizer",
    description: SITE_DESCRIPTION,
    url: "/",
    siteName: SITE_NAME,
    type: "website",
    images: ["/opengraph-image"],
  },
};

const features = [
  {
    icon: Heart,
    title: "Daily updates",
    body: "Write down how the day went: check-ins, moods, medications, and notes.",
  },
  {
    icon: CalendarDays,
    title: "One calendar",
    body: "Appointments, visits, meals, and medication times for the whole household.",
  },
  {
    icon: ClipboardList,
    title: "Jobs with a name on them",
    body: "See who is doing the pharmacy run, and what still needs someone.",
  },
  {
    icon: Package,
    title: "Shopping and supplies",
    body: "Note what is running low so whoever is passing the shop can pick it up.",
  },
  {
    icon: MessageCircle,
    title: "Family messages",
    body: "Talk in one place that is only for your household.",
  },
  {
    icon: Sparkles,
    title: "Plain-language summaries",
    body: "Ask Kinlight AI to sum up the records. Check it against the notes before you rely on it.",
  },
];

const steps = [
  {
    title: "Set up your household",
    body: "Create a free account and add the person you are looking after.",
  },
  {
    title: "Invite your people",
    body: "Send a link to family, friends, or caregivers who help.",
  },
  {
    title: "Add things as they happen",
    body: "A short note is enough. Everyone else can see it.",
  },
];

export default function HomePage() {
  return (
    <MarketingPage>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Organization",
              "@id": `${SITE_URL}/#organization`,
              name: SITE_NAME,
              url: SITE_URL,
              email: SUPPORT_EMAIL,
              logo: `${SITE_URL}/icon.svg`,
            },
            {
              "@type": "WebSite",
              name: SITE_NAME,
              url: SITE_URL,
              publisher: { "@id": `${SITE_URL}/#organization` },
            },
            {
              "@type": "WebApplication",
              name: SITE_NAME,
              url: SITE_URL,
              applicationCategory: "LifestyleApplication",
              operatingSystem: "Web",
              description: SITE_DESCRIPTION,
              offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
            },
          ],
        }}
      />

      <section className={`${styles.hero} ${styles.heroSplit}`}>
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}>For families who look after someone</p>
          <h1 className={styles.display}>
            Care for someone you love,{" "}
            <span className={styles.highlight}>together</span>
          </h1>
          <p className={styles.lead}>
            Kinlight keeps appointments, daily updates, jobs, and shopping in
            one calm place, so everyone helping knows what is happening.
          </p>
          <div className={styles.actions}>
            <TrackedLink
              href="/auth/sign-up"
              className={styles.btnPrimary}
              placement="home-hero"
            >
              Start free
            </TrackedLink>
            <Link href="/how-it-works" className={styles.btnGhost}>
              See how it works
            </Link>
          </div>
          <ul className={styles.checks}>
            {["No card needed", "Private to your family", "Easy to read"].map(
              (item) => (
                <li key={item}>
                  <Check size={20} aria-hidden />
                  {item}
                </li>
              ),
            )}
          </ul>
        </div>
        <ExamplePanel
          caption="An example of one family’s day"
          items={[
            {
              icon: Heart,
              title: "Morning check-in",
              detail: "Good mood, ate breakfast",
            },
            {
              icon: CalendarDays,
              title: "Physiotherapy, 2:30pm",
              detail: "Sam is driving",
            },
            {
              icon: Package,
              title: "Running low",
              detail: "Priya added three things to the list",
            },
          ]}
        />
      </section>

      <section>
        <SectionHead
          eyebrow="What is inside"
          title="Everything the family needs to keep track of"
        >
          Use all of it, or just the calendar. Nothing here needs training.
        </SectionHead>
        <FeatureGrid items={features} />
      </section>

      <section>
        <SectionHead eyebrow="Getting started" title="Three simple steps" />
        <ol className={styles.steps}>
          {steps.map((step) => (
            <li key={step.title} className={`${styles.card} ${styles.step}`}>
              <div>
                <h3 className={styles.cardTitle}>{step.title}</h3>
                <p>{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <SectionHead eyebrow="Who it helps" title="Find your situation" />
        <ul className={`${styles.grid} ${styles.grid2}`}>
          {audiences.map((audience) => (
            <li key={audience.slug}>
              <Link
                href={`/for/${audience.slug}`}
                className={`${styles.card} ${styles.tile}`}
              >
                <h3 className={styles.cardTitle}>{audience.navLabel}</h3>
                <p>{audience.lead}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className={`${styles.card} ${styles.cardPad}`}>
        <h2 className={styles.title}>Made to be easy on everyone</h2>
        <p className={styles.prose}>
          Large, clear text. Big buttons. Works with a keyboard. Open the{" "}
          <strong>Display</strong> button at the top of the page to make text
          bigger, raise the contrast, or stop movement.
        </p>
        <Link href="/accessibility" className={styles.textLink}>
          Our accessibility statement
        </Link>
      </section>

      <CtaBand />
    </MarketingPage>
  );
}
