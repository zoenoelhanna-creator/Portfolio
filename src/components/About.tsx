import { site } from "@/content/site";
import { stickers } from "@/content/personality";
import Section from "./Section";

export default function About() {
  return (
    <Section id="about" eyebrow="01 · About" title="A little about me">
      <div className="grid gap-10 md:grid-cols-[2fr_1fr]">
        <div className="space-y-5 text-lg leading-relaxed">
          {site.bio.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
        <aside className="space-y-6">
          {/* Replace with <Image src="/me.jpg" ... /> once you add a photo to /public */}
          <div className="flex aspect-square items-center justify-center rounded-3xl border border-border bg-accent-soft text-7xl">
            🙂
          </div>
          <div className="flex flex-wrap gap-2">
            {stickers.map((s, i) => (
              <span
                key={s}
                className="rounded-full border border-border bg-card px-3 py-1 text-sm shadow-sm"
                style={{ transform: `rotate(${(i % 2 ? 1 : -1) * (2 + (i % 3))}deg)` }}
              >
                {s}
              </span>
            ))}
          </div>
        </aside>
      </div>
    </Section>
  );
}
