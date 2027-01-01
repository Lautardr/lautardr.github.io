import { t } from "@/content";
import { Section } from "./Section";
import { Text } from "./Todo";
import styles from "./About.module.css";

export function About() {
  const { about } = t;
  return (
    <Section id="about" sector={3} lane="right" laneWidth="25%" labelledBy="about-title">
      <h2 id="about-title" className={styles.title}>
        {about.title}
      </h2>
      <div className={styles.text}>
        {about.paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
      <h3 className={styles.subtitle}>{about.timelineTitle}</h3>
      <ol className={styles.timeline}>
        {about.timeline.map((stop) => (
          <li key={stop.title}>
            <p className={styles.when}>
              <Text>{stop.when}</Text>
            </p>
            <div>
              <p className={styles.what}>{stop.title}</p>
              <p className={styles.detail}>
                <Text>{stop.detail}</Text>
              </p>
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}
