import type { Metadata } from "next";

import { MarketingPage } from "@/components/marketing/decor";
import { TokenAction } from "@/components/marketing/token-action";
import { pageMetadata } from "@/lib/seo";
import styles from "@/styles/pages/marketing/marketing.module.scss";

export const metadata: Metadata = pageMetadata({
  title: "Confirm your email",
  description:
    "Confirm your email to receive the Kinlight care handoff checklist.",
  path: "/guides/confirm",
  index: false,
});

export default async function ConfirmLeadPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  return (
    <MarketingPage>
      <section
        className={`${styles.card} ${styles.cardPad} ${styles.statusCard}`}
      >
        <h1 className={styles.title}>Confirm your email</h1>
        <p className={styles.prose}>
          Press the button and we will email you the care handoff checklist.
        </p>
        <TokenAction
          endpoint="/api/v1/leads/confirm"
          token={token ?? null}
          label="Yes, send me the checklist"
        />
      </section>
    </MarketingPage>
  );
}
