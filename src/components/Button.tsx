import styles from "./Button.module.css";

type Props = {
  href: string | null;
  icon: React.ReactNode;
  children: React.ReactNode;
  variant?: "solid" | "outline";
  download?: boolean;
};

/** A link styled as a button. Without an href it is plain text, never a dead link. */
export function Button({ href, icon, children, variant = "solid", download }: Props) {
  if (!href) {
    return (
      <span className={`${styles.button} ${styles.missing}`}>
        {icon}
        {children}
      </span>
    );
  }
  return (
    <a className={`${styles.button} ${styles[variant]}`} href={href} download={download}>
      {icon}
      {children}
    </a>
  );
}
