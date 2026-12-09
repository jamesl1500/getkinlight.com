import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  PREFERENCES_CHANGED_EVENT,
  PREFERENCES_STORAGE_KEY,
  defaultDisplayPreferences,
  displayPreferencesScript,
  readDisplayPreferences,
  writeDisplayPreferences,
} from "./display-preferences";

const root = document.documentElement;

beforeEach(() => {
  window.localStorage.clear();
  for (const name of [
    "data-text-size",
    "data-contrast",
    "data-motion",
    "data-links",
  ]) {
    root.removeAttribute(name);
  }
  vi.restoreAllMocks();
});

describe("display preferences", () => {
  it("falls back to defaults for missing, broken, or unexpected values", () => {
    expect(readDisplayPreferences()).toEqual(defaultDisplayPreferences);
    window.localStorage.setItem(PREFERENCES_STORAGE_KEY, "{broken");
    expect(readDisplayPreferences()).toEqual(defaultDisplayPreferences);
    window.localStorage.setItem(PREFERENCES_STORAGE_KEY, "null");
    expect(readDisplayPreferences()).toEqual(defaultDisplayPreferences);
    window.localStorage.setItem(
      PREFERENCES_STORAGE_KEY,
      JSON.stringify({ textSize: "huge", highContrast: "yes" }),
    );
    expect(readDisplayPreferences()).toEqual(defaultDisplayPreferences);
  });

  it("saves, applies, and announces a change without losing other keys", () => {
    window.localStorage.setItem(
      PREFERENCES_STORAGE_KEY,
      JSON.stringify({ somethingElse: 1 }),
    );
    const listener = vi.fn();
    window.addEventListener(PREFERENCES_CHANGED_EVENT, listener);

    writeDisplayPreferences({
      textSize: "larger",
      highContrast: true,
      reduceMotion: true,
      underlineLinks: true,
    });

    expect(readDisplayPreferences().textSize).toBe("larger");
    expect(
      JSON.parse(window.localStorage.getItem(PREFERENCES_STORAGE_KEY)!),
    ).toHaveProperty("somethingElse", 1);
    expect(root.getAttribute("data-text-size")).toBe("larger");
    expect(root.getAttribute("data-contrast")).toBe("high");
    expect(root.getAttribute("data-motion")).toBe("reduced");
    expect(root.getAttribute("data-links")).toBe("underlined");
    expect(listener).toHaveBeenCalledTimes(1);
    window.removeEventListener(PREFERENCES_CHANGED_EVENT, listener);

    writeDisplayPreferences(defaultDisplayPreferences);
    expect(root.hasAttribute("data-text-size")).toBe(false);
    expect(root.hasAttribute("data-contrast")).toBe(false);
  });

  it("still applies the choice when storage is blocked", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    writeDisplayPreferences({
      ...defaultDisplayPreferences,
      textSize: "large",
    });
    expect(root.getAttribute("data-text-size")).toBe("large");
  });

  it("has a first-paint script that applies saved choices", () => {
    window.localStorage.setItem(
      PREFERENCES_STORAGE_KEY,
      JSON.stringify({ textSize: "large", highContrast: true }),
    );
    new Function(displayPreferencesScript)();
    expect(root.getAttribute("data-text-size")).toBe("large");
    expect(root.getAttribute("data-contrast")).toBe("high");
  });
});
