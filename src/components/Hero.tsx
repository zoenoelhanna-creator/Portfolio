import { site } from "@/content/site";
import RotatingWord from "./RotatingWord";

export default function Hero() {
  return (
    <div className="flex flex-1 flex-col justify-end">
      <p className="font-mono text-xs uppercase">{site.location}</p>
      <h1 className="mt-4 text-[clamp(64px,15vw,240px)] leading-[0.82] font-semibold tracking-[-0.06em]">
        {site.name.split(" ").map((w) => (
          <span key={w} className="block">
            {w}
          </span>
        ))}
      </h1>
      <div className="mt-10 grid gap-6 border-t border-fg pt-6 md:grid-cols-2">
        <p className="text-2xl md:text-3xl">
          I&apos;m a <RotatingWord words={site.roles} />
        </p>
        <p className="max-w-md text-lg md:justify-self-end">{site.tagline}</p>
      </div>
    </div>
  );
}
