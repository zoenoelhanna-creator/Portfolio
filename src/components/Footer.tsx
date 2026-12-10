import { site } from "@/content/site";

export default function Footer() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-5xl flex-col gap-6 px-6 py-12 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-display text-3xl font-semibold">Let&apos;s talk.</p>
          <a href={`mailto:${site.email}`} className="mt-2 inline-block text-accent hover:underline">
            {site.email}
          </a>
        </div>
        <div className="flex flex-wrap gap-4 text-sm text-muted">
          {site.links.map((l) => (
            <a key={l.label} href={l.href} className="hover:text-foreground">
              {l.label}
            </a>
          ))}
          <span>© {site.year} {site.name}</span>
        </div>
      </div>
    </footer>
  );
}
