import Link from "next/link";

import styles from "@/styles/pages/marketing/marketing.module.scss";
import { TrackedLink } from "./tracked-link";

export function CtaBand({
  title = "Bring your people into one calm place",
  body = "It is free to start. Set up your household, then invite the people who help.",
  primaryHref = "/auth/sign-up",
  primaryLabel = "Start free",
  secondaryHref = "/how-it-works",
  secondaryLabel = "See how it works",
}: {
  title?: string;
  body?: string;
  primaryHref?: string;
  primaryLabel?: string;
  secondaryHref?: string;
  secondaryLabel?: string;
}) {
  return (
    <section className={`${styles.card} ${styles.cta}`}>
      <h2 className={styles.title}>{title}</h2>
      <p className={styles.prose}>{body}</p>
      <div className={styles.actions}>
        <TrackedLink
          href={primaryHref}
          className={styles.btnPrimary}
          placement="cta-band"
        >
          {primaryLabel}
        </TrackedLink>
        <Link href={secondaryHref} className={styles.btnGhost}>
          {secondaryLabel}
        </Link>
      </div>
    </section>
  );
}
