import { Brand } from "@/components/site/brand";
import { ConsentBanner } from "@/components/site/consent-banner";
import { DisplayOptions } from "@/components/site/display-options";
import { FunnelTracker } from "@/components/site/funnel-tracker";
import styles from "../../styles/pages/auth/layout.module.scss";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <header className={styles.authHeader}>
        <Brand />
        <DisplayOptions />
      </header>
      <main id="main" tabIndex={-1} className={styles.authShell}>
        <div className={styles.authStage}>
          <div className={styles.authStageInner}>{children}</div>
        </div>
      </main>
      <ConsentBanner />
      <FunnelTracker />
    </>
  );
}
