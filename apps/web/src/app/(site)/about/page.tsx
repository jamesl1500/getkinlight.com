import { Compass, HandHeart, Leaf, Lock } from "lucide-react";

import { FeatureGrid, SectionHead } from "@/components/marketing/blocks";
import { CtaBand } from "@/components/marketing/cta-band";
import { MarketingPage } from "@/components/marketing/decor";
import { pageMetadata } from "@/lib/seo";
import styles from "@/styles/pages/marketing/marketing.module.scss";

export const metadata = pageMetadata({
  title: "About us",
  description:
    "Why we are building Kinlight: a calm, private, easy-to-read place for families and caregivers to organize looking after someone.",
  path: "/about",
});

const values = [
  {
    icon: HandHeart,
    title: "People, not patients",
    body: "It should feel like the kitchen table, not a hospital chart.",
  },
  {
    icon: Compass,
    title: "Usable by everyone",
    body: "We design for grandparents, teenagers, and people using assistive technology.",
  },
  {
    icon: Leaf,
    title: "Calm",
    body: "No streaks, no pressure, nothing designed to make you anxious.",
  },
  {
    icon: Lock,
    title: "Private",
    body: "We do not sell your information, and analytics stay off unless you allow them.",
  },
];

export default function AboutPage() {
  return (
    <MarketingPage>
      <section className={`${styles.hero} ${styles.heroSplit}`}>
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}>About us</p>
          <h1 className={styles.display}>
            Looking after someone should not be a one-person job
          </h1>
          <p className={styles.lead}>
            Too often one person holds it all in their head: the medication
            times, the lifts, who said they would call. Kinlight puts it where
            everyone can see it and help.
          </p>
        </div>
        <div className={`${styles.card} ${styles.cardPad}`}>
          <p className={styles.prose}>
            <strong>Kin</strong> means the people who show up.{" "}
            <strong>Light</strong> is the small comfort of knowing someone else
            is paying attention too.
          </p>
        </div>
      </section>
      <section>
        <SectionHead title="What we care about" />
        <FeatureGrid items={values} />
      </section>
      <CtaBand
        title="Tell us what would help"
        body="We are an early product. If something is missing or hard to use, we want to hear it."
        secondaryHref="/contact"
        secondaryLabel="Send us a message"
      />
    </MarketingPage>
  );
}
