// ✏️ Your projects. Order here is the order on the page; the first is featured.
// Filled in from your resume; text marked "Placeholder" is waiting for your write-up.

export type ProjectSection = {
  heading: string;
  body: string;
  images?: { src: string; caption: string }[];
  videos?: { src: string; caption: string }[]; // looping clips, shown full width
};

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
  video?: string; // a looping clip: the main picture on the page, and what the tile shows on hover
  videoCaption?: string;
  tour?: "moka"; // an interactive 3D walkthrough at the top of the page instead of the main picture
  heroImages?: string[]; // two or more pictures shown side by side at the top of the page instead of image
  imageFit?: "contain"; // show the whole main image (for drawings) instead of cropping
  hoverFit?: "contain"; // show the hover picture whole instead of filling the tile
  tileFit?: "contain" | "cover"; // the tile's main picture, when it should differ from imageFit
  gallery?: { src: string; caption: string }[]; // figures shown on the project page
  // Your own part of a team project, featured near the top of its page.
  highlight?: { heading: string; body: string; images: { src: string; caption: string }[] };
};

export const projects: Project[] = [
  {
    slug: "combustion-turbulence",
    title: "Combustion Turbulence",
    kicker: "Research",
    year: "2025 – now",
    summary:
      "High-fidelity simulations of turbulent flames on a supercomputer, as an undergraduate researcher in a combustion CFD group.",
    image: "projects/research/temperature-slice.jpg", // still for the card; the clip plays on hover
    imageFit: "contain",
    video: "projects/research/temperature-slice.mp4",
    videoCaption: "Temperature on a slice through one of my PeleLMeX simulations as the flame lights and spreads",
    facts: [
      { label: "Role", value: "Combustion CFD Undergraduate Research Assistant" },
      { label: "Group", value: "Turbulence and Energy Systems Laboratory (TESLa), CU Boulder · PI: Peter Hamlington" },
      { label: "Tools", value: "PeleLMeX, AMReX, Cantera, Python, Slurm, NCSA Delta (GPU)" },
    ],
    sections: [
      {
        heading: "What I work on",
        body: "I run simulations of turbulent combustion: how flames behave when the flow around them is chaotic. These are the kinds of flames found behind flameholders in engines and burners, and capturing them accurately takes fine resolution in both space and time.",
      },
      {
        heading: "The tools",
        body: "I use PeleLMeX, an open-source low-Mach-number reacting-flow solver with finite-rate chemistry, adaptive mesh refinement and embedded boundaries through AMReX. I compile and run it with GPU acceleration on the Delta supercomputer (NCSA, University of Illinois), managing jobs and compute allocation with Slurm in Linux.",
      },
      {
        heading: "Analysis",
        body: "I post-process the results with Python, make visualizations of the flow and flame structure like the clip above, and present to the faculty research team each week.",
        videos: [
          {
            src: "projects/research/progress-variable.mp4",
            caption: "Progress variable on the same slice, from a run with adaptive mesh refinement (AMR)",
          },
        ],
      },
    ],
  },
  {
    slug: "cold-plate",
    title: "Custom Geochemistry Lab Cold Plate",
    kicker: "Thermal design",
    year: "Fall 2026",
    summary:
      "A cheaper, longer-lasting fix for a geosciences lab's failing cold plate: swappable Peltier tiles and a machined aluminum block in place of loose metal beads.",
    image: "projects/cold-plate/exploded-labeled.jpg",
    imageFit: "contain",
    hoverImage: "projects/cold-plate/thermal-box.jpg", // my thermal simulation, shown in color on hover
    facts: [
      { label: "Course", value: "GEEN 2400: Engineering Projects for the Community" },
      { label: "Team", value: "Five students, working with a CU Boulder geosciences lab" },
      { label: "My part", value: "Brainstorming, prototyping and design; all thermal simulations; the electronics mounting plate" },
      { label: "Tools", value: "SolidWorks (CAD, thermal simulation), manual and CNC milling, calipers" },
      { label: "Cost", value: "$179.87, against a $350 budget" },
      { label: "Award", value: "Best Engineering Project for the Community, Engineering Projects Design Exposition 2026" },
    ],
    highlight: {
      heading: "My part",
      body: "I was a big part of the brainstorming, prototyping and design work, and I ran all of the thermal simulations, including the SolidWorks studies showing the insulating box keeps the column within 3 °C. One piece I designed entirely on my own was the electronics mounting plate. Before, every tile failure meant cutting out the old Peltier tiles and soldering in new ones. Now the tile wires snap into Wago lever clips on a clear, labeled plate, so the lab can strip a wire, push it in and be done, with no soldering, tools or special training. The plate mounts on the aluminum rail behind the cold plate, which holds it steady so the stiff clips open with one hand, and the printed labels (+T1, T1, +T2, T2) show exactly where each wire goes.",
      images: [
        { src: "projects/cold-plate/wago-cad.jpg", caption: "My CAD of the mounting plate, with slots for the Wago clips" },
        { src: "projects/cold-plate/tiles-wired.jpg", caption: "Both Peltier tiles wired into the clips, no soldering" },
        { src: "projects/cold-plate/zoe-plate.jpg", caption: "Me with the mounting plate" },
        { src: "projects/cold-plate/plate-installed.jpg", caption: "Installed on the rail in the lab, wired to the tiles" },
      ],
    },
    sections: [
      {
        heading: "The problem",
        body: "The lab's carbon isotope isolation uses a cold plate that must reach −20 °C and 80 °C. Plates rated for that range cost over $1,000, so the lab used a $350 plate that burned out twice a year. Thermal imaging showed why: its two Peltier tiles were rated to 75 °C, five degrees short. The gas chromatograph (GC) column also sat in a box of loose metal beads, which was messy and a slipping hazard.",
        images: [
          { src: "projects/cold-plate/old-beads.jpg", caption: "The old setup: the coiled column sat in loose metal pebbles that spilled out" },
          { src: "projects/cold-plate/old-plate-flir.jpg", caption: "Thermal image of the old cold plate failing to reach temperature" },
        ],
      },
      {
        heading: "Constraints",
        body: "Reach −20 °C within 45 minutes, survive 80 °C for weeks, keep the four-foot column within 3 °C, and cost less than the $350 plate. No moving parts (\"every moving part is a failure point\"), and anyone without special training should be able to do a replacement in an afternoon.",
      },
      {
        heading: "Design iterations",
        body: "We pretotyped a compact coil, a coiling jig, a bead basket, a modular plate with a hatch and a dual hot/cold system. The winner replaced the beads entirely: a two-piece 6061 aluminum block whose slot clamps the coiled column. We 3D printed the slot at several sizes and test-fit real columns to dial in tolerances before cutting metal. For the tiles, Wago lever clips on a rail-mounted plate let new tiles plug in instead of being soldered.",
        images: [
          { src: "projects/cold-plate/pre-coil.jpg", caption: "Pretotype: a compact coil" },
          { src: "projects/cold-plate/pre-coil-jig.jpg", caption: "Pretotype: a printed coiling jig" },
          { src: "projects/cold-plate/pre-basket.jpg", caption: "Pretotype: a basket to hold the beads" },
          { src: "projects/cold-plate/pre-plate.jpg", caption: "Pretotype: a modular plate" },
          { src: "projects/cold-plate/pre-two-side.jpg", caption: "Pretotype: a dual hot and cold system" },
          { src: "projects/cold-plate/fit-prints.jpg", caption: "3D-printed slot sizes for test-fitting real GC columns" },
        ],
      },
      {
        heading: "Manufacturing",
        body: "The blocks were milled from solid aluminum with manual and CNC work. When a 1/8 inch end mill couldn't reach part of the tile-side geometry, we made a small DFM change: we split off a U-shaped piece so a 3/8 inch end mill could cut the slot, then reattached it with M4 screws and thermal paste. Holes were tapped to M5 and M4.",
        images: [
          { src: "projects/cold-plate/assembled.jpg", caption: "The machined parts slotted together" },
          { src: "projects/cold-plate/tiles-on-block.jpg", caption: "Peltier tiles mounted on the tile-side aluminum" },
        ],
      },
      {
        heading: "Testing",
        body: "Caliper checks against the drawings found two dimensions out of tolerance, which were re-milled, and a fit test showed the halves were too tight to separate, so they were remachined. A SolidWorks thermal study showed the bare aluminum missed the 3 °C requirement, and adding the PA12 insulating box brought it within range at both −20 °C and 80 °C. In the lab the assembly ran at −20 °C, and the lab swapped the tiles using our procedure in 24 minutes.",
        images: [
          { src: "projects/cold-plate/thermal-bare.jpg", caption: "My thermal study, bare aluminum at −20 °C: too much spread" },
          { src: "projects/cold-plate/thermal-box.jpg", caption: "With the insulating box: within the 3 °C requirement" },
          { src: "projects/cold-plate/thermal-hot.jpg", caption: "My thermal study of the hot case at 80 °C, with the insulating box" },
          { src: "projects/cold-plate/caliper-check.jpg", caption: "Checking machined dimensions against the drawings" },
        ],
      },
      {
        heading: "Outcome",
        body: "At the Engineering Projects Design Exposition 2026, our group won Best Engineering Project for the Community. The system cost $179.87, well under the $350 budget, and the only recurring cost is about $12 a year in tiles instead of two new plates. Next steps from the lab's feedback: tighten up the procedure documents, widen the column tolerances for hand-bent coils, find a new support for the box, and follow up for six months.",
        images: [
          { src: "projects/cold-plate/running-frost.jpg", caption: "Fully assembled and running in the lab; the frost on the block shows it's working" },
        ],
      },
    ],
    gallery: [
      { src: "projects/cold-plate/thermal-camera.jpg", caption: "A thermal camera catching the block as it gets cold" },
      { src: "projects/cold-plate/cover.png", caption: "The full system: Peltier tiles, aluminum block and insulating box" },
      { src: "projects/cold-plate/lab-setup.jpg", caption: "In the lab's setup, with my electronics plate on the rail behind it" },
      { src: "projects/cold-plate/insulated.jpg", caption: "With the insulating box in place" },
      {
        src: "projects/cold-plate/team.jpg",
        caption: "Our team at the Engineering Projects Design Exposition 2026, where we won Best Engineering Project for the Community",
      },
    ],
  },
  {
    slug: "moka-pot",
    title: "Moka Pot, Reverse Engineered",
    kicker: "CAD",
    year: "Spring 2026",
    summary:
      "A stovetop moka pot rebuilt part by part in SolidWorks: ten parts, mated into a working assembly and documented in detailed engineering drawings.",
    image: "projects/moka-pot/render.jpg",
    imageFit: "contain",
    hoverImage: "projects/moka-pot/exploded.jpg",
    tour: "moka",
    hoverFit: "contain",
    facts: [
      { label: "Course", value: "MCEN 1025: Computer-Aided Design and Fabrication" },
      { label: "Tools", value: "SolidWorks (CSWA certified), calipers" },
      { label: "Parts", value: "10: base, trough, gasket, filter, upper pot, safety valve, lid, lid pin, handle, lid cap" },
      { label: "Deliverables", value: "Fully mated dynamic assembly, detailed engineering drawings" },
    ],
    sections: [
      {
        heading: "The model",
        body: "I modeled every component of the pot as its own part: the base, the trough, the gasket, the filter, the upper pot, the safety valve, the lid, the lid pin, the handle and the lid cap. I then mated them into a dynamic assembly that moves the way the real pot does.",
        images: [{ src: "projects/moka-pot/exploded.jpg", caption: "Exploded view of all ten parts" }],
      },
      {
        heading: "The hardest part",
        body: "The upper pot took the most work. Its threads had to line up with the lower pot, the spout has complicated geometry, and an intricate flute runs up the center. Building it took so many reference planes, plus careful shelling to get its varying wall thicknesses right.",
        images: [
          { src: "projects/moka-pot/upper-planes.jpg", caption: "The upper pot and the many planes it took to build" },
          { src: "projects/moka-pot/upper-threads.jpg", caption: "Threads that line up with the lower pot" },
          { src: "projects/moka-pot/upper-spout.jpg", caption: "The spout geometry" },
          { src: "projects/moka-pot/upper-section.jpg", caption: "Section view showing the center flute and the shelled walls" },
        ],
      },
      {
        heading: "The hardest drawing",
        body: "The upper pot's drawing was just as demanding. Its strange, highly specific geometry needed an awkward tilted section view and several detail views, and fitting in the threads and the many wall thicknesses without overlapping dimensions took care. Throughout, I checked that each view was fully defined: neither under- nor over-dimensioned.",
        images: [
          { src: "projects/moka-pot/drawing-sheet.jpg", caption: "The full drawing sheet for the upper pot (click to open it full size)" },
          { src: "projects/moka-pot/drawing-section.jpg", caption: "Section E-E" },
          { src: "projects/moka-pot/drawing-detail.jpg", caption: "Detail J at 2:1, with the tilted geometry" },
          { src: "projects/moka-pot/drawing-front.jpg", caption: "Front view dimensions" },
        ],
      },
      {
        heading: "What I learned",
        body: "Some details were hard to match exactly: the rubber parts, the sizing, the threading and the pressure valve. Along the way I got much more comfortable with cut extrudes, lofts and lofted cuts, 3D sketching, threads and shells. And for workflow, I learned to be mindful of planes: keep them organized from the start.",
      },
    ],
  },
  {
    slug: "pmma-testing",
    title: "Methacrylate Under Heat",
    kicker: "Materials testing",
    year: "Spring 2026",
    summary:
      "Seventeen 3D-printed methacrylate dog bones, pulled apart in a universal testing machine from about 16 °C up to 80 °C, to see how temperature changes the material's strength.",
    image: "projects/methacrylate/heat-gun-test.jpg",
    imageFit: "contain",
    tileFit: "cover",
    hoverImage: "projects/methacrylate/utm-grips.jpg",
    heroImages: ["projects/methacrylate/heat-gun-test.jpg", "projects/methacrylate/utm-grips.jpg"],
    facts: [
      { label: "Course", value: "MCEN 3024: Materials Science for Engineering" },
      { label: "Team", value: "With a partner" },
      { label: "Material", value: "High-temperature methacrylate SLA resin, printed on a Formlabs Form 3" },
      { label: "Specimens", value: "17 dog bones across five conditions" },
      { label: "Equipment", value: "Universal testing machine, heat gun, dry ice, Excel" },
    ],
    sections: [
      {
        heading: "The material",
        body: "Methacrylate resins are built from methacrylate monomers. As temperature rises, the polymer chains move more freely, so the material gets less stiff but more ductile. Its glass-transition temperature is around 109–110 °C, and a study by Kang et al. (2024) found that by about 80 °C, peak strength had already dropped to half its room-temperature value. We wanted to see that effect in a printed resin ourselves.",
        images: [{ src: "projects/methacrylate/monomer.jpg", caption: "A methacrylate monomer" }],
      },
      {
        heading: "Test design",
        body: "We modeled dog-bone specimens in CAD, based on a published polymer test (Grimaldo et al., 2022), and printed them in high-temperature resin on a Formlabs Form 3 at the IdeaForge. We ran five groups: three control specimens at room temperature; five cold specimens that sat under dry ice for a few hours; and three each heated to 50, 60 and 80 °C with a heat gun while clamped in the machine. Every specimen was pulled in the universal testing machine at 0.125 mm/s, following the procedure from our recycled PLA lab.",
        images: [{ src: "projects/methacrylate/dog-bone.jpg", caption: "Dog-bone specimen geometry, after Grimaldo et al. (2022)" }],
      },
      {
        heading: "Results",
        body: "The control specimens set the baseline: an elastic modulus of 1.04 GPa and an ultimate tensile strength of 53.4 MPa, close to the 49 MPa listed for the resin. The cold specimens (tested at about 15–18 °C) carried similar stress, 49.6 MPa, but broke in a more brittle way. Heat changed everything: the heated groups lost most of their tensile strength and failed under far lower loads.",
        images: [
          { src: "projects/methacrylate/control.jpg", caption: "Control group, room temperature" },
          { src: "projects/methacrylate/low-temp.jpg", caption: "Cold group, about 16.6 °C" },
          { src: "projects/methacrylate/temp-50.jpg", caption: "Heated to about 50 °C" },
          { src: "projects/methacrylate/temp-60.jpg", caption: "Heated to about 60 °C" },
          { src: "projects/methacrylate/temp-80.jpg", caption: "Heated to about 80 °C" },
        ],
      },
      {
        heading: "What it means",
        body: "Our results follow the trend in the literature: methacrylate loses mechanical performance as it heats up. The control strength matched the published value well, which gave us confidence in the baseline. The heated modulus values didn't fit expected polymer behavior, and that most likely reflects uneven heating with a heat gun rather than a real gain in stiffness. The takeaway: methacrylate is highly temperature sensitive, so use it with caution anywhere it will see big temperature swings.",
      },
    ],
  },
];
