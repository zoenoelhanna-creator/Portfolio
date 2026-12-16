// ✏️ The guided 3D walkthrough on the moka pot page.
// Parts: one STL per part, exported from SolidWorks (gzipped to load faster).

export type MokaPartId = "base" | "trough" | "gasket" | "filter" | "upperPot" | "handle" | "lidPin" | "lid" | "lidHandle";

export type MokaPart = {
  id: MokaPartId;
  name: string;
  file: string; // gzipped STL in /public/projects/moka-pot/stl/
  description: string;
  // Zoë's STLs come from her exploded view. This moves each part (in mm) from there to its place in the assembled pot.
  assembled: [number, number, number];
  material: MokaMaterial;
};

// What each part is made of, so the model looks like the real pot.
export type MokaMaterial = { color: number; metalness: number; roughness: number };
const aluminum: MokaMaterial = { color: 0xc4c7cc, metalness: 0.85, roughness: 0.38 };
const steel: MokaMaterial = { color: 0xdfe2e6, metalness: 0.95, roughness: 0.22 };
const bakelite: MokaMaterial = { color: 0x1c1c1c, metalness: 0.0, roughness: 0.45 };
const rubber: MokaMaterial = { color: 0x2a2a2a, metalness: 0.0, roughness: 0.9 };

export const mokaParts: MokaPart[] = [
  {
    id: "base",
    name: "Base",
    file: "base.stl.gz",
    assembled: [0, 260.7, 0],
    material: aluminum,
    description:
      "The boiler. It holds the water and sits on the stove. As the water heats, steam pressure builds and pushes the water up through the coffee. The little safety valve on its side lets steam out if the pressure ever climbs too high.",
  },
  {
    id: "trough",
    name: "Trough",
    file: "trough.stl.gz",
    assembled: [0, 189.33, 0],
    material: aluminum,
    description:
      "The funnel-shaped basket that holds the ground coffee. Its tube reaches down into the water, so the water rises through it and then through the grounds.",
  },
  {
    id: "gasket",
    name: "Gasket",
    file: "gasket.stl.gz",
    assembled: [0, 147.47, 0],
    material: rubber,
    description: "The rubber ring that seals the two halves together, so the pressure pushes water through the coffee instead of leaking out the threads.",
  },
  {
    id: "filter",
    name: "Filter",
    file: "filter.stl.gz",
    assembled: [0, 110.02, 0],
    material: steel,
    description: "A perforated metal plate that holds the grounds in place while the brewed coffee passes up through it.",
  },
  {
    id: "upperPot",
    name: "Upper pot",
    file: "upper-pot.stl.gz",
    assembled: [0, 62.74, 0],
    material: aluminum,
    description:
      "Where the coffee collects. It rises up the central flute and spills into the chamber. This was the hardest part to model: threads, spout, flute and shelled walls.",
  },
  {
    id: "handle",
    name: "Handle",
    file: "handle.stl.gz",
    assembled: [23.0, 0.44, 0.4], // leg drops into the bracket slot, flush with its outer face (from her SolidWorks screenshot)
    material: bakelite,
    description: "Lets you pour without touching the hot metal. It mounts to the bracket at the top of the upper pot.",
  },
  {
    id: "lidPin",
    name: "Lid pin",
    file: "lid-pin.stl.gz",
    assembled: [1.77, 0.49, -44.48], // pin axis on the bracket and lid hinge holes, centered in the hinge
    material: steel,
    description: "The small pin the lid pivots on. It passes through the hinge on the lid and the bracket on the upper pot.",
  },
  {
    id: "lid",
    name: "Lid",
    file: "lid.stl.gz",
    assembled: [0, 0.49, 0],
    material: aluminum,
    description: "Keeps the coffee hot and stops it from sputtering out while it brews. It flips open on the hinge for pouring.",
  },
  {
    id: "lidHandle",
    name: "Lid handle",
    file: "lid-handle.stl.gz",
    assembled: [0, -26.06, 0],
    material: bakelite,
    description: "The knob on top of the lid, so you can lift it without burning your fingers.",
  },
];

// Parts that move with the lid when it opens, and with the top half when it unscrews.
export const lidParts: MokaPartId[] = ["lid", "lidHandle"];
export const upperParts: MokaPartId[] = ["upperPot", "handle", "lidPin", "lid", "lidHandle", "filter", "gasket"];

// The pose of the pot: every step of the tour is one (or a short sequence) of these.
export type MokaPose = {
  lid: number; // 0 closed, 1 open
  unscrew: number; // 0 screwed on, 1 off and lifted
  explode: number; // 0 assembled, 1 exploded
  focus?: MokaPartId; // highlight one part
};

export type MokaStep = {
  title: string;
  body: string;
  poses: MokaPose[]; // played in order; the last one is held
  spin?: boolean; // turn slowly while on this step
};

const closed: MokaPose = { lid: 0, unscrew: 0, explode: 0 };
const exploded: MokaPose = { lid: 0, unscrew: 1, explode: 1 };

export const mokaSteps: MokaStep[] = [
  {
    title: "The moka pot",
    body: "Every part, modeled in SolidWorks and mated into one assembly. Drag to turn it, pinch or hold Ctrl and scroll to zoom, and use the arrows to take the tour.",
    poses: [closed],
    spin: true,
  },
  {
    title: "The lid",
    body: "The lid swings up on its pin and stays open, so you can zoom in and look inside the upper pot.",
    poses: [{ ...closed, lid: 1 }],
  },
  {
    title: "Unscrewing the top",
    body: "The upper pot unscrews from the base. Getting these threads to line up with the base was one of the trickiest parts of the model.",
    poses: [{ ...closed, unscrew: 1 }],
  },
  {
    title: "Exploded view",
    body: "My exploded view from SolidWorks: every part pulled apart in the order they stack.",
    poses: [exploded],
    spin: true,
  },
  ...mokaParts.map((p) => ({ title: p.name, body: p.description, poses: [{ ...exploded, focus: p.id }] })),
  {
    title: "Back together",
    body: "And everything goes back where it came from.",
    poses: [closed],
    spin: true,
  },
];
