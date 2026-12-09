"use client";

import {
  KinlightApiError,
  type BillingInterval,
  type BillingStatusResponse,
} from "@getkinlight.com/shared";
import { Check } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import { createBrowserApiClient } from "@/lib/api/client";
import { captureAnalyticsEvent } from "@/lib/observability";
import { PLAN_LIMITS, PLUS_PRICE, PLUS_TRIAL_DAYS } from "@/lib/plans";
import styles from "./billing.module.scss";

const dateFormat = new Intl.DateTimeFormat("en", { dateStyle: "long" });

function statusSentence(status: BillingStatusResponse) {
  const end = status.currentPeriodEnd
    ? dateFormat.format(new Date(status.currentPeriodEnd))
    : null;
  if (status.status === "trialing") {
    return status.cancelAtPeriodEnd
      ? `Your free trial ends on ${end}. It will not renew.`
      : `Your free trial ends on ${end}. After that you pay $${status.interval === "year" ? PLUS_PRICE.yearly + " a year" : PLUS_PRICE.monthly + " a month"}.`;
  }
  if (status.status === "past_due") {
    return "Your last payment did not go through. Please update your card so you keep Family Plus.";
  }
  if (status.cancelAtPeriodEnd && end) {
    return `Family Plus is cancelled and ends on ${end}. You can restart it any time before then.`;
  }
  return end ? `Your plan renews on ${end}.` : "Your plan is active.";
}

export function BillingPanel() {
  const params = useSearchParams();
  const startParam = params.get("start");
  const checkoutResult = params.get("checkout");
  const [status, setStatus] = useState<BillingStatusResponse | null>(null);
  const [interval, setInterval] = useState<BillingInterval>(
    startParam === "month" ? "month" : "year",
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let current = true;
    createBrowserApiClient()
      .billing.get()
      .then((result) => {
        if (current) setStatus(result);
      })
      .catch((reason) => {
        if (current)
          setError(
            reason instanceof KinlightApiError
              ? reason.message
              : "We could not load your plan. Please refresh the page.",
          );
      });
    return () => {
      current = false;
    };
  }, []);

  async function go(action: "checkout" | "portal") {
    setBusy(true);
    setError("");
    try {
      const result = await createBrowserApiClient().billing.startSession(
        action === "checkout" ? { action, interval } : { action },
      );
      if (action === "checkout")
        captureAnalyticsEvent("checkout_started", { interval });
      window.location.assign(result.url);
    } catch (reason) {
      setError(
        reason instanceof KinlightApiError
          ? reason.message
          : "Something went wrong. Please try again.",
      );
      setBusy(false);
    }
  }

  const isPlus = status?.plan === "plus";

  return (
    <div className={styles.panel} aria-busy={!status && !error}>
      {checkoutResult === "success" && (
        <p className={styles.success} role="status">
          Thank you. Family Plus is being switched on. It can take a minute to
          show here.
        </p>
      )}
      {checkoutResult === "cancelled" && (
        <p className={styles.info} role="status">
          Checkout was cancelled. Nothing was charged.
        </p>
      )}
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}

      {!status && !error && <p className={styles.note}>Loading your plan…</p>}

      {status && (
        <section className={styles.planCard} aria-labelledby="current-plan">
          <span className={styles.planBadge}>Current plan</span>
          <h3 id="current-plan">{isPlus ? "Family Plus" : "Free"}</h3>
          <p>
            {isPlus
              ? statusSentence(status)
              : "You are on the free plan. There is nothing to pay."}
          </p>
          <ul className={styles.limits}>
            {(isPlus
              ? [
                  `Up to ${PLAN_LIMITS.plus.households} households`,
                  "No limit on people in a household",
                  `Up to ${PLAN_LIMITS.plus.aiRequestsPerMonth} Kinlight AI requests a month per household`,
                  "A daily brief ready each morning",
                ]
              : [
                  `${PLAN_LIMITS.free.households} household`,
                  `Up to ${PLAN_LIMITS.free.membersPerHousehold} people in it`,
                  `${PLAN_LIMITS.free.aiRequestsPerMonth} Kinlight AI requests a month`,
                ]
            ).map((item) => (
              <li key={item}>
                <Check size={20} aria-hidden />
                {item}
              </li>
            ))}
          </ul>
          {status.hasBillingAccount && (
            <div className={styles.actions}>
              <button
                type="button"
                className={styles.secondary}
                onClick={() => go("portal")}
                disabled={busy}
              >
                {isPlus ? "Manage or cancel" : "See past invoices"}
              </button>
            </div>
          )}
        </section>
      )}

      {status && !isPlus && (
        <section className={styles.planCard} aria-labelledby="upgrade">
          <h3 id="upgrade">Upgrade to Family Plus</h3>
          <p>
            For bigger families: up to {PLAN_LIMITS.plus.households} households,
            no limit on people, and up to {PLAN_LIMITS.plus.aiRequestsPerMonth}{" "}
            AI requests a month. Everyone in your households gets it.
          </p>
          <fieldset className={styles.choices}>
            <legend>Choose how to pay</legend>
            <label>
              <input
                type="radio"
                name="interval"
                checked={interval === "year"}
                onChange={() => setInterval("year")}
              />
              <strong>${PLUS_PRICE.yearly} a year</strong>
              <span>
                Save ${PLUS_PRICE.monthly * 12 - PLUS_PRICE.yearly} compared
                with monthly
              </span>
            </label>
            <label>
              <input
                type="radio"
                name="interval"
                checked={interval === "month"}
                onChange={() => setInterval("month")}
              />
              <strong>${PLUS_PRICE.monthly} a month</strong>
              <span>Cancel any time</span>
            </label>
          </fieldset>
          <div className={styles.actions}>
            <button
              type="button"
              className={styles.primary}
              onClick={() => go("checkout")}
              disabled={busy}
            >
              {busy
                ? "Opening secure checkout…"
                : status.trialAvailable
                  ? `Start ${PLUS_TRIAL_DAYS}-day free trial`
                  : "Continue to secure checkout"}
            </button>
          </div>
          <p className={styles.note}>
            {status.trialAvailable
              ? `You will add a card on the next page, run by our payment provider Stripe. You are not charged for ${PLUS_TRIAL_DAYS} days, and we email you before the trial ends. Cancel any time before then and you pay nothing.`
              : "You will add a card on the next page, run by our payment provider Stripe."}
          </p>
        </section>
      )}
    </div>
  );
}
