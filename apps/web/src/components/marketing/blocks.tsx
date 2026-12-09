import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import styles from "@/styles/pages/marketing/marketing.module.scss";

export type Feature = { icon: LucideIcon; title: string; body: string };

export function FeatureGrid({
  items,
  headingLevel = 3,
}: {
  items: Feature[];
  headingLevel?: 2 | 3;
}) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return (
    <ul className={styles.grid}>
      {items.map(({ icon: Icon, title, body }) => (
        <li key={title} className={`${styles.card} ${styles.tile}`}>
          <span className={styles.tileIcon}>
            <Icon size={24} aria-hidden />
          </span>
          <Heading className={styles.cardTitle}>{title}</Heading>
          <p>{body}</p>
        </li>
      ))}
    </ul>
  );
}

export function ExamplePanel({
  caption,
  items,
}: {
  caption: string;
  items: Array<{ icon: LucideIcon; title: string; detail: string }>;
}) {
  return (
    <figure className={`${styles.card} ${styles.panel}`}>
      <figcaption>{caption}</figcaption>
      <ul>
        {items.map(({ icon: Icon, title, detail }) => (
          <li key={title}>
            <span className={styles.tileIcon}>
              <Icon size={22} aria-hidden />
            </span>
            <div>
              <b>{title}</b>
              {detail}
            </div>
          </li>
        ))}
      </ul>
    </figure>
  );
}

export function SectionHead({
  eyebrow,
  title,
  children,
}: {
  eyebrow?: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className={styles.sectionHead}>
      {eyebrow ? <p className={styles.eyebrow}>{eyebrow}</p> : null}
      <h2 className={styles.title}>{title}</h2>
      {children ? <p className={styles.prose}>{children}</p> : null}
    </div>
  );
}

export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
