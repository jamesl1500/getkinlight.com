// Campaign labels (utm_*, and the page that sent someone) kept for the current
// browser tab only, so a sign-up or checklist request can say which campaign it
// came from. Nothing here identifies a person. See the cookies page.

const STORAGE_KEY = "kinlight-attribution";
const KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
  "from",
] as const;

export type Attribution = Partial<
  Record<(typeof KEYS)[number] | "landing", string>
>;

export function readAttribution(): Attribution {
  try {
    return JSON.parse(
      window.sessionStorage.getItem(STORAGE_KEY) ?? "{}",
    ) as Attribution;
  } catch {
    return {};
  }
}

/** Saves campaign labels from the URL. The first campaign in a tab wins. */
export function rememberAttribution(url: URL) {
  const found: Attribution = {};
  for (const key of KEYS) {
    const value = url.searchParams.get(key);
    if (value) found[key] = value.slice(0, 120);
  }
  const current = readAttribution();
  if (Object.keys(found).length === 0 && current.landing) return current;
  const next: Attribution = current.utm_source
    ? current
    : { landing: url.pathname.slice(0, 120), ...found };
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage can be blocked; attribution is optional.
  }
  return next;
}
