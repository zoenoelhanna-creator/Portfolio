// ✏️ Edit this file to change your research interests and publications.

export const researchIntro =
  "My research focuses on [big-picture theme]. I'm interested in [question 1] and [question 2].";

export const researchTopics = [
  "Topic one",
  "Topic two",
  "Topic three",
  "Topic four",
];

export type Publication = {
  title: string;
  authors: string; // Put your own name in **double asterisks** to bold it.
  venue: string;
  year: number;
  type: "paper" | "preprint" | "poster" | "talk" | "thesis";
  summary?: string;
  links?: { label: string; href: string }[];
};

export const publications: Publication[] = [
  {
    title: "A Very Interesting Paper Title Goes Here",
    authors: "**Zoe Placeholder**, Coauthor One, Coauthor Two",
    venue: "Conference or Journal Name",
    year: 2026,
    type: "paper",
    summary: "One or two sentences on what you found and why it matters.",
    links: [
      { label: "PDF", href: "#" },
      { label: "Code", href: "#" },
    ],
  },
  {
    title: "Another Project Written Up as a Preprint",
    authors: "Coauthor One, **Zoe Placeholder**",
    venue: "arXiv",
    year: 2025,
    type: "preprint",
    summary: "What question this tackles, in plain language.",
    links: [{ label: "arXiv", href: "#" }],
  },
  {
    title: "Poster or Talk Title",
    authors: "**Zoe Placeholder**",
    venue: "Workshop, Symposium, or Lab Meeting",
    year: 2025,
    type: "poster",
  },
];
