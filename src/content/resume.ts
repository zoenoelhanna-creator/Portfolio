// ✏️ Edit this file to change the Resume section. Merged from your resume versions.
// To turn on the download button, put a PDF at public/resume.pdf and set pdf: "resume.pdf".
// public/resume.pdf is a web copy of the Career Fair version without the phone number.

export type ResumeItem = { when: string; what: string; where: string; bullets: string[] };

export const resume = {
  pdf: "resume.pdf",
  education: {
    school: "University of Colorado Boulder",
    degree: "B.S. Integrated Design Engineering, Emphasis in Mechanical Engineering",
    minor: "Minor: Creative Technology and Design",
    when: "Expected May 2028",
    notes: ["GPA 3.75", "Dean's List 2024, 2025, 2026"],
    coursework: [
      "Fluid Mechanics (in progress)",
      "Thermodynamics",
      "Statics",
      "Mechanics of Solids",
      "Materials Science for Engineering",
      "Computer-Aided Design & Fabrication",
      "Differential Equations with Linear Algebra",
      "Processes & Materials of Plastics",
    ],
  },
  research: [
    {
      when: "Oct 2025 – now",
      what: "Combustion CFD Undergraduate Research Assistant",
      where: "Turbulence and Energy Systems Laboratory (TESLa), CU Boulder · PI: Peter Hamlington",
      bullets: [
        "High-fidelity unsteady simulations of turbulent combustion with PeleLMeX: finite-rate chemistry, adaptive mesh refinement and embedded boundaries through AMReX",
        "GPU-accelerated runs on the NCSA Delta supercomputer, with Slurm job scheduling in Linux",
        "Reduced-domain flameholder studies that cut per-run cost while keeping turbulence-flame interactions intact",
        "Python post-processing and flow visualization, presented weekly to the faculty research team",
      ],
    },
  ] as ResumeItem[],
  projects: [
    {
      when: "Fall 2026",
      what: "Custom Geochemistry Lab Cold Plate",
      where: "GEEN 2400: Engineering Projects for the Community",
      bullets: [
        "Team redesign of a geosciences lab's failing −20 °C to 80 °C cold plate: swappable Peltier tiles and a two-piece 6061 aluminum block replacing loose conduction beads",
        "Contributed to brainstorming, prototyping and design, and ran all SolidWorks thermal simulations, confirming the insulated block held the column within 3 °C",
        "Independently designed a rail-mounted, labeled electronics plate with Wago lever clips so tiles snap in and out with no soldering",
        "Tolerance-tested 3D-printed fits, then manual and CNC milled the aluminum",
        "Delivered for $179.87 against a $350 budget; the lab swapped tiles with our procedure in 24 minutes",
        "Won Best Engineering Project for the Community at the Engineering Projects Design Exposition 2026",
      ],
    },
    {
      when: "",
      what: "High-Temperature Methacrylate Tensile Testing",
      where: "Materials Science for Engineering",
      bullets: [
        "Designed dog-bone specimens in CAD and 3D printed them in high-temperature methacrylate resin, adapting print parameters from PLA",
        "Designed a multi-temperature UTM test procedure, analyzed the data in Excel and presented the temperature-dependent results",
      ],
    },
    {
      when: "",
      what: "Drizzle Decelerator (Automated Targeting Turret)",
      where: "Engineering Design Projects Course",
      bullets: [
        "Managed the timeline and delegated tasks for a motorized, sensor-guided water-launching turret",
        "Laser-cut and fabricated the housing and assembled it from concept sketches through testing",
        "Integrated and debugged the Arduino-based motor and sensor control system",
      ],
    },
    {
      when: "",
      what: "Moka Pot SolidWorks Assembly",
      where: "Reverse engineering",
      bullets: [
        "Modeled every component and mated them into a fully dynamic assembly",
        "Produced detailed engineering drawings with precise dimensioning and tolerancing",
      ],
    },
  ] as ResumeItem[],
  leadership: [
    {
      when: "Mar 2025 – now",
      what: "Lead Student Technician",
      where: "Leeds School of Business IT Department, CU Boulder",
      bullets: [
        "Promoted from Student IT Technician to lead a team of 5 technicians supporting faculty, staff and students",
        "Resolve 15–25+ hardware, software and network tickets a week; completed 8+ full office technology setups",
        "Rebuilt a computer lab's cable management and train incoming staff on troubleshooting",
      ],
    },
  ] as ResumeItem[],
  skills: [
    { group: "CAD & Design", items: ["SolidWorks (CSWA Certified)", "SolidWorks Simulation (FEA, thermal)", "GD&T", "2D engineering drawings"] },
    { group: "Simulation & HPC", items: ["PeleLMeX", "AMReX", "Cantera", "Reacting-flow CFD", "Slurm", "NCSA Delta (GPU)"] },
    { group: "Programming", items: ["Python", "MATLAB", "HTML, CSS, JavaScript", "Next.js", "LaTeX", "Git and GitHub"] },
    { group: "Fabrication", items: ["3D printing", "Laser cutting", "Mill, drill press, table saw"] },
    { group: "Test & Electronics", items: ["Universal testing machines", "Calipers and micrometers", "Arduino controls", "Soldering and wiring"] },
  ],
};
