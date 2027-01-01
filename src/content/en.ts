/**
 * Every sentence on the site. Project texts live in src/config/projects.ts.
 * Any value starting with "TODO:" is displayed as a marked gap.
 */
export const en = {
  meta: {
    title: "Romain Lautard, Data & AI student",
    description:
      "Third-year Data & AI student at ECE Paris, looking for a 4 to 6 month internship in data analysis or AI in Paris or London from April 2027.",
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
    factsLabel: "Internship I'm looking for",
    facts: [
      { term: "Looking for", value: "Internship in data analysis or AI" },
      { term: "From", value: "April 2027, for 4 to 6 months" },
      { term: "Where", value: "Paris or London" },
    ],
    github: "GitHub",
    cv: "Download CV",
    cvMissing: "CV coming soon",
  },
  projects: {
    title: "Projects",
    intro: "Each project gets its own circuit, drawn from its name. Dashed ones are still under construction.",
    comingSoon: "Coming soon",
    viewRepo: "View on GitHub",
    missingDescription: "TODO: add a description to this repo on GitHub",
  },
  about: {
    title: "About",
    paragraphs: [
      "I started out in mechanical engineering at UCL and now study data and AI at ECE Paris, where I'm in the third year of my Bachelor's. I've also worked as a software development intern at Recube.",
      "I'm bilingual in French and English. Away from the screen I follow Formula 1, drive karts and ski, and I spent six years as a fencing coach.",
    ],
    timelineTitle: "Timeline",
    timeline: [
      {
        when: "TODO: dates",
        title: "Mechanical engineering, UCL",
        detail: "Certificate of Higher Education",
      },
      { when: "TODO: dates", title: "Exchange in London", detail: "Dean's List" },
      {
        when: "TODO: dates",
        title: "Software development internship, Recube",
        detail: "TODO: one line on what you did",
      },
      { when: "Now", title: "Bachelor Data & AI, ECE Paris", detail: "Third year" },
      {
        when: "April 2027",
        title: "Internship in data analysis or AI",
        detail: "4 to 6 months, in Paris or London",
      },
    ],
  },
  skills: {
    title: "Skills",
    items: [
      { name: "Python", note: "The language of my F1 race prediction project." },
      { name: "SQL", note: "TODO: where you have used it" },
      { name: "Flask", note: "The web framework behind my budget tracker." },
      { name: "Laravel", note: "TODO: where you have used it" },
    ],
  },
  contact: {
    title: "Contact",
    intro: "Have an internship starting around April 2027? I'd like to hear about it.",
    github: "GitHub",
    linkedin: "LinkedIn",
    email: "Email",
    missing: "TODO: add to src/config/site.ts",
  },
  notFound: {
    title: "Off the track",
    body: "This page doesn't exist. The link may be old or mistyped.",
    back: "Back to the homepage",
  },
};
