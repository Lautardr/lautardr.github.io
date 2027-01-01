import { site } from "@/config/site";
import { t } from "@/content";
import { MailIcon, ProfileIcon, RepoIcon } from "./Icons";
import { Lap } from "./Lap";
import { Section } from "./Section";
import { Text } from "./Todo";
import styles from "./Contact.module.css";

export function Contact() {
  const { contact } = t;
  const { github, linkedin, email } = site.links;
  const links = [
    { label: contact.email, icon: <MailIcon />, href: email && `mailto:${email}`, shown: email },
    { label: contact.linkedin, icon: <ProfileIcon />, href: linkedin, shown: linkedin },
    { label: contact.github, icon: <RepoIcon />, href: github, shown: github },
  ].filter((link) => link.href || site.showTodos);

  return (
    <Section id="contact" sector={5} lane="right" laneWidth="30%" labelledBy="contact-title">
      <div className={styles.contact}>
        <h2 id="contact-title" className={styles.title}>
          {contact.title}
        </h2>
        <p className={styles.intro}>{contact.intro}</p>
        <ul className={styles.links}>
          {links.map(({ label, icon, href, shown }) => (
            <li key={label}>
              {icon}
              <span className={styles.label}>{label}</span>
              {href ? (
                <a href={href}>{shown!.replace(/^https?:\/\/(www\.)?/, "")}</a>
              ) : (
                <Text>{contact.missing}</Text>
              )}
            </li>
          ))}
        </ul>
        <Lap text={t.lap} />
      </div>
    </Section>
  );
}
