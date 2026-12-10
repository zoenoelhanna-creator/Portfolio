"use client";

/**
 * The ragged leading edge of a sliding sheet: turbulent flame tongues
 * reaching ahead of the sheet, in the sheet's own color, on whichever side leads.
 * Animates only while a sheet is moving.
 */
import { useEffect, useRef } from "react";

const WIDTH = 140; // px the flame reaches ahead of the panel
const ROWS = 120;

// Smooth 1D value noise
const hash = (n: number) => {
  const s = Math.sin(n * 127.1) * 43758.5453;
  return s - Math.floor(s);
};
const noise = (x: number) => {
  const i = Math.floor(x), t = x - i;
  const u = t * t * (3 - 2 * t);
  return hash(i) * (1 - u) + hash(i + 1) * u;
};
const fbm = (x: number) => noise(x) * 0.55 + noise(x * 2.3 + 17) * 0.3 + noise(x * 5.1 + 41) * 0.15;

export type Edge = "left" | "right" | "top" | "bottom";

// Flame geometry is computed in a local frame (u = reach toward the edge, 0..WIDTH,
// v = along the edge, 0..1000) and then mapped onto whichever side leads.
const mapper = (edge: Edge) => (u: number, v: number): [number, number] => {
  switch (edge) {
    case "left":
      return [u, v];
    case "right":
      return [WIDTH - u, v];
    case "top":
      return [v, u];
    case "bottom":
      return [v, WIDTH - u];
  }
};

function flamePath(t: number, seed: number, edge: Edge) {
  const m = mapper(edge);
  const pt = (u: number, v: number) => m(u, v).map((n) => n.toFixed(1)).join(" ");
  let d = `M ${pt(WIDTH, 0)}`;
  for (let r = 0; r <= ROWS; r++) {
    const v = (r / ROWS) * 1000;
    const k = r / ROWS;
    // Flames flicker along the edge: the noise field drifts over time.
    const n = fbm(k * 14 + t * 2.6 + seed);
    const sharp = Math.pow(n, 2.2); // narrow, pointed tongues
    const flicker = 0.85 + 0.15 * noise(t * 6 + r * 0.3 + seed);
    const reach = 10 + sharp * (WIDTH - 14) * flicker;
    d += ` L ${pt(WIDTH - reach, v)}`;
  }
  return d + ` L ${pt(WIDTH, 1000)} Z`;
}

// Detached pockets of burning gas just ahead of the front.
function embers(t: number, seed: number, edge: Edge) {
  const m = mapper(edge);
  const sideways = edge === "top" || edge === "bottom";
  const out: string[] = [];
  for (let i = 0; i < 7; i++) {
    const life = (t * 0.9 + hash(i + seed)) % 1;
    const u = WIDTH - 40 - hash(i * 3.1 + seed) * 90 - life * 20;
    const v = (hash(i * 7.7 + seed) * 1000 - life * 160 + 1000) % 1000;
    const r = (1 - life) * (5 + hash(i * 1.3) * 7);
    const [x, y] = m(u, v);
    const [rx, ry] = sideways ? [r * 1.6, r] : [r, r * 1.6];
    out.push(`<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" />`);
  }
  return out.join("");
}

const PLACEMENT: Record<Edge, React.CSSProperties> = {
  left: { right: "100%", top: 0, width: WIDTH, height: "100%", marginRight: -1 },
  right: { left: "100%", top: 0, width: WIDTH, height: "100%", marginLeft: -1 },
  top: { bottom: "100%", left: 0, height: WIDTH, width: "100%", marginBottom: -1 },
  bottom: { top: "100%", left: 0, height: WIDTH, width: "100%", marginTop: -1 },
};

export default function FlameFront({ moving, seed, edge }: { moving: boolean; seed: number; edge: Edge }) {
  const pathRef = useRef<SVGPathElement>(null);
  const groupRef = useRef<SVGGElement>(null);
  const seedValue = seed * 37.3;

  useEffect(() => {
    const draw = (t: number) => {
      pathRef.current?.setAttribute("d", flamePath(t, seedValue, edge));
      if (groupRef.current) groupRef.current.innerHTML = embers(t, seedValue, edge);
    };
    draw(0);
    if (!moving) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const t0 = performance.now();
    const loop = (now: number) => {
      draw((now - t0) / 1000);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [moving, seedValue, edge]);

  const vertical = edge === "left" || edge === "right";
  return (
    <svg
      aria-hidden
      className="pointer-events-none absolute"
      style={PLACEMENT[edge]}
      viewBox={vertical ? `0 0 ${WIDTH} 1000` : `0 0 1000 ${WIDTH}`}
      preserveAspectRatio="none"
    >
      <g fill="var(--bg)">
        <path ref={pathRef} />
        <g ref={groupRef} />
      </g>
    </svg>
  );
}
