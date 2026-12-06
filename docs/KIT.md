# Shared kit — what every room of the Academy builds on

Read this before writing a laboratory or page. Do not re-implement what is here.

## Rules of the house
- **Integrity.** Never invent a reference, statistic, dataset or finding. Anything computed by an Academy model is labelled
  with `<ModelNote>` ("M · Model") and says what the model assumes. Measured numbers may only be quoted from
  `research/verified/*.json` (via `src/content/library.ts`), with the source shown. If you need a number that is not there,
  make it a user-adjustable parameter with a neutral default and say it is an assumption.
- **Separation.** An engine is pure TypeScript (`engine/*.ts` or `*.ts` without React/DOM), fully tested with vitest
  (`*.test.ts` next to it). The UI is thin and calls the engine. All computation runs in the browser, inspectable.
- **Look.** Editorial, precise, minimalist; no SaaS dashboards, no gamification, no emoji, no icons-for-decoration.
  Use the tokens and classes in `src/design/` — never hard-code colours (use `var(--ink)`, `var(--blue)`, `var(--red)` …).
  Both themes must work (`[data-theme='dark']`). Must work at phone width (360 px), desktop and a 16:9 television.
  Metric units by default, rulebook units alongside where a rule is involved.
- **Files.** Work only inside your own folder (given in your brief). Do not edit shared files (`src/ui`, `src/rink`,
  `src/three`, `src/design`, `src/records`, `src/learning`, `src/app`, `package.json`); if you need a change there, say so in
  your report. Do not run git commands. No new npm dependencies.
- **Checks before you report.** `npx vitest run <your folder>` green; `npx tsc --noEmit` shows no errors in your files
  (others may be mid-edit elsewhere: ignore errors outside your folder, but mention them).
  The app is served at http://localhost:4780 from `dist/` only after `npx vite build` — if you build, be aware others
  build too; prefer checking with your own dev server: `npx vite --port <your port> --strictPort` and Playwright
  (`require('playwright')`, `chromium.launch()`; already installed — do not install it). Look at your page at
  1440×900, 390×844 and 1920×1080, light and dark (`colorScheme` option), and fix what is visibly wrong.

## Design (`src/design/tokens.css`, `base.css`)
Fonts: `var(--font-display)` Archivo (condensed, headings/labels), `var(--font-text)` Source Serif 4 (reading),
`var(--font-mono)` IBM Plex Mono (codes, measurements). Useful classes: `.page`, `.page.wide`, `.lab` (stage + instrument
column grid), `.stage`, `.panel`, `.grid .grid-2/.grid-3/.grid-4`, `.row`, `.stack`, `.spread`, `.kicker`, `.label`, `.mono`,
`.muted`, `.faint`, `.small`, `.num`, `.tbl` (+ `td.n` numeric), `.tbl-wrap`, `.rule-top`, `.hair-top`, `.measure`, `.chart`.
Put lab-specific CSS in your own `*.css` file with a unique class prefix, imported by your page.

## UI (`src/ui/index.tsx`)
`PageHeader({code,title,lede})`, `Panel({title,actions,flush})`, `Button({variant:'primary'|'ghost'|'quiet',small,danger})`,
`LinkButton`, `Segmented({options,value,onChange,label})`, `Slider({label,value,min,max,step,unit,onChange,format,hint})`,
`Toggle`, `Select`, `Stat({label,value,unit,note})`, `Empty`, `Tag`, `LevelMeter`, `EvidenceChip({cls,detail})`,
`ModelNote`, `fmt.pct/n/date`. Evidence classes: R Regulation · F Verified fact · E Scientific evidence ·
C Coaching convention · S Statistical association · K Causal explanation · I Interpretation · H Hypothesis · M Model.

## Charts (`src/ui/chart.tsx`)
`ChartFrame({x:[min,max], y:[min,max], xLabel, yLabel, title, ariaLabel, children: ({x,y,w,h}) => …})` draws axes and grid;
children draw with the scales. Helpers: `linear`, `ticks`, `extent`, `linePath`. Series classes: `.series`, `.series.alt`,
`.series.ink`, `.dot`. No chart library.

## Rink (`src/rink/`)
- `getRink('NHL'|'IIHF')` → `RinkGeometry` in **metres, origin at centre ice, +x towards the right goal, +y down the
  drawing**. Fields: `halfLength, halfWidth, cornerRadius, goalLineX, blueLineX, goalWidth, goalHeight, goalDepth,
  creaseHalfWidth, creaseRadius, circleRadius, endSpot, neutralSpot, …`.
- Functions: `insideRink, clampToRink, halfWidthAt, zoneOf, teamZone, goalCentre, goalPosts, distanceToGoal,
  angleOffCentre, goalMouthAngle, faceoffSpots, creasePath, inCrease, trapezoidPoints, boardsPath, formatBoth,
  metresToFeet, dist, lerp, sub, add, mul, norm`.
- `<Rink standard view="full|left|right|left-zone|right-zone|neutral" vertical underlay={…} onPointerDown/Move/Up={(p,e)=>…}>`
  children are plain SVG in rink metres. `useRink()` inside gives `{g, toRink(clientX,clientY), vertical}`.
  `<RinkLabel x y size>` is upright text sized in metres. Thin strokes: `strokeWidth={1.5} vectorEffect="non-scaling-stroke"`.
- Rulebook values live in `src/rink/rulebook.ts`, each tied to a record in `research/verified/rules_facts.json`.

## 3D (`src/three/`)
`<StageView standard players puck arrows view onStage style>` (lazy-loads Three.js). `view`: `top | side | perspective |
broadcast | end-left | end-right`. `players: {id,x,y,team:'A'|'B',label?,goalie?,highlight?,facing?}[]`,
`arrows: {from,to,kind:'pass'|'skate'|'shot'|'vector',lift?,color?}[]`. `onStage(stage)` gives the `RinkStage`:
`stage.scene / camera / controls / custom` (a Group for your own objects) / `toWorld(p,h)` / `setView({position,target})` /
`invalidate()` (call after changing objects) / `onFrame(cb)` / `snapshot()`. Import THREE via
`const { THREE } = await import('../../three/stage.ts')` so Three.js stays out of the initial bundle.
World axes: x = rink x, z = rink y, y = up.

## Records (`src/records/store.ts`)
`useCollection<T>(name)` (live list), `records().save(name, doc)`, `records().remove(name, id)`, `records().get(name,id)`,
`newId(prefix)`, `downloadText(filename, text, mime)`. Documents need a string `id`. Collections available:
`evidence, reviews, progress, scenarios, drills, notes, video-projects, datasets, analyses, research, settings,
faculty-log, biomech, goalie`. Records are JSON files on disk (shared across devices); keep them small and readable;
never store video or large binaries.

## Learning (`src/learning/`)
`submitArtefact({collection,id,label,concepts,note})` in `src/learning/ledger.ts` files a laboratory artefact as evidence
(kind `lab-artefact`, self-assessed until an Examiner grades it). Use it for "Submit to transcript" actions in labs.
Concept ids come from the Atlas (`src/content/atlas/`); if unsure which ids exist, pass `[]`.

## Routes
Flat hash routes. Your page is the default export of your folder's `index.tsx`, already registered in
`src/app/destinations.ts`. Read parameters with `useRoute().params`, link with `href(name, params)` from
`src/app/router.ts` (e.g. a lesson links to `#lab-analytics?tool=xg`).
