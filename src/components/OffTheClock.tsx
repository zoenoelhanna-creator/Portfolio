"use client";

import { useState } from "react";
import { currently, funFacts } from "@/content/personality";
import Section from "./Section";

function FlipCard({ front, back, emoji }: { front: string; back: string; emoji: string }) {
  const [flipped, setFlipped] = useState(false);
  return (
    <button
      className="flip h-40 w-full text-left"
      data-flipped={flipped}
      onClick={() => setFlipped((f) => !f)}
      aria-label={`${front}: ${flipped ? back : "tap to reveal"}`}
    >
      <div className="flip-inner relative h-full w-full">
        <div className="flip-face absolute inset-0 flex flex-col justify-between rounded-2xl border border-border bg-card p-5">
          <span className="text-3xl">{emoji}</span>
          <div>
            <p className="font-display text-lg font-semibold">{front}</p>
            <p className="font-mono text-xs text-muted">tap to reveal</p>
          </div>
        </div>
        <div className="flip-face flip-back absolute inset-0 flex items-center rounded-2xl bg-accent p-5 text-white">
          <p className="font-display text-lg font-medium">{back}</p>
        </div>
      </div>
    </button>
  );
}

export default function OffTheClock() {
  return (
    <Section id="off-the-clock" eyebrow="04 · Off the clock" title="The non-résumé stuff">
      <div className="grid gap-10 lg:grid-cols-[1fr_2fr]">
        <div className="rounded-2xl border border-border bg-card p-6">
          <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-muted">
            <span className="h-2 w-2 animate-pulse rounded-full bg-green-500" /> Currently
          </p>
          <dl className="mt-5 space-y-4">
            {currently.map((c) => (
              <div key={c.label}>
                <dt className="text-sm text-muted">{c.label}</dt>
                <dd className="font-medium">{c.value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {funFacts.map((f) => (
            <FlipCard key={f.front} {...f} />
          ))}
        </div>
      </div>
    </Section>
  );
}
