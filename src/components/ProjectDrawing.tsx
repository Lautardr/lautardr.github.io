import type { ReactNode } from "react";
import styles from "./ProjectDrawing.module.css";

/**
 * One simple icon per project: flat shapes in one colour, with a single orange accent.
 * Each is drawn around 0,0 and fits in about 64 x 48, the free space inside the circuits.
 */
const drawings = {
  /** Blocks, with one being placed. */
  blocks: (
    <>
      <path d="M-27 2H-9V20H-27ZM-7 2H11V20H-7ZM13 2H31V20H13ZM-27-18H-9V0H-27Z" />
      <path className={styles.accent} d="M-2-24 15.5-20 11.5-2.5-6-6.5Z" />
    </>
  ),
  /** A receipt and a coin. */
  budget: (
    <>
      <path d="M-25-24H7V24L-1 18-9 24-17 18-25 24Z" />
      <path className={styles.cut} d="M-17-14H-1M-17-5H-7" />
      <circle className={styles.gap} cx={13} cy={6} r={15} />
      <circle className={styles.accent} cx={13} cy={6} r={12} />
    </>
  ),
  /** A record. */
  record: (
    <>
      <circle r={26} />
      <circle className={styles.groove} r={18} />
      <circle className={styles.accent} r={9} />
      <circle className={styles.gap} r={2.5} />
    </>
  ),
  /** A bank. */
  bank: (
    <>
      <path d="M0-25 29-10V-5H-29V-10ZM-22-1H-14V14H-22ZM14-1H22V14H14ZM-29 18H29V24H-29Z" />
      <path className={styles.accent} d="M-4-1H4V14H-4Z" />
    </>
  ),
  /** A chequered flag. */
  flag: (
    <>
      <path transform="skewY(-6)" d="M-18-24h12v11h-12ZM6-24h12v11h-12ZM-6-13h12v11h-12ZM18-13h12v11h-12ZM-18-2h12v11h-12ZM6-2h12v11h-12Z" />
      <path className={styles.accent} d="M-25-26H-20V27H-25Z" />
    </>
  ),
} satisfies Record<string, ReactNode>;

export type DrawingName = keyof typeof drawings;

export function ProjectDrawing({ name, x, y }: { name: DrawingName; x: number; y: number }) {
  return (
    <g className={styles.drawing} data-drawing={name} transform={`translate(${x} ${y})`}>
      {drawings[name]}
    </g>
  );
}
