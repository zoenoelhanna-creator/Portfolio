import { site } from "@/content/site";
import ThemeToggle from "./ThemeToggle";

const items = [
  { href: "#about", label: "About" },
  { href: "#research", label: "Research" },
  { href: "#projects", label: "Projects" },
  { href: "#off-the-clock", label: "Off the clock" },
];

export default function Nav() {
  return (
    <header className="sticky top-0 z-20 border-b border-border bg-background/80 backdrop-blur">
      <nav className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-6 py-4">
        <a href="#top" className="font-display text-lg font-semibold">
          {site.name.split(" ")[0]}
          <span className="text-accent">.</span>
        </a>
        <div className="flex items-center gap-1 sm:gap-4">
          <ul className="hidden gap-5 text-sm text-muted sm:flex">
            {items.map((i) => (
              <li key={i.href}>
                <a href={i.href} className="transition-colors hover:text-foreground">
                  {i.label}
                </a>
              </li>
            ))}
          </ul>
          <ThemeToggle />
        </div>
      </nav>
    </header>
  );
}
