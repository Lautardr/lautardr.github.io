import { site } from "@/config/site";
import { t } from "@/content";
import { SectorNav } from "./SectorNav";
import { ThemeToggle } from "./ThemeToggle";
import styles from "./Header.module.css";

export function Header() {
  const { nav, theme } = t;
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <a className={styles.home} href="#top" aria-label={`${site.name}. ${nav.home}`}>
          {site.name}
        </a>
        <SectorNav
          label={nav.label}
          items={[
            { id: "projects", label: nav.projects },
            { id: "about", label: nav.about },
            { id: "skills", label: nav.skills },
            { id: "contact", label: nav.contact },
          ]}
        />
        <ThemeToggle {...theme} />
      </div>
    </header>
  );
}
