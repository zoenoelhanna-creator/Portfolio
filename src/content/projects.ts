// ✏️ Your projects. Order here is the order on the page; the first is featured.
// Text marked "Placeholder" is waiting for your real write-up.

export type ProjectSection = { heading: string; body: string };

export type Project = {
  slug: string; // used in the link, e.g. #combustion-turbulence
  title: string;
  kicker: string; // short category label
  year: string;
  summary: string;
  facts: { label: string; value: string }[];
  sections: ProjectSection[];
  // Optional real images (put files in /public/projects). Until then, drawn art is used.
  image?: string;
  hoverImage?: string;
};

export const projects: Project[] = [
  {
    slug: "combustion-turbulence",
    title: "Combustion Turbulence",
    kicker: "Research",
    year: "Year",
    summary: "My main research: how turbulence and combustion shape each other.",
    facts: [
      { label: "Role", value: "Researcher" },
      { label: "Group", value: "Placeholder: lab or advisor" },
      { label: "Tools", value: "Placeholder: codes, languages, hardware" },
    ],
    sections: [
      { heading: "The question", body: "Placeholder. What problem are you trying to understand, and why does it matter?" },
      { heading: "Approach", body: "Placeholder. Simulations, experiments or theory: what you set up and how." },
      { heading: "Findings", body: "Placeholder. What you have found so far. Figures and videos can go here." },
      { heading: "What's next", body: "Placeholder. Open questions and where the work is heading." },
    ],
  },
  {
    slug: "cold-plate",
    title: "Cold Plate Design",
    kicker: "Thermal design",
    year: "Year",
    summary: "A liquid cold plate, taken from requirements through design, analysis and testing.",
    facts: [
      { label: "Role", value: "Placeholder" },
      { label: "Tools", value: "Placeholder: CAD, CFD/FEA, test equipment" },
      { label: "Documentation", value: "Placeholder: reports, drawings, test data" },
    ],
    sections: [
      { heading: "Requirements", body: "Placeholder. Heat load, size, flow rate, pressure drop and other constraints." },
      { heading: "Design iterations", body: "Placeholder. Channel layouts you tried and why each changed." },
      { heading: "Analysis and testing", body: "Placeholder. Simulation results and how they compared with measurements." },
      { heading: "Outcome", body: "Placeholder. The final design and what it achieved." },
    ],
  },
  {
    slug: "moka-pot",
    title: "Moka Pot, Reverse Engineered",
    kicker: "CAD",
    year: "Year",
    summary: "A stovetop moka pot taken apart, measured and rebuilt part by part in SolidWorks.",
    facts: [
      { label: "Role", value: "Placeholder" },
      { label: "Tools", value: "SolidWorks, calipers" },
      { label: "Parts", value: "Placeholder: number of parts modeled" },
    ],
    sections: [
      { heading: "Teardown", body: "Placeholder. Taking it apart and measuring each part." },
      { heading: "Modeling", body: "Placeholder. How you modeled the tricky geometry." },
      { heading: "Assembly and drawings", body: "Placeholder. The full assembly, exploded views and drawings." },
      { heading: "What I learned", body: "Placeholder." },
    ],
  },
  {
    slug: "pmma-testing",
    title: "PMMA Under Load",
    kicker: "Materials testing",
    year: "Year",
    summary: "With a lab partner, I designed a materials test: UTM tensile testing of PMMA at different temperatures.",
    facts: [
      { label: "Team", value: "With a partner" },
      { label: "Material", value: "PMMA (methyl methacrylate)" },
      { label: "Equipment", value: "Universal testing machine" },
    ],
    sections: [
      { heading: "Test design", body: "Placeholder. The question, the temperatures chosen and the specimen geometry." },
      { heading: "Procedure", body: "Placeholder. How samples were conditioned and tested." },
      { heading: "Results", body: "Placeholder. Stress-strain curves and how strength and ductility changed with temperature." },
      { heading: "Takeaways", body: "Placeholder." },
    ],
  },
];
