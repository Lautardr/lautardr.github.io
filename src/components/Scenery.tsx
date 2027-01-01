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
