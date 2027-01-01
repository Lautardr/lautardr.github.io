import { About } from "@/components/About";
import { Contact } from "@/components/Contact";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { Projects } from "@/components/Projects";
import { Skills } from "@/components/Skills";
import { Track } from "@/components/Track";
import { site } from "@/config/site";
import { t } from "@/content";
import styles from "./page.module.css";

export default function Home() {
  return (
    <>
      <a className={styles.skip} href="#main">
        {t.skipLink}
      </a>
      <Header />
      <main id="main" className={styles.main}>
        <Track labels={t.track} />
        <Hero />
        <Projects />
        <About />
        <Skills />
        <Contact />
      </main>
      <footer className={styles.footer}>{site.name}</footer>
    </>
  );
}
