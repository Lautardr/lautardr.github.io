import { site } from "@/config/site";
import { t } from "@/content";
import { publicFile } from "@/lib/assets";
import { Button } from "./Button";
import { DownloadIcon, RepoIcon } from "./Icons";
import { Section } from "./Section";
import styles from "./Hero.module.css";

export function Hero() {
  const { hero } = t;
  const cv = publicFile(site.cvFile);
  return (
    <Section id="top" sector={1} lane="right" laneWidth="36%" labelledBy="name">
      <div className={styles.hero}>
        <h1 id="name" className={styles.name}>
          <span className={styles.full}>{site.name}</span>
          {site.name.split(" ").map((word) => (
            <span key={word} className={styles.word} aria-hidden="true">
              {[...word].map((letter, i) => (
                <span key={i} className={styles.letter}>
                  {letter}
                </span>
              ))}
            </span>
          ))}
        </h1>
        <p className={styles.pitch}>{hero.pitch}</p>
        <dl className={styles.facts} aria-label={hero.factsLabel}>
          {hero.facts.map((fact) => (
            <div key={fact.term}>
              <dt>{fact.term}</dt>
              <dd>{fact.value}</dd>
            </div>
          ))}
        </dl>
        <div className={styles.actions}>
          <Button href={site.links.github} icon={<RepoIcon />}>
            {hero.github}
          </Button>
          <Button href={cv} icon={<DownloadIcon />} variant="outline" download>
            {cv ? hero.cv : hero.cvMissing}
          </Button>
        </div>
      </div>
    </Section>
  );
}
