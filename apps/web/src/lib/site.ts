export const SITE_NAME = "Kinlight";

export const SITE_URL = (
  process.env.KINLIGHT_SITE_URL ??
  process.env.NEXT_PUBLIC_SITE_URL ??
  "https://getkinlight.com"
).replace(/\/$/, "");

export const SUPPORT_EMAIL = "support@getkinlight.com";

export const SITE_DESCRIPTION =
  "Kinlight is a shared family space for care updates, appointments, tasks, and supplies. Easy to read, easy to use, and private to your household.";

export function isProductionDeployment() {
  return (
    process.env.KINLIGHT_ENV === "production" ||
    (process.env.KINLIGHT_ENV !== "staging" &&
      process.env.VERCEL_ENV === "production")
  );
}
