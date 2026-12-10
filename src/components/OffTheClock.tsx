"use client";

import { useState } from "react";
import { currently, funFacts } from "@/content/personality";
import Heading from "./Heading";

function Fact({ front, back, emoji }: { front: string; back: string; emoji: string }) {
  const [open, setOpen] = useState(false);
  return (
    <button
      onClick={() => setOpen((o) => !o)}
      aria-pressed={open}
      className={`flex min-h-36 flex-col justify-between border border-fg p-4 text-left transition-colors ${
        open ? "bg-fg text-bg" : "hover:bg-fg hover:text-bg"
      }`}
    >
      <span className="bw text-2xl">{emoji}</span>
      {open ? (
        <span className="rise text-lg leading-tight font-medium">{back}</span>
      ) : (
        <span>
          <span className="block text-lg leading-tight font-semibold">{front}</span>
          <span className="font-mono text-[11px] opacity-60">click to reveal</span>
        </span>
      )}
    </button>
  );
}

export default function OffTheClock() {
  return (
    <div className="flex flex-1 flex-col justify-center">
      <Heading>Off the clock</Heading>
      <div className="mt-12 grid gap-10 lg:grid-cols-[2fr_3fr]">
        <dl className="border-t border-fg">
          {currently.map((c) => (
            <div key={c.label} className="grid grid-cols-[8rem_1fr] gap-4 border-b border-fg py-3">
              <dt className="font-mono text-xs uppercase">{c.label}</dt>
              <dd className="font-medium">{c.value}</dd>
            </div>
          ))}
        </dl>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {funFacts.map((f) => (
            <Fact key={f.front} {...f} />
          ))}
        </div>
      </div>
    </div>
  );
}
