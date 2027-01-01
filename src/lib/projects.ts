import { hiddenRepos, projects, type ProjectEntry } from "@/config/projects";
import { locale, t } from "@/content";
import type { Repo } from "./github";

export type ProjectCard = {
  id: string;
  title: string;
  description: string;
  tech: string[];
  circuit?: ProjectEntry["circuit"];
  drawing?: ProjectEntry["drawing"];
  image?: ProjectEntry["image"];
  featured: boolean;
  /** Link to the repo, when it is public. */
  url?: string;
  comingSoon: boolean;
};

const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();
const readable = (name: string) => {
  const words = name.replace(/[-_]+/g, " ").trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
};

function toCard(entry: ProjectEntry, repo?: Repo): ProjectCard {
  const text = entry.text?.[locale];
  return {
    id: entry.id,
    title: text?.title ?? readable(repo?.name ?? entry.repo ?? entry.id),
    description: text?.description ?? repo?.description ?? t.projects.missingDescription,
    tech: entry.tech ?? (repo?.language ? [repo.language] : []),
    circuit: entry.circuit,
    drawing: entry.drawing,
    image: entry.image,
    featured: entry.featured ?? false,
    url: entry.privateCode ? undefined : repo?.html_url,
    comingSoon: !repo && !entry.privateCode,
  };
}

/** Local entries in file order, then remaining public repos, with featured cards first. */
export function buildCards(repos: Repo[]): ProjectCard[] {
  const listed = projects
    .filter((entry) => !entry.hidden)
    .map((entry) => toCard(entry, repos.find((r) => entry.repo && same(r.name, entry.repo))));

  const claimed = [...hiddenRepos, ...projects.flatMap((entry) => entry.repo ?? [])];
  const rest = repos
    .filter((repo) => !claimed.some((name) => same(name, repo.name)))
    .map((repo) => toCard({ id: repo.name }, repo));

  const cards = [...listed, ...rest];
  return [...cards.filter((c) => c.featured), ...cards.filter((c) => !c.featured)];
}
