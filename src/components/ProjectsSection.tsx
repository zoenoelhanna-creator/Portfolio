"use client";

import { dark } from "@/content/dark-images";
import ToolsMarquee from "@/components/ToolsMarquee";
import { useCallback, useEffect, useRef, useState } from "react";
import { projects, type Project } from "@/content/projects";
import ProjectArt from "./ProjectArt";
import ProjectDetail from "./ProjectDetail";

function Art({ p, alt, className }: { p: Project; alt?: boolean; className?: string }) {
  if (alt && p.video)
    return <video src={p.video} autoPlay loop muted playsInline aria-hidden className={`${className} bg-black object-contain`} />;
  // The hovered tile turns black, so it shows the black-background versions.
  const src = alt ? dark(p.hoverImage ?? p.image) : p.image;
  if (src) {
    const fit = (alt ? p.hoverFit : (p.tileFit ?? p.imageFit)) === "contain" ? "object-contain" : "object-cover";
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt="" className={`${className} ${fit}`} />;
  }
  return <ProjectArt slug={p.slug} alt={alt} className={className} />;
}

// Tiles in two rows; the hovered tile grows, swaps to its second image and inverts.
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
                {/* Picture on top, label underneath, so the words never cover the image. */}
                <span className="relative block min-h-48 flex-1">
                  <Art p={p} alt={on} className="absolute inset-0 h-full w-full p-5 opacity-90" />
                </span>
                <span className="block border-t border-fg px-5 py-4">
                  <span className="block text-[11px] uppercase tracking-[0.2em] opacity-70">{p.kicker}</span>
                  <span className="mt-1 block truncate font-display text-[clamp(18px,1.7vw,26px)] leading-[1.05] font-bold uppercase">
                    {p.title}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}

export default function ProjectsSection() {
  const [active, setActive] = useState<{ project: Project; rect: DOMRect } | null>(null);
  const pushed = useRef(false); // we added a history entry for the open project
  const ignorePop = useRef(0);

  const open = useCallback((p: Project, el: HTMLElement) => {
    setActive({ project: p, rect: el.getBoundingClientRect() });
    try {
      history.pushState({ project: p.slug }, "", `#${p.slug}`);
      pushed.current = true;
    } catch {
      pushed.current = false; // some embeds block history; the page still works without it
    }
  }, []);

  // Close first, then tidy history. Closing never waits on the browser, so the
  // page can't get stuck if history is blocked or behaves differently in an embed.
  const close = useCallback(() => {
    setActive(null);
    if (pushed.current) {
      pushed.current = false;
      ignorePop.current = performance.now();
      try {
        history.back();
      } catch {}
    }
    // Make sure the #project is gone from the address even where history.back()
    // is blocked (as in some embeds), so a reload starts on the home screen.
    setTimeout(() => {
      if (projects.some((x) => `#${x.slug}` === location.hash)) {
        try {
          history.replaceState(null, "", location.pathname + location.search);
        } catch {}
      }
    }, 150);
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
    const onPop = () => {
      // Ignore the step back we just made ourselves in close().
      if (performance.now() - ignorePop.current < 400) return;
      pushed.current = false;
      sync();
    };
    // A reload always starts on the home screen; a fresh link to #project still opens it.
    const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    if (nav?.type === "reload" && location.hash) {
      try {
        history.replaceState(null, "", location.pathname + location.search);
      } catch {}
    }
    sync();
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  return (
    <div data-nav="Projects">
      <ToolsMarquee />
      <div className="mx-auto w-full max-w-[1280px] px-[clamp(20px,5vw,72px)] pt-[8vh] pb-24">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <h2 className="font-display text-[clamp(48px,8vw,120px)] leading-[0.85] font-bold uppercase">Projects</h2>
      </div>
      <TilesLayout open={open} />
      {active && <ProjectDetail key={active.project.slug} project={active.project} from={active.rect} onClose={close} />}
      </div>
    </div>
  );
}
