"use client";

import { createContext, useCallback, useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import FlameFront from "./FlameFront";

export const DeckContext = createContext({ index: 0, moving: false });

const DURATION = 900; // must match .panel transition in globals.css
const WHEEL_THRESHOLD = 30;

export default function Deck({
  panels,
  labels,
  backgrounds = [],
}: {
  panels: React.ReactNode[];
  labels: string[];
  backgrounds?: React.ReactNode[];
}) {
  const [index, setIndex] = useState(0);
  const [moving, setMoving] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const indexRef = useRef(0);
  const locked = useRef(false);
  const scrollers = useRef<(HTMLDivElement | null)[]>([]);
  const count = panels.length;

  const go = useCallback(
    (target: number) => {
      const next = Math.max(0, Math.min(count - 1, target));
      if (next === indexRef.current || locked.current) return;
      locked.current = true;
      indexRef.current = next;
      setIndex(next);
      setMoving(true);
      setMenuOpen(false);
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      setTimeout(() => {
        locked.current = false;
        setMoving(false);
      }, reduce ? 150 : DURATION);
    },
    [count],
  );

  // Can the current panel still scroll on its own in this direction?
  const canScrollInside = (dir: 1 | -1) => {
    const el = scrollers.current[indexRef.current];
    if (!el) return false;
    return dir > 0
      ? el.scrollTop + el.clientHeight < el.scrollHeight - 2
      : el.scrollTop > 2;
  };

  // Mouse wheel and trackpad
  useEffect(() => {
    let acc = 0;
    let last = 0;
    let consumed = false;
    const onWheel = (e: WheelEvent) => {
      const now = performance.now();
      // Ignore the tail of a trackpad's inertial scroll after a slide.
      if (consumed && now - last < 220) {
        last = now;
        return;
      }
      consumed = false;
      last = now;
      const delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      const dir = delta > 0 ? 1 : -1;
      if (canScrollInside(dir)) {
        acc = 0;
        return;
      }
      e.preventDefault();
      acc += delta;
      if (Math.abs(acc) >= WHEEL_THRESHOLD) {
        if (!locked.current) go(indexRef.current + dir);
        acc = 0;
        consumed = true;
      }
    };
    window.addEventListener("wheel", onWheel, { passive: false });
    return () => window.removeEventListener("wheel", onWheel);
  }, [go]);

  // Touch swipes: up or left goes forward
  useEffect(() => {
    let x0 = 0, y0 = 0, edgeFwd = false, edgeBack = false;
    const onStart = (e: TouchEvent) => {
      x0 = e.touches[0].clientX;
      y0 = e.touches[0].clientY;
      edgeFwd = !canScrollInside(1);
      edgeBack = !canScrollInside(-1);
    };
    const onEnd = (e: TouchEvent) => {
      const dx = e.changedTouches[0].clientX - x0;
      const dy = e.changedTouches[0].clientY - y0;
      const horizontal = Math.abs(dx) > Math.abs(dy);
      const d = horizontal ? dx : dy;
      if (Math.abs(d) < 50) return;
      const dir = d < 0 ? 1 : -1;
      if (!horizontal && ((dir > 0 && !edgeFwd) || (dir < 0 && !edgeBack))) return;
      go(indexRef.current + dir);
    };
    window.addEventListener("touchstart", onStart, { passive: true });
    window.addEventListener("touchend", onEnd, { passive: true });
    return () => {
      window.removeEventListener("touchstart", onStart);
      window.removeEventListener("touchend", onEnd);
    };
  }, [go]);

  // Keyboard
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, select")) return;
      if (["ArrowRight", "PageDown", "ArrowDown"].includes(e.key) || (e.key === " " && !e.shiftKey)) {
        if (e.key === "ArrowDown" && canScrollInside(1)) return;
        e.preventDefault();
        go(indexRef.current + 1);
      } else if (["ArrowLeft", "PageUp", "ArrowUp"].includes(e.key) || (e.key === " " && e.shiftKey)) {
        if (e.key === "ArrowUp" && canScrollInside(-1)) return;
        e.preventDefault();
        go(indexRef.current - 1);
      } else if (e.key === "Home") go(0);
      else if (e.key === "End") go(count - 1);
      else if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, count]);

  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <DeckContext.Provider value={{ index, moving }}>
    <div className="fixed inset-0 overflow-hidden">
      {panels.map((panel, i) => {
        const transform = i <= index ? (i < index ? "translateX(-12%)" : "translateX(0)") : "translateX(calc(100% + 160px))"; // parked past the flame edge
        return (
          <section
            key={i}
            aria-label={labels[i]}
            aria-hidden={i !== index}
            inert={i !== index}
            className={`panel absolute inset-0 bg-bg text-fg ${i % 2 === 0 ? "tone-light" : "tone-dark"}`}
            style={{ transform, zIndex: i + 1 }}
          >
            {i > 0 && <FlameFront moving={moving} seed={i} />}
            {backgrounds[i]}
            <div
              ref={(el) => {
                scrollers.current[i] = el;
              }}
              className="relative h-full overflow-y-auto overscroll-contain"
            >
              <div className="mx-auto flex min-h-full w-full max-w-[1280px] flex-col px-[clamp(20px,5vw,72px)] pt-24 pb-24">
                {panel}
              </div>
            </div>
          </section>
        );
      })}

      {/* Header and counters use difference blending so they invert with each panel. */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-50 text-white mix-blend-difference">
        <div className="flex items-center justify-between px-[clamp(20px,5vw,72px)] py-6">
          <button onClick={() => go(0)} className="pointer-events-auto text-sm font-semibold tracking-tight">
            {site.name}
          </button>
          <nav className="pointer-events-auto hidden gap-6 text-sm md:flex">
            {labels.slice(1).map((l, i) => (
              <button
                key={l}
                onClick={() => go(i + 1)}
                className={`transition-opacity ${index === i + 1 ? "underline underline-offset-4" : "opacity-60 hover:opacity-100"}`}
              >
                {l}
              </button>
            ))}
          </nav>
          <button
            onClick={() => setMenuOpen((o) => !o)}
            className="pointer-events-auto text-sm md:hidden"
            aria-expanded={menuOpen}
          >
            {menuOpen ? "Close" : "Menu"}
          </button>
        </div>
      </header>

      {menuOpen && (
        <div className="tone-dark fixed inset-0 z-40 flex flex-col justify-center gap-2 bg-bg px-6 text-fg md:hidden">
          {labels.map((l, i) => (
            <button key={l} onClick={() => go(i)} className="text-left text-5xl font-semibold tracking-tight">
              {l}
            </button>
          ))}
        </div>
      )}

      <footer className="pointer-events-none fixed inset-x-0 bottom-0 z-50 text-white mix-blend-difference">
        <div className="flex items-end justify-between px-[clamp(20px,5vw,72px)] py-6 font-mono text-xs">
          <span aria-live="polite">
            {pad(index + 1)} / {pad(count)} — {labels[index]}
          </span>
          <div className="pointer-events-auto flex items-center gap-4">
            <button onClick={() => go(index - 1)} disabled={index === 0} className="disabled:opacity-30" aria-label="Previous panel">
              ←
            </button>
            <button
              onClick={() => go(index + 1)}
              disabled={index === count - 1}
              className="disabled:opacity-30"
              aria-label="Next panel"
            >
              {index === 0 ? <span className="nudge inline-block">Scroll →</span> : "→"}
            </button>
          </div>
        </div>
      </footer>
    </div>
    </DeckContext.Provider>
  );
}
