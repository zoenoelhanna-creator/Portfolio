"use client";

import { dark } from "@/content/dark-images";
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { createPortal } from "react-dom";
import { projects, type Project } from "@/content/projects";
import ProjectArt from "./ProjectArt";

const MokaTour = dynamic(() => import("@/components/MokaTour"), { ssr: false });

const MS = 750;

/**
 * Full-screen project page. It opens like a portal: an inverted sheet grows out of
 * the project you clicked to fill the screen, and shrinks back into it on close.
 */
export default function ProjectDetail({
  project: p,
  from,
  onClose,
}: {
  project: Project;
  from: DOMRect;
  onClose: () => void;
}) {
  const [phase, setPhase] = useState<"start" | "open" | "closing">("start");
  const scroller = useRef<HTMLDivElement>(null);
  const reduce =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    const id = requestAnimationFrame(() =>
      requestAnimationFrame(() => setPhase("open")),
    );
    scroller.current?.focus();
    return () => cancelAnimationFrame(id);
  }, []);

  const closing = useRef(false);
  const close = () => {
    if (closing.current) return; // Esc and Back together must close only once
    closing.current = true;
    setPhase("closing");
    setTimeout(onClose, reduce ? 0 : MS);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // Shrinks back to wherever the project now sits on the page.
  const target =
    phase === "closing"
      ? (document
          .querySelector(`[data-project="${p.slug}"]`)
          ?.getBoundingClientRect() ?? from)
      : from;
  const inset = (r: DOMRect) =>
    `inset(${r.top}px ${innerWidth - r.right}px ${innerHeight - r.bottom}px ${r.left}px)`;
  const clip = phase === "open" ? "inset(0px 0px 0px 0px)" : inset(target);

  const i = projects.findIndex((x) => x.slug === p.slug);
  const next = projects[(i + 1) % projects.length];

  return createPortal(
    <div
      ref={scroller}
      tabIndex={-1}
      data-own-scroll={phase === "closing" ? undefined : ""}
      role="dialog"
      aria-modal="true"
      aria-label={p.title}
      className="tone-dark fixed inset-0 z-[60] overflow-y-auto overscroll-contain bg-bg font-sans text-fg outline-none"
      style={{
        clipPath: clip,
        transition: reduce
          ? "none"
          : `clip-path ${MS}ms cubic-bezier(0.77, 0, 0.18, 1)`,
        touchAction: "pan-y",
        pointerEvents: phase === "closing" ? "none" : undefined,
      }}
    >
      <button
        onClick={close}
        className="fixed top-5 left-[clamp(20px,5vw,72px)] z-10 text-sm text-white mix-blend-difference hover:underline"
      >
        ← Back
      </button>

      <header className="mx-auto max-w-[1280px] px-[clamp(20px,5vw,72px)] pt-24">
        <p className="text-xs uppercase tracking-[0.25em] opacity-70">
          {p.kicker}
          {p.year && ` · ${p.year}`}
        </p>
        <h1 className="mt-4 font-display text-[clamp(48px,8vw,140px)] leading-[0.85] font-bold uppercase">
          {p.title}
        </h1>
      </header>

      {/* Title first, then the main picture, whole and uncropped (never taller than the screen). */}
      <div className="mx-auto max-w-[1280px] px-[clamp(20px,5vw,72px)] pt-10">
        {p.tour === "moka" ? (
          <MokaTour />
        ) : p.heroImages ? (
          <div className="grid grid-cols-2 gap-3">
            {p.heroImages.map((src) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={src} src={dark(src)} alt="" className="block max-h-[calc(100dvh-7rem)] w-full object-cover" />
            ))}
          </div>
        ) : p.video ? (
          <figure>
            <video
              src={p.video}
              autoPlay
              loop
              muted
              playsInline
              aria-label={p.videoCaption}
              className="mx-auto block max-h-[calc(100dvh-9rem)] w-full bg-black object-contain"
            />
            {p.videoCaption && (
              <figcaption className="mt-2 text-sm opacity-70">
                {p.videoCaption}
              </figcaption>
            )}
          </figure>
        ) : (
          <div className="overflow-hidden">
            {p.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={dark(p.image)}
                alt=""
                className={`mx-auto block w-full ${
                  p.imageFit === "contain"
                    ? "max-h-[calc(100dvh-7rem)] object-contain"
                    : "aspect-[16/8] max-h-[calc(100dvh-7rem)] object-cover"
                }`}
              />
            ) : (
              <ProjectArt
                slug={p.slug}
                className="aspect-[16/8] max-h-[calc(100dvh-7rem)] w-full p-10"
              />
            )}
          </div>
        )}
      </div>

      <div className="mx-auto max-w-[1280px] px-[clamp(20px,5vw,72px)]">
        <p className="mt-6 text-xl leading-relaxed">{p.summary}</p>
      </div>

      <div className="mx-auto mt-14 max-w-[1280px] px-[clamp(20px,5vw,72px)]">
        <dl className="mt-10 grid gap-6 border-y border-fg py-6 sm:grid-cols-3">
          {p.facts.map((f) => (
            <div key={f.label}>
              <dt className="text-xs uppercase tracking-[0.2em] opacity-60">
                {f.label}
              </dt>
              <dd className="mt-1">{f.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      {p.highlight && (
        <section className="mt-16 border-y border-fg">
          <div className="mx-auto grid max-w-[1280px] gap-10 px-[clamp(20px,5vw,72px)] py-16 md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] md:items-center">
            <div>
              <h2 className="font-display text-[clamp(36px,5vw,72px)] leading-[0.9] font-bold uppercase">
                {p.highlight.heading}
              </h2>
              <p className="mt-6 max-w-xl text-lg leading-relaxed">
                {p.highlight.body}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {p.highlight.images.map((g) => (
                <figure key={g.src} className="group">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={dark(g.src)}
                    alt={g.caption}
                    className="aspect-[3/4] w-full object-cover"
                  />
                  <figcaption className="mt-2 text-sm opacity-70">
                    {g.caption}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      <article className="mx-auto max-w-[1280px] px-[clamp(20px,5vw,72px)] py-16">
        {p.sections.map((s, k) => (
          <section
            key={s.heading}
            className="grid gap-4 border-b border-fg/30 py-10 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:gap-16"
          >
            <h2 className="font-display text-3xl font-bold uppercase">
              <span className="mr-3 font-mono text-sm font-normal opacity-60">
                {String(k + 1).padStart(2, "0")}
              </span>
              {s.heading}
            </h2>
            <div>
              <p className="max-w-2xl text-lg leading-relaxed opacity-90">
                {s.body}
              </p>
              {s.videos?.map((v) => (
                <figure key={v.src} className="mt-8">
                  <video src={v.src} autoPlay loop muted playsInline aria-label={v.caption} className="block w-full bg-black" />
                  <figcaption className="mt-2 text-sm opacity-70">{v.caption}</figcaption>
                </figure>
              ))}
              {s.images && (
                <div
                  className={`mt-8 grid gap-4 ${s.images.length > 1 ? "sm:grid-cols-2" : ""}`}
                >
                  {s.images.map((g) => (
                    <figure key={g.src} className="group">
                      <a
                        href={dark(g.src)}
                        target="_blank"
                        rel="noopener"
                        className="block cursor-zoom-in overflow-hidden"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={dark(g.src)}
                          alt={g.caption}
                          loading="lazy"
                          className={`w-full object-contain ${
                            s.images!.length > 1
                              ? "aspect-[4/3]"
                              : "max-h-[70vh]"
                          }`}
                        />
                      </a>
                      <figcaption className="mt-2 text-sm opacity-70">
                        {g.caption}
                      </figcaption>
                    </figure>
                  ))}
                </div>
              )}
            </div>
          </section>
        ))}
        {p.gallery && (
          <div className="mt-16 grid gap-6 md:grid-cols-2">
            {p.gallery.map((g) => (
              <figure key={g.src} className="group">
                <div className="overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={dark(g.src)}
                    alt={g.caption}
                    loading="lazy"
                    className="aspect-[4/3] w-full object-contain"
                  />
                </div>
                <figcaption className="mt-2 text-sm opacity-70">
                  {g.caption}
                </figcaption>
              </figure>
            ))}
          </div>
        )}
      </article>

      <footer className="mx-auto flex max-w-[1280px] flex-wrap items-end justify-between gap-6 px-[clamp(20px,5vw,72px)] pb-20">
        <button onClick={close} className="text-sm hover:underline">
          ← Back to projects
        </button>
        <a href={`#${next.slug}`} className="text-right">
          <span className="block text-xs uppercase tracking-[0.2em] opacity-60">
            Next project
          </span>
          <span className="font-display text-[clamp(32px,5vw,72px)] leading-none font-bold uppercase hover:underline">
            {next.title} →
          </span>
        </a>
      </footer>
    </div>,
    document.body,
  );
}
