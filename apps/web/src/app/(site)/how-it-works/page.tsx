import { SectionHead } from "@/components/marketing/blocks";
import { CtaBand } from "@/components/marketing/cta-band";
import { MarketingPage } from "@/components/marketing/decor";
import { TrackedLink } from "@/components/marketing/tracked-link";
import { pageMetadata } from "@/lib/seo";
import styles from "@/styles/pages/marketing/marketing.module.scss";

export const metadata = pageMetadata({
  title: "How it works",
  description:
    "Create a household, invite the people who help, and keep updates, appointments, and jobs together. Here is the whole setup, step by step.",
  path: "/how-it-works",
});

const steps = [
  {
    title: "Create your account",
    body: "Use your email address and a password. Then tell us your name.",
  },
  {
    title: "Set up your household",
    body: "Name it, and add the person or people being cared for.",
  },
  {
    title: "Invite the people who help",
    body: "Create an invitation for their email address and send them the secure link.",
  },
  {
    title: "Add updates and appointments",
    body: "Record how the day went and put what is coming up on the calendar.",
  },
  {
    title: "Share out the jobs",
    body: "Put names against tasks and keep the supply list up to date.",
  },
];

const roles = [
  {
    title: "Owner",
    body: "Invites and removes people, changes roles, assigns jobs, and manages billing. Usually the main organizer.",
  },
  {
    title: "Caregiver",
    body: "Reads and adds to the shared records, and can assign jobs to people.",
  },
  {
    title: "Member",
    body: "Reads and adds to the shared records. Good for relatives and friends who help out.",
  },
];

export default function HowItWorksPage() {
  return (
    <MarketingPage>
      <section className={styles.hero}>
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}>How it works</p>
          <h1 className={styles.display}>Set up in five short steps</h1>
          <p className={styles.lead}>
            You can stop after any step and come back later.
          </p>
          <div className={styles.actions}>
            <TrackedLink
              href="/auth/sign-up"
              className={styles.btnPrimary}
              placement="how-it-works"
            >
              Start free
            </TrackedLink>
          </div>
        </div>
      </section>

      <section>
        <ol className={styles.steps}>
          {steps.map((step) => (
            <li key={step.title} className={`${styles.card} ${styles.step}`}>
              <div>
                <h2 className={styles.cardTitle}>{step.title}</h2>
                <p>{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <SectionHead title="Who can do what">
          Anyone in a household can see its shared records, so invite only
          people you trust with them.
        </SectionHead>
        <ul className={styles.grid}>
          {roles.map((role) => (
            <li key={role.title} className={`${styles.card} ${styles.tile}`}>
              <h3 className={styles.cardTitle}>{role.title}</h3>
              <p>{role.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <CtaBand
        title="Ready when you are"
        secondaryHref="/faq"
        secondaryLabel="Read common questions"
      />
    </MarketingPage>
  );
}
