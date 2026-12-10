import { timeline } from "@/content/timeline";
import { site } from "@/content/site";

// The page you scroll down into after the last word.
export default function Timeline() {
  return (
    <div className="mx-auto w-full max-w-[1280px] px-[clamp(20px,5vw,72px)] pt-[18vh] pb-24">
      <ol className="border-t-2 border-fg">
        {timeline.map((e, i) => (
          <li
            key={i}
            className="grid gap-3 border-b border-fg py-8 md:grid-cols-[minmax(0,14rem)_minmax(0,1fr)_auto] md:items-baseline md:gap-10"
          >
            <span className="font-display text-[clamp(44px,6vw,88px)] leading-none font-bold">{e.year}</span>
            <div>
              <p className="text-xs tracking-[0.2em] uppercase opacity-60">{e.kind}</p>
              <h3 className="mt-1 text-2xl leading-tight font-medium">{e.title}</h3>
              {e.text && <p className="mt-2 max-w-2xl opacity-80">{e.text}</p>}
            </div>
            {e.link && (
              <a href={e.link.href} className="text-sm underline-offset-4 hover:underline">
                {e.link.label} ↗
              </a>
            )}
          </li>
        ))}
      </ol>
      <p className="mt-24 text-sm opacity-60">
        {site.email} · © {site.year} {site.name}
      </p>
    </div>
  );
}
