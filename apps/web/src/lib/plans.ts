// What each plan includes. The pricing page, billing screens, and server checks
// all read from here so they cannot drift apart. The database enforces the same
// limits (see supabase/migrations/20261208120000_*): keep the two in step.

export const PLAN_LIMITS = {
  free: { households: 1, membersPerHousehold: 5, aiRequestsPerMonth: 10 },
  plus: { households: 3, membersPerHousehold: null, aiRequestsPerMonth: 500 },
} as const;

export const PLUS_PRICE = { monthly: 12, yearly: 120 } as const;

export const PLUS_TRIAL_DAYS = 14;
