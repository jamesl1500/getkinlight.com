"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

import { rememberAttribution } from "@/lib/attribution";
import { captureAnalyticsEvent } from "@/lib/observability";

// Records public page views (path only, never the query string) and remembers
// campaign labels. Analytics only send if the visitor said yes.
export function FunnelTracker() {
  const pathname = usePathname();

  useEffect(() => {
    const attribution = rememberAttribution(new URL(window.location.href));
    captureAnalyticsEvent("page_viewed", {
      path: pathname,
      ...(attribution.utm_source ? { utm_source: attribution.utm_source } : {}),
      ...(attribution.utm_campaign
        ? { utm_campaign: attribution.utm_campaign }
        : {}),
    });
  }, [pathname]);

  return null;
}
