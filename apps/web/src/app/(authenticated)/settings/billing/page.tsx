import { CreditCard } from "lucide-react";
import { Suspense } from "react";

import { BillingPanel } from "@/components/settings/billing-panel";
import styles from "@/components/settings/settings.module.scss";

export const metadata = { title: "Plan and billing" };

export default function BillingSettingsPage() {
  return (
    <section className={styles.sectionStack}>
      <div className={styles.sectionHeading}>
        <span className={styles.sectionIcon}>
          <CreditCard size={20} aria-hidden />
        </span>
        <div>
          <p className={styles.eyebrow}>Your plan</p>
          <h2>Plan and billing</h2>
          <p>See what your plan includes, upgrade, or manage payments.</p>
        </div>
      </div>
      <Suspense>
        <BillingPanel />
      </Suspense>
    </section>
  );
}
