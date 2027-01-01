import { site } from "@/config/site";

export type Repo = {
  name: string;
  description: string | null;
  html_url: string;
  language: string | null;
  fork: boolean;
  pushed_at: string | null;
};

/** Overridable so the card logic can be tested against a local mock. */
const API = process.env.GITHUB_API_URL ?? "https://api.github.com";

/**
 * Public, non-fork repos, read once at build time.
 * Any failure returns an empty list so the build still succeeds.
 */
export async function getRepos(): Promise<Repo[]> {
  // Next.js keeps fetch results between builds. A changing URL makes sure every build asks GitHub again.
  const build = Date.now();
  try {
    const repos: Repo[] = [];
    for (let page = 1; page <= 10; page++) {
      const res = await fetch(
        `${API}/users/${site.githubUser}/repos?per_page=100&sort=pushed&page=${page}&build=${build}`,
        {
          headers: {
            Accept: "application/vnd.github+json",
            // Optional, only ever read from the environment. Avoids rate limits on shared build servers.
            ...(process.env.GITHUB_TOKEN && { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }),
          },
          signal: AbortSignal.timeout(8000),
        },
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const batch: unknown = await res.json();
      if (!Array.isArray(batch)) throw new Error("unexpected response");
      repos.push(...(batch as Repo[]));
      if (batch.length < 100) break;
    }
    return repos.filter((repo) => !repo.fork);
  } catch (error) {
    console.warn(
      `[github] No repos loaded for "${site.githubUser}" (${error instanceof Error ? error.message : error}). ` +
        "Building with the local projects file only.",
    );
    return [];
  }
}
