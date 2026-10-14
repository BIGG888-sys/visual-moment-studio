# About This App — Developer Handover

## What this app is

**Hydromechanical Engineering Visualizer** — a fictional, educational web app that
animates how hydraulic and water systems support airbase operations, built for
junior engineering trainees. It is a pure front-end visualization tool: no
accounts, no data storage, no backend.

Four views across four routes:

| Route | View |
| --- | --- |
| `/` | Compact capability picker — four direct simulation links |
| `/arresting` | Aircraft Arresting System — 5-stage animated simulation |
| `/firefighting` | Firefighting Water System — 5-stage animated simulation |
| `/other-systems` | Interactive conceptual Jet Fuel Network + introductory Hydraulic Doors |

## Hard product constraints (never break these)

1. **Fictional only.** Never show real airbase layouts, real equipment
   configurations, operating parameters, control sequences, vulnerabilities, or
   emergency procedures. All diagram labels use "FICTIONAL …" / "GENERIC …"
   wording, and the footer carries a fiction disclaimer. Keep it that way.
2. **Not an LMS.** No login, onboarding, progress tracking, scoring, badges,
   leaderboards, tutorials, quizzes or assessments. Keep the interface focused on
   simulations and engineering explanations.
3. **No backend.** No database, no server functions, no external API
   integrations, no env vars or secrets. Do not add any without an explicit
   product decision.
4. **No heavy rendering libraries.** Visualizations remain hand-written SVG animated
   via React state. The arresting aircraft uses an original shaded 3D mesh projected
   into SVG, with no WebGL dependency or external model downloads.

## Tech stack

- **TanStack Start v1** — full-stack React framework with SSR, file-based
  routing, deployed to a Cloudflare Workers (workerd) target via Nitro.
- **React 19 + TypeScript** — strict mode with `noUncheckedIndexedAccess`
  (array indexing returns `T | undefined`; use non-null assertions or guards).
- **Tailwind CSS v4** — configured entirely in `src/styles.css` via `@import`
  and `@theme`. There is **no** `tailwind.config.js`; do not create one.
- **shadcn-style setup** — aliases in `components.json` (`@/components`,
  `@/components/ui`, `@/lib`, `@/hooks`), lucide-react for icons.
- **@tanstack/react-query** — available via router context, though current
  pages are static and don't fetch.
- Package manager: **bun** (see `bunfig.toml`).

## Architecture rules

### Animation architecture (the most important rule)

Every animated visualization derives its frame state from
`src/hooks/useStageMachine.ts` — a `requestAnimationFrame`-driven state machine
exposing `stage`, `progress` (0–1 within the stage), `clock` (continuous
seconds), plus `start` / `toggle` / `reset` / `goTo`. **Never use CSS keyframes
for simulation motion.** This keeps every demo deterministic, pausable,
resettable, and reduced-motion friendly (the hook steps through stages as still
frames when `prefers-reduced-motion` is set). Helper exports: `lerp`, `ease`,
`pointOnPolyline` (for particles flowing along pipe polylines).

To add a stage to a simulation: add a duration to the `durations` array, render
the new stage's visuals from `stage`/`progress`, and add the matching entry to
the route's `STAGES` / explanation constants.

### Shared building blocks (`src/components/`)

- `SimControls.tsx` — Start/Pause/Reset buttons + clickable stage list.
- `ExplanationPanel.tsx` — stage name, "What is happening?", "Why does it
  matter?", concept chain, and clickable component detail.
- `VizFrame.tsx` — figure wrapper with title, caption, and the "Fictional
  training diagram" header; exports `Hotspot` (keyboard-accessible SVG group).

### Visualizations (`src/components/viz/`)

- `ArrestingViz.tsx` — viewBox 900×470; 5 stages (approach, landing,
  engagement, hydraulic energy absorption, controlled deceleration).
- `FirefightingViz.tsx` — viewBox 760×420; 5 stages (normal, fire indication,
  pump, water movement, suppression) with pipe-flow particles.
- `FuelNetworkViz.tsx` — viewBox 1020×420; interactive tank, centrifugal pump,
  filter, valve, pressure gauges, flow meter and generic receiver. Controls start
  or stop the pump, open or close the valve, change filter resistance and reset.
  `src/lib/fuelModel.ts` supplies dimensionless steady-state pressure/flow values;
  `useStageMachine` owns all flow and impeller animation. Keyboard-selectable
  equipment explains mechanics and fluid principles. Small screens scroll the
  diagram horizontally to preserve readable instruments.
- `HydraulicDoorViz.tsx` — viewBox 520×260; 3.2s door-open animation.
- The fuel network is an interactive steady-state teaching model; the door
  visualization remains an introductory animation.

Fuel model assumptions: constant tank level, filled pipes, an idealized
centrifugal pump curve, series pressure losses proportional to flow squared,
and a reference-pressure receiver. Values are dimensionless teaching indices,
not operating settings. Valve and pump changes solve a new steady state
immediately; gravity transfer, depletion, trapped pressure, surge, heat buildup
and water separation are omitted. A blocked valve shows pressure without
transfer; this does not prescribe an operating practice. General pump/head-loss
principles reference the [DOE fluid-flow handbook](https://www.energy.gov/ehss/articles/doe-hdbk-10123-92).

### Routing

File-based routes in `src/routes/`. `src/routeTree.gen.ts` is **generated** —
never edit it; it regenerates automatically. The root layout (header, nav,
footer, fonts, global head metadata) lives in `src/routes/__root.tsx` and must
keep its `<Outlet />`. Every content route defines its own `head()` with a
unique title/description.

### SSR / browser boundary

SSR runs on workerd, not Node. No browser-only imports at module scope in route
modules; read `window`/localStorage only in `useEffect` or behind hydration
guards. `process.env.*` is server-only; browser config uses
`import.meta.env.VITE_*`.

## Design system

All colors are semantic tokens in `src/styles.css` (dark oklch theme):
navy/charcoal background, **cyan = hydraulics, blue = water, amber = warnings,
green = fuel**. Never hardcode color utilities (`text-white`, `bg-[#…]`) in
components — use tokens so theming stays consistent. Fonts (loaded via `<link>`
in `__root.tsx`, never `@import`ed in CSS): **Space Grotesk** (display),
**IBM Plex Sans** (body), **IBM Plex Mono** (technical labels). Custom
utilities: `panel`, `label-caps`, `sim-control`, `sim-control-primary`. `prefers-reduced-motion` must be
respected everywhere.

## Development workflow

```sh
bun install
bun run dev      # Vite dev server
bun run build    # production build
bun run lint     # eslint
bun run format   # prettier
```

- `bunfig.toml` enforces a 24-hour minimum release age on new package versions
  (supply-chain guard). Don't disable it; bypasses require explicit approval.
- The repo is connected to Lovable: commits pushed to the connected branch sync
  back to the editor. Never force-push or rewrite published history.
- `src/server.ts` and `src/start.ts` contain the SSR error wrapper and CSRF
  middleware — preserve them when touching server config.

## What does not exist (don't go looking)

- No tests, no CI pipeline.
- No backend, server functions, API routes, database, or auth.
- No environment variables or secrets.
- No external API integrations of any kind.

## Known issues / next steps

- **Fire diagram overlap:** in `FirefightingViz.tsx` the building overlaps the
  ground band (the pipeline runs through the building region) — worth fixing.
- Extending a simulation = add a duration + stage visuals + explanation content
  (see "Animation architecture" above).

## F-16 arresting visualization

The arresting scene uses F16Aircraft.tsx: an original procedural 3D mesh with
rounded fuselage, bubble canopy, ventral intake, swept trapezoidal wings, one
vertical tail, stabilators and single exhaust. A fixed elevated three-quarter
projection and precomputed face shading preserve the SVG/SSR architecture.
General proportions reference the USAF F-16 fact sheet:
https://www.af.mil/About-Us/Fact-Sheets/Display/Article/104505/f-16-fighting-falcon/
The geometry is an approximation, not dimensionally verified CAD. Aircraft,
landing gear, hook contact, cable payout and hydraulic-brake rotor derive from the
same stage state. Existing controls and other simulations are preserved.

## Simulator-focused interface

Assessments and their question/answer state are removed. Simulation phase
selectors indicate only the active physical phase, never learned or completed
steps. Physical readings (including door opening position) remain visible.
The simulator takes the wider column; compact contextual explanations and an
optional engineering-principles disclosure sit beside it or below on mobile.
Navigation and equal-size home links open all four capabilities directly; fuel
and doors use anchors on the existing other-systems route. Shared control
utilities and the visualization frame keep typography, spacing and surfaces
consistent. No new routes or simulation-engine changes were introduced.
Wide diagrams scroll horizontally on small screens rather than shrinking
instrument and equipment labels below readable sizes.

Phone landscape mode: VizFrame uses useSimulationFullscreen to expand the
visible simulation to a viewport overlay on coarse-pointer devices in landscape
(viewport height at most 600px). Portrait restores the page. A tap on Fullscreen
requests native browser fullscreen where allowed; unsupported or rejected
requests retain the overlay. Exit and Escape restore page scrolling and focus.
On the combined fuel/doors route only the visible frame (or initial hash target)
expands. Arresting and firefighting playback controls are inside their frame so
they remain accessible in native fullscreen. No simulation state is remounted
or reset by changing view mode. Native fullscreen requires browser permission
and user activation; rotation alone does not guarantee hiding browser chrome.

## Conceptual arresting mechanism

ArrestingEquipment.tsx adds an in-place external/cutaway toggle to the existing
arresting scene. It illustrates a rotary hydraulic absorber, not a BAK-12
hydraulically actuated friction brake. No supplied reference images were
available; housing and internal vane geometry are deliberately schematic.
General rotary-hydraulic principles reference:
https://scama.se/aircraft-arresting-systems/energy-absorbers/

The two fixed cross-runway fairleads form a cable V as the hook advances.
Each reel payout equals its cable-leg length increase. A constant illustrative
reel radius links payout to rotation; top-tangent payout is clockwise and the
far-side bottom-tangent payout is counterclockwise. The near reel and brake
rotor use one angle and a schematic unfolded shaft connection. Fixed vanes
remain stationary. Fluid circulation indicators derive from rotor displacement,
not a separate clock, and stop with payout. Kinetic energy removed follows
1 - (relative speed)^2. Aircraft deceleration is prescribed, not a solved
rotary-brake torque/aircraft dynamics model. Cable elasticity, changing winding
radius, thermal capacity, brake control and actual stopping performance are
not modeled. No operational parameters are supplied. Existing pause, reset,
phase selection and reduced-motion behavior are preserved.
