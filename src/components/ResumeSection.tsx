import { resume, type ResumeItem } from "@/content/resume";

function Block({ title, children, last }: { title: string; children: React.ReactNode; last?: boolean }) {
  return (
    <div className={`grid gap-6 border-t border-fg py-8 md:grid-cols-[12rem_minmax(0,1fr)] ${last ? "border-b" : ""}`}>
      <h3 className="text-xs uppercase tracking-[0.25em] opacity-70">{title}</h3>
      <div>{children}</div>
    </div>
  );
}

function Items({ items }: { items: ResumeItem[] }) {
  return (
    <ol className="flex flex-col gap-8">
      {items.map((r) => (
        <li key={r.what} className="grid gap-1 md:grid-cols-[9rem_minmax(0,1fr)] md:gap-6">
          <span className="font-mono text-xs opacity-70 md:pt-2">{r.when}</span>
          <div>
            <span className="block font-display text-[clamp(24px,2.6vw,36px)] leading-[1] font-bold uppercase">{r.what}</span>
            <span className="mt-1 block text-sm opacity-70">{r.where}</span>
            <ul className="mt-3 flex max-w-3xl flex-col gap-1.5 text-sm leading-relaxed">
              {r.bullets.map((b) => (
                <li key={b} className="grid grid-cols-[1rem_minmax(0,1fr)]">
                  <span aria-hidden>–</span>
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>
        </li>
      ))}
    </ol>
  );
}

/** The résumé, merged into one page, with a download button once the PDF exists. */
export default function ResumeSection() {
  const ed = resume.education;
  return (
    <section data-nav="Resume" aria-label="Resume" className="tone-dark bg-bg text-fg">
      <div className="mx-auto w-full max-w-[1280px] px-[clamp(20px,5vw,72px)] pt-28 pb-24">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
          <h2 className="font-display text-[clamp(48px,8vw,120px)] leading-[0.85] font-bold uppercase">Resume</h2>
          {resume.pdf ? (
            <a href={resume.pdf} download="Zoe_Hanna_Resume.pdf" className="border border-fg px-5 py-3 text-sm uppercase tracking-[0.2em] hover:bg-fg hover:text-bg">
              Download PDF ↓
            </a>
          ) : (
            <span className="border border-fg/40 px-5 py-3 text-sm uppercase tracking-[0.2em] opacity-50">PDF coming soon</span>
          )}
        </div>

        <Block title="Education">
          <div className="grid gap-1 md:grid-cols-[9rem_minmax(0,1fr)] md:gap-6">
            <span className="font-mono text-xs opacity-70 md:pt-2">{ed.when}</span>
            <div>
              <span className="block font-display text-[clamp(24px,2.6vw,36px)] leading-[1] font-bold uppercase">{ed.school}</span>
              <span className="mt-1 block text-sm">{ed.degree}</span>
              <span className="block text-sm opacity-70">{ed.minor}</span>
              <span className="mt-3 block text-sm">{ed.notes.join(" · ")}</span>
              <p className="mt-3 max-w-3xl text-sm leading-relaxed opacity-70">Coursework: {ed.coursework.join(", ")}</p>
            </div>
          </div>
        </Block>
        <Block title="Research">
          <Items items={resume.research} />
        </Block>
        <Block title="Projects">
          <Items items={resume.projects} />
        </Block>
        <Block title="Leadership">
          <Items items={resume.leadership} />
        </Block>
        <Block title="Skills" last>
          <dl className="grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
            {resume.skills.map((s) => (
              <div key={s.group}>
                <dt className="font-display text-xl font-bold uppercase">{s.group}</dt>
                <dd className="mt-2 flex flex-col gap-1 text-sm opacity-80">
                  {s.items.map((i) => (
                    <span key={i}>{i}</span>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </Block>
      </div>
    </section>
  );
}
