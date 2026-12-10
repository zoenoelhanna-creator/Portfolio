"use client";

import { useState } from "react";
import { projects } from "@/content/projects";
import Section from "./Section";

export default function Projects() {
  const tags = ["All", ...Array.from(new Set(projects.flatMap((p) => p.tags)))];
  const [active, setActive] = useState("All");
  const shown = active === "All" ? projects : projects.filter((p) => p.tags.includes(active));

  return (
    <Section id="projects" eyebrow="03 · Projects" title="Things I've built">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter projects">
        {tags.map((t) => (
          <button
            key={t}
            onClick={() => setActive(t)}
            aria-pressed={active === t}
            className={`rounded-full border px-3 py-1 text-sm transition-colors ${
              active === t
                ? "border-foreground bg-foreground text-background"
                : "border-border hover:bg-accent-soft"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        {shown.map((p) => (
          <article
            key={p.title}
            className="rise group flex flex-col rounded-2xl border border-border bg-card p-6 transition-transform hover:-translate-y-1"
          >
            {p.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.image} alt="" className="mb-5 aspect-video w-full rounded-xl object-cover" />
            ) : (
              <div className="mb-5 flex aspect-video items-center justify-center rounded-xl bg-accent-soft text-5xl transition-transform group-hover:scale-[1.02]">
                {p.emoji ?? "✨"}
              </div>
            )}
            <div className="flex items-center gap-2">
              <h3 className="font-display text-xl font-semibold">{p.title}</h3>
              {p.featured && (
                <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-medium text-white">
                  Featured
                </span>
              )}
            </div>
            <p className="mt-2 flex-1 text-muted">{p.description}</p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {p.tags.map((t) => (
                <span key={t} className="font-mono text-xs text-muted">
                  #{t.toLowerCase()}
                </span>
              ))}
            </div>
            {p.links && (
              <div className="mt-4 flex gap-4 text-sm">
                {p.links.map((l) => (
                  <a key={l.label} href={l.href} className="font-medium text-accent hover:underline">
                    {l.label} ↗
                  </a>
                ))}
              </div>
            )}
          </article>
        ))}
      </div>
    </Section>
  );
}
