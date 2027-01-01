# Romain Lautard, portfolio

One-page portfolio with a racing car that follows a circuit as you scroll.
Next.js (App Router, static export), TypeScript and CSS Modules. No backend, no animation library.

## Run it

```bash
npm install
npm run dev       # work on it: http://localhost:3000
npm run build     # export the site to ./out
npm run preview   # serve ./out: http://localhost:4173
npm run preview-image   # after a build: redraw the picture shown when the link is shared
npm run check     # after a build: layout, car and behaviour checks, screenshots in ./screenshots
```

`npm run check` uses your installed Google Chrome, plus the Safari and Firefox engines: install those once with
`npx playwright install webkit firefox`.

## Change things

| What | Where |
| --- | --- |
| Links, GitHub username, CV file name, show or hide TODOs | `src/config/site.ts` |
| Projects: order, texts, images, featured, hidden, coming soon | `src/config/projects.ts` |
| Every other sentence | `src/content/en.ts` |
| Colours, font sizes, spacing | `src/app/globals.css` |
| Circuits on the project cards | `src/lib/miniCircuit.ts`, chosen with `circuit` in `projects.ts` |
| Drawings inside them | `src/components/ProjectDrawing.tsx`, chosen with `drawing` in `projects.ts` |
| Shape of the circuit | `src/lib/circuit.ts` |
| Landscape: what stands where | `src/lib/scenery.ts` |
| Landscape: day and night colours | `src/components/Scenery.module.css`, `--ground-1` to `-5` in `globals.css` |

**CV:** replace `public/romain-lautard-cv.pdf` (English) or `public/romain-lautard-cv-fr.pdf` (French) and rebuild.

**Coming soon cards:** add `repo: "name-of-the-repo"` to the entry. Once that repo is public, the next
build links to it. Public repos not listed in the file appear after the listed ones; forks never do.

**Private work:** `privateCode: true` shows a finished project without a link to its code.

**French:** create `src/content/fr.ts` with the type `Content`, register it in `src/content/index.ts`, and add
an `fr` text to each project. A `/fr` route and a language link are still to be built.

## GitHub data

Repos are read once, at build time. If GitHub can't be reached the build still succeeds with the local
projects, and prints a `[github]` warning. To show new repos, build again.
If a shared build server hits GitHub's rate limit, set a `GITHUB_TOKEN` environment variable there. Never commit it.

## Publish

The site is made for GitHub Pages, in a public repo named `lautardr.github.io`.

1. Create that empty repo on GitHub, and choose **Settings > Pages > Source: GitHub Actions**.
2. Push the `main` branch.

`.github/workflows/publish.yml` then builds and publishes the site on every push, and once a day so that new
repos show up. GitHub pauses the daily run after 60 days without activity in the repo; it can be turned back on in
the Actions tab.

For another address, change `url` in `src/config/site.ts`. If the address ends in a folder, such as `/portfolio`,
also build with `NEXT_PUBLIC_BASE_PATH=/portfolio`.
