import type { Locale } from "@/content";
import type { DrawingName } from "@/components/ProjectDrawing";
import type { CircuitName } from "@/lib/miniCircuit";

export type ProjectText = { title: string; description: string };

export type ProjectEntry = {
  id: string;
  /**
   * Name of the GitHub repo. While it is missing or not public, the card says
   * "coming soon". Once it is public, the card links to it at the next build.
   */
  repo?: string;
  /** Replaces the repo's own name and description. */
  text?: Partial<Record<Locale, ProjectText>>;
  /** Replaces the repo's main language. */
  tech?: string[];
  /** Circuit on the card, from src/lib/miniCircuit.ts. Without one, a layout is picked from the title. */
  circuit?: CircuitName;
  /** Picture inside the circuit, from src/components/ProjectDrawing.tsx. */
  drawing?: DrawingName;
  /** File in /public, e.g. "projects/f1.webp". Shown instead of the circuit. */
  image?: { file: string; alt: string };
  /** Featured cards are larger and come first. */
  featured?: boolean;
  hidden?: boolean;
  /** Finished work whose code is not public: shown without a link and without "coming soon". */
  privateCode?: boolean;
};

/** Cards appear in this order. Public repos not listed here follow, newest first. */
export const projects: ProjectEntry[] = [
  {
    id: "recube-block-creator",
    circuit: "infield",
    drawing: "blocks",
    // Shown with permission, without a link to the code.
    privateCode: true,
    tech: ["Laravel", "Three.js"],
    text: {
      en: {
        title: "Recube block creator",
        description:
          "A tool from my internship at Recube that lets game designers create Minecraft Bedrock content.",
      },
    },
  },
  {
    id: "budget-tracker",
    circuit: "speedway",
    drawing: "budget",
    repo: "project1",
    tech: ["Flask", "SQLite"],
    text: {
      en: {
        title: "Budget tracker",
        description: "A web app for keeping track of a budget, built with Flask and SQLite.",
      },
    },
  },
  {
    id: "spotify-predictor",
    circuit: "esses",
    drawing: "record",
    repo: "spotify_predictor",
    tech: ["Python", "Jupyter Notebook"],
    text: {
      en: {
        title: "Spotify predictor",
        description:
          "A data mining project that predicts how many weeks a song stays in the Billboard Hot 100 from its Spotify audio features.",
      },
    },
  },
  {
    id: "kampusbank",
    circuit: "hairpins",
    drawing: "bank",
    repo: "projet_banque",
    tech: ["Python", "Tkinter"],
    text: {
      en: {
        title: "KampusBank",
        description: "A desktop banking app, built as a team of four.",
      },
    },
  },
  {
    id: "f1-race-prediction",
    circuit: "street",
    drawing: "flag",
    // repo: "name-of-the-repo",
    tech: ["Python", "Machine learning"],
    text: {
      en: {
        title: "F1 race prediction",
        description: "A machine learning model in Python, built on real race data. The goal is to beat the starting grid at predicting results.",
      },
    },
  },
];

/** Public repos that should never appear (the profile README repo, for example). */
export const hiddenRepos: string[] = [
  "lautardr",
  // This website.
  "lautardr.github.io",
  // Not shown for now. Remove a line to show the repo.
  "TM",
  "scooby-doo",
];
