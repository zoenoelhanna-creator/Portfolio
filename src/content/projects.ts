// ✏️ Your projects. Order here is the order on the page; the first is featured.
// Filled in from your resume; text marked "Placeholder" is waiting for your write-up.

export type ProjectSection = { heading: string; body: string };

export type Project = {
  slug: string; // used in the link, e.g. #combustion-turbulence
  title: string;
  kicker: string; // short category label
  year: string; // leave "" to hide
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
    year: "2025 – now",
    summary:
      "High-fidelity simulations of turbulent flames, looking for smaller domains that keep the physics but cost far less to run.",
    facts: [
      { label: "Role", value: "Combustion CFD Undergraduate Research Assistant" },
      { label: "Group", value: "Turbulence and Energy Systems Laboratory (TESLa), CU Boulder · PI: Peter Hamlington" },
      { label: "Tools", value: "PeleLMeX, AMReX, Cantera, Python, Slurm, NCSA Delta (GPU)" },
    ],
    sections: [
      {
        heading: "The question",
        body: "Simulating turbulent flames at high fidelity is expensive, and parametric studies need many runs. I investigate practically relevant flameholder geometries with reduced domain sizes, including \"flame-in-a-box\" setups with a smaller spanwise dimension, to see how much the domain can shrink before turbulence-flame interactions change.",
      },
      {
        heading: "Approach",
        body: "I run unsteady reacting-flow simulations with PeleLMeX, a low-Mach-number solver with finite-rate chemistry, adaptive mesh refinement and embedded boundaries through AMReX. I compile and run them with GPU acceleration on the Delta supercomputer (NCSA, University of Illinois), managing jobs and compute allocation with Slurm.",
      },
      {
        heading: "Analysis",
        body: "I post-process the results with Python tools, make visualizations that characterize the flow structure, and present findings to the faculty research team each week. Placeholder: add figures or videos here.",
      },
      { heading: "What's next", body: "Placeholder. Open questions and where the work is heading." },
    ],
  },
  {
    slug: "cold-plate",
    title: "Cold Plate Design",
    kicker: "Thermal design",
    year: "2026",
    summary: "A liquid cold plate, taken from requirements through design, analysis and testing.",
    facts: [
      { label: "Role", value: "Placeholder" },
      { label: "Tools", value: "Placeholder: SolidWorks, thermal FEA, test equipment" },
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
    year: "",
    summary: "Every part of a stovetop moka pot modeled in SolidWorks and mated into a working assembly.",
    facts: [
      { label: "Tools", value: "SolidWorks (CSWA certified), calipers" },
      { label: "Deliverables", value: "Fully mated dynamic assembly, detailed engineering drawings" },
      { label: "Parts", value: "Placeholder: number of parts modeled" },
    ],
    sections: [
      { heading: "Modeling", body: "I modeled each individual component of the moka pot in SolidWorks. Placeholder: how you measured it and the trickiest geometry." },
      { heading: "Assembly", body: "The parts are constrained into a fully mated, dynamic assembly that moves the way the real pot does." },
      { heading: "Drawings", body: "From the assembly I produced multiple detailed engineering drawings, applying precise dimensioning and tolerancing (GD&T)." },
      { heading: "What I learned", body: "Placeholder." },
    ],
  },
  {
    slug: "pmma-testing",
    title: "Methacrylate Under Heat",
    kicker: "Materials testing",
    year: "",
    summary: "With a partner, I designed a tensile test of 3D-printed high-temperature methacrylate across several temperatures.",
    facts: [
      { label: "Course", value: "Materials Science for Engineering" },
      { label: "Team", value: "With a partner" },
      { label: "Equipment", value: "Universal testing machine, resin 3D printer, Excel" },
    ],
    sections: [
      {
        heading: "Specimens",
        body: "We designed dog-bone tensile specimens in CAD and 3D printed them in a high-temperature methacrylate resin, adapting the print parameters from standard PLA processes.",
      },
      { heading: "Test design", body: "We designed a procedure to test the specimens at multiple temperatures on a universal testing machine (UTM). Placeholder: temperatures and how samples were conditioned." },
      { heading: "Results", body: "We analyzed the tensile data in Excel to show how the mechanical properties changed with temperature. Placeholder: add the stress-strain curves." },
      { heading: "Takeaways", body: "We presented the findings in a formal technical presentation. Placeholder: key takeaways." },
    ],
  },
];
