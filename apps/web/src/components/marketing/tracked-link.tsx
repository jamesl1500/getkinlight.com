"use client";

import Link from "next/link";
import type { ComponentProps } from "react";

import { captureAnalyticsEvent } from "@/lib/observability";

// A call-to-action link that records which button was used (only if the visitor
// said yes to analytics).
export function TrackedLink({
  placement,
  onClick,
  ...props
}: ComponentProps<typeof Link> & { placement: string }) {
  return (
    <Link
      {...props}
      onClick={(event) => {
        captureAnalyticsEvent("cta_clicked", { placement });
        onClick?.(event);
      }}
    />
  );
}
