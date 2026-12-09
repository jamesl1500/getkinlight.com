"use client";

import { useId, useState } from "react";

import { readAttribution } from "@/lib/attribution";
import { captureAnalyticsEvent } from "@/lib/observability";
import styles from "@/styles/pages/marketing/marketing.module.scss";

type Status = { kind: "idle" | "sending" | "done" | "error"; message: string };

export function LeadForm({ source }: { source: string }) {
  const emailId = useId();
  const tipsId = useId();
  const statusId = useId();
  const [status, setStatus] = useState<Status>({ kind: "idle", message: "" });

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setStatus({ kind: "sending", message: "" });

    const { landing, ...labels } = readAttribution();
    try {
      const response = await fetch("/api/v1/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: String(form.get("email") ?? "").trim(),
          wantsTips: form.get("tips") === "on",
          source: labels.from ? `${source}:${labels.from}` : source,
          utm: { ...labels, ...(landing ? { landing } : {}) },
          website: String(form.get("website") ?? ""),
        }),
      });
      const payload = (await response.json().catch(() => ({}))) as {
        message?: string;
      };
      if (!response.ok) {
        setStatus({
          kind: "error",
          message: payload.message ?? "Something went wrong. Please try again.",
        });
        return;
      }
      captureAnalyticsEvent("lead_submitted", { source });
      setStatus({
        kind: "done",
        message: payload.message ?? "Check your inbox to confirm your email.",
      });
    } catch {
      setStatus({
        kind: "error",
        message:
          "We could not reach Kinlight. Check your connection and try again.",
      });
    }
  }

  if (status.kind === "done") {
    return (
      <div className={`${styles.card} ${styles.form}`} role="status">
        <h2 className={styles.cardTitle}>Nearly there</h2>
        <p className={styles.formStatus}>{status.message}</p>
        <p className={styles.formNote}>
          Can&rsquo;t find it? Check your spam or promotions folder. The email
          comes from Kinlight.
        </p>
      </div>
    );
  }

  return (
    <form
      className={`${styles.card} ${styles.form}`}
      onSubmit={handleSubmit}
      aria-describedby={status.message ? statusId : undefined}
    >
      <h2 className={styles.cardTitle}>Send me the checklist</h2>
      <div className={styles.field}>
        <label htmlFor={emailId}>Your email address</label>
        <input
          id={emailId}
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          required
        />
      </div>
      <div className={styles.checkField}>
        <input id={tipsId} name="tips" type="checkbox" />
        <label htmlFor={tipsId}>
          Also send me two short emails with caregiving tips over the next week.
          You can stop them at any time.
        </label>
      </div>
      <div className={styles.trap} aria-hidden="true">
        <label>
          Leave this empty
          <input name="website" type="text" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {status.kind === "error" && (
        <p id={statusId} className={styles.formError} role="alert">
          {status.message}
        </p>
      )}
      <button
        type="submit"
        className={styles.btnPrimary}
        disabled={status.kind === "sending"}
      >
        {status.kind === "sending" ? "Sending…" : "Email me the checklist"}
      </button>
      <p className={styles.formNote}>
        We will ask you to confirm your email first. We never share it. Read our{" "}
        <a href="/privacy">privacy policy</a>.
      </p>
    </form>
  );
}
