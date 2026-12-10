import { site } from "@/content/site";
import RotatingWord from "./RotatingWord";

// The name letters are solid obstacles in the flow behind them (see VortexStreet.tsx).
export default function Hero() {
  return (
    <div className="flex flex-1 flex-col justify-end">
      <p className="w-fit bg-bg py-1 pr-2 font-mono text-xs uppercase">
        {site.location} ·{" "}
        <span className="[@media(pointer:coarse)]:hidden">move your cursor through the flow</span>
        <span className="hidden [@media(pointer:coarse)]:inline">drag through the flow</span>
      </p>
      <h1 className="mt-4 text-[clamp(64px,15vw,240px)] leading-[0.82] font-semibold tracking-[-0.06em] text-white mix-blend-difference">
        {site.name.split(" ").map((w) => (
          <span key={w} data-obstacle className="block w-fit">
            {w}
          </span>
        ))}
      </h1>
      <div className="mt-10 grid gap-6 border-t border-fg bg-bg pt-6 md:grid-cols-2">
        <p className="text-2xl md:text-3xl">
          I&apos;m a <RotatingWord words={site.roles} />
        </p>
        <p className="max-w-md text-lg md:justify-self-end">{site.tagline}</p>
      </div>
    </div>
  );
}
