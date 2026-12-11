"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { projects, type Project } from "@/content/projects";
import ProjectArt from "./ProjectArt";
import ProjectDetail from "./ProjectDetail";

type Layout = "list" | "tiles" | "strips";
const LAYOUTS: { id: Layout; label: string }[] = [
  { id: "list", label: "List" },
  { id: "tiles", label: "Tiles" },
  { id: "strips", label: "Strips" },
];

function Art({ p, alt, className }: { p: Project; alt?: boolean; className?: string }) {
  const src = alt ? p.hoverImage ?? p.image : p.image;
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt="" className={`${className} object-cover grayscale`} />;
  }
  return <ProjectArt slug={p.slug} alt={alt} className={className} />;
}

// A: big condensed titles; hovering a row inverts it and a picture follows the cursor.
function ListLayout({ open }: { open: (p: Project, el: HTMLElement) => void }) {
  const [hover, setHover] = useState<number | null>(null);
  const [pt, setPt] = useState({ x: 0, y: 0 });
  return (
    <ol className="relative border-t border-fg" onMouseLeave={() => setHover(null)}>
      {projects.map((p, i) => (
        <li key={p.slug}>
          <button
            data-project={p.slug}
            onClick={(e) => open(p, e.currentTarget)}
            onMouseEnter={() => setHover(i)}
            onMouseMove={(e) => {
              // Relative to the list: the page is moved with a transform, so "fixed" wouldn't follow the viewport.
              const r = e.currentTarget.closest("ol")!.getBoundingClientRect();
              setPt({ x: e.clientX - r.left, y: e.clientY - r.top });
            }}
            className={`grid w-full grid-cols-[3rem_minmax(0,1fr)] items-baseline gap-4 border-b border-fg bg-bg px-2 py-6 text-left text-fg transition-colors duration-200 md:grid-cols-[4rem_minmax(0,1fr)_auto] ${
              hover === i ? "tone-dark" : ""
            }`}
          >
            <span className="font-mono text-xs">{String(i + 1).padStart(2, "0")}</span>
            <span className="font-display text-[clamp(40px,7vw,104px)] leading-[0.9] font-bold uppercase">{p.title}</span>
            <span className="col-start-2 text-sm uppercase tracking-[0.2em] opacity-70 md:col-start-auto">{p.kicker}</span>
          </button>
        </li>
      ))}
      {hover !== null && (
        <div
          className="tone-light pointer-events-none absolute z-40 hidden h-56 w-72 overflow-hidden border border-fg bg-bg text-fg md:block"
          style={{ left: pt.x + 24, top: pt.y - 112 }}
        >
          <Art p={projects[hover]} alt className="h-full w-full" />
        </div>
      )}
    </ol>
  );
}

// B: tiles in two rows; the hovered tile grows, swaps to its second image and inverts.
function TilesLayout({ open }: { open: (p: Project, el: HTMLElement) => void }) {
  const [hover, setHover] = useState<number | null>(null);
  const rows = [projects.slice(0, 2), projects.slice(2, 4)];
  return (
    <div className="flex flex-col gap-3" onMouseLeave={() => setHover(null)}>
      {rows.map((row, r) => (
        <div key={r} className="flex flex-col gap-3 md:h-[52vh] md:flex-row">
          {row.map((p, k) => {
            const i = r * 2 + k;
            const on = hover === i;
            return (
              <button
                key={p.slug}
                data-project={p.slug}
                onClick={(e) => open(p, e.currentTarget)}
                onMouseEnter={() => setHover(i)}
                className={`group relative flex min-h-72 flex-col overflow-hidden border border-fg bg-bg text-left text-fg transition-[flex-grow,background-color] duration-500 ease-out ${
                  on ? "tone-dark" : ""
                }`}
                style={{ flexGrow: on ? 1.7 : 1, flexBasis: 0 }}
              >
                <Art p={p} alt={on} className="absolute inset-0 h-full w-full p-6 opacity-90" />
                <span className="relative mt-auto flex items-end justify-between gap-4 bg-bg p-5">
                  <span className="font-display text-[clamp(28px,3.4vw,52px)] leading-[0.9] font-bold uppercase">{p.title}</span>
                  <span className="shrink-0 text-xs uppercase tracking-[0.2em] opacity-70">{p.kicker}</span>
                </span>
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}

// C: four tall strips; the hovered strip opens up to show its picture and summary.
function StripsLayout({ open }: { open: (p: Project, el: HTMLElement) => void }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex h-[78vh] flex-col border-y border-fg md:flex-row">
      {projects.map((p, i) => {
        const on = hover === i;
        return (
          <button
            key={p.slug}
            data-project={p.slug}
            onClick={(e) => open(p, e.currentTarget)}
            onMouseEnter={() => setHover(i)}
            onFocus={() => setHover(i)}
            className={`relative flex min-h-0 min-w-0 overflow-hidden border-fg bg-bg text-left text-fg transition-[flex-grow] duration-500 ease-out not-first:border-t md:not-first:border-t-0 md:not-first:border-l ${
              on ? "tone-dark" : ""
            }`}
            style={{ flexGrow: on ? 4 : 1, flexBasis: 0 }}
          >
            <span
              className={`absolute top-6 left-5 font-display text-[clamp(28px,3vw,48px)] leading-none font-bold whitespace-nowrap uppercase transition-transform duration-500 md:origin-top-left ${
                on ? "" : "md:translate-y-[calc(78vh-3rem)] md:-rotate-90"
              }`}
            >
              {p.title}
            </span>
            <span
              className={`absolute inset-x-5 bottom-5 top-24 flex flex-col gap-4 transition-opacity duration-300 ${on ? "opacity-100 delay-200" : "opacity-0"}`}
            >
              <Art p={p} alt className="min-h-0 w-full flex-1" />
              <span className="flex items-end justify-between gap-6">
                <span className="max-w-md">{p.summary}</span>
                <span className="shrink-0 text-xs uppercase tracking-[0.2em]">Open →</span>
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

export default function ProjectsSection() {
  const [layout, setLayout] = useState<Layout>("list");
  const [active, setActive] = useState<{ project: Project; rect: DOMRect } | null>(null);
  const openedHere = useRef(false);

  const open = useCallback((p: Project, el: HTMLElement) => {
    openedHere.current = true;
    setActive({ project: p, rect: el.getBoundingClientRect() });
    if (location.hash !== `#${p.slug}`) location.hash = p.slug;
  }, []);

  const close = useCallback(() => {
    if (openedHere.current) {
      openedHere.current = false;
      history.back(); // removes the #project from history; hashchange closes the page
    } else {
      history.replaceState(null, "", location.pathname + location.search);
      setActive(null);
    }
  }, []);

  // Browser back/forward and direct links (#slug) open and close project pages.
  useEffect(() => {
    const sync = () => {
      const slug = location.hash.slice(1);
      const p = projects.find((x) => x.slug === slug);
      if (!p) return setActive(null);
      const el = document.querySelector<HTMLElement>(`[data-project="${slug}"]`);
      const rect = el?.getBoundingClientRect() ?? new DOMRect(innerWidth / 2 - 50, innerHeight / 2 - 50, 100, 100);
      setActive((a) => (a?.project.slug === slug ? a : { project: p, rect }));
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  return (
    <div className="mx-auto w-full max-w-[1280px] px-[clamp(20px,5vw,72px)] pt-[16vh] pb-24">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <h2 className="font-display text-[clamp(48px,8vw,120px)] leading-[0.85] font-bold uppercase">Projects</h2>
        {/* Temporary: switch layouts to compare them. */}
        <div className="flex items-center gap-1 border border-fg p-1 text-xs uppercase tracking-[0.15em]" role="group" aria-label="Layout">
          <span className="px-2 opacity-60">Layout</span>
          {LAYOUTS.map((l) => (
            <button
              key={l.id}
              onClick={() => setLayout(l.id)}
              aria-pressed={layout === l.id}
              className={`px-3 py-1.5 ${layout === l.id ? "bg-fg text-bg" : "hover:underline"}`}
            >
              {l.label}
            </button>
          ))}
        </div>
      </div>
      {layout === "list" && <ListLayout open={open} />}
      {layout === "tiles" && <TilesLayout open={open} />}
      {layout === "strips" && <StripsLayout open={open} />}
      {active && <ProjectDetail key={active.project.slug} project={active.project} from={active.rect} onClose={close} />}
    </div>
  );
}
