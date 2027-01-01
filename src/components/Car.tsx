import styles from "./Track.module.css";

/** Original single-seater seen from above, nose to the right, with a small bar chart as its livery. */
export function Car() {
  return (
    <svg className={styles.carDrawing} viewBox="0 0 120 52" aria-hidden="true">
      {/* Floor and suspension */}
      <path d="M34 8 46 20M34 44 46 32M88 9l-6 12M88 43l-6-12" stroke="#12263a" strokeWidth="3" />
      {/* Tyres */}
      <g fill="#12263a" stroke="#eaf1f7" strokeWidth="1.5">
        <rect x="20" y="2" width="25" height="12" rx="4" />
        <rect x="20" y="38" width="25" height="12" rx="4" />
        <rect x="78" y="3" width="21" height="10" rx="4" />
        <rect x="78" y="39" width="21" height="10" rx="4" />
      </g>
      {/* Wings */}
      <rect x="3" y="11" width="11" height="30" rx="3" fill="#d93a26" />
      <path d="M103 7h6c5 6 6 13 6 19s-1 13-6 19h-6c3-7 3-31 0-38Z" fill="#d93a26" />
      {/* Body */}
      <path
        d="M12 21h20l8-9h22l10 7 36 4c4 1 4 5 0 6l-36 4-10 7H40l-8-9H12Z"
        fill="#ffc52e"
        stroke="#12263a"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Bar chart livery */}
      <path d="M26 30v-4M33 30v-8M40 30v-5M47 30V19" stroke="#1558c0" strokeWidth="4.5" />
      {/* Cockpit and helmet */}
      <path d="M55 19h13c5 2 8 4 8 7s-3 5-8 7H55c-3-4-3-10 0-14Z" fill="#12263a" />
      <circle cx="62" cy="26" r="5.500" fill="#ffffff" />
      <path d="M64 21.500c3 2 3 7 0 9" fill="none" stroke="#1558c0" strokeWidth="2.500" />
    </svg>
  );
}
