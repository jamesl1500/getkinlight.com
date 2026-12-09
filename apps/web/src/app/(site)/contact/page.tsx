import type { Metadata } from "next";
import { BookOpen, Mail, ShieldCheck } from "lucide-react";
import Link from "next/link";

import { ContactForm } from "@/components/marketing/contact-form";
import { MarketingPage } from "@/components/marketing/decor";
import { pageMetadata } from "@/lib/seo";
import { SUPPORT_EMAIL } from "@/lib/site";
import styles from "@/styles/pages/marketing/marketing.module.scss";

export const metadata: Metadata = pageMetadata({
  title: "Contact us",
  description:
    "Questions, feedback, privacy requests, or help getting your family set up. A real person reads every message.",
  path: "/contact",
});

const channels = [
  {
    icon: Mail,
    title: "Email",
    body: (
      <>
        Write to <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>. We
        usually reply within two working days.
      </>
    ),
  },
  {
    icon: BookOpen,
    title: "Quick answers",
    body: (
      <>
        Most questions about setup, roles, and plans are answered on the{" "}
        <Link href="/faq">questions page</Link>.
      </>
    ),
  },
  {
    icon: ShieldCheck,
    title: "Privacy requests",
    body: (
      <>
        To see, export, or delete your data, use the form and choose
        &ldquo;Privacy and data&rdquo;. See our{" "}
        <Link href="/privacy">privacy policy</Link>.
      </>
    ),
  },
];

export default function ContactPage() {
  return (
    <MarketingPage>
      <section className={`${styles.hero} ${styles.heroCentered}`}>
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}>Help</p>
          <h1 className={styles.display}>Talk to a real person</h1>
          <p className={styles.lead}>
            We read every message. Whether you are thinking about Kinlight for
            your family or something is not working, tell us.
          </p>
        </div>
      </section>

      <section className={styles.split}>
        <ul className={styles.stack}>
          {channels.map((channel) => {
            const Icon = channel.icon;
            return (
              <li
                key={channel.title}
                className={`${styles.card} ${styles.tile}`}
              >
                <span className={styles.tileIcon} aria-hidden>
                  <Icon size={22} />
                </span>
                <h2 className={styles.cardTitle}>{channel.title}</h2>
                <p>{channel.body}</p>
              </li>
            );
          })}
        </ul>
        <ContactForm />
      </section>
    </MarketingPage>
  );
}
