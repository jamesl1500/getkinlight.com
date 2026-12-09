// Reading and display choices, kept on this device only. The key is shared with
// the signed-in Preferences screen, so writes always merge.

export const PREFERENCES_STORAGE_KEY = "kinlight-device-preferences";
export const PREFERENCES_CHANGED_EVENT = "kinlight-preferences-changed";

export type DisplayPreferences = {
  textSize: "default" | "large" | "larger";
  highContrast: boolean;
  reduceMotion: boolean;
  underlineLinks: boolean;
};

export const defaultDisplayPreferences: DisplayPreferences = {
  textSize: "default",
  highContrast: false,
  reduceMotion: false,
  underlineLinks: false,
};

function readStored(): Record<string, unknown> {
  try {
    const value = JSON.parse(
      window.localStorage.getItem(PREFERENCES_STORAGE_KEY) ?? "{}",
    );
    return value && typeof value === "object" ? value : {};
  } catch {
    return {};
  }
}

export function readDisplayPreferences(): DisplayPreferences {
  const stored = readStored();
  return {
    textSize:
      stored.textSize === "large" || stored.textSize === "larger"
        ? stored.textSize
        : "default",
    highContrast: stored.highContrast === true,
    reduceMotion: stored.reduceMotion === true,
    underlineLinks: stored.underlineLinks === true,
  };
}

export function applyDisplayPreferences(preferences: DisplayPreferences) {
  const root = document.documentElement;
  const set = (name: string, value: string | null) => {
    if (value) root.setAttribute(name, value);
    else root.removeAttribute(name);
  };
  set(
    "data-text-size",
    preferences.textSize === "default" ? null : preferences.textSize,
  );
  set("data-contrast", preferences.highContrast ? "high" : null);
  set("data-motion", preferences.reduceMotion ? "reduced" : null);
  set("data-links", preferences.underlineLinks ? "underlined" : null);
}

export function writeDisplayPreferences(preferences: DisplayPreferences) {
  try {
    window.localStorage.setItem(
      PREFERENCES_STORAGE_KEY,
      JSON.stringify({ ...readStored(), ...preferences }),
    );
  } catch {
    // Private browsing can refuse storage; the choice still applies this visit.
  }
  applyDisplayPreferences(preferences);
  window.dispatchEvent(new Event(PREFERENCES_CHANGED_EVENT));
}

// Runs before first paint so large-text readers never see a small-text flash.
export const displayPreferencesScript = `try{var p=JSON.parse(localStorage.getItem(${JSON.stringify(
  PREFERENCES_STORAGE_KEY,
)})||"{}"),r=document.documentElement;if(p.textSize==="large"||p.textSize==="larger")r.setAttribute("data-text-size",p.textSize);if(p.highContrast===true)r.setAttribute("data-contrast","high");if(p.reduceMotion===true)r.setAttribute("data-motion","reduced");if(p.underlineLinks===true)r.setAttribute("data-links","underlined")}catch(e){}`;
