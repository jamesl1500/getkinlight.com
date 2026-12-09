"use client";

import {
  defaultDisplayPreferences,
  readDisplayPreferences,
  writeDisplayPreferences,
  type DisplayPreferences,
} from "@/lib/display-preferences";
import {
  readObservabilityConsent,
  writeObservabilityConsent,
  type ObservabilityConsent,
} from "@/lib/observability";
import { Check, MonitorCog } from "lucide-react";
import { useEffect, useState } from "react";
import styles from "./settings.module.scss";

const textSizes = [
  { value: "default", label: "Standard" },
  { value: "large", label: "Large" },
  { value: "larger", label: "Largest" },
] as const;

const toggles: Array<{
  key: Exclude<keyof DisplayPreferences, "textSize">;
  label: string;
  hint: string;
}> = [
  {
    key: "highContrast",
    label: "High contrast",
    hint: "Darker text and stronger outlines.",
  },
  {
    key: "underlineLinks",
    label: "Underline all links",
    hint: "Makes links easier to spot.",
  },
  {
    key: "reduceMotion",
    label: "Reduce movement",
    hint: "Turns off sliding and fading effects.",
  },
];

export function PreferencesSettingsForm() {
  const [display, setDisplay] = useState(defaultDisplayPreferences);
  const [observability, setObservability] = useState<ObservabilityConsent>({
    analytics: false,
    crashReporting: false,
  });
  const [isReady, setIsReady] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setDisplay(readDisplayPreferences());
      setObservability(readObservabilityConsent());
      setIsReady(true);
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    writeDisplayPreferences(display);
    writeObservabilityConsent(observability);
    setSaved(true);
  }

  function update(next: Partial<DisplayPreferences>) {
    setDisplay((current) => ({ ...current, ...next }));
    setSaved(false);
  }

  return (
    <form className={styles.settingsForm} onSubmit={save}>
      <fieldset className={styles.choiceGroup} disabled={!isReady}>
        <legend>Text size</legend>
        {textSizes.map((size) => (
          <label key={size.value} className={styles.checkboxField}>
            <input
              type="radio"
              name="textSize"
              value={size.value}
              checked={display.textSize === size.value}
              onChange={() => update({ textSize: size.value })}
            />
            <span>
              <strong>{size.label}</strong>
            </span>
          </label>
        ))}
      </fieldset>

      <fieldset className={styles.choiceGroup} disabled={!isReady}>
        <legend>Reading and movement</legend>
        {toggles.map((toggle) => (
          <label key={toggle.key} className={styles.checkboxField}>
            <input
              type="checkbox"
              checked={display[toggle.key]}
              onChange={(event) =>
                update({ [toggle.key]: event.target.checked })
              }
            />
            <span>
              <strong>{toggle.label}</strong>
              <small>{toggle.hint}</small>
            </span>
          </label>
        ))}
      </fieldset>

      <fieldset className={styles.choiceGroup} disabled={!isReady}>
        <legend>Help us improve Kinlight</legend>
        <label className={styles.checkboxField}>
          <input
            type="checkbox"
            checked={observability.analytics}
            onChange={(event) => {
              setObservability({
                ...observability,
                analytics: event.target.checked,
              });
              setSaved(false);
            }}
          />
          <span>
            <strong>Share anonymous usage counts</strong>
            <small>
              A few events, such as which pages are used. Never names, email
              addresses, care details, or screen recordings.
            </small>
          </span>
        </label>
        <label className={styles.checkboxField}>
          <input
            type="checkbox"
            checked={observability.crashReporting}
            onChange={(event) => {
              setObservability({
                ...observability,
                crashReporting: event.target.checked,
              });
              setSaved(false);
            }}
          />
          <span>
            <strong>Share crash reports</strong>
            <small>
              Technical details when something breaks, with your identity and
              care information removed.
            </small>
          </span>
        </label>
      </fieldset>

      <aside className={styles.infoNote}>
        <MonitorCog size={18} aria-hidden />
        <p>
          <strong>Saved on this device</strong>
          <span>
            These choices apply to this browser. You can also change text size
            any time with the Display button at the top of the page.
          </span>
        </p>
      </aside>
      <div className={styles.formActions}>
        {saved && (
          <p className={styles.successMessage} role="status">
            <Check size={15} aria-hidden />
            Preferences saved.
          </p>
        )}
        <button type="submit" disabled={!isReady}>
          Save preferences
        </button>
      </div>
    </form>
  );
}
