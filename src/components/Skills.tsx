import { t } from "@/content";
import { Section } from "./Section";
import { Text } from "./Todo";
import styles from "./Skills.module.css";

export function Skills() {
  return (
    <Section id="skills" sector={4} lane="left" laneWidth="38%" labelledBy="skills-title">
      <h2 id="skills-title" className={styles.title}>
        {t.skills.title}
      </h2>
      <ul className={styles.list}>
        {t.skills.items.map((skill) => (
          <li key={skill.name}>
            <h3 className={styles.name}>{skill.name}</h3>
            <p>
              <Text>{skill.note}</Text>
            </p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
