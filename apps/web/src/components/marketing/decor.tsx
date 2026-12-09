import type { ReactNode } from "react";

import styles from "@/styles/pages/marketing/marketing.module.scss";

export function MarketingPage({ children }: { children: ReactNode }) {
  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <div className={styles.stack}>{children}</div>
      </div>
    </div>
  );
}
