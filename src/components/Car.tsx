import styles from "./Track.module.css";

const ORANGE = "#ff8000";
const BLACK = "#14181d";
const EDGE = "#eaf1f7";

/** Original single-seater seen from above, nose to the right: papaya orange with black accents. */
export function Car() {
  return (
    <svg className={styles.carDrawing} viewBox="0 0 120 52" aria-hidden="true">
      {/* Suspension */}
      <path d="M34 8 46 20M34 44 46 32M88 9l-6 12M88 43l-6-12" stroke={BLACK} strokeWidth="3" />
      {/* Sparks from the floor at full speed */}
      <path className={styles.sparks} d="M-2 20-16 15M-3 26-24 27M-2 32-15 38M-8 23-30 19M-7 29-27 35" />
      {/* Brake discs, glowing under braking */}
      <g className={styles.brakes}>
        {[[32.5, 15.5], [32.5, 36.5], [88.5, 14.5], [88.5, 37.5]].map(([x, y]) => (
          <g key={`${x} ${y}`}>
            <circle cx={x} cy={y} r="9" fill="#ff5a1f" opacity="0.35" />
            <circle cx={x} cy={y} r="4.500" fill="#ffb02e" />
          </g>
        ))}
        <circle cx="1" cy="26" r="9" fill="#ff2a1a" opacity="0.4" />
      </g>
      {/* Rear light */}
      <rect className={styles.rearLight} x="-1" y="22.500" width="4.500" height="7" rx="1.500" />
      {/* Tyres */}
      <g fill={BLACK} stroke={EDGE} strokeWidth="1.5">
        <rect x="20" y="2" width="25" height="12" rx="4" />
        <rect x="20" y="38" width="25" height="12" rx="4" />
        <rect className={styles.steered} x="78" y="3" width="21" height="10" rx="4" />
        <rect className={styles.steered} x="78" y="39" width="21" height="10" rx="4" />
      </g>
      {/* Rear wing: black end plates */}
      <rect x="3" y="10" width="11" height="32" rx="3" fill={ORANGE} />
      <path d="M5 10h7a2 2 0 0 1 2 2v4H3v-4a2 2 0 0 1 2-2ZM3 36h11v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" fill={BLACK} />
      {/* Front wing: black tips */}
      <path d="M103 7h6c5 6 6 13 6 19s-1 13-6 19h-6c3-7 3-31 0-38Z" fill={ORANGE} />
      <path d="M103 7h6c2 2.500 3.500 5.200 4.500 8h-8.600c-.4-3.200-1-6-1.900-8ZM103 45h6c2-2.500 3.500-5.200 4.500-8h-8.600c-.4 3.200-1 6-1.900 8Z" fill={BLACK} />
      {/* Body */}
      <path
        d="M12 21h20l8-9h22l10 7 36 4c4 1 4 5 0 6l-36 4-10 7H40l-8-9H12Z"
        fill={ORANGE}
        stroke={BLACK}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Black accents: sidepod blades, spine and nose tip */}
      <path d="M36 17.500 40.500 13H61l5 3.500H46ZM36 34.500l4.500 4.500H61l5-3.500H46Z" fill={BLACK} />
      <path d="M14 24.500h32v3H14Z" fill={BLACK} />
      <path d="m96 22.500 12 1.400c2.600.8 2.600 3.400 0 4.200l-12 1.400Z" fill={BLACK} />
      {/* Cockpit and helmet */}
      <path d="M55 19h13c5 2 8 4 8 7s-3 5-8 7H55c-3-4-3-10 0-14Z" fill={BLACK} />
      <circle cx="62" cy="26" r="5.500" fill="#ffffff" />
      <path d="M64 21.500c3 2 3 7 0 9" fill="none" stroke="#1558c0" strokeWidth="2.500" />
    </svg>
  );
}
