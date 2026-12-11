import { tools } from "@/content/tools";

/** A strip of tool logos that drifts sideways forever. Two copies make the loop seamless. */
export default function ToolsMarquee() {
  const row = (hidden: boolean) => (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center gap-[clamp(48px,6vw,96px)] pr-[clamp(48px,6vw,96px)]">
      {tools.map((t) => (
        <li key={t.name} className="flex shrink-0 items-center gap-4">
          <svg viewBox={t.viewBox} className="h-[clamp(28px,3vw,40px)] w-auto" fill="currentColor" aria-hidden>
            {t.paths.map((d, i) => (
              <path key={i} d={d} />
            ))}
          </svg>
          <span className="font-sans text-[13px] tracking-[0.2em] uppercase">{t.name}</span>
        </li>
      ))}
    </ul>
  );
  return (
    <section
      aria-label="Tools I use"
      className="overflow-hidden pt-[14vh] [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]"
    >
      <div className="marquee flex w-max">
        {row(false)}
        {row(true)}
      </div>
    </section>
  );
}
