// ✏️ Edit this file for the timeline you reach by scrolling past the last word.
// Newest first. Every entry here is a placeholder: replace with your own.

export type TimelineEntry = {
  year: string;
  title: string;
  kind: string; // e.g. Paper, Project, Role, Award, Talk
  text?: string;
  link?: { label: string; href: string };
};

export const timeline: TimelineEntry[] = [
  {
    year: "2026",
    title: "A Very Interesting Paper Title Goes Here",
    kind: "Paper",
    text: "One or two sentences on what you found and why it matters.",
    link: { label: "PDF", href: "#" },
  },
  {
    year: "2026",
    title: "Project One",
    kind: "Project",
    text: "A simulation, tool or experiment you're proud of.",
    link: { label: "GitHub", href: "#" },
  },
  {
    year: "2025",
    title: "Another Project Written Up as a Preprint",
    kind: "Preprint",
    text: "What question this tackles, in plain language.",
    link: { label: "arXiv", href: "#" },
  },
  {
    year: "2025",
    title: "Research Role at a Lab",
    kind: "Role",
    text: "Where you worked and what you worked on.",
  },
  {
    year: "2024",
    title: "Poster or Talk Title",
    kind: "Talk",
    text: "Workshop, symposium, or lab meeting.",
  },
  {
    year: "2023",
    title: "Where It Started",
    kind: "Milestone",
    text: "The class, project or moment that got you into fluids.",
  },
];
