import { projects } from "@/config/projects";
import { locale, t } from "@/content";
import { Section } from "./Section";
import styles from "./Skills.module.css";

export function Skills() {
  return (
    <Section id="skills" sector={4} lane="left" laneWidth="38%" labelledBy="skills-title">
      <h2 id="skills-title" className={styles.title}>
        {t.skills.title}
      </h2>
      {t.skills.groups.map((group) => (
        <div key={group.title} className={styles.group} data-clear="">
          <h3 className={styles.groupTitle}>{group.title}</h3>
          <ul className={styles.list}>
            {group.items.map((skill) => {
              const project = projects.find((entry) => entry.id === skill.project && !entry.hidden);
              return (
                <li key={skill.names[0]}>
                  <div className={styles.names}>
                    {skill.names.map((name) => (
                      <h4 key={name} className={styles.name}>
                        {name}
                      </h4>
                    ))}
                  </div>
                  {skill.note && <p>{skill.note}</p>}
                  {project && (
                    <p className={styles.proof}>
                      {t.skills.usedIn}{" "}
                      <a href={`#project-${project.id}`}>{project.text?.[locale]?.title ?? project.id}</a>
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </Section>
  );
}
