"use client";

import { useState } from "react";
import { site } from "@/content/site";

/**
 * Contact form. It posts to site.formEndpoint (a Formspree-style URL) once one is
 * set; until then it explains that it isn't connected yet instead of failing quietly.
 */
export default function ContactSection() {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error" | "offline">("idle");

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!site.formEndpoint) {
      // No form service yet: hand the message to the visitor's own email app.
      const f = new FormData(e.currentTarget);
      const subject = `Portfolio message from ${f.get("name")}`;
      const body = `${f.get("message")}\n\n${f.get("name")} (${f.get("email")})`;
      window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      return setState("offline");
    }
    setState("sending");
    try {
      const res = await fetch(site.formEndpoint, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: new FormData(e.currentTarget),
      });
      setState(res.ok ? "sent" : "error");
    } catch {
      setState("error");
    }
  };

  const field =
    "w-full border-0 border-b border-fg bg-transparent px-0 py-3 text-lg text-fg outline-none placeholder:text-fg/40 focus:border-b-2";

  return (
    <section data-nav="Contact" aria-label="Contact" className="tone-light bg-bg text-fg">
      <div className="mx-auto grid w-full max-w-[1280px] gap-12 px-[clamp(20px,5vw,72px)] pt-28 pb-16 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <div>
          <h2 className="font-display text-[clamp(48px,8vw,120px)] leading-[0.85] font-bold uppercase">Contact</h2>
          <p className="mt-6 max-w-sm text-base opacity-70">Research, projects, or anything fluid. I&apos;ll get back to you.</p>
          <a href={`mailto:${site.email}`} className="mt-4 inline-block text-base underline underline-offset-4 hover:opacity-70">
            {site.email}
          </a>
        </div>
        {state === "sent" ? (
          <p className="self-end font-display text-4xl font-bold uppercase">Thanks, message sent.</p>
        ) : (
          <form onSubmit={submit} className="flex flex-col gap-6">
            <label className="block">
              <span className="text-xs uppercase tracking-[0.25em] opacity-70">Name</span>
              <input name="name" required autoComplete="name" className={field} />
            </label>
            <label className="block">
              <span className="text-xs uppercase tracking-[0.25em] opacity-70">Email</span>
              <input name="email" type="email" required autoComplete="email" className={field} />
            </label>
            <label className="block">
              <span className="text-xs uppercase tracking-[0.25em] opacity-70">Message</span>
              <textarea name="message" required rows={4} className={`${field} resize-none`} />
            </label>
            <div className="flex flex-wrap items-center gap-6">
              <button
                type="submit"
                disabled={state === "sending"}
                className="bg-fg px-8 py-4 text-sm uppercase tracking-[0.25em] text-bg hover:opacity-80 disabled:opacity-50"
              >
                {state === "sending" ? "Sending…" : "Send →"}
              </button>
              {state === "offline" && <p className="text-sm opacity-70">Your email app should open with the message ready to send.</p>}
              {state === "error" && <p className="text-sm">Something went wrong. Please try again.</p>}
            </div>
          </form>
        )}
      </div>
      <footer className="mx-auto flex w-full max-w-[1280px] justify-between px-[clamp(20px,5vw,72px)] pb-8 text-xs uppercase tracking-[0.25em] opacity-60">
        <span>© {site.year} {site.name}</span>
      </footer>
    </section>
  );
}
