# Content guide — writing courses for the Academy

Academic content is typed TypeScript data (`src/content/schema.ts`), collected by `src/content/index.ts` and checked by
`src/content/validate.ts` (run `npx vitest run src/content`). Read the schema and the validator before writing.

## Non-negotiable
1. **Never fabricate.** No invented reference, author, statistic, date, rule number or finding. A number about the real
   world (a dimension, a rate, a year, a study result) may appear only if it is in `research/verified/*.json`, and the block
   must cite that record. If you want to say something and have no record for it: phrase it as coaching convention (C),
   interpretation (I) or hypothesis (H) without numbers — or leave it out.
2. **Every claim is typed** with an evidence class:
   R Regulation (must cite `rules: [...]` ids of kind "regulation" — league, edition and rule number are shown from the record) ·
   F Verified fact (cite `sources` or `rules`, e.g. `history.*` records) · E Scientific evidence (cite `sources`; the source's
   `accessLevel` must be "abstract" or "full-text", and you may only report what its `finding`/`measured` fields say) ·
   S Statistical association (same rule as E) · K Causal explanation (a mechanism; cite a source) · C Coaching convention ·
   I Interpretation · H Hypothesis · M Model (the Academy's own constructions and simulations).
   Geometry or arithmetic that follows from rule values is K with the rule records cited in `rules` and a source if one exists —
   if no source exists, type it M ("follows from the model/geometry") rather than inventing a citation.
3. **Rules are versioned.** Say which code you mean (NHL 2026-27 / IIHF 2026/27) whenever they differ; use the `diff.*` records.
   Read each record's `note` field: several commonly quoted values are NOT in the rule text (e.g. the NHL "75 ft" blue line,
   IIHF rink width is a range 26–30 m, the IIHF book has no match penalty, NHL text never says "six players a side").
4. **Honest about weak evidence.** Hockey folklore ("possession wins games", "the trap killed scoring") is taught as what it
   is: a convention or hypothesis, with what would be needed to test it.
5. Bibliographic-only sources may be mentioned as further reading in prose ("see also …" is not possible without a block —
   so simply don't cite them for findings; cite them only in C/I blocks where the work itself is the subject, e.g. a book).

## Voice
A university lecturer who respects the reader: precise, concrete, economical. No hype, no filler, no "in this lesson we will".
Explain *why*. Use Canadian/international spelling (centre, defence, defenceman, goaltender; "goalkeeper" when quoting rules).
The student is theoretically minded and does not skate: never rely on playing experience.
Metric first; rulebook units alongside when a rule states them.

## Shape of an open course
Folder `src/content/courses/<course-id>/` with `course.ts` (`export const course: Course`), `lessons.ts`
(`export const lessons: Lesson[]`), `tasks.ts` (`export const tasks: Task[]`). Concepts go in the Atlas file you own
(`src/content/atlas/<file>.ts`, `export const concepts: Concept[]`).

- **Lessons** (3–4 per course; ids `<course-id>.<n>-<slug>`): at least one `lecture`, one `seminar`, one `laboratory`.
  - *Lecture* (≈ 900–1,400 words in blocks): headings, prose, typed claims, figures, tables, and at least four embedded
    recall tasks spread through the text (active recall, not a quiz at the end).
  - *Seminar*: two or three `positions` blocks — a genuinely contested question with competing positions, each typed —
    followed by an open task that asks the student to argue a position in writing.
  - *Laboratory*: a `lab` block that sends the student into a laboratory with a concrete investigation (what to set up,
    what to vary, what to record), followed by an open task whose deliverable is produced there (`lab: '<destination>'`).
- **Tasks** (ids `<course-id>.<slug>`; 12–16 per course):
  - 7–9 automatically graded (`choice` / `short`; level 1; `explanation` says why the right answer is right),
    using formats `multiple-choice`, `short-answer`, `diagram-interpretation` (with a `figure`), `statistical-interpretation`.
  - 5–7 open, rubric-graded (`kind: 'open'`): `conceptual-explanation` (level 2), `tactical-scenario` /
    `diagram-interpretation` / `statistical-interpretation` (level 3), one laboratory artefact task (level 4, with `lab`),
    one `literature-critique` or `research-assignment` (level 5) where the sources allow, optionally one `oral-examination`
    (level 2–3: a sequence of spoken-style questions answered in writing).
  - Every open task: a rubric of 3–4 criteria (id, criterion, max points, `full`, `partial`) and `examinerNotes` — the points
    a strong answer makes, with the record ids that ground them. The Examiner grades from these, not from the lecture.
- **Examination**: `examTaskIds` — 8–10 tasks, cumulative, at least four formats, at least three rubric-graded.
- **Research**: `research: { question, brief, taskId? }` — an optional independent investigation that the course opens up.
- `outcomes`: 4–6 statements of what the student can do afterwards. `prerequisites`: course ids.

Inline markup in text: `**bold**`, `*italic*`, `` `code` ``, `[[concept-id]]` or `[[concept-id|shown text]]` (links into the
Atlas — link a concept on first use in each lesson).

## Figures
`{ kind: 'rink', diagram, standard? }` with diagram ∈ surface · zones · lines · faceoff · dimensions · crease · compare ·
offside · icing · positions · ice-geography. `{ kind: 'scenario', scenarioId, frame?, overlay? }` embeds a tactical library
scenario (overlay: none · control · lanes). Scenario ids: `forecheck-1-2-2`, `forecheck-2-1-2`, `pp-1-3-1`, `pp-2-1-2`,
`pk-box`, `pk-diamond`, `dzone-coverage`, `nz-trap-1-3-1`, `breakout-up`, `breakout-wheel`, `breakout-reverse`,
`ozone-cycle`, `rush-2on1`, `rush-3on2`, `entry-carry`, `entry-dump`, `transition-backcheck`.

## Laboratories you can send the student to (`lab` blocks and `lab` on tasks)
`lab-tactics` (params: `scenario=<id>`, `overlay=control|lanes`) · `lab-3d` (`scenario=<id>`) ·
`lab-goalie` (`view=shadow|angles|recovery|map`) · `lab-analytics` (`tool=season|shots|possession|xg|pull|data`) ·
`lab-biomechanics` (`model=flight|slide|reaction|turn|stick|impulse|skate`) · `lab-video` · `lab-drills`.
The Tactical Lab's overlays are the Academy's own geometric MODEL (time-to-intercept → space control; passing-lane margins):
always class M when you discuss what they show.

## Atlas plan — concept ids and the file that owns them
Write a `Concept` for every id your file owns (definition 1–3 sentences, `cls`, sources/rules where the class needs them,
`de` for the German equivalent — an established term where one exists and you are sure of it; otherwise the Academy’s own rendering with `deCoined: true`, 2–5 typed relations).
You may relate to and link any id in this plan, including those owned by other files.

- `atlas/rules.ts` (course `rules-and-rink`): rink, zones, blue-line, centre-line, goal-line, goal-crease,
  goalkeeper-restricted-area, face-off, face-off-spots, offside, delayed-offside, icing, hybrid-icing, minor-penalty,
  major-penalty, misconduct, penalty-shot, overtime, shootout, goal-scored, puck, international-ice, rulebook-edition,
  coachs-challenge
- `atlas/knowledge.ts` (course `hockey-knowledge`): evidence-classes, convention-vs-evidence, sample-size,
  regression-to-the-mean, correlation-and-causation, measurement-vs-model, selection-bias, relative-age-effect,
  source-criticism, reproducibility, uncertainty, base-rate
- `atlas/game.ts` (course `positions-and-structure`): centre, winger, defenceman, goaltender, shift, line-change,
  line-combinations, game-structure, strength-state, power-play, penalty-kill, possession, transition, slot, point,
  half-wall, net-front, handedness
- `atlas/statistics.ts` (course `first-statistics`): goals-and-assists, shot-on-goal, shot-attempt, corsi, fenwick,
  shooting-percentage, save-percentage, pdo, plus-minus, rate-statistics, time-on-ice, expected-goals, score-effects,
  zone-entry-data
- `atlas/principles.ts` (course `principles-of-play`): space, time-and-space, support, numerical-advantage, pressure,
  triangulation, width-and-depth, gap-control, angling, passing-lane, time-to-intercept, space-control, overload,
  odd-man-rush
- `atlas/forecheck.ts` (course `forechecking`): forecheck, forechecker-roles, forecheck-1-2-2, forecheck-2-1-2,
  neutral-zone-trap, left-wing-lock, breakout, breakout-up, breakout-over, breakout-wheel, breakout-reverse, rim, pinch,
  dump-and-chase, controlled-entry, backcheck

## Courses of the Foundation Term
| id | code | title | department | phase | prerequisites |
|---|---|---|---|---|---|
| rules-and-rink | HST 101 | Rules and the Rink | studies | 1 | — |
| hockey-knowledge | HST 110 | How Hockey Knowledge Is Established | studies | 1 | — |
| positions-and-structure | GIA 101 | Positions and Game Structure | intelligence | 1 | rules-and-rink |
| first-statistics | HAD 101 | First Statistics | analytics | 1 | hockey-knowledge |
| principles-of-play | TAC 301 | Principles of Play: Space, Time, Support, Numbers | tactics | 3 | rules-and-rink, positions-and-structure |
| forechecking | TAC 302 | Forechecking | tactics | 3 | principles-of-play |

## Before you report
`npx vitest run src/content` must show no issue that names your course, lessons, tasks or concepts (other authors are
writing in parallel: issues naming their ids are theirs — unknown-concept issues for ids owned by another file will resolve
when that file lands; say which remain). `npx tsc --noEmit` clean for your files. Do not run git. Work only in your course
folders and your Atlas files.
