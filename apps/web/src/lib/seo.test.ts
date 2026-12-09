import { afterEach, describe, expect, it, vi } from "vitest";
import { pageMetadata } from "./seo";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("pageMetadata", () => {
  it("builds canonical, social, and indexable metadata", () => {
    const metadata = pageMetadata({
      title: "Pricing",
      description: "Plans",
      path: "/pricing",
    });
    expect(metadata.alternates).toEqual({ canonical: "/pricing" });
    expect(metadata.openGraph).toMatchObject({
      title: "Pricing | Kinlight",
      url: "/pricing",
    });
    expect(metadata.robots).toBeUndefined();
  });

  it("keeps private pages out of search results", () => {
    const metadata = pageMetadata({
      title: "Confirm",
      description: "Confirm",
      path: "/guides/confirm",
      index: false,
    });
    expect(metadata.robots).toEqual({ index: false, follow: true });
  });
});

describe("isProductionDeployment", () => {
  it("trusts KINLIGHT_ENV first, then Vercel", async () => {
    vi.stubEnv("KINLIGHT_ENV", "staging");
    vi.stubEnv("VERCEL_ENV", "production");
    let site = await import("./site");
    expect(site.isProductionDeployment()).toBe(false);

    vi.stubEnv("KINLIGHT_ENV", "");
    vi.resetModules();
    site = await import("./site");
    expect(site.isProductionDeployment()).toBe(true);

    vi.stubEnv("KINLIGHT_ENV", "production");
    vi.stubEnv("VERCEL_ENV", "preview");
    expect(site.isProductionDeployment()).toBe(true);
  });
});
