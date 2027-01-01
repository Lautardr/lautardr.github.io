import styles from "./Section.module.css";

type Props = {
  id: string;
  sector: number;
  /** Side of the empty lane on wide screens. On small screens it is always on the right. */
  lane: "left" | "right";
  /** Lane width on wide screens, as a share of the row. */
  laneWidth: string;
  labelledBy: string;
  children: React.ReactNode;
};

/** A track sector: content on one side, an empty lane for the circuit on the other. */
export function Section({ id, sector, lane, laneWidth, labelledBy, children }: Props) {
  return (
    <section
      id={id}
      data-sector={sector}
      aria-labelledby={labelledBy}
      className={`${styles.section} ${lane === "left" ? styles.left : ""}`}
      style={{ "--lane-wide": laneWidth } as React.CSSProperties}
    >
      <div className={styles.content}>{children}</div>
      <div className={styles.lane} data-lane={sector} aria-hidden="true" />
    </section>
  );
}
