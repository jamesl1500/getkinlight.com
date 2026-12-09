"use client";

import { Check } from "lucide-react";
import { useId, useState } from "react";

import { TrackedLink } from "@/components/marketing/tracked-link";
import { PLAN_LIMITS, PLUS_PRICE, PLUS_TRIAL_DAYS } from "@/lib/plans";
import styles from "@/styles/pages/marketing/marketing.module.scss";

const freeFeatures = [
  `${PLAN_LIMITS.free.households} household`,
  `Up to ${PLAN_LIMITS.free.membersPerHousehold} people`,
  "Care updates, calendar, tasks, and supplies",
  "Phone and computer apps",
  `${PLAN_LIMITS.free.aiRequestsPerMonth} Kinlight AI requests a month`,
];

const plusFeatures = [
  `Up to ${PLAN_LIMITS.plus.households} households`,
  "No limit on people",
  "Everything in Free",
  "A daily brief ready each morning",
  `Up to ${PLAN_LIMITS.plus.aiRequestsPerMonth} Kinlight AI requests a month`,
];

export function PricingPlans() {
  const groupId = useId();
  const [interval, setInterval] = useState<"month" | "year">("year");
  const yearlySaving = PLUS_PRICE.monthly * 12 - PLUS_PRICE.yearly;
  const plusNext = `/settings/billing?start=${interval}`;

  return (
    <div className={styles.stack}>
      <fieldset className={styles.toggle}>
        <legend id={groupId}>How would you like to pay for Family Plus?</legend>
        <label>
          <input
            type="radio"
            name="interval"
            value="month"
            checked={interval === "month"}
            onChange={() => setInterval("month")}
          />
          <span>Monthly</span>
        </label>
        <label>
          <input
            type="radio"
            name="interval"
            value="year"
            checked={interval === "year"}
            onChange={() => setInterval("year")}
          />
          <span>Yearly, save ${yearlySaving}</span>
        </label>
      </fieldset>

      <div className={styles.planGrid}>
        <article
          className={`${styles.card} ${styles.plan}`}
          aria-labelledby="plan-free"
        >
          <h2 id="plan-free" className={styles.cardTitle}>
            Free
          </h2>
          <p className={styles.planPrice}>
            <strong>$0</strong>
            <span>for as long as you like</span>
          </p>
          <ul className={styles.planList}>
            {freeFeatures.map((feature) => (
              <li key={feature}>
                <Check size={20} aria-hidden />
                {feature}
              </li>
            ))}
          </ul>
          <TrackedLink
            href="/auth/sign-up"
            className={`${styles.btnGhost} ${styles.planCta}`}
            placement="pricing-free"
          >
            Start free
          </TrackedLink>
          <p className={styles.planNote}>No card needed.</p>
        </article>

        <article
          className={`${styles.card} ${styles.plan} ${styles.planFeatured}`}
          aria-labelledby="plan-plus"
        >
          <p className={styles.planTag}>For bigger families</p>
          <h2 id="plan-plus" className={styles.cardTitle}>
            Family Plus
          </h2>
          <p className={styles.planPrice} aria-live="polite">
            <strong>
              ${interval === "year" ? PLUS_PRICE.yearly : PLUS_PRICE.monthly}
            </strong>
            <span>{interval === "year" ? "a year" : "a month"}</span>
          </p>
          <ul className={styles.planList}>
            {plusFeatures.map((feature) => (
              <li key={feature}>
                <Check size={20} aria-hidden />
                {feature}
              </li>
            ))}
          </ul>
          <TrackedLink
            href={`/auth/sign-up?next=${encodeURIComponent(plusNext)}`}
            className={`${styles.btnPrimary} ${styles.planCta}`}
            placement={`pricing-plus-${interval}`}
          >
            Try free for {PLUS_TRIAL_DAYS} days
          </TrackedLink>
          <p className={styles.planNote}>
            Card needed to start the trial. Cancel before day {PLUS_TRIAL_DAYS}{" "}
            and you pay nothing. Already have an account?{" "}
            <a href={`/auth/sign-in?next=${encodeURIComponent(plusNext)}`}>
              Sign in to upgrade
            </a>
            .
          </p>
        </article>
      </div>
    </div>
  );
}
