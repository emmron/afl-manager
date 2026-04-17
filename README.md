# AFL Manager Simulator

An AFL (Australian Rules Football) management simulator built with Vue 3 and Vite. Pick your club, manage your squad, simulate rounds, and chase the premiership cup.

## Local development

```sh
npm install
npm run dev
```

The dev server runs on http://localhost:3000 (Vite). Playwright e2e tests use the Vite default port at http://localhost:5173.

### Build

```sh
npm run build      # produces dist/
npm run preview    # serves dist/ locally
```

### Test

```sh
npm run test       # Playwright e2e
```

## Deploying to Vercel

This repo is preconfigured for Vercel via `vercel.json` (framework preset: Vite, output: `dist`).

### Option 1 — Deploy via the Vercel dashboard

1. Push this repo to GitHub (already in `emmron/afl-manager`).
2. In the Vercel dashboard, click **Add New → Project** and import the repo.
3. Vercel auto-detects the Vite framework. No env vars are required.
4. Click **Deploy**.

### Option 2 — Deploy from the CLI

```sh
npm install -g vercel
vercel         # preview deployment
vercel --prod  # production deployment
```

## What's included for deployment

- `vercel.json` — framework preset, SPA rewrites (with static-asset exclusions), immutable cache headers for hashed `/assets/*`, no-cache for `sw.js` and `manifest.json`, plus security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`).
- `public/sw.js` — service worker with navigation fallback to `offline.html`.
- `public/manifest.json` — PWA manifest.
- `vite.config.js` — builds to `dist/` with vendor chunking and Terser minification.
