"use client";

import { useEffect, useState } from "react";
import styles from "./Header.module.css";

type Props = { label: string; items: { id: string; label: string }[] };

/** Section links. The one being read is marked, and its number is shared with the track boards. */
export function SectorNav({ label, items }: Props) {
  const [current, setCurrent] = useState<string>();

  useEffect(() => {
    const sections = [...document.querySelectorAll<HTMLElement>("[data-sector]")];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          setCurrent(entry.target.id);
          document.documentElement.dataset.current = (entry.target as HTMLElement).dataset.sector;
        }
      },
      // A thin line just above the middle of the screen decides which section is current.
      { rootMargin: "-45% 0px -54% 0px" },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  return (
    <nav aria-label={label}>
      <ul className={styles.links}>
        {items.map((item) => (
          <li key={item.id}>
            <a href={`#${item.id}`} aria-current={current === item.id ? "true" : undefined}>
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
