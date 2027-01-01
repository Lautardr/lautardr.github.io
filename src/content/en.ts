type SkillGroup = { title: string; items: { names: string[]; note?: string; project?: string }[] };

/**
 * Every sentence on the site. Project texts live in src/config/projects.ts.
 * Any value starting with "TODO:" is displayed as a marked gap.
 */
export const en = {
  meta: {
    title: "Romain Lautard, Data & AI student",
    description:
      "Portfolio of Romain Lautard, third-year Data & AI student at ECE Paris: projects, background and skills.",
  },
  skipLink: "Skip to content",
  nav: {
    label: "Sections",
    home: "Back to the top",
    projects: "Projects",
    about: "About",
    skills: "Skills",
    contact: "Contact",
  },
  theme: { label: "Night race", day: "Day race", night: "Night race" },
  track: { sector: "Sector", start: "Scroll to drive", finish: "Finish" },
  hero: {
    pitch:
      "Data & AI student at ECE Paris, with a background in mechanical engineering and software development.",
    github: "GitHub",
    cv: "Download CV",
    /** Short label on the end of the CV button, and its full name for screen readers. */
    cvFrench: "FR",
    cvFrenchLabel: "Download CV in French",
    cvMissing: "CV coming soon",
  },
  projects: {
    title: "Projects",
    intro: "Things I've built at school, at work and on my own. A dashed circuit means it's still in progress.",
    comingSoon: "Coming soon",
    privateCode: "The code is private.",
    viewRepo: "View on GitHub",
    missingDescription: "TODO: add a description to this repo on GitHub",
  },
  about: {
    title: "About",
    paragraphs: [
      "I started out in mechanical engineering at UCL and now study data and AI at ECE Paris, where I'm in the third year of my Bachelor's. I've also worked as an analyst intern at a gas trading consultancy and as a software development intern at a video game company.",
      "I'm bilingual in French and English, and speak intermediate Spanish.",
    ],
    timelineTitle: "Timeline",
    timeline: [
      {
        when: "2024 to 2027",
        title: "Bachelor Data & AI, ECE Paris",
        detail: "Now in my third year",
      },
      {
        when: "April to June 2026",
        title: "Software development internship, Recube",
        detail: "Designed and built a web application in JavaScript and PHP for the design team",
      },
      {
        when: "Spring 2026",
        title: "Exchange semester, OMNES Education London School",
        detail: "Dean's List",
      },
      {
        when: "2024 and 2025",
        title: "IT support and analyst internships, Ulysse Advisory",
        detail:
          "Supported client projects with database management, gas market research and presentations, and ran the company's IT support.",
      },
      {
        when: "2021 to 2024",
        title: "Mechanical engineering, UCL",
        detail: "Certificate of Higher Education",
      },
    ],
  },
  skills: {
    title: "Skills",
    /** Followed by a link to the project. */
    usedIn: "Used in",
    /** `project` is an id from src/config/projects.ts: the skill then links to that card. */
    groups: [
      {
        title: "Data",
        items: [
          {
            names: ["Python"],
            note: "My main language for data and machine learning, with pandas and scikit-learn.",
            project: "spotify-predictor",
          },
          { names: ["SQL"], note: "With SQLite.", project: "budget-tracker" },
        ],
      },
      {
        title: "Web",
        items: [
          { names: ["Laravel", "PHP", "JavaScript"], project: "recube-block-creator" },
          { names: ["Flask", "HTML"], project: "budget-tracker" },
        ],
      },
      { title: "Also used", items: [{ names: ["React", "Java"] }] },
    ] as SkillGroup[],
  },
  contact: {
    title: "Contact",
    intro: "Want to talk about data or a project? Get in touch.",
    github: "GitHub",
    linkedin: "LinkedIn",
    email: "Email",
    missing: "TODO: add to src/config/site.ts",
  },
  lap: {
    title: "Your lap",
    /** One name per track sector, in page order. */
    sectors: ["Start", "Projects", "About", "Skills", "Contact"],
    waiting: "Scroll from the start line to the finish to set a time.",
    /** Followed by the name of a sector. */
    longest: "You spent the longest in",
    shortcut: "That was quick. Did you cut the track?",
    best: "Your best",
    record: "New personal best",
    speed: "Your scroll speed",
    again: "Drive another lap",
  },
  notFound: {
    title: "Off the track",
    body: "This page doesn't exist. The link may be old or mistyped.",
    back: "Back to the homepage",
  },
};
