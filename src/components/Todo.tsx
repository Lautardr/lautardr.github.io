import { site } from "@/config/site";
import styles from "./Todo.module.css";

/** Renders text, turning "TODO: …" values into a marked gap (or nothing once TODOs are off). */
export function Text({ children }: { children: string }) {
  if (!children.startsWith("TODO:")) return <>{children}</>;
  if (!site.showTodos) return null;
  return <span className={styles.todo}>{children}</span>;
}
