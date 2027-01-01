/**
 * Links and switches for the whole site. Edit here, nowhere else.
 * A link left at `null` is shown as a TODO, never as a dead link.
 */
export const site = {
  name: "Romain Lautard",
  /** Public address once published, e.g. "https://example.com". Used for share previews. */
  url: null as string | null,

  githubUser: "rominou007",
  links: {
    github: "https://github.com/rominou007",
    /** TODO: full LinkedIn profile URL */
    linkedin: null as string | null,
    /** TODO: the address you want recruiters to use (it will be public) */
    email: null as string | null,
  },

  /** Put the PDF in /public with this name. The button turns on at the next build. */
  cvFile: "romain-lautard-cv.pdf",

  /** Set to false before publishing to hide every remaining TODO. */
  showTodos: true,
};
