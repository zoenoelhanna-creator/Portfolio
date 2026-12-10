"use client";

/**
 * Live 2D wind tunnel drawn over every sheet (white smoke with difference
 * blending, so it reads black on white sheets and white on black ones).
 * Lattice-Boltzmann (D2Q9) flow from left to right. Any element marked
 * data-obstacle (the letters of your name) are solid bodies. Moving the cursor
 * drags the fluid around it along with it (capped, so it stirs without blowing up).
 * Smoke streaklines: tracer particles released at the inlet, drawn as 1-bit pixels.
 */
import { useContext, useEffect, useRef } from "react";
import { DeckContext } from "./Deck";

const EX = [0, 1, 0, -1, 0, 1, -1, -1, 1];
const EY = [0, 0, 1, 0, -1, 1, 1, -1, -1];
const W9 = [4 / 9, 1 / 9, 1 / 9, 1 / 9, 1 / 9, 1 / 36, 1 / 36, 1 / 36, 1 / 36];
const OPP = [0, 3, 4, 1, 2, 7, 8, 5, 6];

const U0 = 0.12; // inflow speed (lattice units)
const NU = 0.05; // viscosity: lower = more turbulent, higher = smoother
const OMEGA = 1 / (3 * NU + 0.5);
const STRIPE = 4; // spacing of smoke streaks in cells
const RES = 3; // drawing pixels per cell (sharper streaks)
const MAX_PARTICLES = 70000;
const GRAVITY = 0.05; // cells per frame² of fall at full drain
const STIR_R = 9; // radius (cells) of fluid the cursor drags along
const STIR_MAX = 0.14; // cap on the speed the cursor can impose (lattice units); keeps the sim stable
const STIR_BLEND = 0.5; // how strongly fluid under the cursor is pulled to the cursor's velocity

export default function VortexStreet() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { index, drain } = useContext(DeckContext);
  const drainRef = useRef(0);
  useEffect(() => {
    drainRef.current = drain;
  }, [drain]);
  // Rebuilds the obstacle mask for the word on a given sheet; set inside the effect.
  const rebuildRef = useRef<(i: number) => void>(() => {});
  useEffect(() => {
    // Swap obstacles once the new sheet is more than halfway across.
    const t = setTimeout(() => rebuildRef.current(index), 0);
    return () => clearTimeout(t);
  }, [index]);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const root = canvas.parentElement!;
    let currentPanel = 0;
    const ctx = canvas.getContext("2d")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let W = 0, H = 0, N = 0, cell = 6, stepsPerFrame = 2;
    let f = new Float32Array(0), g = new Float32Array(0);
    let ux = new Float32Array(0), uy = new Float32Array(0);
    let px = new Float32Array(0), py = new Float32Array(0), fall = new Float32Array(0);
    let count = 0;
    let solid = new Uint8Array(0), fixedSolid = new Uint8Array(0);
    let img: ImageData;
    // Pointer position in grid cells (null when it leaves), and last frame's position.
    let target: { x: number; y: number } | null = null;
    let prevTarget: { x: number; y: number } | null = null;
    let sx = new Float32Array(0), sy = new Float32Array(0), sw = new Float32Array(0);
    let stirring = false;
    let raf = 0;

    const setEq = (c: number, u: number, v: number, rho = 1) => {
      const uu = 1.5 * (u * u + v * v);
      for (let i = 0; i < 9; i++) {
        const eu = 3 * (EX[i] * u + EY[i] * v);
        f[i * N + c] = W9[i] * rho * (1 + eu + 0.5 * eu * eu - uu);
      }
    };

    // Rasterize the obstacle text into the grid.
    const buildMask = () => {
      const panel = root.querySelector<HTMLElement>(`[data-panel="${currentPanel}"]`);
      if (!panel) return;
      fixedSolid = new Uint8Array(N);
      const off = document.createElement("canvas");
      off.width = W;
      off.height = H;
      const o = off.getContext("2d")!;
      const base = panel.getBoundingClientRect();
      o.fillStyle = "#000";
      panel.querySelectorAll<HTMLElement>("[data-obstacle]").forEach((el) => {
        const r = el.getBoundingClientRect();
        const cs = getComputedStyle(el);
        const size = parseFloat(cs.fontSize) / cell;
        o.font = `${cs.fontWeight} ${size}px ${cs.fontFamily}`;
        if ("letterSpacing" in o) {
          (o as unknown as { letterSpacing: string }).letterSpacing = `${parseFloat(cs.letterSpacing) / cell || 0}px`;
        }
        o.textBaseline = "alphabetic";
        const raw = el.textContent ?? "";
        const text = cs.textTransform === "uppercase" ? raw.toUpperCase() : raw;
        const m = o.measureText(text);
        const top = (r.top - base.top) / cell;
        const h = r.height / cell;
        const baseline = top + h / 2 + (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2;
        o.fillText(text, (r.left - base.left) / cell, baseline);
      });
      const px = o.getImageData(0, 0, W, H).data;
      for (let c = 0; c < N; c++) fixedSolid[c] = px[c * 4 + 3] > 100 ? 1 : 0;
    };

    const init = () => {
      const rect = root.getBoundingClientRect();
      const small = rect.width < 700;
      cell = small ? 7 : 6;
      stepsPerFrame = small ? 2 : 3;
      W = Math.ceil(rect.width / cell);
      H = Math.ceil(rect.height / cell);
      N = W * H;
      f = new Float32Array(9 * N);
      g = new Float32Array(9 * N);
      ux = new Float32Array(N);
      uy = new Float32Array(N);
      px = new Float32Array(MAX_PARTICLES);
      py = new Float32Array(MAX_PARTICLES);
      fall = new Float32Array(MAX_PARTICLES);
      count = 0;
      solid = new Uint8Array(N);
      sx = new Float32Array(N);
      sy = new Float32Array(N);
      sw = new Float32Array(N);
      canvas.width = W * RES;
      canvas.height = H * RES;
      img = ctx.createImageData(W * RES, H * RES);
      for (let c = 0; c < N; c++) setEq(c, U0, 0);
      buildMask();
    };

    // Paint this frame's cursor motion into a stir field: cells near the path the
    // pointer just travelled get pulled toward the pointer's (capped) velocity.
    const stamp = () => {
      if (stirring) {
        sw.fill(0);
        stirring = false;
      }
      const t = target, pt = prevTarget;
      prevTarget = t ? { ...t } : null;
      if (!t || !pt) return;
      const dx = t.x - pt.x, dy = t.y - pt.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 0.05 || dist > W / 2) return;
      let vx = dx / stepsPerFrame, vy = dy / stepsPerFrame;
      const sp = Math.hypot(vx, vy);
      if (sp > STIR_MAX) {
        vx *= STIR_MAX / sp;
        vy *= STIR_MAX / sp;
      }
      const r2 = STIR_R * STIR_R;
      const samples = Math.max(1, Math.ceil(dist));
      for (let k = 0; k <= samples; k++) {
        const cx = pt.x + (dx * k) / samples, cy = pt.y + (dy * k) / samples;
        const x0 = Math.max(1, Math.floor(cx - STIR_R)), x1 = Math.min(W - 2, Math.ceil(cx + STIR_R));
        const y0 = Math.max(0, Math.floor(cy - STIR_R)), y1 = Math.min(H - 1, Math.ceil(cy + STIR_R));
        for (let y = y0; y <= y1; y++) {
          for (let x = x0; x <= x1; x++) {
            const d2 = (x - cx) ** 2 + (y - cy) ** 2;
            if (d2 > r2) continue;
            const w = STIR_BLEND * Math.exp((-2 * d2) / r2);
            const c = y * W + x;
            if (w > sw[c]) {
              sw[c] = w;
              sx[c] = vx;
              sy[c] = vy;
            }
          }
        }
      }
      stirring = true;
    };

    const updateSolid = () => {
      for (let c = 0; c < N; c++) {
        const s = fixedSolid[c];
        if (solid[c] && !s) setEq(c, U0 * 0.5, 0); // a cell a word just left starts flowing
        solid[c] = s;
      }
    };

    const step = () => {
      g.fill(0);
      for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
          const c = y * W + x;
          if (solid[c]) continue;
          let rho = 0, mx = 0, my = 0;
          for (let i = 0; i < 9; i++) {
            const v = f[i * N + c];
            rho += v;
            mx += EX[i] * v;
            my += EY[i] * v;
          }
          if (!(rho > 0.2 && rho < 5)) {
            rho = 1; mx = U0; my = 0; // recover from any instability
          }
          let u = mx / rho, v = my / rho;
          const w = sw[c];
          if (w > 0) {
            // The cursor drags this fluid toward its own velocity.
            u += (sx[c] - u) * w;
            v += (sy[c] - v) * w;
          }
          ux[c] = u;
          uy[c] = v;
          const uu = 1.5 * (u * u + v * v);
          for (let i = 0; i < 9; i++) {
            const eu = 3 * (EX[i] * u + EY[i] * v);
            const feq = W9[i] * rho * (1 + eu + 0.5 * eu * eu - uu);
            const post = f[i * N + c] + OMEGA * (feq - f[i * N + c]);
            const tx = x + EX[i];
            if (tx < 0 || tx >= W) continue;
            let ty = y + EY[i];
            if (ty < 0) ty += H; else if (ty >= H) ty -= H;
            const t = ty * W + tx;
            if (solid[t]) g[OPP[i] * N + c] += post; // bounce back off a body
            else g[i * N + t] += post;
          }
        }
      }
      const tmp = f; f = g; g = tmp;
      // Inlet: steady flow. Outlet: copy the neighbouring column.
      for (let y = 0; y < H; y++) {
        const c0 = y * W;
        if (!solid[c0]) setEq(c0, U0, 0);
        const cl = y * W + W - 1;
        for (let i = 0; i < 9; i++) f[i * N + cl] = f[i * N + cl - 1];
      }
    };

    // Move tracer particles with the local flow. When the page scrolls down,
    // gravity (drainRef, 0..1) pulls them down and out through the bottom.
    const advect = () => {
      const g = drainRef.current;
      let n = 0;
      for (let k = 0; k < count; k++) {
        const x = px[k], y = py[k];
        // Bilinear velocity sample for smooth particle paths
        const x0 = Math.min(x | 0, W - 2), y0 = Math.min(y | 0, H - 2);
        const fx = x - x0, fy = y - y0;
        const a = y0 * W + x0;
        const u =
          (ux[a] * (1 - fx) + ux[a + 1] * fx) * (1 - fy) + (ux[a + W] * (1 - fx) + ux[a + W + 1] * fx) * fy;
        const v =
          (uy[a] * (1 - fx) + uy[a + 1] * fx) * (1 - fy) + (uy[a + W] * (1 - fx) + uy[a + W + 1] * fx) * fy;
        const inside = solid[(y | 0) * W + (x | 0)] === 1;
        // Falling speed builds up under gravity and fades once it is switched off.
        let fv = fall[k];
        fv = g > 0 ? fv + g * GRAVITY * (0.6 + 0.8 * ((k * 0.618) % 1)) : fv * 0.85;
        // Smoke inside a word drifts straight through so it never gets stuck there.
        const nx = x + (inside ? U0 : u) * stepsPerFrame * (1 - 0.7 * g);
        let ny = y + (inside ? 0 : v) * stepsPerFrame + fv;
        if (ny >= H) {
          if (fv > 0.01) continue; // drained out of the bottom
          ny -= H;
        } else if (ny < 0) ny += H;
        if (nx >= W - 1 || nx < 0) continue;
        // Particles slip through bodies (hidden while inside) so wakes keep their smoke.
        px[n] = nx;
        py[n] = ny;
        fall[n] = fv;
        n++;
      }
      count = n;
      // New smoke stops while gravity is on and returns when you scroll back up.
      if (g < 0.05) {
        for (let y = STRIPE / 2; y < H && count < MAX_PARTICLES; y += STRIPE) {
          px[count] = 0.5;
          py[count] = y;
          fall[count] = 0;
          count++;
        }
      }
    };

    const draw = () => {
      const d = img.data;
      d.fill(0);
      const IW = W * RES;
      // Once the page scrolls the words move away, so stop masking smoke where they were.
      const hideInSolid = drainRef.current < 0.01;
      for (let k = 0; k < count; k++) {
        if (hideInSolid && solid[(py[k] | 0) * W + (px[k] | 0)]) continue;
        const p = (((py[k] * RES) | 0) * IW + ((px[k] * RES) | 0)) * 4;
        d[p] = d[p + 1] = d[p + 2] = d[p + 3] = 255;
      }
      ctx.putImageData(img, 0, 0);
    };

    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (document.hidden) return;
      stamp();
      updateSolid();
      for (let s = 0; s < stepsPerFrame; s++) step();
      advect();
      draw();
    };

    const toGrid = (cx: number, cy: number) => {
      const r = root.getBoundingClientRect();
      return { x: (cx - r.left) / cell, y: (cy - r.top) / cell };
    };
    const onMove = (e: PointerEvent) => (target = toGrid(e.clientX, e.clientY));
    const onLeave = () => (target = null);

    let resizeTimer = 0;
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(init, 200);
    };

    rebuildRef.current = (i: number) => {
      currentPanel = i;
      buildMask();
    };

    init();
    document.fonts?.ready.then(buildMask);
    if (reduce) {
      updateSolid();
      for (let s = 0; s < 1500; s++) {
        step();
        if (s % stepsPerFrame === 0) advect();
      }
      draw();
    } else {
      raf = requestAnimationFrame(loop);
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerdown", onMove);
      document.addEventListener("pointerleave", onLeave);
      window.addEventListener("pointerup", (e) => e.pointerType !== "mouse" && onLeave());
    }
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onMove);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none absolute inset-0 z-30 h-full w-full mix-blend-difference"
      style={{ imageRendering: "pixelated" }}
    />
  );
}
