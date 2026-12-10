import { publications, researchIntro, researchTopics } from "@/content/research";
import Section from "./Section";

function Authors({ text }: { text: string }) {
  // Bolds anything wrapped in **double asterisks**.
  return (
    <>
      {text.split(/(\*\*[^*]+\*\*)/).map((part, i) =>
        part.startsWith("**") ? (
          <strong key={i} className="font-semibold text-foreground">
            {part.slice(2, -2)}
          </strong>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}

export default function Research() {
  return (
    <Section id="research" eyebrow="02 · Research" title="What I study">
      <p className="max-w-2xl text-lg leading-relaxed">{researchIntro}</p>
      <ul className="mt-6 flex flex-wrap gap-2">
        {researchTopics.map((t) => (
          <li key={t} className="rounded-full bg-accent-soft px-3 py-1 text-sm">
            {t}
          </li>
        ))}
      </ul>

      <ol className="mt-12 space-y-4">
        {publications.map((p) => (
          <li
            key={p.title}
            className="grid gap-2 rounded-2xl border border-border bg-card p-6 sm:grid-cols-[5rem_1fr]"
          >
            <div className="font-mono text-sm text-muted">
              {p.year}
              <div className="mt-1 text-xs uppercase tracking-wider text-accent">{p.type}</div>
            </div>
            <div>
              <h3 className="font-display text-xl font-semibold">{p.title}</h3>
              <p className="mt-1 text-sm text-muted">
                <Authors text={p.authors} />
              </p>
              <p className="mt-1 text-sm italic text-muted">{p.venue}</p>
              {p.summary && <p className="mt-3">{p.summary}</p>}
              {p.links && (
                <div className="mt-3 flex gap-3 text-sm">
                  {p.links.map((l) => (
                    <a key={l.label} href={l.href} className="font-medium text-accent hover:underline">
                      {l.label} ↗
                    </a>
                  ))}
                </div>
              )}
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}
