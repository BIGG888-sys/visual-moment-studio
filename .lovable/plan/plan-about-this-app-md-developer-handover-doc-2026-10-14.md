# Plan: about-this-app.md developer handover doc

Create a single `about-this-app.md` at the project root — a complete handover document so a new developer can continue building this app consistently. No code changes.

## Contents of the file

1. **What the app is** — Hydromechanical Engineering Visualizer: a fictional, educational visualization tool for junior engineering trainees. Four views (Aircraft Arresting, Firefighting Water, Jet Fuel Network, Hydraulic Doors) across four routes (`/`, `/arresting`, `/firefighting`, `/other-systems`).

2. **Hard product constraints** — the rules that must never be broken:
   - Fictional only: no real airbase layouts, equipment configs, operating parameters, control sequences, vulnerabilities, or emergency procedures. All labels say "FICTIONAL …" / "GENERIC …".
   - Not an LMS: no login, onboarding, progress tracking, scoring, badges, leaderboards, or tutorials. Knowledge checks are explicitly unscored and unrecorded.
   - No backend, no database, no external APIs, no 3D, no unnecessary libraries.

3. **Tech stack & dependencies** — TanStack Start v1 (SSR, file-based routing, Cloudflare/workerd target), React 19, TypeScript (strict, `noUncheckedIndexedAccess`), Tailwind CSS v4 via `src/styles.css` (no tailwind.config.js), shadcn-style component aliases, lucide-react icons. No runtime API integrations; fonts loaded from Google Fonts via `<link>` in `__root.tsx`.

4. **Architecture rules** —
   - Animation architecture: every animated visualization derives frame state from `src/hooks/useStageMachine.ts` (stage + progress + clock via rAF), never CSS keyframes — deterministic, pausable, resettable, reduced-motion friendly. Helpers: `lerp`, `ease`, `pointOnPolyline`.
   - Shared building blocks: `SimControls`, `ExplanationPanel`, `KnowledgeCheck`, `VizFrame`/`Hotspot`, and the four viz components with their SVG viewBox sizes.
   - Routing conventions (file-based routes, `routeTree.gen.ts` is generated, root layout in `__root.tsx`).
   - SSR/browser boundary rules (no browser-only imports at module scope, `process.env` server-only).

5. **Design system** — dark oklch theme tokens in `src/styles.css` (navy/charcoal background, cyan = hydraulics, blue = water, amber = warnings, green = fuel), Space Grotesk / IBM Plex Sans / IBM Plex Mono fonts, utilities (`grid-deck`, `panel`, `label-caps`), `prefers-reduced-motion` support. Never hardcode colors.

6. **Development workflow** — `bun install`, `bun run dev` / `build` / `lint` / `format`; bunfig.toml 24h minimum-release-age guard for new package versions; eslint + prettier; where build errors surface.

7. **What does not exist** — no tests, no backend/server functions, no env vars/secrets, no CI — so nobody goes looking for them.

8. **Known issues / next steps** — fire diagram building overlaps the ground band; pointers for extending (add a stage = add duration + stage content + explanation entry).

## Technical details

- One new file: `about-this-app.md` at the repo root. No other files touched.
- Written in Markdown, concise headings, aimed at a developer who has never seen the repo.
