import { site } from "@/content/site";

export default function Contact() {
  return (
    <div className="flex flex-1 flex-col justify-end">
      <h2 className="text-[clamp(64px,14vw,220px)] leading-[0.85] font-semibold tracking-[-0.05em]">
        Let&apos;s talk.
      </h2>
      <a
        href={`mailto:${site.email}`}
        className="mt-8 inline-block w-fit text-[clamp(22px,3vw,40px)] underline underline-offset-8"
      >
        {site.email}
      </a>
      <div className="mt-12 flex flex-wrap justify-between gap-6 border-t border-fg pt-6 font-mono text-xs">
        <div className="flex flex-wrap gap-6">
          {site.links.map((l) => (
            <a key={l.label} href={l.href} className="underline-offset-4 hover:underline">
              {l.label} ↗
            </a>
          ))}
        </div>
        <span>
          © {site.year} {site.name}
        </span>
      </div>
    </div>
  );
}
