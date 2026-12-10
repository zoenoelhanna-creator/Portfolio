"use client";

import { useState } from "react";
import { projects } from "@/content/projects";
import Heading from "./Heading";

export default function Projects() {
  const tags = ["All", ...Array.from(new Set(projects.flatMap((p) => p.tags)))];
  const [active, setActive] = useState("All");
  const shown = active === "All" ? projects : projects.filter((p) => p.tags.includes(active));

  return (
    <div className="flex flex-1 flex-col justify-center">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <Heading>Projects</Heading>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter projects">
          {tags.map((t) => (
            <button
              key={t}
              onClick={() => setActive(t)}
              aria-pressed={active === t}
              className={`border border-fg px-3 py-1 font-mono text-xs transition-colors ${
                active === t ? "bg-fg text-bg" : "hover:bg-fg hover:text-bg"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <ul className="mt-12 border-t border-fg">
        {shown.map((p, i) => (
          <li
            key={p.title}
            className="rise group grid gap-2 border-b border-fg px-2 py-6 transition-colors hover:bg-fg hover:text-bg md:grid-cols-[4rem_2fr_3fr_auto] md:items-baseline md:gap-8"
          >
            <span className="font-mono text-xs">{String(i + 1).padStart(2, "0")}</span>
            <h3 className="text-[clamp(26px,3vw,40px)] leading-none font-semibold tracking-tight">
              {p.title}
              {p.featured && <sup className="ml-2 align-super font-mono text-[10px] font-normal">★ featured</sup>}
            </h3>
            <div>
              <p>{p.description}</p>
              <p className="mt-2 font-mono text-xs opacity-70">{p.tags.join(" / ")}</p>
            </div>
            {p.links && (
              <div className="flex gap-4 font-mono text-xs md:flex-col md:gap-1 md:text-right">
                {p.links.map((l) => (
                  <a key={l.label} href={l.href} className="underline-offset-4 hover:underline">
                    {l.label} ↗
                  </a>
                ))}
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
