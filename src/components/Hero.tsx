import { site } from "@/content/site";
import RotatingWord from "./RotatingWord";

export default function Hero() {
  return (
    <section id="top" className="py-24 sm:py-32">
      <p className="font-mono text-sm text-muted">👋 Hi, I&apos;m</p>
      <h1 className="mt-3 font-display text-5xl font-semibold tracking-tight sm:text-7xl">
        {site.name}
      </h1>
      <p className="mt-6 font-display text-2xl sm:text-3xl">
        I&apos;m a <RotatingWord words={site.roles} />
      </p>
      <p className="mt-6 max-w-xl text-lg text-muted">{site.tagline}</p>
      <div className="mt-10 flex flex-wrap gap-3">
        <a
          href="#projects"
          className="rounded-full bg-foreground px-5 py-2.5 text-sm font-medium text-background transition-opacity hover:opacity-85"
        >
          See my work
        </a>
        <a
          href={`mailto:${site.email}`}
          className="rounded-full border border-border px-5 py-2.5 text-sm font-medium transition-colors hover:bg-accent-soft"
        >
          Say hello
        </a>
      </div>
    </section>
  );
}
