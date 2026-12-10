// ✏️ Edit this file to change your projects. Tags power the filter buttons.

export type Project = {
  title: string;
  description: string;
  tags: string[];
  emoji?: string; // Shown on the card when there is no image.
  image?: string; // Put images in /public/projects and use "/projects/name.png".
  links?: { label: string; href: string }[];
  featured?: boolean;
};

export const projects: Project[] = [
  {
    title: "Project One",
    description:
      "A sentence about what it does, and a second about what was hard or interesting about building it.",
    tags: ["Python", "ML"],
    emoji: "🧠",
    links: [
      { label: "GitHub", href: "#" },
      { label: "Demo", href: "#" },
    ],
    featured: true,
  },
  {
    title: "Project Two",
    description: "A tool, app, or experiment you're proud of.",
    tags: ["TypeScript", "Web"],
    emoji: "🛠️",
    links: [{ label: "GitHub", href: "#" }],
  },
  {
    title: "Project Three",
    description: "Something from a class, a hackathon, or a weekend obsession.",
    tags: ["Hardware", "Fun"],
    emoji: "🔌",
    links: [{ label: "Writeup", href: "#" }],
  },
  {
    title: "Project Four",
    description: "A data analysis or visualization that tells a story.",
    tags: ["Data", "Python"],
    emoji: "📊",
  },
];
