import { beforeEach, describe, expect, it, vi } from "vitest";
import { readAttribution, rememberAttribution } from "./attribution";

beforeEach(() => {
  window.sessionStorage.clear();
  vi.restoreAllMocks();
});

describe("attribution", () => {
  it("starts empty and survives unreadable storage", () => {
    expect(readAttribution()).toEqual({});
    window.sessionStorage.setItem("kinlight-attribution", "{not json");
    expect(readAttribution()).toEqual({});
  });

  it("remembers the landing page and campaign labels", () => {
    const saved = rememberAttribution(
      new URL(
        "https://example.com/start/parent-care?utm_source=search&utm_campaign=care&other=x",
      ),
    );
    expect(saved).toEqual({
      landing: "/start/parent-care",
      utm_source: "search",
      utm_campaign: "care",
    });
    expect(readAttribution()).toEqual(saved);
  });

  it("keeps the first campaign in the tab", () => {
    rememberAttribution(new URL("https://example.com/?utm_source=first"));
    rememberAttribution(
      new URL("https://example.com/pricing?utm_source=second"),
    );
    expect(readAttribution().utm_source).toBe("first");
  });

  it("does not replace the landing page on later visits without a campaign", () => {
    rememberAttribution(new URL("https://example.com/for/aging-parents"));
    rememberAttribution(new URL("https://example.com/pricing"));
    expect(readAttribution().landing).toBe("/for/aging-parents");
  });

  it("shortens very long values and tolerates blocked storage", () => {
    const long = "a".repeat(300);
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    const saved = rememberAttribution(
      new URL(`https://example.com/?utm_source=${long}`),
    );
    expect(saved.utm_source).toHaveLength(120);
  });
});
