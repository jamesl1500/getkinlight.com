"use client";

import { ALargeSmall } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

import {
  applyDisplayPreferences,
  defaultDisplayPreferences,
  readDisplayPreferences,
  writeDisplayPreferences,
  type DisplayPreferences,
} from "@/lib/display-preferences";
import styles from "./display-options.module.scss";

const sizes = [
  { value: "default", label: "Standard" },
  { value: "large", label: "Large" },
  { value: "larger", label: "Largest" },
] as const;

const toggles = [
  { key: "highContrast", label: "High contrast" },
  { key: "underlineLinks", label: "Underline all links" },
  { key: "reduceMotion", label: "Reduce movement" },
] as const;

export function DisplayOptions() {
  const [open, setOpen] = useState(false);
  const [preferences, setPreferences] = useState(defaultDisplayPreferences);
  const container = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    function close(event: Event) {
      if (event instanceof KeyboardEvent) {
        if (event.key !== "Escape") return;
        trigger.current?.focus();
      } else if (container.current?.contains(event.target as Node)) {
        return;
      }
      setOpen(false);
    }
    document.addEventListener("keydown", close);
    document.addEventListener("pointerdown", close);
    return () => {
      document.removeEventListener("keydown", close);
      document.removeEventListener("pointerdown", close);
    };
  }, [open]);

  function update(next: DisplayPreferences) {
    setPreferences(next);
    writeDisplayPreferences(next);
  }

  function toggle() {
    if (!open) {
      const stored = readDisplayPreferences();
      setPreferences(stored);
      applyDisplayPreferences(stored);
    }
    setOpen(!open);
  }

  return (
    <div className={styles.container} ref={container}>
      <button
        type="button"
        ref={trigger}
        className={styles.trigger}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={toggle}
      >
        <ALargeSmall size={22} aria-hidden />
        <span className={styles.triggerText}>Display</span>
      </button>
      <div id={panelId} className={styles.panel} hidden={!open}>
        <fieldset className={styles.group}>
          <legend>Text size</legend>
          <div className={styles.sizes}>
            {sizes.map((size) => (
              <label key={size.value} className={styles.size}>
                <input
                  type="radio"
                  name={`${panelId}-size`}
                  value={size.value}
                  checked={preferences.textSize === size.value}
                  onChange={() =>
                    update({ ...preferences, textSize: size.value })
                  }
                />
                <span>{size.label}</span>
              </label>
            ))}
          </div>
        </fieldset>
        {toggles.map((item) => (
          <label key={item.key} className={styles.toggle}>
            <input
              type="checkbox"
              checked={preferences[item.key]}
              onChange={(event) =>
                update({ ...preferences, [item.key]: event.target.checked })
              }
            />
            <span>{item.label}</span>
          </label>
        ))}
      </div>
    </div>
  );
}
