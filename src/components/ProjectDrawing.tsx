import type { ReactNode } from "react";
import styles from "./ProjectDrawing.module.css";

/**
 * One small picture per project, seen from above like the rest of the landscape.
 * Each is drawn around 0,0 and fits in about 80 x 56, the free space inside the circuits.
 */
const drawings = {
  blocks: <Blocks />,
  budget: <Budget />,
  record: <RecordPlayer />,
  bank: <Bank />,
  grid: <StartingGrid />,
} satisfies Record<string, ReactNode>;

export type DrawingName = keyof typeof drawings;

export function ProjectDrawing({ name, x, y }: { name: DrawingName; x: number; y: number }) {
  return (
    <g className={styles.drawing} data-drawing={name} transform={`translate(${x} ${y})`}>
      {drawings[name]}
    </g>
  );
}

/** Blocks being placed on a building grid, one of them still in the air. */
function Blocks() {
  const block = (x: number, y: number, light: string, dark: string) => (
    <g key={`${x} ${y}`} transform={`translate(${x} ${y})`}>
      <path fill={dark} d="M0 0H16V16H0Z" />
      <path fill={light} d="M0 0H16V3H3V16H0ZM7 6H11V10H7ZM11 10H14V13H11Z" />
    </g>
  );
  const [green, orange, blue, yellow] = [["#7cc47f", "#4c9a5b"], ["#ffab5c", "#ee7a1b"], ["#6fa8ee", "#2c69c4"], ["#ffe08a", "#f0b429"]];
  return (
    <>
      <path className={styles.shadow} d="M-38-22H42V30H-38Z" />
      <path fill="#eef3f7" d="M-40-26H40V26H-40Z" />
      <path stroke="#c3ced8" d="M-24-26V26M-8-26V26M8-26V26M24-26V26M-40-8H40M-40 8H40" />
      <path className={styles.shadow} d="M-37 11H-5V-5H11V11H27V27H-37ZM-37-5H-21V11H-37Z" />
      {block(-40, -8, green[0], green[1])}
      {block(-40, 8, green[0], green[1])}
      {block(-24, 8, orange[0], orange[1])}
      {block(-8, 8, orange[0], orange[1])}
      {block(-8, -8, blue[0], blue[1])}
      {block(8, 8, blue[0], blue[1])}
      <path className={styles.shadow} d="M19-10H35V6H19Z" />
      <g transform="rotate(10 20 -14)">{block(12, -22, yellow[0], yellow[1])}</g>
    </>
  );
}

/** A till receipt and some coins. */
function Budget() {
  const coin = (x: number, y: number, r: number) => (
    <g key={`${x} ${y}`}>
      <circle className={styles.shadow} cx={x + 2} cy={y + 2.5} r={r} />
      <circle fill="#e39a12" cx={x} cy={y} r={r} />
      <circle fill="#ffc52e" cx={x} cy={y} r={r - 1.8} />
      <path stroke="#b87708" strokeWidth={1.8} d={`M${x} ${y - r * 0.42}V${y + r * 0.42}`} />
    </g>
  );
  const receipt = "M-15-27H15V25L11 22 7.5 25 3.7 22 0 25-3.7 22-7.5 25-11 22-15 25Z";
  return (
    <>
      <g transform="translate(-16 0) rotate(-7)">
        <path className={styles.shadow} transform="translate(2.5 3)" d={receipt} />
        <path fill="#ffffff" d={receipt} />
        <path stroke="#2c69c4" strokeWidth={4} d="M-10-20H3" />
        <path stroke="#a9b7c4" strokeWidth={2} d="M-10-12H2M-10-6H-1M-10 0H4M-10 6H0M6-12H10M7-6H10M6 0H10M7 6H10" />
        <path stroke="#12263a" strokeWidth={3} d="M-10 14H-3M3 14H10" />
      </g>
      {[coin(15, 12, 10), coin(33, 15, 8), coin(20, -11, 8), coin(25, 1, 10)]}
    </>
  );
}

/** A record on a turntable. */
function RecordPlayer() {
  return (
    <>
      <rect className={styles.shadow} x={-36} y={-24} width={78} height={54} rx={5} />
      <rect fill="#f4f7f9" x={-39} y={-27} width={78} height={54} rx={5} />
      <circle fill="#c3ced8" cx={-12} r={24.5} />
      <g className={styles.record}>
        <circle fill="#17202b" cx={-12} r={23} />
        <g fill="none" stroke="#3c4856">
          <circle cx={-12} r={19.5} />
          <circle cx={-12} r={16} />
          <circle cx={-12} r={12.5} />
        </g>
        <path fill="#56677a" d="M-12 0-5.5-21.5A22.5 22.5 0 0 1 1-18.4ZM-12 0-18.5 21.5A22.5 22.5 0 0 1-25 18.4Z" />
        <circle fill="#ff8000" cx={-12} r={8.5} />
        <path stroke="#ffffff" strokeWidth={1.8} d="M-16.5-3H-7.5" />
        <circle fill="#f4f7f9" cx={-12} r={1.7} />
      </g>
      <path className={styles.shadow} transform="translate(1.5 2)" d="M26-15H31V10L10 17 9 13 26 8Z" />
      <circle fill="#8595a6" cx={28} cy={-16} r={6.5} />
      <path stroke="#3c4856" strokeWidth={2.8} strokeLinejoin="round" d="M28-16V7L13 12" />
      <path stroke="#d93a26" strokeWidth={5} d="M14 11.7 7 14" />
      <circle fill="#3c4856" cx={31} cy={19} r={3} />
    </>
  );
}

/** A bank with its columns, steps and a coin on the roof. */
function Bank() {
  return (
    <>
      <path className={styles.shadow} d="M-31-19H35V12H26V24H-22V12H-31Z" />
      <path fill="#dfe6ec" d="M-25 8H25V21H-25Z" />
      <path stroke="#a9b7c4" strokeWidth={1.5} d="M-25 15H25M-25 18H25" />
      <g fill="#ffffff" stroke="#8595a6">
        {[-20, -12, -4, 4, 12, 20].map((x) => (
          <circle key={x} cx={x} cy={10.5} r={2.6} />
        ))}
      </g>
      <path fill="#6fa8ee" d="M-34-22H34L24-7H-24Z" />
      <path fill="#2c69c4" d="M-34 8H34L24-7H-24Z" />
      <path fill="#4a86d8" d="M-34-22-24-7-34 8ZM34-22 24-7 34 8Z" />
      <path stroke="#d5e5fa" strokeWidth={1.5} d="M-24-7H24" />
      <circle fill="#e39a12" cy={-7} r={10.5} />
      <circle fill="#ffc52e" cy={-7} r={8.5} />
      <path stroke="#8a5600" strokeWidth={2} d="M4-10.8A5 5 0 1 0 4-3.2M-6.5-8.5H1M-6.5-5.5H1" />
    </>
  );
}

/** Cars lined up on a starting grid. */
function StartingGrid() {
  const car = (x: number, y: number, paint: string) => (
    <g key={`${x} ${y}`} transform={`translate(${x} ${y})`}>
      <path stroke="#ffffff" strokeWidth={1.3} d="M6-7H11V7H6" />
      <path fill="#0c131b" d="M-8-6.5H-3V-3H-8ZM-8 3H-3V6.5H-8ZM2.5-6H6.5V-3H2.5ZM2.5 3H6.5V6H2.5Z" />
      <path fill={paint} d="M-10-5H-8V-2.5L-2-3.5 2-1.5 7-1V-5H9V5H7V1L2 1.5-2 3.5-8 2.5V5H-10Z" />
      <circle fill="#ffffff" cx={-1} r={1.5} />
    </g>
  );
  return (
    <>
      <path className={styles.shadow} d="M-41-19H47V26H-41Z" />
      <path fill="#56677a" d="M-44-22H44V22H-44Z" />
      <path stroke="#ffffff" strokeWidth={1.5} d="M-44-20H44M-44 20H44" />
      <path fill="#ffffff" d="M33-19H40V19H33Z" />
      <path stroke="#12263a" strokeWidth={3.5} strokeDasharray="3.8" d="M34.75-19V19" />
      <path stroke="#12263a" strokeWidth={3.5} strokeDasharray="3.8" strokeDashoffset={3.8} d="M38.25-19V19" />
      {[car(19, -10, "#ffc52e"), car(7, 10, "#d93a26"), car(-7, -10, "#6fa8ee"), car(-19, 10, "#7cc47f"), car(-32, -10, "#f4f7f9")]}
    </>
  );
}
