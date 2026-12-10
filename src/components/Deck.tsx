"use client";

import { createContext, useCallback, useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import FlameFront from "./FlameFront";

export const DeckContext = createContext({ index: 0, moving: false });

const DURATION = 900; // must match .panel transition in globals.css
const WHEEL_THRESHOLD = 30;

/**
 * Full-screen sheets stacked on top of each other. Each scroll, swipe or arrow key
 * slides the next sheet in from the right behind a flame front, with inverted colors.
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
  const [index, setIndex] = useState(0);
  const [moving, setMoving] = useState(false);
  const indexRef = useRef(0);
  const locked = useRef(false);
  const count = panels.length;

  const go = useCallback(
    (target: number) => {
      const next = Math.max(0, Math.min(count - 1, target));
      if (next === indexRef.current || locked.current) return;
      locked.current = true;
      indexRef.current = next;
      setIndex(next);
      setMoving(true);
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      setTimeout(() => {
        locked.current = false;
        setMoving(false);
      }, reduce ? 150 : DURATION);
    },
    [count],
  );

  // Mouse wheel and trackpad
  useEffect(() => {
    let acc = 0;
    let last = 0;
    let consumed = false;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const now = performance.now();
      // Ignore the tail of a trackpad's inertial scroll after a slide.
      if (consumed && now - last < 220) {
        last = now;
        return;
      }
      consumed = false;
      last = now;
      const delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      acc += delta;
      if (Math.abs(acc) >= WHEEL_THRESHOLD) {
        if (!locked.current) go(indexRef.current + (acc > 0 ? 1 : -1));
        acc = 0;
        consumed = true;
      }
    };
    window.addEventListener("wheel", onWheel, { passive: false });
    return () => window.removeEventListener("wheel", onWheel);
  }, [go]);

  // Touch swipes: up or left goes forward
  useEffect(() => {
    let x0 = 0, y0 = 0;
    const onStart = (e: TouchEvent) => {
      x0 = e.touches[0].clientX;
      y0 = e.touches[0].clientY;
    };
    const onEnd = (e: TouchEvent) => {
      const dx = e.changedTouches[0].clientX - x0;
      const dy = e.changedTouches[0].clientY - y0;
      const d = Math.abs(dx) > Math.abs(dy) ? dx : dy;
      if (Math.abs(d) < 60) return;
      go(indexRef.current + (d < 0 ? 1 : -1));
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
      if (["ArrowRight", "ArrowDown", "PageDown"].includes(e.key) || (e.key === " " && !e.shiftKey)) {
        e.preventDefault();
        go(indexRef.current + 1);
      } else if (["ArrowLeft", "ArrowUp", "PageUp"].includes(e.key) || (e.key === " " && e.shiftKey)) {
        e.preventDefault();
        go(indexRef.current - 1);
      } else if (e.key === "Home") go(0);
      else if (e.key === "End") go(count - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, count]);

  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <DeckContext.Provider value={{ index, moving }}>
      <div className="fixed inset-0 overflow-hidden">
        {panels.map((panel, i) => {
          const transform =
            i < index ? "translateX(-12%)" : i === index ? "translateX(0)" : "translateX(calc(100% + 160px))";
          return (
            <section
              key={i}
              data-panel={i}
              aria-label={labels[i]}
              aria-hidden={i !== index}
              inert={i !== index}
              className={`panel absolute inset-0 bg-bg text-fg ${i % 2 === 0 ? "tone-light" : "tone-dark"}`}
              style={{ transform, zIndex: i + 1 }}
            >
              {i > 0 && <FlameFront moving={moving} seed={i} />}
              <div className="mx-auto flex h-full w-full max-w-[1280px] flex-col px-[clamp(20px,5vw,72px)] pt-24 pb-20">
                {panel}
              </div>
            </section>
          );
        })}

        {overlay}

        {/* Header and counter use difference blending so they invert with each sheet. */}
        <header className="pointer-events-none fixed inset-x-0 top-0 z-50 text-white mix-blend-difference">
          <div className="flex items-center justify-between px-[clamp(20px,5vw,72px)] py-6 text-sm">
            <button onClick={() => go(0)} className="pointer-events-auto font-semibold tracking-tight">
              {site.name}
            </button>
            <a href={`mailto:${site.email}`} className="pointer-events-auto opacity-70 hover:opacity-100">
              Contact
            </a>
          </div>
        </header>

        <footer className="pointer-events-none fixed inset-x-0 bottom-0 z-50 text-white mix-blend-difference">
          <div className="flex items-end justify-between px-[clamp(20px,5vw,72px)] py-6 font-mono text-xs">
            <span aria-live="polite">
              {pad(index + 1)} / {pad(count)}
            </span>
            <button
              onClick={() => go(index === count - 1 ? 0 : index + 1)}
              className="pointer-events-auto"
              aria-label={index === count - 1 ? "Back to start" : "Next"}
            >
              {index === count - 1 ? "↺" : index === 0 ? <span className="nudge inline-block">Scroll →</span> : "→"}
            </button>
          </div>
        </footer>
      </div>
    </DeckContext.Provider>
  );
}
