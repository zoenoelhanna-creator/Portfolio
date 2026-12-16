"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { STLLoader } from "three/examples/jsm/loaders/STLLoader.js";
import { lidParts, mokaParts, mokaSteps, upperParts, type MokaPartId, type MokaPose } from "@/content/moka-tour";

const H = 212; // pot height in scene units; STL parts are scaled to match
const STL_DIR = "projects/moka-pot/stl/";
const MOVE_S = 1.3; // seconds per pose change
const LID_OPEN = (75 * Math.PI) / 180;
const UNSCREW_TURNS = 1.5;
const UNSCREW_LIFT = 0.28 * H;

type Part = { id: MokaPartId; object: THREE.Group; materials: THREE.MeshStandardMaterial[]; lines: THREE.LineBasicMaterial[] };

/* ---------- Stand-in pot, used until the STL files are in place ---------- */
function standIn(id: MokaPartId): THREE.BufferGeometry[] {
  const oct = (rb: number, rt: number, h: number, y: number, open = false) => {
    const g = new THREE.CylinderGeometry(rt, rb, h, 8, 1, open);
    g.translate(0, y + h / 2, 0);
    return g;
  };
  const cyl = (r: number, h: number, y: number, seg = 24) => {
    const g = new THREE.CylinderGeometry(r, r, h, seg);
    g.translate(0, y + h / 2, 0);
    return g;
  };
  switch (id) {
    case "base":
      return [oct(50, 44, 80, 0)];
    case "safetyValve": {
      const g = new THREE.CylinderGeometry(5, 5, 10, 6);
      g.rotateZ(Math.PI / 2);
      g.translate(49, 45, 0);
      return [g];
    }
    case "trough":
      return [cyl(38, 18, 66), cyl(7, 55, 12)];
    case "gasket": {
      const g = new THREE.TorusGeometry(38, 2.5, 8, 32);
      g.rotateX(Math.PI / 2);
      g.translate(0, 88, 0);
      return [g];
    }
    case "filter":
      return [cyl(37, 2, 85)];
    case "upperPot": {
      const spout = new THREE.ConeGeometry(14, 30, 4, 1, true);
      spout.rotateZ(-Math.PI / 2);
      spout.translate(60, 168, 0);
      return [oct(44, 50, 92, 90, true), cyl(42, 2, 90, 8), cyl(6, 50, 92), spout];
    }
    case "handle": {
      const a = new THREE.BoxGeometry(12, 70, 14);
      a.translate(-78, 140, 0);
      const b = new THREE.BoxGeometry(32, 10, 14);
      b.translate(-62, 172, 0);
      const c = new THREE.BoxGeometry(32, 10, 14);
      c.translate(-62, 108, 0);
      return [a, b, c];
    }
    case "lidPin": {
      const g = new THREE.CylinderGeometry(2, 2, 24, 12);
      g.rotateX(Math.PI / 2);
      g.translate(-56, 186, 0);
      return [g];
    }
    case "lid": {
      const g = new THREE.ConeGeometry(52, 18, 8);
      g.translate(0, 182 + 9, 0);
      const tab = new THREE.BoxGeometry(14, 4, 10);
      tab.translate(-56, 184, 0);
      return [g, tab];
    }
    case "lidCap":
      return [oct(7, 5, 14, 198)];
  }
}

function makePart(id: MokaPartId, geos: THREE.BufferGeometry[]): Part {
  const object = new THREE.Group();
  const materials: THREE.MeshStandardMaterial[] = [];
  const lines: THREE.LineBasicMaterial[] = [];
  for (const g of geos) {
    g.computeVertexNormals();
    const m = new THREE.MeshStandardMaterial({ color: 0x8a8a8a, metalness: 0.15, roughness: 0.6 });
    const l = new THREE.LineBasicMaterial({ color: 0x111111, transparent: true });
    object.add(new THREE.Mesh(g, m));
    object.add(new THREE.LineSegments(new THREE.EdgesGeometry(g, 30), l));
    materials.push(m);
    lines.push(l);
  }
  return { id, object, materials, lines };
}

/* ---------- Load the STLs, or fall back to the stand-in ---------- */
async function loadParts(): Promise<{ parts: Part[]; real: boolean }> {
  try {
    const loader = new STLLoader();
    const geos = await Promise.all(mokaParts.map((p) => loader.loadAsync(STL_DIR + p.file)));
    // Fit the assembly to the scene: centre it on the pot's axis, sit it on y = 0, scale to H.
    const box = new THREE.Box3();
    geos.forEach((g) => {
      g.computeBoundingBox();
      box.union(g.boundingBox!);
    });
    const size = box.getSize(new THREE.Vector3());
    const s = H / size.y;
    const cx = (box.min.x + box.max.x) / 2, cz = (box.min.z + box.max.z) / 2;
    geos.forEach((g) => {
      g.translate(-cx, -box.min.y, -cz);
      g.scale(s, s, s);
    });
    return { parts: mokaParts.map((p, i) => makePart(p.id, [geos[i]])), real: true };
  } catch {
    return { parts: mokaParts.map((p) => makePart(p.id, standIn(p.id))), real: false };
  }
}

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export default function MokaTour() {
  const mountRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const [ready, setReady] = useState(false);
  const goRef = useRef<(i: number) => void>(() => {});

  useEffect(() => {
    const mount = mountRef.current!;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xffffff);
    const camera = new THREE.PerspectiveCamera(32, 1, 1, 5000);
    camera.position.set(330, 260, 520);
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
    mount.appendChild(renderer.domElement);
    renderer.domElement.style.touchAction = "none";

    scene.add(new THREE.HemisphereLight(0xffffff, 0x888888, 2.2));
    const sun = new THREE.DirectionalLight(0xffffff, 1.6);
    sun.position.set(300, 500, 400);
    scene.add(sun);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.enableZoom = false; // plain scrolling keeps scrolling the page; pinch / Ctrl+scroll zooms
    controls.enablePan = false;
    controls.target.set(0, H * 0.5, 0);
    controls.autoRotateSpeed = 1.2;

    let zoom = 1; // the visitor's own zoom, on top of the framing for each pose
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      zoom = Math.min(2.5, Math.max(0.35, zoom * Math.exp(e.deltaY * 0.01)));
    };
    renderer.domElement.addEventListener("wheel", onWheel, { passive: false });

    const pot = new THREE.Group();
    scene.add(pot);
    let parts: Part[] = [];
    let hinge = new THREE.Vector3(-56, 186, 0);
    let disposed = false;

    // Current and target pose, tweened in the render loop.
    let from: Required<Omit<MokaPose, "focus">> & { focus: number } = { lid: 0, unscrew: 0, explode: 0, focus: 0 };
    let now = { ...from };
    let queue: MokaPose[] = [];
    let target: MokaPose | null = null;
    let t0 = 0;
    let focusId: MokaPartId | undefined;
    let spin = true;

    const apply = () => {
      const lidA = ease(now.lid) * LID_OPEN;
      const turn = now.unscrew * UNSCREW_TURNS * Math.PI * 2;
      const lift = now.unscrew * UNSCREW_LIFT;
      for (const p of parts) {
        const o = p.object;
        o.position.set(0, 0, 0);
        o.rotation.set(0, 0, 0);
        o.updateMatrix();
        const m = new THREE.Matrix4();
        if (lidParts.includes(p.id) && lidA > 0) {
          // swing about the hinge pin's axis (z)
          m.premultiply(new THREE.Matrix4().makeTranslation(-hinge.x, -hinge.y, -hinge.z));
          m.premultiply(new THREE.Matrix4().makeRotationZ(lidA));
          m.premultiply(new THREE.Matrix4().makeTranslation(hinge.x, hinge.y, hinge.z));
        }
        if (upperParts.includes(p.id) && now.unscrew > 0) {
          m.premultiply(new THREE.Matrix4().makeRotationY(turn));
          m.premultiply(new THREE.Matrix4().makeTranslation(0, lift, 0));
        }
        const def = mokaParts.find((d) => d.id === p.id)!;
        if (now.explode > 0) {
          // in the exploded view the top half has already come off: undo its lift so spacing comes from the layout
          const up = upperParts.includes(p.id) ? -lift * now.explode : 0;
          m.premultiply(new THREE.Matrix4().makeTranslation(def.explode[0] * H * now.explode, def.explode[1] * H * now.explode + up, 0));
        }
        o.matrix.copy(m);
        o.matrixAutoUpdate = false;
        // highlight: the focused part stays solid, the rest fade back
        const fade = focusId && p.id !== focusId ? mix(1, 0.12, now.focus) : 1;
        p.materials.forEach((mat) => {
          mat.opacity = fade;
          mat.transparent = fade < 0.99;
          mat.depthWrite = fade > 0.99;
          mat.color.setHex(focusId === p.id && now.focus > 0.5 ? 0x555555 : 0x8a8a8a);
        });
        p.lines.forEach((l) => (l.opacity = fade));
      }
    };

    const startNext = () => {
      target = queue.shift() ?? null;
      if (!target) return;
      from = { ...now };
      if (target.focus) focusId = target.focus;
      t0 = performance.now();
    };

    goRef.current = (i: number) => {
      const s = mokaSteps[i];
      queue = [...s.poses];
      spin = !!s.spin;
      controls.autoRotate = spin;
      startNext();
    };

    const resize = () => {
      const w = mount.clientWidth, h = mount.clientHeight;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(mount);
    resize();

    loadParts().then(({ parts: ps }) => {
      if (disposed) return;
      parts = ps;
      ps.forEach((p) => pot.add(p.object));
      const pin = ps.find((p) => p.id === "lidPin");
      if (pin) {
        const b = new THREE.Box3().setFromObject(pin.object);
        hinge = b.getCenter(new THREE.Vector3());
      }
      apply();
      setReady(true);
      controls.autoRotate = true;
    });

    let raf = 0;
    const v = new THREE.Vector3();
    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (target) {
        const t = Math.min(1, (performance.now() - t0) / 1000 / MOVE_S);
        const k = ease(t);
        now = {
          lid: mix(from.lid, target.lid, k),
          unscrew: mix(from.unscrew, target.unscrew, k),
          explode: mix(from.explode, target.explode, k),
          focus: mix(from.focus, target.focus ? 1 : 0, k),
        };
        if (t >= 1) {
          if (!target.focus) focusId = undefined;
          startNext();
        }
        if (parts.length) apply();
      }
      // Frame the pot: aim higher and pull back as it explodes, so every part stays in view.
      controls.target.set(0, H * (0.5 + 0.62 * now.explode), 0);
      const want = 620 * (1 + 1.2 * now.explode) * zoom;
      const off = camera.position.clone().sub(controls.target);
      camera.position.copy(controls.target).add(off.setLength(off.length() + (want - off.length()) * 0.12));
      controls.update();
      renderer.render(scene, camera);
      // pin the label to the focused part
      const label = labelRef.current;
      if (label) {
        const p = focusId && parts.find((x) => x.id === focusId);
        if (p && now.focus > 0.6) {
          new THREE.Box3().setFromObject(p.object).getCenter(v);
          v.project(camera);
          label.style.opacity = "1";
          label.style.transform = `translate(${((v.x + 1) / 2) * mount.clientWidth}px, ${((1 - v.y) / 2) * mount.clientHeight}px)`;
        } else label.style.opacity = "0";
      }
    };
    loop();

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      renderer.domElement.removeEventListener("wheel", onWheel);
      controls.dispose();
      renderer.dispose();
      mount.removeChild(renderer.domElement);
    };
  }, []);

  const go = useCallback((i: number) => {
    const n = Math.max(0, Math.min(mokaSteps.length - 1, i));
    setStep(n);
    goRef.current(n);
  }, []);

  const s = mokaSteps[step];
  const focusName = s.poses.find((p) => p.focus) ? s.title : "";

  return (
    <div className="tone-light bg-bg text-fg">
      <div
        className="relative h-[min(68vh,640px)] w-full cursor-grab active:cursor-grabbing"
        tabIndex={0}
        aria-label="3D model of the moka pot. Use the left and right arrow keys to step through the tour."
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") go(step + 1);
          else if (e.key === "ArrowLeft") go(step - 1);
          else return;
          e.preventDefault();
          e.stopPropagation();
        }}
      >
        <div ref={mountRef} className="absolute inset-0" />
        {!ready && <p className="absolute inset-0 grid place-items-center text-sm opacity-60">Loading the model…</p>}
        <div ref={labelRef} className="pointer-events-none absolute top-0 left-0 opacity-0 transition-opacity duration-300">
          <span className="block h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-black bg-white" />
          <span className="absolute top-0 left-3 -translate-y-1/2 bg-black px-2 py-1 text-xs tracking-[0.2em] whitespace-nowrap text-white uppercase">
            {focusName}
          </span>
        </div>
      </div>
      <div className="flex flex-wrap items-end gap-6 border-t border-fg px-6 py-5">
        <div className="min-w-0 flex-1">
          <p className="text-[11px] tracking-[0.2em] uppercase opacity-60">
            {String(step + 1).padStart(2, "0")} / {String(mokaSteps.length).padStart(2, "0")}
          </p>
          <h3 className="mt-1 font-display text-3xl font-bold uppercase">{s.title}</h3>
          <p className="mt-2 max-w-2xl text-base">{s.body}</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => go(step - 1)}
            disabled={step === 0}
            aria-label="Previous step"
            className="h-12 w-12 border border-fg text-xl hover:bg-fg hover:text-bg disabled:opacity-30"
          >
            ←
          </button>
          <button
            onClick={() => go(step + 1 >= mokaSteps.length ? 0 : step + 1)}
            aria-label={step + 1 >= mokaSteps.length ? "Start over" : "Next step"}
            className="h-12 w-12 border border-fg text-xl hover:bg-fg hover:text-bg"
          >
            {step + 1 >= mokaSteps.length ? "↺" : "→"}
          </button>
        </div>
      </div>
    </div>
  );
}
