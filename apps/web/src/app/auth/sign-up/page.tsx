import { Check } from "lucide-react";
import type { Metadata } from "next";

import { AuthForm } from "@/components/auth/auth-form";
import { PLAN_LIMITS } from "@/lib/plans";
import { safeRedirectPath } from "@/lib/safe-redirect";
import { pageMetadata } from "@/lib/seo";
import styles from "./page.module.scss";

export const metadata: Metadata = pageMetadata({
  title: "Create your free account",
  description:
    "Start Kinlight free: one shared, private place for your family's care updates, appointments, tasks, and supplies.",
  path: "/auth/sign-up",
});

const benefits = [
  "Share an update once and everyone sees it",
  "Appointments, medicines, and tasks in one calendar",
  "Invite family and helpers into your private household",
  "Large, clear text that works on any phone",
];

export default async function SignUpPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  const redirectTo = safeRedirectPath(next);
  const upgrading = redirectTo.startsWith("/settings/billing");

  return (
    <div className={styles.signUpShell}>
      <div className={styles.formPane}>
        <AuthForm mode="sign-up" redirectTo={redirectTo} />
      </div>

      <aside className={styles.featurePanel} aria-labelledby="signup-benefits">
        <h2 id="signup-benefits" className={styles.title}>
          {upgrading
            ? "Create your account, then start your Family Plus trial"
            : "What you get, free"}
        </h2>
        <ul className={styles.featureList}>
          {benefits.map((benefit) => (
            <li key={benefit}>
              <Check size={22} aria-hidden />
              {benefit}
            </li>
          ))}
        </ul>
        <p className={styles.copy}>
          Free for one household of up to {PLAN_LIMITS.free.membersPerHousehold}{" "}
          people. No card needed.
        </p>
      </aside>
    </div>
  );
}
