"use client";

import { useState } from "react";

import styles from "@/styles/pages/marketing/marketing.module.scss";

// Email security scanners open links automatically, so confirming or
// unsubscribing waits for a real button press.
export function TokenAction({
  endpoint,
  token,
  label,
}: {
  endpoint: "/api/v1/leads/confirm" | "/api/v1/leads/unsubscribe";
  token: string | null;
  label: string;
}) {
  const [state, setState] = useState<{
    kind: "idle" | "busy" | "done" | "error";
    message: string;
  }>({ kind: "idle", message: "" });

  if (!token) {
    return (
      <p className={styles.formError} role="alert">
        This link is missing a part. Please use the button in the email again.
      </p>
    );
  }

  async function run() {
    setState({ kind: "busy", message: "" });
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      const payload = (await response.json().catch(() => ({}))) as {
        message?: string;
      };
      setState({
        kind: response.ok ? "done" : "error",
        message:
          payload.message ??
          (response.ok ? "Done." : "Something went wrong. Please try again."),
      });
    } catch {
      setState({
        kind: "error",
        message:
          "We could not reach Kinlight. Check your connection and try again.",
      });
    }
  }

  if (state.kind === "done") {
    return (
      <p className={styles.formStatus} role="status">
        {state.message}
      </p>
    );
  }

  return (
    <div className={styles.stack}>
      {state.kind === "error" && (
        <p className={styles.formError} role="alert">
          {state.message}
        </p>
      )}
      <div className={styles.actions}>
        <button
          type="button"
          className={styles.btnPrimary}
          onClick={run}
          disabled={state.kind === "busy"}
        >
          {state.kind === "busy" ? "One moment…" : label}
        </button>
      </div>
    </div>
  );
}
