"use client";

import { useId, useState } from "react";

import { SUPPORT_EMAIL } from "@/lib/site";
import styles from "@/styles/pages/marketing/marketing.module.scss";

const topics = [
  "General question",
  "Getting my family set up",
  "Privacy and data",
  "Billing and plans",
  "Accessibility",
  "Feedback or an idea",
  "Something is not working",
];

type Status = { kind: "idle" | "sending" | "sent" | "error"; message: string };

export function ContactForm() {
  const nameId = useId();
  const emailId = useId();
  const topicId = useId();
  const messageId = useId();
  const messageHintId = useId();
  const [status, setStatus] = useState<Status>({ kind: "idle", message: "" });

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setStatus({ kind: "sending", message: "" });
    try {
      const response = await fetch("/api/v1/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: String(form.get("name") ?? "").trim(),
          email: String(form.get("email") ?? "").trim(),
          topic: String(form.get("topic") ?? topics[0]),
          message: String(form.get("message") ?? "").trim(),
          website: String(form.get("website") ?? ""),
        }),
      });
      const payload = (await response.json().catch(() => ({}))) as {
        message?: string;
      };
      setStatus({
        kind: response.ok ? "sent" : "error",
        message:
          payload.message ??
          (response.ok
            ? "Thank you. We will reply by email."
            : "Something went wrong. Please try again."),
      });
    } catch {
      setStatus({
        kind: "error",
        message:
          "We could not reach Kinlight. Check your connection and try again.",
      });
    }
  }

  if (status.kind === "sent") {
    return (
      <div className={`${styles.card} ${styles.form}`} role="status">
        <h2 className={styles.cardTitle}>Message sent</h2>
        <p className={styles.formStatus}>{status.message}</p>
        <p className={styles.formNote}>
          We usually reply within two working days.
        </p>
      </div>
    );
  }

  return (
    <form className={`${styles.card} ${styles.form}`} onSubmit={handleSubmit}>
      <div className={styles.formRow}>
        <div className={styles.field}>
          <label htmlFor={nameId}>Your name</label>
          <input
            id={nameId}
            name="name"
            type="text"
            autoComplete="name"
            required
            maxLength={120}
          />
        </div>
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
      </div>

      <div className={styles.field}>
        <label htmlFor={topicId}>What is it about?</label>
        <select id={topicId} name="topic" defaultValue={topics[0]}>
          {topics.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </div>

      <div className={styles.field}>
        <label htmlFor={messageId}>Your message</label>
        <p id={messageHintId} className={styles.formNote}>
          Please do not include medical details. We only need enough to help.
        </p>
        <textarea
          id={messageId}
          name="message"
          required
          minLength={10}
          maxLength={5000}
          aria-describedby={messageHintId}
        />
      </div>

      <div className={styles.trap} aria-hidden="true">
        <label>
          Leave this empty
          <input name="website" type="text" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {status.kind === "error" && (
        <p className={styles.formError} role="alert">
          {status.message} You can also email{" "}
          <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.
        </p>
      )}

      <button
        type="submit"
        className={styles.btnPrimary}
        disabled={status.kind === "sending"}
      >
        {status.kind === "sending" ? "Sending…" : "Send message"}
      </button>
      <p className={styles.formNote}>
        Prefer email? Write to{" "}
        <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.
      </p>
    </form>
  );
}
