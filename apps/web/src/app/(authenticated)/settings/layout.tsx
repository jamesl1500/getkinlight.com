import { SettingsNavigation } from "@/components/settings/settings-navigation";
import styles from "@/components/settings/settings.module.scss";

export default function SettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className={styles.settingsPage}>
      <header className={styles.pageHeader}>
        <p className={styles.eyebrow}>Account settings</p>
        <h1>Your Kinlight space</h1>
        <p>Your profile, sign-in, household, plan, and display preferences.</p>
      </header>

      <div className={styles.settingsLayout}>
        <SettingsNavigation />
        <div className={styles.settingsContent}>{children}</div>
      </div>
    </div>
  );
}
