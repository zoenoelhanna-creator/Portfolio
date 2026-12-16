// ✏️ The guided 3D walkthrough on the moka pot page.
// Parts: each one is an STL file in /public/projects/moka-pot/stl/ (exported from SolidWorks,
// one file per part, in assembly coordinates). Until every file is there, a simple stand-in pot is drawn.

export type MokaPartId =
  | "base"
  | "safetyValve"
  | "trough"
  | "gasket"
  | "filter"
  | "upperPot"
  | "handle"
  | "lidPin"
  | "lid"
  | "lidCap";

export type MokaPart = {
  id: MokaPartId;
  name: string;
  file: string; // STL file name in /public/projects/moka-pot/stl/
  description: string;
  // Where the part goes in the exploded view, in pot heights (x: sideways, y: up).
  explode: [number, number];
};

export const mokaParts: MokaPart[] = [
  {
    id: "base",
    name: "Base",
    file: "base.stl",
    explode: [0, 0],
    description:
      "The boiler. It holds the water and sits on the stove. As the water heats, steam pressure builds and pushes the water up and out through the coffee.",
  },
  {
    id: "safetyValve",
    name: "Safety valve",
    file: "safety-valve.stl",
    explode: [0.42, 0],
    description: "Lets steam escape if the pressure in the base ever climbs too high, for example if the coffee is packed too tightly.",
  },
  {
    id: "trough",
    name: "Trough",
    file: "trough.stl",
    explode: [0, 0.55],
    description:
      "The funnel-shaped basket that holds the ground coffee. Its tube reaches down into the water, so the water rises through it and then through the grounds.",
  },
  {
    id: "gasket",
    name: "Gasket",
    file: "gasket.stl",
    explode: [0, 0.85],
    description: "The rubber ring that seals the two halves together, so the pressure pushes water through the coffee instead of leaking out the threads.",
  },
  {
    id: "filter",
    name: "Filter",
    file: "filter.stl",
    explode: [0, 1.05],
    description: "A perforated metal plate that holds the grounds in place while the brewed coffee passes up through it.",
  },
  {
    id: "upperPot",
    name: "Upper pot",
    file: "upper-pot.stl",
    explode: [0, 1.25],
    description:
      "Where the coffee collects. It rises up the central flute and spills into the chamber. This was the hardest part to model: threads, spout, flute and shelled walls.",
  },
  {
    id: "handle",
    name: "Handle",
    file: "handle.stl",
    explode: [-0.4, 1.35],
    description: "Lets you pour without touching the hot metal. It's mounted on the upper pot and carries the hinge for the lid.",
  },
  {
    id: "lidPin",
    name: "Lid pin",
    file: "lid-pin.stl",
    explode: [-0.55, 1.8],
    description: "The small pin the lid pivots on. It passes through the hinge on the lid and the top of the handle.",
  },
  {
    id: "lid",
    name: "Lid",
    file: "lid.stl",
    explode: [0, 1.85],
    description: "Keeps the coffee hot and stops it from sputtering out while it brews. It flips open on the hinge for pouring.",
  },
  {
    id: "lidCap",
    name: "Lid cap",
    file: "lid-cap.stl",
    explode: [0, 2.15],
    description: "The knob on top of the lid, so you can lift it without burning your fingers.",
  },
];

// Parts that move with the lid when it opens, and with the top half when it unscrews.
export const lidParts: MokaPartId[] = ["lid", "lidCap"];
export const upperParts: MokaPartId[] = ["upperPot", "handle", "lidPin", "lid", "lidCap", "filter", "gasket"];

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
    body: "Ten parts, each modeled in SolidWorks and mated into one assembly. Drag to turn it, pinch or hold Ctrl and scroll to zoom, and use the arrows to take the tour.",
    poses: [closed],
    spin: true,
  },
  {
    title: "The lid",
    body: "The lid swings up on its pin, then drops back down.",
    poses: [{ ...closed, lid: 1 }, closed],
  },
  {
    title: "Unscrewing the top",
    body: "The upper pot unscrews from the base. Getting these threads to line up with the base was one of the trickiest parts of the model.",
    poses: [{ ...closed, unscrew: 1 }],
  },
  {
    title: "Exploded view",
    body: "Every part pulled apart along the pot's axis, in the order they stack.",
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
