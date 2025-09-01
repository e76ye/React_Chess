# Deploy Guide (Vercel / Netlify)

This project is a Vite + React app. Build output directory: `dist/`.

## Local build
```bash
npm install
npm run build
npm run preview
```

If you need env vars, define `GEMINI_API_KEY` (used in `vite.config.ts`):
- On Vercel: Project Settings → Environment Variables → `GEMINI_API_KEY`
- On Netlify: Site Settings → Build & deploy → Environment

## Vercel
- **Option A — Import Git repo**: push this folder to GitHub and import on vercel.com.
  - Framework preset: **Vite**
  - Build command: `npm run build`
  - Output dir: `dist`
- **Option B — CLI**:
```bash
npm i -g vercel
vercel
vercel --prod
```

## Netlify
- **Option A — Drag & Drop**: after `npm run build`, drag the `dist/` folder into app.netlify.com → Sites.
- **Option B — Link Git**: choose repo, set build `npm run build`, publish `dist`.
- `_redirects` and `netlify.toml` ensure client‑side routing works.

---

Generated on 2025-09-01.