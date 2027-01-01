import Link from "next/link";
import { t } from "@/content";
import styles from "./not-found.module.css";

export default function NotFound() {
  return (
    <main className={styles.main}>
      <h1>{t.notFound.title}</h1>
      <p>{t.notFound.body}</p>
      <Link href="/">{t.notFound.back}</Link>
    </main>
  );
}
