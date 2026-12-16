// Versions of pictures with the white paper turned black (drawings, charts, CAD renders),
// used wherever a picture sits on black. Made by inverting lightness while keeping colour,
// or by cutting the white background out (PNG). Originals stay for white backgrounds.
const DARK: Record<string, string> = {
  "projects/cold-plate/cover.png": "projects/cold-plate/cover.dark.jpg",
  "projects/cold-plate/exploded-labeled.jpg": "projects/cold-plate/exploded-labeled.dark.jpg",
  "projects/cold-plate/thermal-bare.jpg": "projects/cold-plate/thermal-bare.dark.jpg",
  "projects/cold-plate/thermal-box.jpg": "projects/cold-plate/thermal-box.dark.jpg",
  "projects/cold-plate/thermal-hot.jpg": "projects/cold-plate/thermal-hot.dark.jpg",
  "projects/methacrylate/control.jpg": "projects/methacrylate/control.dark.jpg",
  "projects/methacrylate/low-temp.jpg": "projects/methacrylate/low-temp.dark.jpg",
  "projects/methacrylate/temp-50.jpg": "projects/methacrylate/temp-50.dark.jpg",
  "projects/methacrylate/temp-60.jpg": "projects/methacrylate/temp-60.dark.jpg",
  "projects/methacrylate/temp-80.jpg": "projects/methacrylate/temp-80.dark.jpg",
  "projects/methacrylate/dog-bone.jpg": "projects/methacrylate/dog-bone.dark.jpg",
  "projects/methacrylate/monomer.jpg": "projects/methacrylate/monomer.dark.jpg",
  "projects/moka-pot/drawing-sheet.jpg": "projects/moka-pot/drawing-sheet.dark.jpg",
  "projects/moka-pot/drawing-section.jpg": "projects/moka-pot/drawing-section.dark.jpg",
  "projects/moka-pot/drawing-detail.jpg": "projects/moka-pot/drawing-detail.dark.jpg",
  "projects/moka-pot/drawing-front.jpg": "projects/moka-pot/drawing-front.dark.jpg",
  "projects/moka-pot/render.jpg": "projects/moka-pot/render.dark.png",
  "projects/moka-pot/exploded.jpg": "projects/moka-pot/exploded.dark.png",
  "projects/moka-pot/upper-planes.jpg": "projects/moka-pot/upper-planes.dark.png",
  "projects/moka-pot/upper-section.jpg": "projects/moka-pot/upper-section.dark.png",
  "projects/moka-pot/upper-spout.jpg": "projects/moka-pot/upper-spout.dark.png",
  "projects/moka-pot/upper-threads.jpg": "projects/moka-pot/upper-threads.dark.png"
};

export function dark(src: string): string;
export function dark(src: string | undefined): string | undefined;
export function dark(src: string | undefined) {
  return src ? DARK[src] ?? src : src;
}
