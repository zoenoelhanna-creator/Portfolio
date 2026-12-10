import { site } from "@/content/site";
import { stickers } from "@/content/personality";
import Heading from "./Heading";

export default function About() {
  const [lead, ...rest] = site.bio;
  return (
    <div className="flex flex-1 flex-col justify-center">
      <Heading>About</Heading>
      <div className="mt-12 grid gap-12 md:grid-cols-[3fr_2fr]">
        <div>
          <p className="text-[clamp(22px,2.6vw,34px)] leading-snug tracking-tight">{lead}</p>
          {rest.map((p, i) => (
            <p key={i} className="mt-6 max-w-2xl text-lg opacity-80">
              {p}
            </p>
          ))}
        </div>
        <div className="flex flex-col gap-6">
          {/* Swap for <img src="/me.jpg" className="aspect-[4/5] w-full object-cover grayscale" /> */}
          <div className="flex aspect-[4/5] max-h-[40vh] w-full items-end border border-fg p-4 font-mono text-xs">
            Your photo here
          </div>
          <ul className="flex flex-wrap gap-2">
            {stickers.map((s) => (
              <li key={s} className="bw rounded-full border border-fg px-3 py-1 text-sm">
                {s}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
