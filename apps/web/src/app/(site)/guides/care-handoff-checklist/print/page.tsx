import type { Metadata } from "next";

import { MarketingPage } from "@/components/marketing/decor";
import { PrintButton } from "@/components/marketing/print-button";
import {
  CHECKLIST_SUMMARY,
  CHECKLIST_TITLE,
  checklist,
} from "@/content/checklist";
import { pageMetadata } from "@/lib/seo";
import styles from "@/styles/pages/marketing/checklist.module.scss";
import marketing from "@/styles/pages/marketing/marketing.module.scss";

export const metadata: Metadata = pageMetadata({
  title: CHECKLIST_TITLE,
  description: CHECKLIST_SUMMARY,
  path: "/guides/care-handoff-checklist/print",
  index: false,
});

export default function PrintableChecklistPage() {
  return (
    <MarketingPage>
      <article className={styles.sheet}>
        <header className={styles.header}>
          <p className={marketing.eyebrow}>Kinlight · getkinlight.com</p>
          <h1 className={marketing.title}>{CHECKLIST_TITLE}</h1>
          <p className={marketing.prose}>{CHECKLIST_SUMMARY}</p>
          <dl className={styles.meta}>
            <div>
              <dt>Caring for</dt>
              <dd />
            </div>
            <div>
              <dt>Filled in by</dt>
              <dd />
            </div>
            <div>
              <dt>Date</dt>
              <dd />
            </div>
          </dl>
          <div className={marketing.noPrint}>
            <PrintButton />
          </div>
        </header>

        {checklist.map((section) => (
          <section key={section.title} className={styles.section}>
            <h2>{section.title}</h2>
            <p className={styles.why}>{section.why}</p>
            <ul>
              {section.items.map((item) => (
                <li key={item}>
                  <span className={styles.box} aria-hidden />
                  <span className={styles.item}>{item}</span>
                  <span className={styles.line} aria-hidden />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </article>
    </MarketingPage>
  );
}
