import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const pages = [
  { path: "/", heading: "Care for someone you love, together" },
  { path: "/features", heading: "What Kinlight does" },
  { path: "/how-it-works", heading: "Set up in five short steps" },
  { path: "/pricing", heading: "Free to start. Simple to grow." },
  {
    path: "/about",
    heading: "Looking after someone should not be a one-person job",
  },
  { path: "/faq", heading: "Common questions" },
  { path: "/contact", heading: "Talk to a real person" },
  { path: "/accessibility", heading: "Accessibility statement" },
  {
    path: "/guides/care-handoff-checklist",
    heading: "The family care handoff checklist",
  },
  {
    path: "/for/aging-parents",
    heading: "Look after Mom or Dad without one person carrying it all",
  },
  {
    path: "/start/parent-care",
    heading: "Share the care of Mom or Dad, without the group chat chaos",
  },
] as const;

for (const page of pages) {
  test(`${page.path} is accessible and fits the viewport`, async ({
    page: browserPage,
  }) => {
    await browserPage.goto(page.path);

    await expect(
      browserPage.getByRole("heading", { level: 1, name: page.heading }),
    ).toBeVisible();
    await expect(
      browserPage.getByRole("link", { name: "Kinlight", exact: true }).first(),
    ).toBeVisible();

    const horizontalOverflow = await browserPage.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(horizontalOverflow).toBeLessThanOrEqual(1);

    const results = await new AxeBuilder({ page: browserPage }).analyze();
    expect(results.violations).toEqual([]);
  });
}

test("public navigation is operable", async ({ page }) => {
  await page.goto("/");

  if (!test.info().project.use.isMobile) {
    await page.keyboard.press("Tab");
    const focusedLink = page.locator("a:focus");
    await expect(focusedLink).toBeVisible();
    await expect(focusedLink).toHaveAttribute(
      "href",
      expect.stringMatching(/^\//),
    );
  }

  await page
    .getByRole("link", { name: "Features", exact: true })
    .first()
    .click();
  await expect(page).toHaveURL(/\/features$/);
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "What Kinlight does",
    }),
  ).toBeVisible();
});

test("public responses include baseline security headers", async ({ page }) => {
  const response = await page.goto("/");

  expect(response).not.toBeNull();
  expect(response?.headers()["x-content-type-options"]).toBe("nosniff");
  expect(response?.headers()["x-frame-options"]).toBe("DENY");
  expect(response?.headers()["referrer-policy"]).toBe(
    "strict-origin-when-cross-origin",
  );
  expect(response?.headers()["permissions-policy"]).toContain("camera=()");
});

test("search engines can find the public pages", async ({ request }) => {
  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.ok()).toBe(true);
  const xml = await sitemap.text();
  expect(xml).toContain("/pricing");
  expect(xml).toContain("/for/aging-parents");
  expect(xml).not.toContain("/start/");

  const robots = await request.get("/robots.txt");
  expect(robots.ok()).toBe(true);
});

test("ad landing pages are kept out of search results", async ({ page }) => {
  await page.goto("/start/parent-care");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    /noindex/,
  );
});

test("unversioned API paths are not reachable", async ({ request }) => {
  const response = await request.get("/api/billing");
  expect(response.status()).toBe(404);
});
