import { resume } from "@/content/resume";

function Rows({ title, rows }: { title: string; rows: { when: string; what: string; where: string; note?: string }[] }) {
  return (
    <div className="grid gap-6 border-t border-fg py-8 md:grid-cols-[14rem_minmax(0,1fr)]">
      <h3 className="text-xs uppercase tracking-[0.25em] opacity-70">{title}</h3>
      <ol className="flex flex-col gap-6">
        {rows.map((r) => (
          <li key={r.what + r.when} className="grid gap-1 md:grid-cols-[9rem_minmax(0,1fr)] md:gap-6">
            <span className="font-mono text-xs opacity-70 md:pt-2">{r.when}</span>
            <span>
              <span className="block font-display text-[clamp(24px,2.6vw,36px)] leading-[1] font-bold uppercase">{r.what}</span>
              <span className="mt-1 block text-sm">
                {r.where}
                {r.note && <span className="opacity-60"> · {r.note}</span>}
              </span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Highlights from the résumé, with a download button once the PDF exists. */
export default function ResumeSection() {
  return (
    <section aria-label="Resume" className="tone-dark bg-bg text-fg">
      <div className="mx-auto w-full max-w-[1280px] px-[clamp(20px,5vw,72px)] pt-28 pb-24">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
          <h2 className="font-display text-[clamp(48px,8vw,120px)] leading-[0.85] font-bold uppercase">Resume</h2>
          {resume.pdf ? (
            <a href={resume.pdf} download className="border border-fg px-5 py-3 text-sm uppercase tracking-[0.2em] hover:bg-fg hover:text-bg">
              Download PDF ↓
            </a>
          ) : (
            <span className="border border-fg/40 px-5 py-3 text-sm uppercase tracking-[0.2em] opacity-50" title="Add public/resume.pdf">
              PDF coming soon
            </span>
          )}
        </div>
        <Rows title="Education" rows={resume.education} />
        <Rows title="Experience" rows={resume.experience} />
        <div className="grid gap-6 border-t border-b border-fg py-8 md:grid-cols-[14rem_minmax(0,1fr)]">
          <h3 className="text-xs uppercase tracking-[0.25em] opacity-70">Skills</h3>
          <dl className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {resume.skills.map((s) => (
              <div key={s.group}>
                <dt className="font-display text-xl font-bold uppercase">{s.group}</dt>
                <dd className="mt-2 text-sm leading-relaxed opacity-80">{s.items.join(" · ")}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
