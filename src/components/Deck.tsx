"use client";

import { createContext, useCallback, useEffect, useRef, useState } from "react";
import FlameFront, { type Edge } from "./FlameFront";

export const DeckContext = createContext({ index: 0, moving: false });

// Where each new sheet comes in from, in order. The flame sits on its leading edge.
const FROM: { from: "bottom" | "right" | "top" | "left"; edge: Edge }[] = [
  { from: "bottom", edge: "top" },
  { from: "right", edge: "left" },
  { from: "top", edge: "bottom" },
  { from: "left", edge: "right" },
];
const FLAME = 160; // px: sheets park this far past the screen so the flame is hidden
const SHEET_PER_PX = 1 / 700; // how far one pixel of scrolling pushes a sheet
const SNAP_DELAY = 140; // ms of no input before a half-moved sheet snaps
const SNAP_EASE = 0.2; // fraction of the remaining distance covered per frame when snapping

/**
 * Full-screen sheets stacked on top of each other. Scrolling (wheel, trackpad,
 * touch drag) pushes the next sheet across the screen in proportion to how far
 * you scroll; when you stop, it snaps to finish or fall back.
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
  const [pos, setPos] = useState(0); // 0 = first sheet; 1.5 = second sheet halfway in
  const posRef = useRef(0);
  const target = useRef<number | null>(null); // snapping destination
  const lastDir = useRef(1);
  const idleTimer = useRef(0);
  const raf = useRef(0);

  const clamp = useCallback((p: number) => Math.max(0, Math.min(count - 1, p)), [count]);

  // Animate toward `target` (snap or button press).
  const animate = useCallback(() => {
    cancelAnimationFrame(raf.current);
    const tick = () => {
      if (target.current === null) return;
      const d = target.current - posRef.current;
      const next = Math.abs(d) < 0.002 ? target.current : posRef.current + d * SNAP_EASE;
      posRef.current = next;
      setPos(next);
      if (next === target.current) target.current = null;
      else raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  }, []);

  const goTo = useCallback(
    (p: number) => {
      target.current = clamp(p);
      animate();
    },
    [animate, clamp],
  );

  // Snap to a whole sheet after input stops: a small push forward is enough to commit.
  const scheduleSnap = useCallback(() => {
    clearTimeout(idleTimer.current);
    idleTimer.current = window.setTimeout(() => {
      const p = posRef.current;
      const base = Math.floor(p);
      const frac = p - base;
      if (frac === 0) return;
      const commit = lastDir.current > 0 ? frac > 0.08 : frac > 0.92;
      goTo(commit ? base + 1 : base);
    }, SNAP_DELAY);
  }, [goTo]);

  const nudge = useCallback(
    (deltaPx: number) => {
      if (deltaPx === 0) return;
      target.current = null;
      cancelAnimationFrame(raf.current);
      lastDir.current = Math.sign(deltaPx);
      // Never skip past more than one sheet per gesture.
      const from = Math.round(posRef.current);
      const p = clamp(Math.max(from - 1, Math.min(from + 1, posRef.current + deltaPx * SHEET_PER_PX)));
      posRef.current = p;
      setPos(p);
      scheduleSnap();
    },
    [clamp, scheduleSnap],
  );

  // Mouse wheel and trackpad
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const unit = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? window.innerHeight : 1;
      const delta = (Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX) * unit;
      nudge(Math.max(-160, Math.min(160, delta)));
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
      const here = Math.round(target.current ?? posRef.current);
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
          const d = `calc(${off} * (100% + ${FLAME}px))`;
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
              {i > 0 && <FlameFront moving={off > 0 && off < 1} seed={i} edge={dir.edge} />}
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
