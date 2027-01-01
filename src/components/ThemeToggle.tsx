"use client";

import { useSyncExternalStore } from "react";
import styles from "./ThemeToggle.module.css";

const root = () => document.documentElement;

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(root(), { attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

type Props = { label: string; day: string; night: string };

/** The sun (day race) swings over to a floodlight (night race). */
export function ThemeToggle({ label, day, night }: Props) {
  const isNight = useSyncExternalStore(
    subscribe,
    () => root().dataset.theme === "night",
    () => false,
  );

  const toggle = () => {
    const next = isNight ? "day" : "night";
    root().dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {
      // Storage can be blocked; the switch still works for this visit.
    }
  };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isNight}
      aria-label={label}
      className={styles.toggle}
      onClick={toggle}
    >
      <span className={styles.text} aria-hidden="true">
        <span className={styles.dayText}>{day}</span>
        <span className={styles.nightText}>{night}</span>
      </span>
      <svg className={styles.scene} viewBox="0 0 64 36" width="64" height="36" aria-hidden="true">
        <rect className={styles.sky} x="1" y="1" width="62" height="34" rx="17" />
        <g className={styles.sun}>
          <circle cx="18" cy="18" r="7" />
          <path d="M18 5.500v3M18 27.500v3M5.500 18h3M27.500 18h3M9.200 9.200l2 2M24.800 24.800l2 2M9.200 26.800l2-2M24.800 11.200l2-2" />
        </g>
        <g className={styles.flood}>
          <path className={styles.beam} d="M40 14 30 31h24L50 14Z" />
          <path className={styles.mast} d="M45 14v17" />
          <rect className={styles.lamps} x="37" y="7" width="16" height="8" rx="2" />
          <path className={styles.bulbs} d="M41 11h.01M45 11h.01M49 11h.01" />
        </g>
      </svg>
    </button>
  );
}
