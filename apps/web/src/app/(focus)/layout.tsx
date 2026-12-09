import Link from "next/link";

import { Brand } from "@/components/site/brand";
import { ConsentBanner } from "@/components/site/consent-banner";
import { DisplayOptions } from "@/components/site/display-options";
import { FunnelTracker } from "@/components/site/funnel-tracker";
import styles from "@/styles/pages/marketing/marketing.module.scss";

// Distraction-free layout for ad landing pages: no site menu, one action.
export default function FocusLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <header className={styles.focusHeader}>
        <Brand />
        <DisplayOptions />
      </header>
      <main id="main" tabIndex={-1}>
        {children}
      </main>
      <footer className={styles.focusFooter}>
        <Link href="/privacy">Privacy</Link>
        <Link href="/terms">Terms</Link>
        <Link href="/cookies">Cookies</Link>
        <Link href="/contact">Contact</Link>
      </footer>
      <ConsentBanner />
      <FunnelTracker />
    </>
  );
}
