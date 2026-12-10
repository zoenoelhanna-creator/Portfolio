import { publications, researchIntro, researchTopics } from "@/content/research";
import Heading from "./Heading";

function Authors({ text }: { text: string }) {
  // Underlines anything wrapped in **double asterisks** (your name).
  return (
    <>
      {text.split(/(\*\*[^*]+\*\*)/).map((part, i) =>
        part.startsWith("**") ? (
          <span key={i} className="underline underline-offset-2">
            {part.slice(2, -2)}
          </span>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}

export default function Research() {
  return (
    <div className="flex flex-1 flex-col justify-center">
      <div className="grid gap-8 md:grid-cols-2 md:items-end">
        <Heading>Research</Heading>
        <div>
          <p className="text-lg">{researchIntro}</p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {researchTopics.map((t) => (
              <li key={t} className="bg-fg px-2 py-0.5 text-sm text-bg">
                {t}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <ol className="mt-12 border-t border-fg">
        {publications.map((p) => (
          <li
            key={p.title}
            className="grid gap-2 border-b border-fg px-2 py-5 transition-colors hover:bg-fg hover:text-bg md:grid-cols-[7rem_1fr_auto] md:gap-8"
          >
            <div className="font-mono text-xs uppercase">
              {p.year} · {p.type}
            </div>
            <div>
              <h3 className="text-xl font-semibold tracking-tight">{p.title}</h3>
              <p className="mt-1 text-sm opacity-75">
                <Authors text={p.authors} /> — <em>{p.venue}</em>
              </p>
              {p.summary && <p className="mt-2 max-w-2xl">{p.summary}</p>}
            </div>
            {p.links && (
              <div className="flex gap-4 font-mono text-xs md:flex-col md:gap-1 md:text-right">
                {p.links.map((l) => (
                  <a key={l.label} href={l.href} className="underline-offset-4 hover:underline">
                    {l.label} ↗
                  </a>
                ))}
              </div>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}
