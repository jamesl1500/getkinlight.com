"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import {
  hasObservabilityDecision,
  writeObservabilityConsent,
} from "@/lib/observability";
import styles from "./consent-banner.module.scss";

const OPEN_EVENT = "kinlight-open-privacy-choices";

export function PrivacyChoicesButton({ className }: { className?: string }) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))}
    >
      Privacy choices
    </button>
  );
}

// Non-blocking, and both answers are equally easy to give.
export function ConsentBanner() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      if (!hasObservabilityDecision()) setOpen(true);
    });
    const reopen = () => setOpen(true);
    window.addEventListener(OPEN_EVENT, reopen);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener(OPEN_EVENT, reopen);
    };
  }, []);

  function decide(allowed: boolean) {
    writeObservabilityConsent({ analytics: allowed, crashReporting: allowed });
    setOpen(false);
  }

  if (!open) return null;

  return (
    <aside className={styles.banner} aria-label="Privacy choices">
      <p>
        <strong>May we count visits and catch errors?</strong> It is anonymous,
        never includes care details, and is off unless you say yes.{" "}
        <Link href="/cookies">Read more</Link>
      </p>
      <div className={styles.actions}>
        <button type="button" onClick={() => decide(true)}>
          Yes, that’s fine
        </button>
        <button type="button" onClick={() => decide(false)}>
          No thanks
        </button>
      </div>
    </aside>
  );
}
