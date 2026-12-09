import { getAudience, type Audience } from "@/content/audiences";

// Paid-ad landing pages (/start/<slug>). Each one matches an ad's promise,
// has one action, and is kept out of search results. To add a campaign, add an
// entry here and point the ad at /start/<slug>?utm_source=…&utm_campaign=….

export type Campaign = {
  slug: string;
  audience: string;
  headline: string;
  lead: string;
  cta: string;
};

export const campaigns: Campaign[] = [
  {
    slug: "parent-care",
    audience: "aging-parents",
    headline: "Share the care of Mom or Dad, without the group chat chaos",
    lead: "One private place for appointments, medicines, check-ins, and errands, that every brother, sister, and helper can see.",
    cta: "Start free in 2 minutes",
  },
  {
    slug: "family-calendar",
    audience: "children-with-additional-needs",
    headline:
      "Therapies, school, medicines: one calendar the whole family can see",
    lead: "Stop being the only one who knows what is happening. Kinlight keeps your family and helpers on the same page.",
    cta: "Start free",
  },
  {
    slug: "after-hospital",
    audience: "recovery-at-home",
    headline: "Coming home from hospital? Keep everyone helping in step",
    lead: "Medicine times, follow-up visits, and who is coming round, all in one place your family can check.",
    cta: "Start free",
  },
  {
    slug: "from-a-distance",
    audience: "long-distance-caregivers",
    headline: "Live far away? See how they are doing, every day",
    lead: "Read updates from the people nearby, and help with the jobs you can do from anywhere.",
    cta: "Start free",
  },
];

export function getCampaign(
  slug: string,
): (Campaign & { details: Audience }) | null {
  const campaign = campaigns.find((entry) => entry.slug === slug);
  const details = campaign ? getAudience(campaign.audience) : undefined;
  return campaign && details ? { ...campaign, details } : null;
}
