"use client";

import { createContext, useCallback, useEffect, useRef, useState } from "react";


export const DeckContext = createContext({ index: 0, moving: false });

// Where each new sheet comes in from, in order. Edges are a clean straight cut.
const FROM: { from: "bottom" | "right" | "top" | "left" }[] = [
  { from: "bottom" },
  { from: "right" },
  { from: "top" },
  { from: "left" },
];
const SHEET_PER_PX = 1 / 650; // how far one pixel of scrolling pushes a sheet
const FOLLOW = 0.18; // how quickly the sheet catches up with your scrolling (per frame)
const SETTLE = 0.09; // gentler easing when a sheet settles on its own
const SNAP_DELAY = 180; // ms of no input before a part-moved sheet settles
const COMMIT = 0.3; // push a sheet this far (in your scroll direction) and it completes

/**
 * Full-screen sheets stacked on top of each other. Scrolling (wheel, trackpad,
 * touch drag) pushes the next sheet across the screen in proportion to how far
 * you scroll, smoothed so mouse-wheel clicks glide; when you stop, it settles.
 * `overlay` is drawn above every sheet (the flow simulation).
 */
export default function Deck({
  panels,
  labels,
  overlay,
}: {
  panels: React.ReactNode[];
  labels: string[];
  overlay?: React.ReactNode;
}) {
  const count = panels.length;
  const [pos, setPos] = useState(0); // rendered position: 0 = first sheet; 1.5 = second sheet halfway in
  const posRef = useRef(0);
  const goal = useRef(0); // where scrolling wants to be; pos glides toward it
  const gestureStart = useRef<number | null>(null); // sheet a scroll gesture began on
  const lastDir = useRef(1);
  const idleTimer = useRef(0);
  const raf = useRef(0);
  const ease = useRef(FOLLOW);

  const clamp = useCallback((p: number) => Math.max(0, Math.min(count - 1, p)), [count]);

  // Glide the rendered position toward the goal every frame until it arrives.
  const run = useCallback(() => {
    if (raf.current) return;
    const tick = () => {
      const d = goal.current - posRef.current;
      const next = Math.abs(d) < 0.001 ? goal.current : posRef.current + d * ease.current;
      posRef.current = next;
      setPos(next);
      raf.current = next === goal.current ? 0 : requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  }, []);

  const goTo = useCallback(
    (p: number) => {
      gestureStart.current = null;
      ease.current = SETTLE;
      goal.current = clamp(Math.round(p));
      run();
    },
    [run, clamp],
  );

  // When input stops, settle on a whole sheet: past COMMIT in the scroll direction moves on.
  const scheduleSnap = useCallback(() => {
    clearTimeout(idleTimer.current);
    idleTimer.current = window.setTimeout(() => {
      gestureStart.current = null;
      const g = goal.current;
      const base = Math.floor(g);
      const frac = g - base;
      if (frac === 0) return;
      const forward = lastDir.current > 0 ? frac > COMMIT : frac > 1 - COMMIT;
      ease.current = SETTLE;
      goal.current = clamp(forward ? base + 1 : base);
      run();
    }, SNAP_DELAY);
  }, [run, clamp]);

  // Scroll input moves the goal in proportion to distance scrolled, never more than
  // one sheet away from where the gesture started (so a fast flick can't skip words).
  const nudge = useCallback(
    (deltaPx: number) => {
      if (deltaPx === 0) return;
      if (gestureStart.current === null) gestureStart.current = Math.round(goal.current);
      lastDir.current = Math.sign(deltaPx);
      ease.current = FOLLOW;
      const from = gestureStart.current;
      goal.current = clamp(Math.max(from - 1, Math.min(from + 1, goal.current + deltaPx * SHEET_PER_PX)));
      run();
      scheduleSnap();
    },
    [clamp, run, scheduleSnap],
  );

  // Mouse wheel and trackpad
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const unit = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? window.innerHeight : 1;
      const delta = (Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX) * unit;
      nudge(Math.max(-120, Math.min(120, delta)));
    };
    window.addEventListener("wheel", onWheel, { passive: false });
    return () => window.removeEventListener("wheel", onWheel);
  }, [nudge]);

  // Touch: dragging up (or left) pushes the next sheet in
  useEffect(() => {
    let lx = 0, ly = 0;
    const onStart = (e: TouchEvent) => {
      lx = e.touches[0].clientX;
      ly = e.touches[0].clientY;
    };
    const onMove = (e: TouchEvent) => {
      const t = e.touches[0];
      const dx = lx - t.clientX, dy = ly - t.clientY;
      lx = t.clientX;
      ly = t.clientY;
      e.preventDefault();
      nudge((Math.abs(dy) >= Math.abs(dx) ? dy : dx) * 1.6);
    };
    window.addEventListener("touchstart", onStart, { passive: true });
    window.addEventListener("touchmove", onMove, { passive: false });
    return () => {
      window.removeEventListener("touchstart", onStart);
      window.removeEventListener("touchmove", onMove);
    };
  }, [nudge]);

  // Keyboard
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const here = Math.round(goal.current);
      if (["ArrowRight", "ArrowDown", "PageDown"].includes(e.key) || (e.key === " " && !e.shiftKey)) {
        e.preventDefault();
        goTo(here + 1);
      } else if (["ArrowLeft", "ArrowUp", "PageUp"].includes(e.key) || (e.key === " " && e.shiftKey)) {
        e.preventDefault();
        goTo(here - 1);
      } else if (e.key === "Home") goTo(0);
      else if (e.key === "End") goTo(count - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [goTo, count]);

  useEffect(
    () => () => {
      cancelAnimationFrame(raf.current);
      raf.current = 0;
      clearTimeout(idleTimer.current);
    },
    [],
  );

  const index = Math.round(pos);
  const moving = pos !== Math.floor(pos);

  return (
    <DeckContext.Provider value={{ index, moving }}>
      <div className="fixed inset-0 touch-none overflow-hidden">
        {panels.map((panel, i) => {
          const dir = FROM[(i - 1) % FROM.length];
          const off = i === 0 ? 0 : 1 - Math.max(0, Math.min(1, pos - (i - 1)));
          const d = `${(off * 100).toFixed(3)}%`;
          const transform =
            i === 0
              ? undefined
              : dir.from === "right"
                ? `translateX(${d})`
                : dir.from === "left"
                  ? `translateX(calc(-1 * ${d}))`
                  : dir.from === "bottom"
                    ? `translateY(${d})`
                    : `translateY(calc(-1 * ${d}))`;
          return (
            <section
              key={i}
              data-panel={i}
              aria-label={labels[i]}
              aria-hidden={i !== index}
              inert={i !== index}
              className={`absolute inset-0 bg-bg text-fg will-change-transform ${i % 2 === 0 ? "tone-light" : "tone-dark"}`}
              style={{ transform, zIndex: i + 1, visibility: off >= 1 ? "hidden" : undefined }}
            >
              <div className="mx-auto flex h-full w-full max-w-[1280px] flex-col px-[clamp(20px,5vw,72px)] pt-24 pb-20">
                {panel}
              </div>
            </section>
          );
        })}

        {overlay}

        {/* The arrow uses difference blending so it inverts with each sheet. */}
        <button
          onClick={() => goTo(index + 1)}
          aria-label="Next"
          className={`fixed bottom-6 left-1/2 z-50 -translate-x-1/2 p-3 text-white mix-blend-difference transition-opacity duration-300 ${
            index >= count - 1 ? "pointer-events-none opacity-0" : "opacity-100"
          }`}
        >
          <svg width="22" height="34" viewBox="0 0 22 34" fill="none" stroke="currentColor" strokeWidth="2" className="bob">
            <path d="M11 1v30M2 22l9 9 9-9" />
          </svg>
        </button>
      </div>
    </DeckContext.Provider>
  );
}
