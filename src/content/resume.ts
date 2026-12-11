// ✏️ Edit this file to change the Resume section.
// Put your PDF at public/resume.pdf and set pdf to "/resume.pdf" to turn on the download button.

export const resume = {
  pdf: "", // e.g. "/resume.pdf"
  education: [
    { when: "20XX – 20XX", what: "B.S. Mechanical Engineering", where: "Placeholder University", note: "Focus: fluids and combustion" },
  ],
  experience: [
    { when: "20XX – now", what: "Undergraduate Researcher", where: "Placeholder Lab", note: "Combustion turbulence. Placeholder." },
    { when: "20XX", what: "Engineering Intern", where: "Placeholder Company", note: "Placeholder." },
    { when: "20XX", what: "Teaching Assistant", where: "Placeholder Course", note: "Placeholder." },
  ],
  skills: [
    { group: "Simulation", items: ["CFD", "Lattice Boltzmann", "Placeholder"] },
    { group: "Design", items: ["SolidWorks", "GD&T", "Placeholder"] },
    { group: "Code", items: ["Python", "MATLAB", "Placeholder"] },
    { group: "Lab", items: ["UTM testing", "Instrumentation", "Placeholder"] },
  ],
};
