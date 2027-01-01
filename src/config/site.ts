/**
 * Links and switches for the whole site. Edit here, nowhere else.
 * A link left at `null` is shown as a TODO, never as a dead link.
 */
export const site = {
  name: "Romain Lautard",
  /** Public address once published, e.g. "https://example.com". Used for share previews. */
  url: "https://lautardr.github.io" as string | null,

  githubUser: "lautardr",
  links: {
    github: "https://github.com/lautardr",
    linkedin: "https://www.linkedin.com/in/romain-lautard-2b8b6a153/" as string | null,
    email: "rom1.lautard@gmail.com" as string | null,
  },

  /** PDFs in /public. A missing file turns its link off at the next build. */
  cvFile: "romain-lautard-cv.pdf",
  cvFileFrench: "romain-lautard-cv-fr.pdf",

  /** Set to false before publishing to hide every remaining TODO. */
  showTodos: false,
};
