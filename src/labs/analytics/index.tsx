/** Hockey Analytics Workbench — a thin interface over the engines in ./engine. */
import { useMemo, useState, type ReactNode } from 'react';
import { href, useRoute } from '../../app/router.ts';
import { REFERENCES, shortCite } from '../../content/library.ts';
import { submitArtefact } from '../../learning/ledger.ts';
import { downloadText, newId, records, useCollection, type Doc } from '../../records/store.ts';
import { Rink } from '../../rink/Rink.tsx';
import { ChartFrame, linePath } from '../../ui/chart.tsx';
import { Button, Empty, ModelNote, PageHeader, Panel, Segmented, Select, Slider, Stat, Toggle, fmt } from '../../ui/index.tsx';
import './analytics.css';
import { eventsToCsv, importShots, parseCsv, suggestMapping, toCsv, FIELD_HELP, SHOT_FIELDS, type CsvTable, type ImportMessage, type ShotMapping } from './engine/csv.ts';
import { bdcShots, detectBdc, entryOutcomes, readBdc, type BdcRead } from './engine/bdc.ts';
import { METRIC_DEFS, gamesFromEvents, metricCounts, metricDef, standings, sumTallies, teamGameTallies, teamLine, type MetricKey, type TeamLine } from './engine/metrics.ts';
import { DEFAULT_PULL, bestThreshold, optimalPolicy, pullCurve, type PullConfig } from './engine/pull.ts';
import { Replicator, firstVsRestCurve, gamesToReach, sampleSizes, shrinkMetric, truthCurve, wilsonInterval, type BandPoint, type CurvePoint } from './engine/reliability.ts';
import { DEFAULT_PARAMS, describeGenerator, simulateSeason, type LeagueParams, type Season } from './engine/simulate.ts';
import type { Dataset, ShotEvent } from './engine/types.ts';
import { DEFAULT_FEATURES, FEATURE_LABELS, runXg, shotGeometry, teamXg, trueCoefficient, type FeatureSpec } from './engine/xg.ts';

const TOOLS = [['season', 'Season'], ['shots', 'Shots'], ['possession', 'Possession'], ['xg', 'xG'], ['pull', 'Pull'], ['data', 'Data']] as const;
type Tool = (typeof TOOLS)[number][0];
const pct = (v: number, d = 1) => (Number.isFinite(v) ? `${(v * 100).toFixed(d)}` : '–');
const Synth = ({ on }: { on: boolean }) => <div className="anx-synth">{on ? 'Simulated league — synthetic data' : 'Imported data — as supplied by the file'}</div>;

interface Ctx { data: Dataset; season: Season | null; reveal: boolean; setReveal: (v: boolean) => void }
interface DatasetDoc extends Doc { label: string; kind: 'simulated' | 'imported'; seed?: string; params?: LeagueParams; savedAt: string; standard?: 'NHL' | 'IIHF'; teams?: Dataset['teams']; events?: ShotEvent[]; rows?: number }
interface AnalysisDoc extends Doc { title: string; note: string; dataset: string; seed?: string; params?: LeagueParams; savedAt: string; submitted?: boolean }

export default function Page() {
  const route = useRoute();
  const tool = (TOOLS.find((t) => t[0] === route.params.tool)?.[0] ?? 'season') as Tool;
  const [draft, setDraft] = useState<LeagueParams>(DEFAULT_PARAMS);
  const [seedText, setSeedText] = useState(route.params.seed ?? '2026');
  const [applied, setApplied] = useState<{ params: LeagueParams; seed: string }>({ params: DEFAULT_PARAMS, seed: route.params.seed ?? '2026' });
  const [imported, setImported] = useState<Dataset | null>(null);
  const [reveal, setReveal] = useState(false);
  const season = useMemo(() => simulateSeason(applied.params, applied.seed), [applied]);
  const ctx: Ctx = { data: imported ?? season, season: imported ? null : season, reveal, setReveal };
  const simulate = (params = draft, seed = seedText) => { setImported(null); setDraft(params); setSeedText(seed); setApplied({ params, seed }); };

  return (
    <div className="page wide anx">
      <PageHeader code="L4 · Laboratory" title="Analytics Workbench"
        lede="Statistical inference on a league whose truth is known, because it is simulated from a seeded generator. Estimate first; then reveal the truth and see how far a sample can be trusted." />
      <nav className="anx-tabs" aria-label="Tools">
        {TOOLS.map(([id, label]) => <a key={id} href={href('lab-analytics', { tool: id })} aria-current={id === tool ? 'page' : undefined}>{label}</a>)}
      </nav>
      <div className="stack">
        {tool !== 'pull' ? (
          <ModelNote>
            {ctx.season
              ? <>Simulated league — synthetic data. Seed <b className="mono">{String(season.seed)}</b>, {season.teams.length} fictional teams, {season.params.gamesPerTeam} games each, 5v5 only (no special teams). No figure on this page describes a real league.</>
              : <>Imported dataset “{ctx.data.label}”: {ctx.data.events.length} shots. These are the file’s numbers, not the Academy’s; no truth column exists for real data. <a href={href('lab-analytics', { tool: 'season' })} onClick={() => setImported(null)}>Return to the simulated league</a>.</>}
          </ModelNote>
        ) : null}
        {tool === 'season' ? <SeasonTab ctx={ctx} draft={draft} setDraft={setDraft} seedText={seedText} setSeedText={setSeedText} simulate={simulate} /> : null}
        {tool === 'shots' ? <ShotsTab ctx={ctx} /> : null}
        {tool === 'possession' ? <PossessionTab ctx={ctx} /> : null}
        {tool === 'xg' ? <XgTab ctx={ctx} /> : null}
        {tool === 'pull' ? <PullTab /> : null}
        {tool === 'data' ? <DataTab ctx={ctx} setImported={setImported} simulate={simulate} /> : null}
        <Reading tool={tool} />
      </div>
    </div>
  );
}

/* ---------- season ---------- */
function SeasonTab({ ctx, draft, setDraft, seedText, setSeedText, simulate }: { ctx: Ctx; draft: LeagueParams; setDraft: (p: LeagueParams) => void; seedText: string; setSeedText: (s: string) => void; simulate: (p?: LeagueParams, s?: string) => void }) {
  const { data, season, reveal, setReveal } = ctx;
  const table = useMemo(() => standings(data.games, data.teams.length), [data]);
  const set = (k: keyof LeagueParams, v: number) => setDraft({ ...draft, [k]: v });
  const sd = (k: keyof LeagueParams, label: string) => <Slider label={label} value={draft[k] as number} min={0} max={0.3} step={0.01} onChange={(v) => set(k, v)} format={(v) => v.toFixed(2)} />;
  return (
    <div className="lab">
      <div className="stack">
        <Panel title="Standings" actions={season ? <Toggle label="Reveal true talent" checked={reveal} onChange={setReveal} /> : undefined} flush>
          <div className="tbl-wrap"><table className="tbl">
            <thead><tr><th>#</th><th>Team</th><th className="n">GP</th><th className="n">W</th><th className="n">L</th><th className="n">OTL</th><th className="n">PTS</th><th className="n">GF</th><th className="n">GA</th><th className="n">±</th>
              {reveal && season ? <><th className="n">true CF/60</th><th className="n">true CA/60</th><th className="n">quality</th><th className="n">finishing</th><th className="n">goaltending</th><th className="n">true GF%</th></> : null}</tr></thead>
            <tbody>{table.map((r) => (
              <tr key={r.team}><td className="n">{r.rank}</td><td>{data.teams[r.team].name} <span className="mono faint">{data.teams[r.team].code}</span></td>
                <td className="n">{r.gp}</td><td className="n">{r.w}</td><td className="n">{r.l}</td><td className="n">{r.otl + r.t}</td><td className="n"><b>{r.pts}</b></td><td className="n">{r.gf}</td><td className="n">{r.ga}</td><td className="n">{r.diff > 0 ? '+' : ''}{r.diff}</td>
                {reveal && season ? <><td className="n">{season.truth[r.team].cf60.toFixed(1)}</td><td className="n">{season.truth[r.team].ca60.toFixed(1)}</td>
                  <td className="n">{season.talents[r.team].quality.toFixed(3)}</td><td className="n">{season.talents[r.team].finishing.toFixed(3)}</td><td className="n">{season.talents[r.team].goaltending.toFixed(3)}</td><td className="n">{pct(season.truth[r.team].gfPct)}</td></> : null}
              </tr>))}</tbody>
          </table></div>
        </Panel>
        <Synth on={!!season} />
        <p className="small muted measure">Win 2 points, overtime loss 1, regulation loss 0; a game level after 60 minutes is decided by a fair coin. Talents are hidden by default: rank the teams from the evidence first, then reveal. Talents are log multipliers (0 = league average).</p>
        {season ? (
          <Panel fold title="How this league is generated">
            {describeGenerator(season.params, season.calibration).map((l) => (
              <div key={l.title} style={{ marginBottom: 12 }}><div className="label">{l.title}</div><div className="anx-eq">{l.formula}</div><div className="small muted">{l.note}</div></div>
            ))}
          </Panel>
        ) : null}
      </div>
      <Panel fold title="Assumptions of the league">
        <div className="stack">
          <div className="field"><label className="label" htmlFor="anx-seed">Seed</label><input id="anx-seed" type="text" value={seedText} onChange={(e) => setSeedText(e.target.value)} /><div className="hint">Same seed and parameters → the same season, on any device.</div></div>
          <Slider label="Teams" value={draft.teams} min={4} max={24} step={2} onChange={(v) => set('teams', v)} />
          <Slider label="Games per team" value={draft.gamesPerTeam} min={10} max={120} step={2} onChange={(v) => set('gamesPerTeam', v)} />
          <Slider label="Shot attempts per team per 60" value={draft.attemptsPer60} min={30} max={80} onChange={(v) => set('attemptsPer60', v)} />
          <Slider label="Goal probability of an unblocked attempt" value={draft.fenwickShooting} min={0.02} max={0.12} step={0.005} onChange={(v) => set('fenwickShooting', v)} format={(v) => fmt.pct(v, 1)} />
          <div className="label hair-top">Talent spreads (sd of log multiplier)</div>
          {sd('sdRateFor', 'Attempt rate for')}{sd('sdRateAgainst', 'Attempt rate against')}{sd('sdQuality', 'Shot quality')}{sd('sdFinishing', 'Finishing')}{sd('sdGoaltending', 'Goaltending')}
          <div className="row"><Button onClick={() => simulate()}>Simulate</Button><Button variant="ghost" onClick={() => simulate(draft, String(Math.floor(Math.random() * 1e6)))}>New seed</Button><Button variant="quiet" onClick={() => setDraft(DEFAULT_PARAMS)}>Defaults</Button></div>
          <p className="small faint">Defaults are neutral round assumptions, not values of the NHL or any real league.</p>
        </div>
      </Panel>
    </div>
  );
}

/* ---------- shots ---------- */
const BIN = 1.5;
function ShotsTab({ ctx, weight }: { ctx: Ctx; weight?: { index: ArrayLike<number>; value: ArrayLike<number> } }) {
  const { data } = ctx;
  const [team, setTeam] = useState('all'); const [result, setResult] = useState('all'); const [type, setType] = useState('all');
  const [mode, setMode] = useState<'heat' | 'dots'>(weight ? 'heat' : 'heat');
  const [hover, setHover] = useState<string>('Move over the rink, or tap it, for details.');
  const types = useMemo(() => [...new Set(data.events.map((e) => e.type))].sort(), [data]);
  const xgOf = useMemo(() => { if (!weight) return null; const m = new Map<ShotEvent, number>(); for (let k = 0; k < weight.index.length; k++) m.set(data.events[weight.index[k]], weight.value[k]); return m; }, [weight, data]);
  const shots = useMemo(() => data.events.filter((e) => (team === 'all' || e.team === Number(team)) && (result === 'all' || e.result === result) && (type === 'all' || e.type === type) && (!xgOf || xgOf.has(e))), [data, team, result, type, xgOf]);
  const bins = useMemo(() => {
    const m = new Map<string, { ix: number; iy: number; n: number; goals: number; xg: number }>();
    for (const e of shots) { const ix = Math.floor(e.x / BIN), iy = Math.floor(e.y / BIN), key = `${ix},${iy}`; let b = m.get(key); if (!b) { b = { ix, iy, n: 0, goals: 0, xg: 0 }; m.set(key, b); } b.n++; if (e.result === 'goal') b.goals++; if (xgOf) b.xg += xgOf.get(e) ?? 0; }
    return m;
  }, [shots, xgOf]);
  const val = (b: { n: number; xg: number }) => (weight ? (b.n >= 5 ? b.xg / b.n : 0) : b.n);
  const max = Math.max(1e-9, ...[...bins.values()].map(val));
  const dots = useMemo(() => { const step = Math.max(1, Math.ceil(shots.length / 3000)); return shots.filter((_, i) => i % step === 0); }, [shots]);
  const onMove = (p: { x: number; y: number }) => {
    if (mode === 'heat') { const b = bins.get(`${Math.floor(p.x / BIN)},${Math.floor(p.y / BIN)}`); setHover(b ? `Bin x ${(b.ix * BIN).toFixed(1)}–${((b.ix + 1) * BIN).toFixed(1)} m, y ${(b.iy * BIN).toFixed(1)}–${((b.iy + 1) * BIN).toFixed(1)} m: ${b.n} shots, ${b.goals} goals${weight && b.n ? `, mean xG ${(b.xg / b.n).toFixed(3)}` : ''}` : 'No shots in this bin.'); return; }
    let best: ShotEvent | null = null, bd = 1.5;
    for (const e of dots) { const d = Math.hypot(e.x - p.x, e.y - p.y); if (d < bd) { bd = d; best = e; } }
    if (best) { const g = shotGeometry(best, data.standard); setHover(`${data.teams[best.team].code} v ${data.teams[best.opp].code}, game ${best.game}, ${Math.floor(best.t / 60)}:${String(Math.floor(best.t % 60)).padStart(2, '0')} — ${best.type}${best.rebound ? ', rebound' : ''}${best.rush ? ', rush' : ''}, ${g.distance.toFixed(1)} m, ${g.angle.toFixed(0)}° → ${best.result}`); }
  };
  return (
    <Panel title={weight ? 'xG shot map (unblocked attempts)' : 'Shot map'}>
      <div className="row" style={{ marginBottom: 12, alignItems: 'flex-end' }}>
        <Select label="Team" value={team} onChange={setTeam} options={[{ value: 'all', label: 'All teams' }, ...data.teams.map((t) => ({ value: String(t.id), label: t.name }))]} />
        <Select label="Result" value={result} onChange={setResult} options={['all', 'goal', 'saved', 'missed', 'blocked'].map((v) => ({ value: v, label: v === 'all' ? 'All results' : v }))} />
        <Select label="Type" value={type} onChange={setType} options={[{ value: 'all', label: 'All types' }, ...types.map((v) => ({ value: v, label: v }))]} />
        <Segmented label="Display" value={mode} onChange={setMode} options={[{ value: 'heat', label: 'Heat map' }, { value: 'dots', label: 'Dots' }]} />
      </div>
      <div style={{ maxWidth: 760 }}>
        <Rink standard={data.standard} view="right" ariaLabel="Shot map, all shots normalised to attack the right goal" onPointerMove={onMove} onPointerDown={onMove}
          underlay={mode === 'heat' ? [...bins.values()].map((b) => <rect key={`${b.ix},${b.iy}`} className="anx-heat" x={b.ix * BIN} y={b.iy * BIN} width={BIN} height={BIN} fillOpacity={val(b) > 0 ? 0.08 + 0.87 * (val(b) / max) : 0} />) : undefined}>
          {mode === 'dots' ? dots.map((e, i) => <circle key={i} className={`anx-dot ${e.result === 'goal' ? 'anx-goal' : ''}`} cx={e.x} cy={e.y} r={e.result === 'goal' ? 0.28 : 0.18} />) : null}
        </Rink>
      </div>
      <div className="row" style={{ marginTop: 8 }}>
        {mode === 'heat' ? <span className="anx-legend">0<i />{weight ? `${max.toFixed(2)} mean xG per shot (bins with ≥ 5 shots)` : `${max.toFixed(0)} shots per ${BIN} m × ${BIN} m bin`}</span>
          : <span className="anx-legend">ink dot = attempt · red dot = goal · showing {dots.length} of {shots.length}{dots.length < shots.length ? ' (every k-th shot)' : ''}</span>}
      </div>
      <p className="small mono" aria-live="polite">{hover}</p>
      <Synth on={!!ctx.season} />
      <p className="small muted">{shots.length} shot attempts match the filters. All shots are drawn attacking the right-hand goal; coordinates in metres from centre ice.</p>
    </Panel>
  );
}

/* ---------- possession ---------- */
const COLS: [keyof TeamLine, string, (v: number) => string][] = [['gp', 'GP', String], ['cf', 'CF', String], ['ca', 'CA', String], ['cfPct', 'CF%', (v) => pct(v)], ['ffPct', 'FF%', (v) => pct(v)], ['sfPct', 'SF%', (v) => pct(v)], ['gf', 'GF', String], ['ga', 'GA', String], ['gfPct', 'GF%', (v) => pct(v)], ['shPct', 'Sh%', (v) => pct(v)], ['svPct', 'Sv%', (v) => pct(v)], ['pdo', 'PDO', (v) => v.toFixed(1)], ['cf60', 'CF/60', (v) => v.toFixed(1)], ['ca60', 'CA/60', (v) => v.toFixed(1)]];

function Curves({ title, a, b, bandA, bandB, la, lb, max }: { title: string; a: CurvePoint[]; b: CurvePoint[]; bandA?: BandPoint[]; bandB?: BandPoint[]; la: string; lb: string; max: number }) {
  const ok = (c: { n: number; v: number }[]) => c.filter((p) => Number.isFinite(p.v));
  return (
    <ChartFrame x={[0, max]} y={[-0.4, 1]} xLabel="games played n" yLabel="correlation r across teams" title={title} ariaLabel={title}>
      {({ x, y }) => {
        const line = (c: { n: number; v: number }[]) => linePath(ok(c).map((p) => ({ x: x(p.n), y: y(Math.max(-0.4, p.v)) })));
        const area = (bd: BandPoint[]) => { const v = bd.filter((p) => Number.isFinite(p.lo)); return v.length ? `${linePath(v.map((p) => ({ x: x(p.n), y: y(Math.max(-0.4, p.hi)) })))} ${linePath(v.slice().reverse().map((p) => ({ x: x(p.n), y: y(Math.max(-0.4, p.lo)) }))).replace('M', 'L')} Z` : ''; };
        const end = (c: { n: number; v: number }[]) => ok(c).at(-1);
        const mA = bandA?.map((p) => ({ n: p.n, v: p.mean })), mB = bandB?.map((p) => ({ n: p.n, v: p.mean }));
        const sA = a.map((p) => ({ n: p.n, v: p.r })), sB = b.map((p) => ({ n: p.n, v: p.r }));
        const eA = end(mA ?? sA), eB = end(mB ?? sB);
        return <>
          <line className="ref" x1={x(0)} x2={x(max)} y1={y(0)} y2={y(0)} />
          {bandA ? <path className="band" d={area(bandA)} /> : null}{bandB ? <path className="band ink" d={area(bandB)} /> : null}
          <path className={`series ${mA ? 'thin' : ''}`} d={line(sA)} /><path className={`series ink ${mB ? 'thin' : ''}`} d={line(sB)} />
          {mA ? <path className="series" d={line(mA)} /> : null}{mB ? <path className="series ink" d={line(mB)} /> : null}
          {eA ? <text className="lbl" x={x(eA.n) - 4} y={y(eA.v) - 7} textAnchor="end">{la}</text> : null}
          {eB ? <text className="lbl" x={x(eB.n) - 4} y={y(eB.v) + 14} textAnchor="end">{lb}</text> : null}
        </>;
      }}
    </ChartFrame>
  );
}

function PossessionTab({ ctx }: { ctx: Ctx }) {
  const { data, season, reveal } = ctx;
  const [sort, setSort] = useState<{ k: keyof TeamLine; dir: 1 | -1 }>({ k: 'cfPct', dir: -1 });
  const [mA, setMA] = useState<MetricKey>('cfPct'); const [mB, setMB] = useState<MetricKey>('gfPct');
  const [nGames, setNGames] = useState(20);
  const [rep, setRep] = useState<{ key: string; a: ReturnType<Replicator['result']>; b: ReturnType<Replicator['result']> } | null>(null);
  const tallies = useMemo(() => (season ? season.tallies : teamGameTallies(data.events, data.teams.length)), [data, season]);
  const lines = useMemo(() => tallies.map((g, i) => teamLine(i, sumTallies(g))).sort((p, q) => sort.dir * ((p[sort.k] as number) - (q[sort.k] as number))), [tallies, sort]);
  const G = Math.max(2, Math.min(...tallies.map((g) => g.length).filter((n) => n > 0), 400));
  const ns = useMemo(() => sampleSizes(G), [G]);
  const split = (k: MetricKey) => firstVsRestCurve(tallies, k, ns);
  const truth = (k: MetricKey) => (season ? truthCurve(tallies, k, season.truth.map((t) => t[k]), ns) : []);
  const repKey = `${season?.seed}|${JSON.stringify(season?.params)}|${mA}|${mB}`;
  const R = rep && rep.key === repKey ? rep : null;
  const replicate = () => {
    if (!season) return;
    const ra = new Replicator(mA, ns), rb = new Replicator(mB, ns);
    for (let i = 0; i < 30; i++) { const s = simulateSeason(season.params, `${season.seed}-replicate-${i}`, { events: false }); const lg = { tallies: s.tallies, truth: (k: MetricKey) => s.truth.map((t) => t[k]) }; ra.add(lg); rb.add(lg); }
    setRep({ key: repKey, a: ra.result(), b: rb.result() });
  };
  const la = metricDef(mA).label, lb = metricDef(mB).label;
  const n = Math.min(nGames, G);
  const after = tallies.map((g) => sumTallies(g, 0, n));
  const shr = shrinkMetric(mB, after);
  const opts = METRIC_DEFS.map((d) => ({ value: d.key, label: d.label }));
  const reach = (c: BandPoint[]) => gamesToReach(c, Math.SQRT1_2);
  return (
    <div className="stack">
      <Panel title="Team table" flush>
        <div className="tbl-wrap"><table className="tbl">
          <thead><tr><th>Team</th>{COLS.map(([k, l]) => <th key={k} className="n" aria-sort={sort.k === k ? (sort.dir === 1 ? 'ascending' : 'descending') : undefined}><button className="anx-th" onClick={() => setSort({ k, dir: sort.k === k ? (-sort.dir as 1 | -1) : -1 })}>{l}{sort.k === k ? (sort.dir === 1 ? ' ↑' : ' ↓') : ''}</button></th>)}</tr></thead>
          <tbody>{lines.map((l) => <tr key={l.team}><td>{data.teams[l.team].name}</td>{COLS.map(([k, , f]) => <td key={k} className="n">{f(l[k] as number)}</td>)}</tr>)}</tbody>
        </table></div>
      </Panel>
      <Synth on={!!season} />
      <Panel fold title="Definitions">
        <div className="grid grid-3">{METRIC_DEFS.map((d) => <div key={d.key}><div className="label">{d.label} · {d.name}</div><div className="anx-eq">{d.formula}</div><div className="small muted">{d.definition}</div></div>)}</div>
        <p className="small muted" style={{ marginTop: 12 }}>C = blocked + missed + saved + goals · F = missed + saved + goals · S = saved + goals. X/60 = X ÷ (games × 60 min) × 60.</p>
      </Panel>
      <Panel title="Reliability experiment: how many games before a statistic means something?" actions={season ? <Button small onClick={replicate}>Replicate 30 leagues</Button> : undefined}>
        <div className="row" style={{ marginBottom: 12 }}><Select label="Metric A (blue)" value={mA} onChange={setMA} options={opts} /><Select label="Metric B (ink)" value={mB} onChange={setMB} options={opts} /></div>
        <div className="grid grid-2">
          <div><Curves title="First n games v. the remaining games" a={split(mA)} b={split(mB)} bandA={R?.a.split} bandB={R?.b.split} la={la} lb={lb} max={G} /></div>
          {season ? <div><Curves title="After n games v. TRUE talent" a={truth(mA)} b={truth(mB)} bandA={R?.a.truth} bandB={R?.b.truth} la={la} lb={lb} max={G} /></div> : <Empty title="No truth for imported data">With real data only the split-sample curve exists; nothing can be compared with true talent.</Empty>}
        </div>
        <Synth on={!!season} />
        <div className="small measure" style={{ marginTop: 12 }}>
          {season ? (R
            ? <p><b>Reading.</b> Thin lines: this one season (16 teams make a noisy correlation). Bold lines: mean of 30 leagues simulated with the same assumptions; band: 10th–90th percentile. In this model {la} reaches r ≥ 0.71 with true talent (half the variance) after {reach(R.a.truth) ?? `more than ${G}`} games, {lb} after {reach(R.b.truth) ?? `more than ${G}`} games.</p>
            : <p><b>Reading.</b> One season of {data.teams.length} teams gives a jagged curve. Press “Replicate 30 leagues” to average over leagues drawn from the same assumptions.</p>) : null}
          <p>Which statistic stabilises first <b>in this simulated league is a property of the assumptions</b>: the spread of talent relative to per-game noise (reliability ≈ n ÷ (n + noise variance ÷ talent variance)). Set the attempt-rate spreads to 0 and the finishing and goaltending spreads high on the Season tab, and the order reverses. A test on a real league would need several real seasons of event data, split samples or out-of-sample prediction instead of a truth column, and controls for what this league lacks (score effects, special teams, schedule, roster change).</p>
        </div>
      </Panel>
      <Panel title={`Regression to the mean: ${lb} after n games`}>
        <Slider label="Games played n" value={n} min={2} max={G} onChange={setNGames} />
        {shr ? (() => {
          const iv = after.map((t) => { const c = metricCounts(mB, t)!; return wilsonInterval(c.k, c.n); });
          const order = iv.map((_, i) => i).sort((p, q) => iv[q].estimate - iv[p].estimate);
          const lo = Math.max(0, Math.min(...iv.map((v) => v.lo)) - 0.02), hi = Math.min(1, Math.max(...iv.map((v) => v.hi)) + 0.02);
          const tv = season && reveal ? season.truth.map((t) => t[mB]) : null;
          const cover = tv ? iv.filter((v, i) => v.lo <= tv[i] && tv[i] <= v.hi).length : null;
          return <div style={{ maxWidth: 680 }}>
            <ChartFrame x={[lo, hi]} y={[order.length, -1]} yTicks={[]} height={Math.max(220, order.length * 17 + 70)} margin={{ top: 22, right: 16, bottom: 40, left: 44 }} xFormat={(v) => pct(v, 0)} xLabel={`${lb} (%), 95 % Wilson interval`} title={`after ${n} games`} ariaLabel={`${lb} with intervals`}>
              {({ x, y }) => <>
                <line className="ref" x1={x(shr.mean)} x2={x(shr.mean)} y1={y(-1)} y2={y(order.length)} />
                {order.map((t, row) => <g key={t}>
                  <text x={-6} y={y(row) + 3} textAnchor="end">{data.teams[t].code}</text>
                  <line className="series ink" style={{ strokeWidth: 1 }} x1={x(iv[t].lo)} x2={x(iv[t].hi)} y1={y(row)} y2={y(row)} />
                  <circle className="dot ink" cx={x(iv[t].estimate)} cy={y(row)} r={3} />
                  <circle cx={x(shr.shrunk[t])} cy={y(row)} r={3} fill="none" stroke="var(--blue)" strokeWidth={1.5} />
                  {tv ? <line stroke="var(--red)" strokeWidth={2} x1={x(tv[t])} x2={x(tv[t])} y1={y(row) - 5} y2={y(row) + 5} /> : null}
                </g>)}
              </>}
            </ChartFrame>
            <p className="small muted measure">Filled dot: observed, with its 95 % interval. Open blue circle: shrunk towards the league mean (dashed) by B = talent variance ÷ (talent variance + sampling variance); here mean B = {(shr.weight.reduce((s, v) => s + v, 0) / shr.weight.length).toFixed(2)}.
              {tv ? ` Red tick: true talent; ${cover} of ${iv.length} intervals cover it.` : season ? ' Reveal true talent (Season tab) to see whether the intervals cover it.' : ''}</p>
          </div>;
        })() : <p className="small muted">PDO is a sum of two proportions; choose a share or percentage as metric B for intervals and shrinkage.</p>}
        <Synth on={!!season} />
      </Panel>
    </div>
  );
}

/* ---------- xG ---------- */
function XgTab({ ctx }: { ctx: Ctx }) {
  const { data, season, reveal } = ctx;
  const [spec, setSpec] = useState<FeatureSpec>(DEFAULT_FEATURES);
  const [ridge, setRidge] = useState(0);
  const nGames = data.games.length;
  const [train, setTrain] = useState(0);
  const res = useMemo(() => { try { return runXg(data.events, data.standard, { ...spec, xpass: spec.xpass && !!season }, { ridge, seed: 1, trainGames: train > 0 ? train : undefined }); } catch (e) { return String((e as Error).message); } }, [data, spec, ridge, train, season]);
  if (typeof res === 'string') return <Empty title="The model could not be fitted">{res}</Empty>;
  const teams = teamXg(data.events, res.index, res.predicted, data.teams.length).sort((a, b) => b.xgfPct - a.xgfPct);
  const cal = res.calibrationTest; const cmax = Math.max(0.05, ...cal.map((b) => Math.max(b.meanPredicted, b.observed))) * 1.1;
  const row = (label: string, s: typeof res.train) => <tr key={label}><td>{label}</td><td className="n">{s.n}</td><td className="n">{s.goals}</td><td className="n">{s.logLoss.toFixed(4)}</td><td className="n">{s.brier.toFixed(4)}</td><td className="n">{Number.isFinite(s.auc) ? s.auc.toFixed(3) : '–'}</td></tr>;
  return (
    <div className="stack">
      <div className="lab">
        <div className="stack">
          <Panel fold title="Coefficients (fitted on training games)" flush>
            <div className="tbl-wrap"><table className="tbl">
              <thead><tr><th>Term</th><th className="n">β</th><th className="n">SE</th><th className="n">z</th><th className="n">odds ratio e^β</th>{reveal && season ? <th className="n">true β</th> : null}</tr></thead>
              <tbody>{res.fit.names.map((nm, k) => { const tb = season ? trueCoefficient(nm, season.params.truth, season.calibration.intercept) : undefined; return (
                <tr key={nm}><td>{nm}</td><td className="n">{res.fit.coef[k].toFixed(4)}</td><td className="n">{Number.isFinite(res.fit.se[k]) ? res.fit.se[k].toFixed(4) : 'aliased'}</td><td className="n">{Number.isFinite(res.fit.z[k]) ? res.fit.z[k].toFixed(1) : '–'}</td><td className="n">{k ? Math.exp(res.fit.coef[k]).toFixed(3) : '–'}</td>{reveal && season ? <td className="n">{tb === undefined ? '–' : tb.toFixed(4)}</td> : null}</tr>); })}</tbody>
            </table></div>
          </Panel>
          <p className="small muted measure">Model: P(goal | unblocked attempt) = 1 ÷ (1 + e^−(β0 + Σ βx)), fitted by IRLS{ridge > 0 ? ` with ridge λ = ${ridge} on standardised coefficients` : ''} ({res.fit.iterations} iterations{res.fit.converged ? '' : ', not converged'}). Odds ratio: one more unit of the feature multiplies the odds of a goal by e^β — e.g. e^β = 0.90 for distance means each extra metre cuts the odds by 10 %. Blocked attempts are excluded.{season && !reveal ? ' Reveal true talent (Season tab) to compare with the generator’s β.' : ''}</p>
          <Panel title="Scores" flush>
            <div className="tbl-wrap"><table className="tbl"><thead><tr><th>Probabilities</th><th className="n">shots</th><th className="n">goals</th><th className="n">log loss</th><th className="n">Brier</th><th className="n">AUC</th></tr></thead>
              <tbody>{row(`Model · train (${res.trainGames.length} games)`, res.train)}{row(`Model · test (${res.testGames.length} games)`, res.test)}{row('Constant rate · test', res.baselineTest)}{res.truth ? row('TRUE generating function · test', res.truth.test) : null}</tbody></table></div>
          </Panel>
          <p className="small muted measure">Split by game, seeded. Lower log loss and Brier are better; AUC 0.5 is no discrimination. A training score much better than the test score is overfitting: try “Location cells” with 10 training games, then add ridge.
            {res.truth ? ` Because the truth is known: on test shots the fitted probability differs from the true one by RMSE ${res.truth.rmse.toFixed(4)} (mean absolute ${res.truth.mae.toFixed(4)}, r = ${res.truth.correlation.toFixed(3)}). No model can be expected to beat the true function’s log loss.` : ''}</p>
        </div>
        <Panel title="Model">
          <div className="stack">
            {(Object.keys(FEATURE_LABELS) as (keyof FeatureSpec)[]).filter((k) => k !== 'xpass' || season).map((k) => <Toggle key={k} checked={spec[k]} onChange={(v) => setSpec({ ...spec, [k]: v })} label={<span>{FEATURE_LABELS[k].label} <span className="faint small">— {FEATURE_LABELS[k].note}</span></span>} />)}
            <Slider label="Ridge penalty λ" value={ridge} min={0} max={200} step={5} onChange={setRidge} />
            <Slider label="Training games" value={train || res.trainGames.length} min={Math.min(5, nGames)} max={Math.max(5, Math.round(nGames * 0.75))} onChange={setTrain} hint="Fewer games → noisier coefficients, wider gap between train and test." />
          </div>
        </Panel>
      </div>
      <div className="grid grid-2">
        <Panel title="Calibration on test games">
          <ChartFrame x={[0, cmax]} y={[0, cmax]} xLabel="mean predicted probability" yLabel="observed goal rate" ariaLabel="Calibration plot" xFormat={(v) => v.toFixed(2)} yFormat={(v) => v.toFixed(2)}>
            {({ x, y }) => <><line className="ref" x1={x(0)} y1={y(0)} x2={x(cmax)} y2={y(cmax)} />
              {cal.map((b, i) => <g key={i}><circle className="dot" cx={x(b.meanPredicted)} cy={y(b.observed)} r={4} stroke="var(--plane)" strokeWidth={1.5}><title>{`predicted ${b.meanPredicted.toFixed(3)}, observed ${b.observed.toFixed(3)}, n = ${b.n}, goals = ${b.goals}`}</title></circle>{i === 0 || i === cal.length - 1 ? <text className="lbl" x={x(b.meanPredicted) + 7} y={y(b.observed) + 12}>n = {b.n}</text> : null}</g>)}</>}
          </ChartFrame>
          <Synth on={!!season} />
          <div className="tbl-wrap"><table className="tbl"><thead><tr><th className="n">bin</th><th className="n">n</th><th className="n">predicted</th><th className="n">observed</th></tr></thead><tbody>{cal.map((b, i) => <tr key={i}><td className="n">{i + 1}</td><td className="n">{b.n}</td><td className="n">{b.meanPredicted.toFixed(3)}</td><td className="n">{b.observed.toFixed(3)}</td></tr>)}</tbody></table></div>
          <p className="small muted">Ten bins of equal count; dashed diagonal = perfect calibration.</p>
        </Panel>
        <Panel title="Team xG (all games)" flush>
          <div className="tbl-wrap"><table className="tbl"><thead><tr><th>Team</th><th className="n">GF</th><th className="n">xGF</th><th className="n">GF − xGF</th><th className="n">GA</th><th className="n">xGA</th><th className="n">xGF%</th></tr></thead>
            <tbody>{teams.map((t) => <tr key={t.team}><td>{data.teams[t.team].name}</td><td className="n">{t.gf}</td><td className="n">{t.xgf.toFixed(1)}</td><td className="n">{t.gfMinusXgf > 0 ? '+' : ''}{t.gfMinusXgf.toFixed(1)}</td><td className="n">{t.ga}</td><td className="n">{t.xga.toFixed(1)}</td><td className="n">{pct(t.xgfPct)}</td></tr>)}</tbody></table></div>
        </Panel>
      </div>
      <ShotsTab ctx={ctx} weight={{ index: res.index, value: res.predicted }} />
      <Panel fold title="What this model cannot know">
        <ul className="small measure anx-read">
          <li>Anything the event file does not record. {season ? 'This league has a hidden cross-slot pass before some shots: it changes the true probability, and the model only sees it if you switch on “Hidden pass”.' : ''}</li>
          <li>Who shoots and who is in goal. {season ? 'Team finishing and goaltending talent multiply the true probability; the model treats every shooter and goalkeeper alike, so GF − xGF mixes talent with luck.' : ''}</li>
          <li>Blocked attempts, and why a shot came from where it did: the model takes location as given.</li>
          <li>In real data additionally: screens, pre-shot movement, shooter and goalkeeper position, recording differences between arenas — none of which a simulated league can teach you the size of.</li>
        </ul>
      </Panel>
    </div>
  );
}

/* ---------- pull the goalie ---------- */
function PullTab() {
  const [r, setR] = useState(DEFAULT_PULL.rates); const [deficit, setDeficit] = useState<'1' | '2'>('1'); const [minutes, setMinutes] = useState(10); const [tie, setTie] = useState(1);
  const cfg: PullConfig = useMemo(() => ({ rates: r, deficit: Number(deficit), horizon: minutes * 60, tieValue: tie, dt: 1 }), [r, deficit, minutes, tie]);
  const { curve, best, opt } = useMemo(() => ({ curve: pullCurve(cfg, 10), best: bestThreshold(cfg), opt: optimalPolicy(cfg) }), [cfg]);
  const ymax = Math.max(0.05, ...curve.map((p) => p.value)) * 1.15;
  const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
  const rate = (k: keyof typeof r, label: string, max: number) => <Slider label={label} value={r[k]} min={0} max={max} step={0.1} unit="/60" onChange={(v) => setR({ ...r, [k]: v })} format={(v) => v.toFixed(1)} />;
  return (
    <div className="lab">
      <div className="stack">
        <ModelNote>A decision model, not a measurement. Goals arrive as Poisson processes at the rates you set; every rate is your assumption. Defaults are round illustrative numbers, not estimates of any league.</ModelNote>
        <Panel title={`P(${tie === 1 ? 'level or ahead' : 'value'} at the horn) by pull time — down ${deficit}, ${minutes} min left`}>
          <ChartFrame x={[0, cfg.horizon]} y={[0, ymax]} xTicks={curve.filter((_, i) => i % Math.max(1, Math.round(curve.length / 6)) === 0).map((p) => p.tau)} xFormat={mmss} yFormat={(v) => pct(v, 0)} xLabel="time remaining when the goalkeeper is pulled (min:s)" yLabel="probability (%)" ariaLabel="Probability by pull time">
            {({ x, y }) => <>
              <line className="ref" x1={x(0)} x2={x(cfg.horizon)} y1={y(best.never)} y2={y(best.never)} />
              <text className="lbl" x={x(cfg.horizon) - 4} y={y(best.never) + 13} textAnchor="end">never pull {pct(best.never)} %</text>
              <path className="series" d={linePath(curve.map((p) => ({ x: x(p.tau), y: y(p.value) })))} />
              <circle className="dot" cx={x(best.tau)} cy={y(best.value)} r={5} stroke="var(--plane)" strokeWidth={2} />
              <text className="lbl" x={Math.min(x(best.tau) + 8, x(cfg.horizon) - 120)} y={y(best.value) - 9}>best: pull at {mmss(best.tau)} → {pct(best.value)} %</text>
            </>}
          </ChartFrame>
          <div className="anx-synth">Model output — your assumed rates</div>
        </Panel>
        <div className="grid grid-4">
          <Stat label="Best single pull time" value={mmss(best.tau)} unit="left" note={best.tau === 0 ? 'never pull under these rates' : undefined} />
          <Stat label="At the optimum" value={pct(best.value)} unit="%" /><Stat label="Never pulling" value={pct(best.never)} unit="%" />
          <Stat label="Gain" value={`+${pct(best.gain, 2)}`} unit="pts" note={`State-dependent optimum: ${pct(opt.value)} % (pull at ${mmss(opt.pullAt[1])} when down 1${cfg.deficit > 1 ? `, ${mmss(opt.pullAt[2])} when down 2` : ''})`} />
        </div>
        <Panel fold title="Assumptions and omissions">
          <ul className="small measure anx-read">
            <li>Scoring is a Poisson process whose rate depends only on manpower (5v5, 6v5 / empty net), constant in time.</li>
            <li>Policy: pull once the clock reaches the chosen time and stay pulled while trailing; the goalkeeper returns when level.</li>
            <li>The model <b>ignores</b> icing, face-off location, zone and possession at the moment of the pull, stoppages, penalties, fatigue, and the opponent pulling its own goalkeeper.</li>
            <li>Solved by integrating dV/ds = a·[V(d+1) − V(d)] + b·[V(d−1) − V(d)] backwards from the horn in 1 s steps; checked in the tests against the Skellam closed form.</li>
          </ul>
          <Button small variant="ghost" onClick={() => downloadText('pull-curve.csv', toCsv(['pull_time_s', 'probability'], curve.map((p) => [p.tau, Number(p.value.toFixed(6))])), 'text/csv')}>Export curve CSV</Button>
        </Panel>
      </div>
      <Panel fold title="Your assumptions">
        <div className="stack">
          <Segmented label="Deficit" value={deficit} onChange={setDeficit} options={[{ value: '1', label: 'Down 1' }, { value: '2', label: 'Down 2' }]} />
          <Slider label="Time remaining" value={minutes} min={2} max={20} unit="min" onChange={setMinutes} />
          {rate('trail5', 'Trailing team, 5v5', 6)}{rate('lead5', 'Leading team, 5v5', 6)}{rate('trail6', 'Trailing team, 6v5', 12)}{rate('leadEN', 'Leading team, empty net', 40)}
          <Slider label="Value of being level at the horn" value={tie} min={0} max={1} step={0.25} onChange={setTie} hint="1 = “tie or lead”; 0.5 counts a tie as half a win." />
        </div>
      </Panel>
    </div>
  );
}

/* ---------- data ---------- */
function DataTab({ ctx, setImported, simulate }: { ctx: Ctx; setImported: (d: Dataset | null) => void; simulate: (p?: LeagueParams, s?: string) => void }) {
  const { data, season } = ctx;
  const saved = useCollection<DatasetDoc>('datasets'); const analyses = useCollection<AnalysisDoc>('analyses');
  const [page, setPage] = useState(0); const [text, setText] = useState(''); const [table, setTable] = useState<CsvTable | null>(null);
  const [map, setMap] = useState<ShotMapping>({}); const [units, setUnits] = useState<'m' | 'ft'>('m'); const [msgs, setMsgs] = useState<ImportMessage[]>([]);
  const [title, setTitle] = useState(''); const [note, setNote] = useState(''); const [status, setStatus] = useState('');
  const PER = 25, pages = Math.max(1, Math.ceil(data.events.length / PER));
  const rows = data.events.slice(page * PER, page * PER + PER);
  const [bdc, setBdc] = useState<BdcRead | null>(null);
  const read = (t: string) => { setText(t); const tb = parseCsv(t); setTable(tb.header.length ? tb : null); setMap(suggestMapping(tb.header)); setMsgs([]); setBdc(null); };
  const isBdc = table ? detectBdc(table.header) : null;
  const doBdc = () => {
    if (!table) return;
    const r = readBdc(table); const s = r.ok ? bdcShots(r) : null;
    setMsgs([...r.messages, ...(s?.messages ?? [])]); setBdc(r.ok ? r : null);
    if (s?.ok) { setImported({ kind: 'imported', label: `Big Data Cup · ${s.rowsKept} shots`, standard: 'NHL', teams: s.teams, events: s.events, games: gamesFromEvents(s.events) }); setPage(0); }
  };
  const doImport = () => { if (!table) return; const r = importShots(table, map, { units, standard: 'NHL', mirror: true }); setMsgs(r.messages); if (r.ok) { setImported({ kind: 'imported', label: `Imported file · ${r.rowsKept} shots`, standard: 'NHL', teams: r.teams, events: r.events, games: gamesFromEvents(r.events) }); setPage(0); } };
  const saveDataset = async () => {
    const base = { id: newId('ds'), label: data.label, savedAt: new Date().toISOString() };
    if (season) { await records().save<DatasetDoc>('datasets', { ...base, kind: 'simulated', seed: String(season.seed), params: season.params }); setStatus('Saved as seed + parameters (the events are regenerated on load).'); }
    else if (data.events.length <= 2000) { await records().save<DatasetDoc>('datasets', { ...base, kind: 'imported', standard: data.standard, teams: data.teams, events: data.events, rows: data.events.length }); setStatus('Saved with its rows.'); }
    else { await records().save<DatasetDoc>('datasets', { ...base, kind: 'imported', rows: data.events.length }); setStatus(`Only the description was saved: ${data.events.length} rows exceed the 2,000-row limit for records, so the rows stay in memory until you leave this page. Keep the source file.`); }
  };
  const load = (d: DatasetDoc) => { if (d.kind === 'simulated' && d.params && d.seed !== undefined) simulate(d.params, d.seed); else if (d.events && d.teams) setImported({ kind: 'imported', label: d.label, standard: d.standard ?? 'NHL', teams: d.teams, events: d.events, games: gamesFromEvents(d.events) }); else setStatus('This record holds no rows; import the source file again.'); };
  const saveAnalysis = async () => { if (!title.trim()) { setStatus('Give the analysis a title.'); return; } await records().save<AnalysisDoc>('analyses', { id: newId('an'), title: title.trim(), note, dataset: data.label, seed: season ? String(season.seed) : undefined, params: season?.params, savedAt: new Date().toISOString() }); setTitle(''); setNote(''); setStatus('Analysis saved.'); };
  const submit = async (a: AnalysisDoc) => { await submitArtefact({ collection: 'analyses', id: a.id, label: a.title, concepts: [], note: a.note.slice(0, 400) }); await records().save<AnalysisDoc>('analyses', { ...a, submitted: true }); setStatus('Submitted to the transcript as a self-assessed laboratory artefact.'); };
  return (
    <div className="stack">
      <Panel title={`Event table — ${data.events.length} shot attempts`} flush actions={<>
        <Button small variant="ghost" onClick={() => downloadText('shots.csv', eventsToCsv(data.events, data.teams, data.standard, false), 'text/csv')}>Export CSV</Button>
        {season ? <Button small variant="ghost" onClick={() => downloadText('shots-with-truth.csv', eventsToCsv(data.events, data.teams, data.standard, true), 'text/csv')}>Export with truth</Button> : null}
        <Button small onClick={saveDataset}>Save dataset</Button></>}>
        <div className="tbl-wrap"><table className="tbl"><thead><tr><th className="n">game</th><th className="n">per</th><th className="n">t (s)</th><th>team</th><th>opp</th><th className="n">x (m)</th><th className="n">y (m)</th><th className="n">dist (m)</th><th className="n">angle (°)</th><th>type</th><th>reb</th><th>rush</th><th>result</th><th>strength</th></tr></thead>
          <tbody>{rows.map((e, i) => { const g = shotGeometry(e, data.standard); return <tr key={i}><td className="n">{e.game}</td><td className="n">{e.period}</td><td className="n">{e.t}</td><td>{data.teams[e.team]?.code}</td><td>{data.teams[e.opp]?.code}</td><td className="n">{e.x.toFixed(2)}</td><td className="n">{e.y.toFixed(2)}</td><td className="n">{g.distance.toFixed(2)}</td><td className="n">{g.angle.toFixed(1)}</td><td>{e.type}</td><td>{e.rebound ? 'yes' : ''}</td><td>{e.rush ? 'yes' : ''}</td><td>{e.result}</td><td>{e.strength}</td></tr>; })}</tbody></table></div>
        <div className="row" style={{ padding: 12 }}><Button small variant="ghost" disabled={page === 0} onClick={() => setPage(page - 1)}>Previous</Button><span className="mono">page {page + 1} of {pages}</span><Button small variant="ghost" disabled={page >= pages - 1} onClick={() => setPage(page + 1)}>Next</Button></div>
      </Panel>
      <Synth on={!!season} />
      {bdc ? <EntryPanel read={bdc} /> : null}
      {status ? <p className="small" role="status">{status}</p> : null}
      <div className="grid grid-2">
        <Panel title="Import a shot file (CSV)">
          <div className="stack">
            <input type="file" accept=".csv,.tsv,.txt,text/csv" aria-label="CSV file" onChange={(e) => { const f = e.target.files?.[0]; if (f) f.text().then(read); }} />
            <textarea className="csv" aria-label="Or paste CSV text" placeholder="…or paste CSV text here (header row first)" value={text.length > 20000 ? `${text.slice(0, 20000)}\n…` : text} onChange={(e) => read(e.target.value)} />
            {table && isBdc ? <div className="stack">
              <p className="small">Big Data Cup event file detected ({isBdc === 'bdc-2021' ? '2021/2024 layout' : '2022 Olympic layout'}, {table.rows.length} rows). It is read with its own rules: coordinates in feet from the eventing team’s perspective, converted to metres at centre ice.</p>
              <div className="row"><Button onClick={doBdc}>Read as Big Data Cup</Button></div>
              <p className="small faint">Data: Stathletes Big Data Cup, used under the Stathletes Public Data User Agreement (non-profit research). The file stays on your computer; the Academy ships none of it.</p>
            </div> : null}
            {table && !isBdc ? <>
              <p className="small muted">{table.rows.length} rows, {table.header.length} columns, delimiter “{table.delimiter === '\t' ? 'tab' : table.delimiter}”. Map the columns:</p>
              <div className="grid grid-3">{SHOT_FIELDS.map((f) => <Select key={f} label={`${FIELD_HELP[f].label}${FIELD_HELP[f].required ? ' *' : ''}`} value={map[f] ?? ''} onChange={(v) => setMap({ ...map, [f]: v || undefined })} options={[{ value: '', label: '— none —' }, ...table.header.map((h) => ({ value: h, label: h }))]} />)}</div>
              <div className="row"><Segmented label="Units of x and y" value={units} onChange={setUnits} options={[{ value: 'm', label: 'Metres' }, { value: 'ft', label: 'Feet' }]} /><Button onClick={doImport}>Import</Button></div>
              <p className="small faint">Origin must be centre ice. x and y are required, plus a result or a goal flag. Shots at x &lt; 0 are mirrored to attack the right goal.</p>
            </> : null}
            {msgs.map((m, i) => <div key={i} className="anx-msg" data-level={m.level}><b>{m.level}</b> · {m.text}</div>)}
          </div>
        </Panel>
        <div className="stack">
          <Panel fold title="Saved datasets">
            {saved.length === 0 ? <p className="small muted">None yet. A simulated season is stored as seed + parameters, never as events.</p> : saved.map((d) => <div key={d.id} className="spread hair-top"><span className="small">{d.label} <span className="faint mono">{d.kind}{d.rows ? ` · ${d.rows} rows` : ''} · {fmt.date(d.savedAt)}</span></span><span className="row"><Button small variant="ghost" onClick={() => load(d)}>Load</Button><Button small variant="quiet" danger onClick={() => records().remove('datasets', d.id)}>Delete</Button></span></div>)}
          </Panel>
          <Panel title="Analyses">
            <div className="stack">
              <div className="field"><label className="label" htmlFor="anx-title">Title</label><input id="anx-title" type="text" value={title} onChange={(e) => setTitle(e.target.value)} /></div>
              <textarea aria-label="Findings and method" placeholder="What did you estimate, from how many games, with what uncertainty — and what did the truth turn out to be?" value={note} onChange={(e) => setNote(e.target.value)} />
              <div><Button onClick={saveAnalysis}>Save analysis</Button></div>
              {analyses.map((a) => <div key={a.id} className="spread hair-top"><span className="small">{a.title} <span className="faint mono">{a.dataset} · {fmt.date(a.savedAt)}</span></span><span className="row">{a.submitted ? <span className="tag">submitted</span> : <Button small variant="ghost" onClick={() => submit(a)}>Submit to transcript</Button>}<Button small variant="quiet" danger onClick={() => records().remove('analyses', a.id)}>Delete</Button></span></div>)}
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}

function EntryPanel({ read }: { read: BdcRead }) {
  const [strength, setStrength] = useState('5v5'); const [secs, setSecs] = useState(60);
  const out = useMemo(() => entryOutcomes(read, { strength, maxSeconds: secs }), [read, strength, secs]);
  const all = [...out.rows, out.total];
  return (
    <Panel title="Zone entries and the attempts that follow">
      <div className="stack">
        <div className="row"><Segmented label="Strength" value={strength} onChange={setStrength} options={[{ value: '5v5', label: '5 v 5' }, { value: '', label: 'All' }]} /><Slider label="Window" value={secs} min={10} max={120} step={5} onChange={setSecs} format={(v) => `${v} s`} /></div>
        <div className="tbl-wrap"><table className="tbl"><thead><tr><th>entry type</th><th className="n">entries</th><th className="n">attempts</th><th className="n">attempts / entry</th><th className="n">goals</th><th className="n">goals / entry</th></tr></thead>
          <tbody>{all.map((r) => <tr key={r.type}><td>{r.type === 'all' ? <b>all</b> : r.type}</td><td className="n">{r.entries}</td><td className="n">{r.attempts}</td><td className="n">{r.perEntry.toFixed(2)}</td><td className="n">{r.goals}</td><td className="n">{r.goalsPerEntry.toFixed(3)}</td></tr>)}</tbody></table></div>
        <ModelNote cls="S">
          These are counts from your file under the Academy’s own operational definition: after a zone entry, the entering team’s shot attempts are counted until it plays the puck outside the zone, the opponent clears it (an event outside its defending zone, a dump-out or its own entry), a face-off, the next entry, or the window ends. Events of the defending team inside its own zone do not end the count, so a forecheck after a dump-in is credited to the dump-in.
          The definition is not Stathletes’ and not Tulsky’s, so the ratios are not directly comparable with published entry studies. A difference between entry types is a description of these games, not an effect of the entry choice: who carries and who dumps is itself chosen by game state and by players.
        </ModelNote>
      </div>
    </Panel>
  );
}

/* ---------- further reading ---------- */
const TOPICS: Record<Tool, string[]> = { season: ['poisson', 'scoring-rates', 'points-system'], shots: ['shot-quality', 'xg'], possession: ['corsi', 'fenwick', 'pdo', 'predictive-validity'], xg: ['xg', 'shot-quality'], pull: ['pulling-goalie'], data: ['xg', 'corsi'] };
function Reading({ tool }: { tool: Tool }): ReactNode {
  const refs = REFERENCES.filter((r) => r.status !== 'not_found' && r.topics?.some((t) => TOPICS[tool].includes(t))).slice(0, 10);
  if (!refs.length) return null;
  return (
    <section className="rule-top"><div className="label">Further reading</div>
      <ul className="small anx-read">{refs.map((r) => <li key={r.id}><b>{shortCite(r)}</b>. {r.authors?.length ? `${r.title}. ` : ''}<span className="faint">{r.venue}{r.accessLevel === 'bibliographic-only' ? ' · bibliographic record only' : ''}</span></li>)}</ul>
      <p className="small faint">Listed as reading only; the workbench states no findings from these works. Full records in the <a href={href('library')}>Research Library</a>.</p>
    </section>
  );
}
