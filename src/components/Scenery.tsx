import type { Scenery as SceneryData } from "@/lib/scenery";
import styles from "./Scenery.module.css";

type Props = { scenery: SceneryData; kerbs: string[]; page: { left: number; top: number; width: number; height: number } };

/** Ground, sea, gravel and everything standing around the circuit. Drawn under the road. */
export function Scenery({ scenery, kerbs, page }: Props) {
  return (
    <svg
      className={styles.scenery}
      data-scenery=""
      width={page.width}
      height={page.height}
      style={{ left: -page.left, top: -page.top }}
    >
      {scenery.grounds.map((d, i) => (
        <path key={i} d={d} style={{ fill: `var(--ground-${i + 1})` }} />
      ))}
      {scenery.sea && (
        <>
          <path className={styles.shallows} d={scenery.sea} />
          <path className={styles.sea} d={scenery.sea} />
        </>
      )}
      <g transform={`translate(${page.left} ${page.top})`}>
        <path className={styles.gravel} d={kerbs.join("")} />
      </g>
      {scenery.objects.map(({ paint, d }) => (
        <path key={paint} data-object={paint} className={styles[paint]} d={d} />
      ))}
    </svg>
  );
}

/** Parked on its pad. Separate from the rest, so the turning rotor redraws nothing else. */
export function Helicopter({ x, y, size, page }: { x: number; y: number; size: number; page: Props["page"] }) {
  const span = 84 * size;
  return (
    <svg
      className={styles.helicopter}
      viewBox="-42 -42 84 84"
      width={span}
      height={span}
      style={{ left: x - page.left - span / 2, top: y - page.top - span / 2 }}
      data-helicopter=""
    >
      <g transform="rotate(-38)">
        <path className={styles.shadow} d="M-8 12C4 2 26 4 28 14S6 28-8 18L-30 17V13Z" />
        <path className={styles.blue} d="M-36-2.500-8-4C0-13 22-12 24 0S0 13-8 4L-36 2.500Z" />
        <path className={styles.cab} d="M12-8.500C19-7 22-4 22 0S19 7 12 8.500C14 3 14-3 12-8.500Z" />
        <path className={styles.orange} d="M-38-9h5V9h-5Z" />
        <path className={styles.white} d="M-6-3H8V3H-6Z" />
      </g>
      <g className={styles.rotor}>
        <path className={styles.cab} d="M-40-1.500H40V1.500H-40ZM-1.500-40H1.500V40H-1.500Z" />
        <circle className={styles.white} r="3" />
      </g>
    </svg>
  );
}

/** Pools of light on the road, for the night race. Drawn over the road and under the car. */
export function Floodlights({ scenery, track, page }: Omit<Props, "kerbs"> & { track: number }) {
  return (
    <svg className={styles.floodlights} width={page.width} height={page.height} style={{ left: -page.left, top: -page.top }}>
      <radialGradient id="floodlight">
        <stop offset="0" stopColor="#ffe2a3" stopOpacity="0.4" />
        <stop offset="0.45" stopColor="#ffd98a" stopOpacity="0.16" />
        <stop offset="1" stopColor="#ffd98a" stopOpacity="0" />
      </radialGradient>
      {scenery.pools.map((pool, i) => (
        <circle key={i} cx={pool.x} cy={pool.y} r={track * 2.9} fill="url(#floodlight)" />
      ))}
    </svg>
  );
}
