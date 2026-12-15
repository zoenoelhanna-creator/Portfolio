"use client";

import { createContext, useCallback, useEffect, useRef, useState } from "react";

// index: sheet in view. moving: a sheet is part-way across. drain: 0..1, how far
// the page has scrolled down past the last sheet (gravity strength for the smoke).
export const DeckContext = createContext({ index: 0, moving: false, drain: 0 });

// Where each new sheet comes in from, in order. Edges are a clean straight cut.
const FROM = ["bottom", "right", "top", "left"] as const;
const SHEET_PER_PX = 1 / 450; // how far one pixel of scrolling pushes a sheet
const FOLLOW = 0.18; // how quickly the page scroll catches up with your scrolling (per frame)
// Sheets move on a critically damped spring, so they never jump: velocity carries
// over smoothly from your scrolling into the settle. Stiffer while you scroll,
// softer when a sheet glides the rest of the way on its own.
const TRACK = 16; // spring stiffness (rad/s) while scrolling
const SETTLE = 5.5; // spring stiffness (rad/s) while gliding to rest
const SNAP_DELAY = 120; // ms of no input before a part-moved sheet settles
const COMMIT = 0.15; // pushed this far (in your scroll direction), the sheet glides on; less eases back
// After a word changes, new scrolling is ignored for this long, so a hard scroll or a
// long trackpad glide moves exactly one word instead of blasting through them all.
const STEP_GAP = 450; // ms
const SWIPE_GAP = 900; // ms: a fresh trackpad swipe inside one long glide counts only after this
const MENU_AT = 0.5; // the section menu appears after scrolling this fraction of a screen past the last word
const DRAIN_PX = 0.55; // full gravity after scrolling this fraction of the screen height

/**
 * Full-screen sheets stacked on top of each other. Scrolling (wheel, trackpad,
 * touch drag) pushes the next sheet across in proportion to how far you scroll;
 * when you stop, it settles. Past the last sheet the page scrolls down normally
 * into `after` (the timeline). `overlay` is drawn above everything (the flow).
 */
// A layer that scrolls by itself (an open project page) takes over all input.
const ownScroll = () => typeof document !== "undefined" && !!document.querySelector("[data-own-scroll]");

export default function Deck({
  panels,
  labels,
  overlay,
  after,
}: {
  panels: React.ReactNode[];
  labels: string[];
  overlay?: React.ReactNode;
  after?: React.ReactNode;
}) {
  const count = panels.length;
  const last = count - 1;
  const [pos, setPos] = useState(0); // 0 = first sheet; 1.5 = second sheet halfway in
  const [scroll, setScroll] = useState(0); // px scrolled down past the last sheet
  const posRef = useRef(0);
  const scrollRef = useRef(0);
  const goal = useRef(0);
  const scrollGoal = useRef(0);
  const gestureStart = useRef<number | null>(null);
  const gestureScrolls = useRef(false); // this gesture began on the scrolled page
  const lastDir = useRef(1);
  const idleTimer = useRef(0);
  const raf = useRef(0);
  const omega = useRef(TRACK);
  const vel = useRef(0);
  const afterRef = useRef<HTMLDivElement>(null);
  const lastStep = useRef(-Infinity); // when the last word change was committed
  const gestureT = useRef(0); // when the current gesture began

  const clamp = useCallback((p: number) => Math.max(0, Math.min(last, p)), [last]);
  const maxScroll = () => afterRef.current?.offsetHeight ?? 0;

  // Glide the rendered values toward their goals every frame until they arrive.
  const run = useCallback(() => {
    if (raf.current) return;
    let lastT = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(1 / 30, Math.max(0, (now - lastT) / 1000));
      lastT = now;
      let p = posRef.current;
      let v = vel.current;
      const w = omega.current;
      for (let i = 0; i < 4; i++) {
        const h = dt / 4;
        v += (w * w * (goal.current - p) - 2 * w * v) * h;
        p += v * h;
      }
      p = clamp(p);
      if (Math.abs(goal.current - p) < 0.0005 && Math.abs(v) < 0.002) {
        p = goal.current;
        v = 0;
      }
      vel.current = v;
      const ds = scrollGoal.current - scrollRef.current;
      const sc = Math.abs(ds) < 0.5 ? scrollGoal.current : scrollRef.current + ds * FOLLOW;
      posRef.current = p;
      scrollRef.current = sc;
      setPos(p);
      setScroll(sc);
      const done = p === goal.current && sc === scrollGoal.current;
      raf.current = done ? 0 : requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  }, [clamp]);

  const goTo = useCallback(
    (p: number) => {
      gestureStart.current = null;
      omega.current = SETTLE;
      scrollGoal.current = 0;
      goal.current = clamp(Math.round(p));
      run();
    },
    [run, clamp],
  );

  const scrollBy = useCallback(
    (px: number) => {
      scrollGoal.current = Math.max(0, Math.min(maxScroll(), scrollGoal.current + px));
      run();
    },
    [run],
  );

  // When input stops, settle on a whole sheet: past COMMIT in the scroll direction moves on.
  // End the current gesture: settle on a whole sheet (past COMMIT in the scroll
  // direction moves on) so the next gesture starts fresh from there.
  const finishGesture = useCallback(() => {
    clearTimeout(idleTimer.current);
    const from = gestureStart.current;
    gestureStart.current = null;
    const g = goal.current;
    const base = Math.floor(g);
    const frac = g - base;
    if (frac === 0) return;
    const forward = lastDir.current > 0 ? frac > COMMIT : frac > 1 - COMMIT;
    omega.current = SETTLE;
    const before = from ?? Math.round(g);
    goal.current = clamp(forward ? base + 1 : base);
    if (goal.current !== before) lastStep.current = performance.now();
    run();
  }, [run, clamp]);

  // When input stops, finish the gesture.
  const scheduleSnap = useCallback(() => {
    clearTimeout(idleTimer.current);
    idleTimer.current = window.setTimeout(finishGesture, SNAP_DELAY);
  }, [finishGesture]);

  const nudge = useCallback(
    (deltaPx: number) => {
      if (deltaPx === 0) return;
      if (gestureStart.current === null) {
        // Still the tail of the scroll that just changed the word: swallow it.
        if (performance.now() - lastStep.current < STEP_GAP) return;
        gestureT.current = performance.now();
        gestureStart.current = Math.round(goal.current);
        // Also while the page is still gliding back up: sheets wait until it is all the way home,
        // so they never move with the page half scrolled (that showed a black gap below them).
        gestureScrolls.current = scrollGoal.current > 0 || scrollRef.current > 0.5;
      }
      lastDir.current = Math.sign(deltaPx);
      omega.current = TRACK;
      const from = gestureStart.current;
      // On the last sheet (reached in an earlier gesture), scrolling moves the page itself.
      // A gesture that started on the scrolled page stays there, even when it reaches the top.
      if (gestureScrolls.current || (from === last && goal.current === last && deltaPx > 0)) {
        scrollBy(deltaPx);
        scheduleSnap();
        return;
      }
      // Otherwise push sheets, never more than one away from where the gesture started.
      goal.current = clamp(Math.max(from - 1, Math.min(from + 1, goal.current + deltaPx * SHEET_PER_PX)));
      run();
      scheduleSnap();
    },
    [clamp, run, scheduleSnap, scrollBy, last],
  );

  // Mouse wheel and trackpad
  useEffect(() => {
    // A trackpad keeps sending fading "momentum" events after a swipe, so a quick
    // second swipe arrives with no pause in between. Spot it by its deltas jumping
    // back up (or flipping direction) and treat it as a new gesture.
    let prevAbs = 0, prevSign = 0, lastT = 0, startT = 0;
    let sawFade = false, rises = 0, low = Infinity;
    const onWheel = (e: WheelEvent) => {
      if (ownScroll()) return;
      e.preventDefault();
      const unit = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? window.innerHeight : 1;
      const delta = (Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX) * unit;
      const now = performance.now();
      const a = Math.abs(delta), sign = Math.sign(delta);
      const continuing = now - lastT < SNAP_DELAY;
      if (!continuing) {
        startT = now;
        sawFade = false;
        rises = 0;
        low = Infinity;
      } else {
        if (a < prevAbs - 0.5) {
          sawFade = true;
          rises = 0;
          low = Math.min(low, a);
        } else if (a > prevAbs + 1.5) rises++;
        // Deltas were fading, then clearly climbed again: that's a fresh swipe.
        const fresh = sign !== prevSign || (sawFade && rises >= 3 && a - low > 20 && a > 24);
        if (now - startT > 90 && now - gestureT.current > SWIPE_GAP && fresh) {
          finishGesture();
          startT = now;
          sawFade = false;
          rises = 0;
          low = Infinity;
        }
      }
      prevAbs = a;
      prevSign = sign;
      lastT = now;
      nudge(Math.max(-120, Math.min(120, delta)));
    };
    window.addEventListener("wheel", onWheel, { passive: false });
    return () => window.removeEventListener("wheel", onWheel);
  }, [nudge, finishGesture]);

  // Touch: dragging up (or left) moves forward
  useEffect(() => {
    let lx = 0, ly = 0;
    const onStart = (e: TouchEvent) => {
      if (ownScroll()) return;
      finishGesture(); // every new swipe is its own step
      lx = e.touches[0].clientX;
      ly = e.touches[0].clientY;
    };
    const onMove = (e: TouchEvent) => {
      if (ownScroll()) return;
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
  }, [nudge, finishGesture]);

  // Keyboard
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (ownScroll()) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(t.tagName)) && e.key !== "Escape") {
        if (t.tagName !== "BUTTON" || e.key === " ") return; // let typing and buttons work
      }
      const here = Math.round(goal.current);
      const fwd = ["ArrowRight", "ArrowDown", "PageDown"].includes(e.key) || (e.key === " " && !e.shiftKey);
      const back = ["ArrowLeft", "ArrowUp", "PageUp"].includes(e.key) || (e.key === " " && e.shiftKey);
      if (!fwd && !back && e.key !== "Home" && e.key !== "End") return;
      e.preventDefault();
      const page = window.innerHeight * 0.8;
      if (e.key === "Home") goTo(0);
      else if (e.key === "End") {
        goal.current = last;
        scrollBy(maxScroll());
      } else if (fwd) {
        if (here === last && goal.current === last) scrollBy(page);
        else goTo(here + 1);
      } else if (scrollGoal.current > 0) scrollBy(-page);
      else goTo(here - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [goTo, scrollBy, last]);

  // Tabbing to a link or field further down the page scrolls it into view.
  useEffect(() => {
    const onFocus = (e: FocusEvent) => {
      const el = e.target as HTMLElement;
      if (!afterRef.current?.contains(el)) return;
      const root = afterRef.current.closest<HTMLElement>("[data-deck-root]");
      if (root) root.scrollTop = root.scrollLeft = 0; // the browser may try to scroll the clipped box itself
      const r = el.getBoundingClientRect();
      if (r.top < 0 || r.bottom > window.innerHeight) scrollBy(r.top - window.innerHeight * 0.35);
    };
    document.addEventListener("focusin", onFocus);
    return () => document.removeEventListener("focusin", onFocus);
  }, [scrollBy]);

  useEffect(
    () => () => {
      cancelAnimationFrame(raf.current);
      raf.current = 0;
      clearTimeout(idleTimer.current);
    },
    [],
  );

  // Sections below the words that the menu can jump to: [data-nav] elements, with their tops.
  const [navItems, setNavItems] = useState<{ name: string; top: number }[]>([]);
  const [endScroll, setEndScroll] = useState(0);
  useEffect(() => {
    const box = afterRef.current;
    if (!box) return;
    const measure = () => {
      const base = box.getBoundingClientRect().top;
      setNavItems(
        Array.from(box.querySelectorAll<HTMLElement>("[data-nav]")).map((el) => ({
          name: el.dataset.nav!,
          top: el.getBoundingClientRect().top - base,
        })),
      );
      setEndScroll(box.offsetHeight);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(box);
    return () => ro.disconnect();
  }, []);
  const jumpTo = (top: number) => {
    goal.current = last;
    scrollGoal.current = Math.max(0, Math.min(maxScroll(), window.innerHeight + top));
    run();
  };

  const index = Math.round(pos);
  const moving = pos !== Math.floor(pos);
  const vh = typeof window === "undefined" ? 800 : window.innerHeight;
  const drain = Math.min(1, scroll / (vh * DRAIN_PX));
  const lastTone = last % 2 === 0 ? "tone-light" : "tone-dark";

  return (
    <DeckContext.Provider value={{ index, moving, drain }}>
      <div data-deck-root className="fixed inset-0 touch-none overflow-hidden">
        <div className="absolute inset-x-0 top-0 will-change-transform" style={{ transform: `translateY(${-scroll}px)` }}>
          <div className="relative h-dvh overflow-hidden">
            {panels.map((panel, i) => {
              const from = FROM[(i - 1) % FROM.length];
              const off = i === 0 ? 0 : 1 - Math.max(0, Math.min(1, pos - (i - 1)));
              const d = `${(off * 100).toFixed(3)}%`;
              const transform =
                i === 0
                  ? undefined
                  : from === "right"
                    ? `translateX(${d})`
                    : from === "left"
                      ? `translateX(-${d})`
                      : from === "bottom"
                        ? `translateY(${d})`
                        : `translateY(-${d})`;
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
          </div>
          {after && (
            <div
              ref={afterRef}
              inert={index !== last}
              className={`relative bg-bg text-fg ${lastTone}`}
              style={{ visibility: index === last || scroll > 0.5 ? undefined : "hidden" }}
            >
              {after}
            </div>
          )}
        </div>

        {overlay}

        {/* Once you're past the last word, a small menu jumps to each section below. */}
        {after && (
          <nav
            aria-label="Sections"
            inert={scroll < vh * MENU_AT}
            className={`fixed top-5 right-[clamp(20px,5vw,72px)] z-50 flex gap-[clamp(16px,2.5vw,36px)] font-sans text-[13px] tracking-[0.2em] text-white uppercase mix-blend-difference transition-[opacity,transform] duration-500 ${
              scroll >= vh * MENU_AT ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-2 opacity-0"
            }`}
          >
            {navItems.map(({ name, top }, i, all) => {
              // The section under the upper part of the screen is current; at the very bottom, the last one is.
              const line = scroll + vh * 0.4 - vh;
              const cur = scroll >= endScroll - 2 ? all.length - 1 : all.findLastIndex((n) => n.top <= line);
              return (
                <button
                  key={name}
                  onClick={() => jumpTo(top)}
                  aria-current={i === cur ? "true" : undefined}
                  className="uppercase underline-offset-[6px] hover:underline aria-[current]:underline"
                >
                  {name}
                </button>
              );
            })}
          </nav>
        )}

        {/* The arrow uses difference blending so it inverts with each sheet. */}
        <button
          onClick={() => (index === last ? scrollBy(window.innerHeight * 0.8) : goTo(index + 1))}
          aria-label="Next"
          className={`fixed bottom-6 left-1/2 z-50 -translate-x-1/2 p-3 text-white mix-blend-difference transition-opacity duration-300 ${
            scroll > 4 || (index === last && !after) ? "pointer-events-none opacity-0" : "opacity-100"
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
