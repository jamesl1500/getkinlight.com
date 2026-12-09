import type { MetadataRoute } from "next";

import { audiences } from "@/content/audiences";
import { SITE_URL } from "@/lib/site";

// Public, indexable pages only. Update LAST_REVIEWED when copy changes.
const LAST_REVIEWED = new Date("2026-12-08");

const pages: Array<{ path: string; priority: number }> = [
  { path: "/", priority: 1 },
  { path: "/features", priority: 0.9 },
  { path: "/how-it-works", priority: 0.9 },
  { path: "/pricing", priority: 0.9 },
  { path: "/guides/care-handoff-checklist", priority: 0.8 },
  { path: "/faq", priority: 0.7 },
  { path: "/about", priority: 0.6 },
  { path: "/accessibility", priority: 0.5 },
  { path: "/contact", priority: 0.5 },
  { path: "/privacy", priority: 0.3 },
  { path: "/terms", priority: 0.3 },
  { path: "/cookies", priority: 0.3 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...pages,
    ...audiences.map((audience) => ({
      path: `/for/${audience.slug}`,
      priority: 0.8,
    })),
  ].map(({ path, priority }) => ({
    url: `${SITE_URL}${path === "/" ? "" : path}`,
    lastModified: LAST_REVIEWED,
    changeFrequency: path === "/" ? "weekly" : "monthly",
    priority,
  }));
}
