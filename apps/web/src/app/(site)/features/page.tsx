import {
  Accessibility,
  Bell,
  CalendarDays,
  ClipboardList,
  Heart,
  Lock,
  MessageCircle,
  Package,
  Sparkles,
  UsersRound,
} from "lucide-react";

import { FeatureGrid } from "@/components/marketing/blocks";
import { CtaBand } from "@/components/marketing/cta-band";
import { MarketingPage } from "@/components/marketing/decor";
import { pageMetadata } from "@/lib/seo";
import styles from "@/styles/pages/marketing/marketing.module.scss";

export const metadata = pageMetadata({
  title: "Features",
  description:
    "Care updates, a shared calendar, jobs with owners, a supply list, family messages, and optional AI summaries in one private household space.",
  path: "/features",
});

const features = [
  {
    icon: Heart,
    title: "Care updates",
    body: "Record check-ins, medications, meals, moods, and notes so relatives and caregivers stay in step without repeated calls.",
  },
  {
    icon: CalendarDays,
    title: "Shared calendar",
    body: "Appointments, events, meals, and medication times, including ones that repeat.",
  },
  {
    icon: ClipboardList,
    title: "Task board",
    body: "Give each job to a person and see what is still open.",
  },
  {
    icon: Package,
    title: "Supply list",
    body: "Keep one list of what is needed and tick things off when they are bought.",
  },
  {
    icon: MessageCircle,
    title: "Household messages",
    body: "A private conversation for the people in your household.",
  },
  {
    icon: Sparkles,
    title: "Kinlight AI",
    body: "Daily summaries, handover notes, and answers drawn from your own records. It can also turn a note or a photo of an appointment card into a draft for you to check.",
  },
  {
    icon: UsersRound,
    title: "Owners and members",
    body: "The household owner invites and removes people. Everyone invited can read and add to the shared records.",
  },
  {
    icon: Bell,
    title: "Notifications",
    body: "See what has changed since you last looked.",
  },
  {
    icon: Accessibility,
    title: "Easy to read",
    body: "Bigger text, high contrast, and less movement are one button away.",
  },
  {
    icon: Lock,
    title: "Private to your household",
    body: "The database itself checks membership, so other families cannot reach your records.",
  },
];

export default function FeaturesPage() {
  return (
    <MarketingPage>
      <section className={styles.hero}>
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}>Features</p>
          <h1 className={styles.display}>What Kinlight does</h1>
          <p className={styles.lead}>
            Simple tools for the everyday work of looking after someone.
          </p>
        </div>
      </section>
      <section>
        <FeatureGrid items={features} headingLevel={2} />
      </section>
      <CtaBand title="Try it with your own family" />
    </MarketingPage>
  );
}
