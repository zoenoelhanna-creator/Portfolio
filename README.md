# Portfolio

Personal portfolio built with Next.js (App Router), TypeScript, and Tailwind CSS.

## Run it

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # production build
```

## Edit your content

Everything you'll want to change is in `src/content/`:

| File | What it controls |
| --- | --- |
| `site.ts` | Name, tagline, rotating hero words, bio, email, social links |
| `research.ts` | Research intro, topic chips, publications (wrap your name in `**` to bold it) |
| `projects.ts` | Project cards, tags (tags become filter buttons), links, optional images |
| `personality.ts` | "Currently" board, flip-card fun facts, About-section stickers |

- **Colors:** change the CSS variables at the top of `src/app/globals.css` (light and dark).
- **Photo:** drop `me.jpg` into `public/` and swap the 🙂 placeholder in `src/components/About.tsx`.
- **CV:** put `cv.pdf` in `public/`.

## Deploy

Push to GitHub, then import the repo at vercel.com/new. No config needed.
