# Romain Lautard, portfolio

One-page portfolio with a racing car that follows a circuit as you scroll.
Next.js (App Router, static export), TypeScript and CSS Modules. No backend, no animation library.

## Run it

```bash
npm install
npm run dev       # work on it: http://localhost:3000
npm run build     # export the site to ./out
npm run preview   # serve ./out: http://localhost:4173
npm run check     # after a build: layout, car and behaviour checks, screenshots in ./screenshots
```

`npm run check` uses your installed Google Chrome.

## Change things

| What | Where |
| --- | --- |
| Links, GitHub username, CV file name, show or hide TODOs | `src/config/site.ts` |
| Projects: order, texts, images, featured, hidden, coming soon | `src/config/projects.ts` |
| Every other sentence | `src/content/en.ts` |
| Colours, font sizes, spacing | `src/app/globals.css` |
| Shape of the circuit | `src/lib/circuit.ts` |

**CV:** put the PDF at `public/romain-lautard-cv.pdf` and rebuild. The button turns on by itself.

**Coming soon cards:** add `repo: "name-of-the-repo"` to the entry. Once that repo is public, the next
build links to it. Public repos not listed in the file appear after the listed ones; forks never do.

**French:** create `src/content/fr.ts` with the type `Content`, register it in `src/content/index.ts`, and add
an `fr` text to each project. A `/fr` route and a language link are still to be built.

## GitHub data

Repos are read once, at build time. If GitHub can't be reached the build still succeeds with the local
projects, and prints a `[github]` warning. To show new repos, build again.
If a shared build server hits GitHub's rate limit, set a `GITHUB_TOKEN` environment variable there. Never commit it.

## Before publishing

1. Fill in the TODOs, then set `showTodos: false` in `src/config/site.ts`.
2. Set `url` in the same file to the public address.
3. The code of a public repo is readable by anyone, including hidden entries. Remove the Recube entry from
   `src/config/projects.ts` (and from the Git history) or keep this repo private until Recube agrees.

## Publish for free

- **Vercel or Cloudflare Pages:** import the repo. Build command `npm run build`, output folder `out`. Works with private repos.
- **GitHub Pages:** serve `out` from a GitHub Actions workflow. If the address ends in a folder, such as
  `/portfolio`, build with `NEXT_PUBLIC_BASE_PATH=/portfolio`.
