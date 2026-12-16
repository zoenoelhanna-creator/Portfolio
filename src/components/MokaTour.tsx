"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { STLLoader } from "three/examples/jsm/loaders/STLLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { lidParts, mokaParts, mokaSteps, upperParts, type MokaMaterial, type MokaPartId, type MokaPose } from "@/content/moka-tour";

const H = 212; // pot height in scene units; STL parts are scaled to match
const STL_DIR = "projects/moka-pot/stl/";
const MOVE_S = 1.3; // seconds per pose change
const LID_OPEN = (70 * Math.PI) / 180;
const UNSCREW_TURNS = 2; // whole turns, so the top ends facing the same way and explodes outward like her SolidWorks view
const UNSCREW_LIFT = 0.28 * H;

type Part = { id: MokaPartId; object: THREE.Group; materials: THREE.MeshStandardMaterial[]; lines: THREE.LineBasicMaterial[] };

function makePart(id: MokaPartId, geos: THREE.BufferGeometry[], look: MokaMaterial): Part {
  const object = new THREE.Group();
  const materials: THREE.MeshStandardMaterial[] = [];
  const lines: THREE.LineBasicMaterial[] = [];
  for (const g of geos) {
    g.computeVertexNormals();
    const m = new THREE.MeshStandardMaterial({ ...look, emissive: 0xffffff, emissiveIntensity: 0 });
    // outlines: dark on the metal parts, light on the black ones so their shape still reads on the black page
    const l = new THREE.LineBasicMaterial({ color: look.color < 0x808080 ? 0x6a6a6a : 0x2a2a2a, transparent: true });
    object.add(new THREE.Mesh(g, m));
    object.add(new THREE.LineSegments(new THREE.EdgesGeometry(g, 30), l));
    materials.push(m);
    lines.push(l);
  }
  return { id, object, materials, lines };
}

/* ---------- Load the STLs ---------- */
async function fetchStl(url: string): Promise<ArrayBuffer> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(url);
  const buf = await res.arrayBuffer();
  const b = new Uint8Array(buf);
  if (b[0] !== 0x1f || b[1] !== 0x8b) return buf; // already unpacked by the server
  return new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
}

type Loaded = { parts: Part[]; explodeOffsets: Map<MokaPartId, THREE.Vector3>; exploded: THREE.Box3 };

async function loadParts(): Promise<Loaded> {
  const loader = new STLLoader();
  const geos = await Promise.all(mokaParts.map(async (p) => loader.parse(await fetchStl(STL_DIR + p.file))));
  // Her files are in exploded positions: move each part into the assembled pot.
  geos.forEach((g, i) => g.translate(...mokaParts[i].assembled));
  const box = new THREE.Box3();
  geos.forEach((g) => {
    g.computeBoundingBox();
    box.union(g.boundingBox!);
  });
  // Fit to the scene: pot axis at x = z = 0 already; sit it on y = 0 and scale it to H tall.
  const s = H / (box.max.y - box.min.y);
  const y0 = box.min.y;
  const exploded = new THREE.Box3();
  const explodeOffsets = new Map<MokaPartId, THREE.Vector3>();
  geos.forEach((g, i) => {
    g.translate(0, -y0, 0);
    g.scale(s, s, s);
    const back = new THREE.Vector3(...mokaParts[i].assembled).multiplyScalar(-s);
    explodeOffsets.set(mokaParts[i].id, back);
    g.computeBoundingBox();
    exploded.union(g.boundingBox!.clone().translate(back));
  });
  return { parts: mokaParts.map((p, i) => makePart(p.id, [geos[i]], p.material)), explodeOffsets, exploded };
}

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export default function MokaTour() {
  const mountRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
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

    // a soft studio room for the metal to reflect, plus a key light
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.add(new THREE.HemisphereLight(0xffffff, 0x444444, 0.8));
    const sun = new THREE.DirectionalLight(0xffffff, 1.4);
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
    let hinge = new THREE.Vector3();
    let explodeOffsets = new Map<MokaPartId, THREE.Vector3>();
    let exCenter = H / 2, exScale = 1;
    let disposed = false;

    // Current and target pose, tweened in the render loop.
    let from: Required<Omit<MokaPose, "focus">> & { focus: number } = { lid: 0, unscrew: 0, explode: 0, focus: 0 };
    let now = { ...from };
    let queue: MokaPose[] = [];
    let target: MokaPose | null = null;
    let t0 = 0;
    let focusId: MokaPartId | undefined;
    let spin = true;
    // Hovering the part being described turns it see-through, so you can look inside it.
    const pointer = new THREE.Vector2();
    let pointerIn = false;
    let seeThrough = 0; // 0 solid, 1 see-through
    let hoverOver = false;
    let lastRay = 0;
    const ray = new THREE.Raycaster();
    const onMove = (e: PointerEvent) => {
      const r = renderer.domElement.getBoundingClientRect();
      pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      pointerIn = true;
    };
    const onLeave = () => (pointerIn = false);
    renderer.domElement.addEventListener("pointermove", onMove);
    renderer.domElement.addEventListener("pointerleave", onLeave);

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
        const off = explodeOffsets.get(p.id);
        if (now.explode > 0 && off) {
          // in the exploded view the top half has already come off: undo its lift so spacing comes from her layout
          const up = upperParts.includes(p.id) ? -lift * now.explode : 0;
          m.premultiply(new THREE.Matrix4().makeTranslation(off.x * now.explode, off.y * now.explode + up, off.z * now.explode));
        }
        o.matrix.copy(m);
        o.matrixAutoUpdate = false;
        // highlight: the focused part stays solid, the rest fade back
        const fade = focusId && p.id !== focusId ? mix(1, 0.08, now.focus) : focusId ? mix(1, 0.3, seeThrough) : 1;
        p.materials.forEach((mat) => {
          mat.opacity = fade;
          const see = fade < 0.99;
          if (mat.transparent !== see) {
            mat.transparent = see;
            mat.needsUpdate = true; // switching transparency needs a new shader, or the fade never shows
          }
          mat.depthWrite = fade > 0.99;
          mat.envMapIntensity = fade; // reflections are bright enough to show through a faded part otherwise
          mat.emissiveIntensity = focusId === p.id ? 0.12 * now.focus : 0; // the focused part glows a little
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

    loadParts().then(({ parts: ps, explodeOffsets: eo, exploded }) => {
      if (disposed) return;
      parts = ps;
      explodeOffsets = eo;
      exCenter = (exploded.min.y + exploded.max.y) / 2;
      exScale = Math.max(1, ((exploded.max.y - exploded.min.y) / H) * 0.72);
      ps.forEach((p) => pot.add(p.object));
      const pin = ps.find((p) => p.id === "lidPin");
      if (pin) {
        const b = new THREE.Box3().setFromObject(pin.object);
        hinge = b.getCenter(new THREE.Vector3());
      }
      apply();
      setReady(true);
      controls.autoRotate = true;
    }).catch(() => !disposed && setFailed(true));

    let raf = 0;
    const v = new THREE.Vector3();
    const aim = new THREE.Vector3(0, H / 2, 0);
    let last = performance.now();
    const loop = () => {
      raf = requestAnimationFrame(loop);
      const nowMs = performance.now();
      const dt = Math.min(0.1, (nowMs - last) / 1000);
      last = nowMs;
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
      {
        const fp = focusId && now.focus > 0.9 && pointerIn ? parts.find((x) => x.id === focusId) : undefined;
        if (!fp) hoverOver = false;
        else if (nowMs - lastRay > 90) {
          // check a few times a second: the parts have many triangles
          lastRay = nowMs;
          ray.setFromCamera(pointer, camera);
          hoverOver = ray.intersectObjects(fp.object.children.filter((c) => (c as THREE.Mesh).isMesh), false).length > 0;
        }
        const goal = hoverOver ? 1 : 0;
        if (Math.abs(seeThrough - goal) > 0.001) {
          seeThrough += (goal - seeThrough) * (1 - Math.exp(-dt * 10));
          if (Math.abs(seeThrough - goal) < 0.01) seeThrough = goal;
          if (parts.length) apply();
        }
      }
      // Frame the pot: aim higher and pull back as it explodes, so every part stays in view.
      aim.set(0, mix(H * (0.5 + 0.12 * now.lid), exCenter, now.explode), 0);
      let want = 500 * mix(1, exScale, now.explode);
      // In the part walkthrough, move in close on the part being described.
      const fp = focusId && parts.find((x) => x.id === focusId);
      if (fp && now.focus > 0) {
        const b = new THREE.Box3().setFromObject(fp.object);
        b.getCenter(v);
        const size = b.getSize(new THREE.Vector3()).length();
        aim.lerp(v, now.focus);
        want = mix(want, Math.max(230, size * 2.3), now.focus);
      }
      want *= zoom;
      // glide, same speed at any frame rate; the camera travels with its target so the viewing angle stays put
      const before = v.copy(controls.target);
      controls.target.lerp(aim, 1 - Math.exp(-dt * 6));
      camera.position.add(before.subVectors(controls.target, before));
      const off = camera.position.clone().sub(controls.target);
      camera.position.copy(controls.target).add(off.setLength(off.length() + (want - off.length()) * (1 - Math.exp(-dt * 7))));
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
      renderer.domElement.removeEventListener("pointermove", onMove);
      renderer.domElement.removeEventListener("pointerleave", onLeave);
      renderer.domElement.removeEventListener("wheel", onWheel);
      controls.dispose();
      pmrem.dispose();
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
        {!ready && (
          <p className="absolute inset-0 grid place-items-center text-sm opacity-60">
            {failed ? "The 3D model couldn't load here." : "Loading the model…"}
          </p>
        )}
        <div ref={labelRef} className="pointer-events-none absolute top-0 left-0 opacity-0 transition-opacity duration-300">
          <span className="block h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-black bg-white" />
          <span className="absolute top-0 left-3 -translate-y-1/2 bg-black px-2 py-1 text-xs tracking-[0.2em] whitespace-nowrap text-white uppercase">
            {focusName}
          </span>
        </div>
      </div>
      <div className="flex flex-wrap items-end gap-6 border-t border-fg px-6 py-5">
        {/* Every step's text sits in the same grid cell, so the bar is always as tall as the longest one
            and the arrows never move while you click through. */}
        <div className="grid min-w-0 flex-1">
          {mokaSteps.map((m, k) => (
            <div key={k} aria-hidden={k !== step} className={`col-start-1 row-start-1 ${k === step ? "" : "invisible"}`}>
              <p className="text-[11px] tracking-[0.2em] uppercase opacity-60">
                {String(k + 1).padStart(2, "0")} / {String(mokaSteps.length).padStart(2, "0")}
              </p>
              <h3 className="mt-1 font-display text-3xl font-bold uppercase">{m.title}</h3>
              <p className="mt-2 max-w-2xl text-base">{m.body}</p>
            </div>
          ))}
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
