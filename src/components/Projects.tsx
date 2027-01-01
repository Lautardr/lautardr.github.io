import { t } from "@/content";
import { publicFile } from "@/lib/assets";
import { getRepos } from "@/lib/github";
import { miniCircuit } from "@/lib/miniCircuit";
import { buildCards, type ProjectCard } from "@/lib/projects";
import { RepoIcon } from "./Icons";
import { Section } from "./Section";
import { Text } from "./Todo";
import styles from "./Projects.module.css";

export async function Projects() {
  const cards = buildCards(await getRepos());
  return (
    <Section id="projects" sector={2} lane="left" laneWidth="17%" labelledBy="projects-title">
      <h2 id="projects-title" className={styles.title}>
        {t.projects.title}
      </h2>
      <p className={styles.intro}>{t.projects.intro}</p>
      <ul className={styles.grid}>
        {cards.map((card) => (
          <Card key={card.id} card={card} />
        ))}
      </ul>
    </Section>
  );
}

function Card({ card }: { card: ProjectCard }) {
  const image = card.image && publicFile(card.image.file);
  const circuit = miniCircuit(card.title);
  return (
    <li id={`project-${card.id}`} className={`${styles.card} ${card.featured ? styles.featured : ""} ${card.comingSoon ? "" : styles.live}`}>
      <div className={styles.panel}>
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element -- static export, no image server
          <img src={image} alt={card.image!.alt} loading="lazy" width={640} height={360} />
        ) : (
          <svg viewBox="0 0 320 180" aria-hidden="true">
            <path className={styles.road} d={circuit} />
            <path className={styles.lap} d={circuit} pathLength={100} />
          </svg>
        )}
        {card.comingSoon && <span className={styles.badge}>{t.projects.comingSoon}</span>}
      </div>
      <h3 className={styles.name}>{card.title}</h3>
      <p>
        <Text>{card.description}</Text>
      </p>
      {card.tech.length > 0 && <p className={styles.tech}>{card.tech.join(", ")}</p>}
      {!card.url && !card.comingSoon && <p className={styles.tech}>{t.projects.privateCode}</p>}
      {card.url && (
        <a className={styles.link} href={card.url} aria-label={`${card.title}: ${t.projects.viewRepo}`}>
          <RepoIcon />
          {t.projects.viewRepo}
        </a>
      )}
    </li>
  );
}
