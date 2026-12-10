import { site } from "@/content/site";

// The name letters are solid obstacles in the flow behind them (see VortexStreet.tsx).
export default function Hero() {
  return (
    <div className="flex flex-1 flex-col justify-end">
      <h1 className="text-[clamp(64px,15vw,240px)] leading-[0.82] font-semibold tracking-[-0.06em] text-white mix-blend-difference">
        {site.name.split(" ").map((w) => (
          <span key={w} data-obstacle className="block w-fit">
            {w}
          </span>
        ))}
      </h1>
      <div className="mt-10 border-t border-fg bg-bg pt-6">
        <p className="text-xl tracking-tight">{site.tagline}</p>
      </div>
    </div>
  );
}
