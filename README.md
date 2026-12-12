# Frontend System Design Lab

A dark, responsive engineering workspace built with standalone Angular 22 and strict TypeScript. This repository currently contains an interactive dashboard prototype with a manifest-selected static question bank, locally saved written attempts, progressive hint UI, and an explicit solution reveal.

## Run locally

```bash
cd app
npm install
npm start -- --host 0.0.0.0
```

Production static build:

```bash
cd app
npm run build
```

The generated static site is in `app/dist/frontend-system-design-lab/`. It can be hosted on a static host. No application backend is used. `app/public/sw.js` installs a same-origin cache for the application shell and static assets; offline use is available after a successful first visit.

## Question content

The content lives in `app/public/assets/question-bank/`. The app loads the active season from `manifest.json`, validates its bank with the registered JSON Schema and Ajv before publishing question data, and checks unique IDs and manifest counts. This season has 20 distinct challenges across four domains. Each question carries requirements, constraints, four hints, a reasoned solution, trade-offs, evaluation criteria, follow-ups, and its own SVG flow illustration in `public/assets/question-bank/diagrams/`. The solution reveal also renders a lazily loaded, keyboard-operable D3 architecture flow; select a node for a stage insight. To add an official season, add its static JSON and register it in the manifest.

## Current implementation boundary

This remains a staged prototype—not every item in the original platform brief is complete. Sidebar pages now open distinct views for overview, question bank, season library, domain collections, bookmarks, progress, and a guided question-draft/export studio. Bookmarking, completion, and written attempts use browser-local storage. Still outstanding: the requested 100-question initial corpus, IndexedDB migrations, Monaco, safe code execution, a freeform architecture canvas, configurable simulations, complete imported-season management, and integration/E2E coverage. The answer diagram is an explanatory architecture model, not a measured simulation. Static answer assets are discoverable by users; reveal is a learning control, not confidentiality.

## Deploy to GitHub Pages

The repository includes `.github/workflows/pages.yml`. Pull requests build, validate the question-bank JSON, and run unit tests. A push to `main` runs those checks, builds the static Angular output, and deploys `app/dist/frontend-system-design-lab/browser` to GitHub Pages. The relative `<base href="./">` and relative static asset paths support the repository subpath used by project Pages sites.

One-time repository setup: in **Settings → Pages**, set the build/deployment source to **GitHub Actions**. After merging to `main`, monitor the **Actions** tab for the deployment URL. No backend, secrets, or runtime API configuration are required.

## Checks

```bash
cd app
npm run validate:content
npm test -- --watch=false
npm run build
```
