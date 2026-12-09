import type { Metadata } from "next";

import { MarketingPage } from "@/components/marketing/decor";
import { TokenAction } from "@/components/marketing/token-action";
import { pageMetadata } from "@/lib/seo";
import styles from "@/styles/pages/marketing/marketing.module.scss";

export const metadata: Metadata = pageMetadata({
  title: "Stop emails",
  description: "Stop emails from Kinlight.",
  path: "/guides/unsubscribe",
  index: false,
});

export default async function UnsubscribePage({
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
        <h1 className={styles.title}>Stop emails from Kinlight</h1>
        <p className={styles.prose}>
          This stops the checklist emails and tips. It does not affect a
          Kinlight account, if you have one.
        </p>
        <TokenAction
          endpoint="/api/v1/leads/unsubscribe"
          token={token ?? null}
          label="Stop all emails"
        />
      </section>
    </MarketingPage>
  );
}
