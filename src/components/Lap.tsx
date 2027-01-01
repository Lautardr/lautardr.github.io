"use client";

import { useSyncExternalStore } from "react";
import type { Content } from "@/content";
import { currentLap, emptyLap, lapTime, SHORTCUT, watchLap } from "@/lib/lap";
import styles from "./Lap.module.css";

/** Timing screen at the finish line: the visitor's own trip down the page. */
export function Lap({ text }: { text: Content["lap"] }) {
  const { splits, total, best, record, speeds } = useSyncExternalStore(watchLap, currentLap, emptyLap);
  const longest = splits.indexOf(Math.max(...splits));

  let comment = text.waiting;
  if (total !== undefined) {
    comment = total < SHORTCUT ? text.shortcut : `${text.longest} ${text.sectors[longest]}.`;
  }

  const trace = speeds
    .map((speed, i) => `${i ? "L" : "M"}${((i / (speeds.length - 1)) * 300).toFixed(1)} ${(46 - speed * 42).toFixed(1)}`)
    .join("");

  return (
    <div className={styles.screen} data-lap={total === undefined ? "open" : "done"}>
      <div className={styles.top}>
        <h3 className={styles.title}>{text.title}</h3>
        <p className={styles.total}>{total === undefined ? "-:--.---" : lapTime(total)}</p>
      </div>
      <ol className={styles.sectors}>
        {text.sectors.map((name, i) => (
          <li key={name} className={total !== undefined && i === longest ? styles.longest : undefined}>
            <span>{name}</span>
            <span className={styles.split}>{splits[i] === undefined ? "-:--.-" : lapTime(splits[i], 1)}</span>
          </li>
        ))}
      </ol>
      <figure className={styles.chart}>
        <svg viewBox="0 0 300 50" preserveAspectRatio="none" aria-hidden="true">
          <path className={styles.base} d="M0 49H300" />
          {trace && <path className={styles.trace} d={trace} />}
        </svg>
        <figcaption>{text.speed}</figcaption>
      </figure>
      <p>{comment}</p>
      <p className={styles.bottom}>
        {/* Only offered after a lap, but always there so the panel keeps its height. */}
        <a href="#" className={total === undefined ? styles.off : undefined}>
          {text.again}
        </a>
        {best !== undefined && (record || best !== total) && (
          <span>{record ? text.record : `${text.best}: ${lapTime(best)}`}</span>
        )}
      </p>
    </div>
  );
}
