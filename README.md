# The Hockey Academy

**Institute for the Study of Ice Hockey.** A personal university for one student: ice hockey taught as a subject of
study — its rules, mechanics, tactics, numbers and history — with laboratories in which every idea can be tested, and an
academic record in which competency is derived from evidence, never awarded.

Everything runs on your own computer. No account, no telemetry, nothing uploaded.

## Run it

Requires Node 22.18 or newer.

```bash
npm install
npm start
```

Then open http://localhost:4780. `npm start` builds the site and starts the local record server.

| Command | What it does |
|---|---|
| `npm start` | Build, then serve the Academy and its records at port 4780 |
| `npm run dev` | Development server with live reload (same record API) |
| `npm test` | All tests (engines, content integrity, records, server) |
| `npm run typecheck` | TypeScript, strict |
| `npm run build` | Production build into `dist/` |

**Your records** (evidence, reviews, scenarios, drills, notes, analyses, video annotations) are plain JSON files, one per
document, in `data/` — readable, diffable, yours. The folder is ignored by git. Set `ACADEMY_DATA=/some/folder` to keep it
elsewhere. *Records & Settings* in the app exports and imports the whole archive as one file.

## Project status — Milestone 2 in progress (Milestone 1, “Foundation Term”, complete)

Open means usable end to end. In preparation means announced with a description and outcomes, and nothing else.

### Study

| | Status |
|---|---|
| **GIA 100** Your First Game | open — 4 lectures, seminar, a first game watched with the Game Log, examination |
| **GIA 110** Watching the Game: A Method of Observation | open — 3 lectures, seminar, a period coded twice, examination |
| **HST 105** The Hockey World Today | open — 4 lectures, seminar, your own league from the Almanac, examination |
| **HST 120** A History of the Game | open — 5 lectures, seminar, a decade documented from the records, examination |
| **HST 101** Rules and the Rink | open — 7 lessons, examination, research brief |
| **HST 110** How Hockey Knowledge Is Established | open — 5 lessons, examination, research brief |
| **GIA 101** Positions and Game Structure | open — 3 lessons, examination, research brief |
| **HAD 101** First Statistics | open — 4 lessons, examination, research brief |
| **HAD 201** Chance, Sample Size and Expected Goals | open — 5 lessons, examination, research brief |
| **SKB 201** Skating Mechanics I: Stride, Glide and Acceleration | open — 4 lectures, seminar, a sprint fitted in the Biomechanics Lab, examination |
| **SSP 201** Biomechanics I: Ice, Puck and Blade | open — 5 lessons, examination, research brief |
| **SKB 230** Goaltending I: The Geometry of the Save | open — 5 lessons, examination, research brief |
| **TAC 301** Principles of Play: Space, Time, Support, Numbers | open — 3 lessons, examination, research brief |
| **TAC 302** Forechecking | open — 3 lessons, examination, research brief |
| 49 further courses across eight phases, placed on a learning path of four levels (Spectator, Connoisseur, Analyst, Researcher) | in preparation (catalogue entries only) |

Each open course is taught in five modes: lecture (with recall questions inside the text), seminar (competing positions,
then written argument), laboratory (an investigation in one of the rooms below), examination (cumulative, mixed formats,
published rubrics) and research (an independent question). 282 tasks in eleven formats (including classification by evidence class); 165 Atlas concepts with typed relations,
each with a German equivalent — 111 established terms and 54 renderings of the Academy’s own, marked as such.

### Rooms

| Room | Status |
|---|---|
| Academy, Curriculum, Atlas, Research Library | open |
| **Almanac** — 106 leagues and competitions worldwide (85 active, 21 historical; 57 fully verified, 49 partly), with founding, end, trophy, team lists by season, sources and quotes; 58 team records (NHL, DEL, PWHL); a timeline | open |
| **Game Log** — companion for watching real games by level; counters, prompts, reports | open |
| Lecture Hall, Examination Office (spaced recall, written work, course examinations), Academic Transcript | open |
| Faculty Office (Advisor, Dean, Examiner, Research Supervisor) | open as rule-based workflows; **no AI backend connected** (see decisions) |
| **Tactical Rink Laboratory** — editor, keyframe animation, 17 library scenarios, space-control and lane overlays, 2D/3D, compare | open |
| 3D Hockey Laboratory — cameras, puck carrier’s view, slow motion, vectors, trails, compare | open |
| Goaltending Geometry — shadow, angles, recovery, map, shooter’s-eye 3D | open |
| Analytics Workbench — season simulator with known truth, shot maps, possession, expected goals with calibration, pulling the goalie, CSV import, reader for Stathletes Big Data Cup files with a zone-entry table | open |
| Biomechanics & Physics Laboratory — eight explicit models | open |
| Video Analysis Studio — local file only; markers, clips, tracking by hand, decisions, report | open |
| Drill Designer — board with cones and nets, drill sheet, Markdown export | open |
| Exhibition — gallery for a 16:9 television, 3840 × 2160 stills | open |
| Records & Settings — export, import, theme, rink standard | open |

### Not yet there

- AI Faculty: the Examiner works by copy-and-paste (the Academy writes the prompt and reads the graded reply back); nothing is
  sent anywhere by the application. A grade that arrives this way is filed and shown as “Examiner, pasted reply”. There is
  no live connection, by decision 1.
- Competency levels 4 and 5 require an Examiner’s grade, so they cannot be reached by self-assessment (by design).
- Real game data is never bundled (decision 4). The Workbench reads files the student downloads: any shot CSV with a column
  mapping, and the Stathletes Big Data Cup event files of 2021, 2024 and the 2022 Olympic file (the 2025/26 releases use
  camera coordinates and are not read). The data stays on the student's computer and is used under the Stathletes Public
  Data User Agreement. Rebound and rush flags are not in those files.
- Skaters move on smooth curves through the keyframes (stopping only where the drawing makes them stand or turn back).
  The curves are interpolation, not a model of skating: no acceleration limits, no edges, no crossovers.
- Women’s and para ice hockey are in the catalogue but have no open course yet.

### Founder decisions

1. No AI backend. The null adapter and the copy-and-paste Examiner stay.
2. A private repository is approved; nothing is pushed until the founder says so.
3. The Academy is written in English, with German equivalents in the Atlas and the glossary.
4. Real data sets (Big Data Cup, SportsDataverse) are downloaded by the student and never bundled.

## How knowledge is handled

- **Every claim is typed**: R Regulation · F Verified fact · E Scientific evidence · C Coaching convention ·
  S Statistical association · K Causal explanation · I Interpretation · H Hypothesis · M Model.
- **Nothing is cited that was not verified.** `research/verified/*.json` holds every rule value and every reference with the
  page it was read on and a quotation; `research/PROTOCOL.md` describes the method. A work that was only confirmed
  bibliographically is marked so and may not carry an evidence claim. A test enforces this (`src/content/validate.ts`).
  457 records: 300 rule, history and organisation facts (NHL 2026-27, IIHF 2026/27; history from the first rules of 1877 to today), 157 works. Ten are recorded as *not found* and are
  therefore unused — among them the friction and drag coefficients of a puck, which the physics models treat as adjustable
  assumptions.
- **Rink geometry is rulebook geometry.** Every dimension in `src/rink/rulebook.ts` is tied to a rule record; a test compares
  them. Values that the rule books state only on a diagram, or that the Academy derives, are flagged as such.
- **Models say that they are models.** The tactical overlays are a transparent time-to-intercept geometry with adjustable
  assumptions, not a measurement of play; the season simulator is synthetic and says so on every page.

## Layout

```
src/app         shell, routes, settings          src/content    courses, Atlas, schema, integrity rules, renderer
src/design      tokens, base styles, fonts       src/learning   evidence ledger, competency rules, spaced repetition
src/rink        rulebook values, geometry, <Rink> src/faculty    workflows behind one adapter (null by default)
src/three       3D stage                          src/records    record store (server, browser fallback, memory)
src/labs/*      one folder per laboratory: engine/ (pure, tested) and a thin UI
src/pages       institute and study rooms         server/        the local record server
research/       verification protocol and verified records
docs/           KIT.md (shared kit), CONTENT_GUIDE.md (how courses are written)
```

Engines are pure TypeScript with tests beside them; the interface calls them and never computes on its own.
