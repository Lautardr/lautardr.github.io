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
      { term: "Where", value: "Paris or London, right to work in both" },
    ],
    github: "GitHub",
    cv: "Download CV",
    cvFrench: "CV in French",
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
      "I started out in mechanical engineering at UCL and now study data and AI at ECE Paris, where I'm in the third year of my Bachelor's. I've also worked as an analyst intern at a gas trading consultancy and as a software development intern at a video game company.",
      "I'm bilingual in French and English, and speak intermediate Spanish. Away from the screen I follow Formula 1, drive karts and ski, and I spent eight years as a fencing coach.",
    ],
    timelineTitle: "Timeline",
    timeline: [
      {
        when: "2021 to 2024",
        title: "Mechanical engineering, UCL",
        detail: "Certificate of Higher Education",
      },
      {
        when: "2024 and 2025",
        title: "IT support and analyst internships, Ulysse Advisory",
        detail:
          "Supported client projects with database management, gas market research and presentations, and ran the company's IT support.",
      },
      {
        when: "2024 to 2027",
        title: "Bachelor Data & AI, ECE Paris",
        detail: "Now in my third year",
      },
      {
        when: "Spring 2026",
        title: "Exchange semester, OMNES Education London School",
        detail: "Dean's List",
      },
      {
        when: "April to June 2026",
        title: "Software development internship, Recube",
        detail: "Designed and built a web application in JavaScript and PHP for the design team",
      },
      {
        when: "From April 2027",
        title: "Internship in data analysis or AI",
        detail: "4 to 6 months, in Paris or London",
      },
    ],
  },
  skills: {
    title: "Skills",
    items: [
      { name: "Python", note: "My main language for data and machine learning, with pandas and scikit-learn." },
      { name: "SQL", note: "Behind the SQLite database of my budget tracker." },
      { name: "Flask", note: "The web framework behind my budget tracker." },
      { name: "Laravel", note: "The PHP framework I used during my internship at Recube." },
      { name: "PHP", note: "Used for the web application I built at Recube." },
      { name: "JavaScript", note: "Used for the same web application at Recube." },
      { name: "React", note: "TODO: where you have used it" },
      { name: "HTML", note: "For the pages of my budget tracker." },
      { name: "Java", note: "TODO: where you have used it" },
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
