import { useMemo, useState } from 'react';
import './institute/institute.css';
import { href, navigate, useRoute } from '../app/router.ts';
import { LEAGUES, teamFor } from '../content/almanac.ts';
import { LEVELS } from '../content/path.ts';
import { submitArtefact } from '../learning/ledger.ts';
import { newId, records, useCollection, type Doc } from '../records/store.ts';
import { Button, Empty, PageHeader, Select, Tag, fmt } from '../ui/index.tsx';

/**
 * The Game Log: a companion for watching real games, and the student's own game reports.
 * It records only what the student writes and counts; it states no facts about the game.
 */

type Phase = 'before' | 'during' | 'after';
interface Prompt { id: string; phase: Phase; text: string }

/** What to watch for, by level of the learning path. Instructions, not claims. */
export const PROMPTS: Record<number, Prompt[]> = {
  1: [
    { id: 'l1-teams', phase: 'before', text: 'Look up both teams and their league in the Almanac. Where do they play, and what do they play for?' },
    { id: 'l1-lineup', phase: 'before', text: 'At the opening face-off, name the position of each player on the ice.' },
    { id: 'l1-changes', phase: 'during', text: 'Watch the benches for one minute of play. How many line changes did you see, and did play stop for them?' },
    { id: 'l1-penalty', phase: 'during', text: 'Describe one penalty: what happened, what did the referee signal, how did the strength on the ice change, and when did it end?' },
    { id: 'l1-decided', phase: 'after', text: 'In three sentences: how was the game decided, and in which period?' },
    { id: 'l1-question', phase: 'after', text: 'What did you not understand? Write it as a question to take to the Lecture Hall.' },
  ],
  2: [
    { id: 'l2-skater', phase: 'during', text: 'Follow one skater for a whole shift: when does the player accelerate, glide, turn and stop?' },
    { id: 'l2-goalie', phase: 'during', text: 'Watch a goaltender: where does the goaltender stand when the puck is at the point, in the corner, behind the net?' },
    { id: 'l2-shot', phase: 'during', text: 'For one goal: where was the shot taken from, what kind of shot was it, and what did the goaltender see?' },
    { id: 'l2-context', phase: 'after', text: 'What in the history of these two teams or their league explains something you saw?' },
  ],
  3: [
    { id: 'l3-entries', phase: 'during', text: 'In one period, count each team’s zone entries carried and dumped (use the counters), and note which led to shots.' },
    { id: 'l3-forecheck', phase: 'during', text: 'Describe one team’s forecheck: how many players go in deep, and where do the others stand?' },
    { id: 'l3-pp', phase: 'during', text: 'On a power play: what formation does the attacking team set up, and how does the penalty kill answer?' },
    { id: 'l3-judge', phase: 'after', text: 'Which system worked better in this game, and how sure can one game make you?' },
  ],
  4: [
    { id: 'l4-question', phase: 'before', text: 'State one question you will try to answer with this game, and what observation would answer it.' },
    { id: 'l4-method', phase: 'during', text: 'Record your observations by your own method; say what you counted and when.' },
    { id: 'l4-answer', phase: 'after', text: 'What does the game say about your question, what would a second observer check, and what would more games change?' },
  ],
};

const COUNTERS = [
  { id: 'goal', label: 'Goals' }, { id: 'penalty', label: 'Penalties' }, { id: 'offside', label: 'Offside calls' },
  { id: 'icing', label: 'Icing calls' }, { id: 'out', label: 'Puck out of play' }, { id: 'freeze', label: 'Goaltender freezes the puck' },
  { id: 'review', label: 'Video reviews' }, { id: 'entryCarried', label: 'Entries carried' }, { id: 'entryDumped', label: 'Entries dumped' },
] as const;

export interface GameDoc extends Doc {
  date: string; league: string; home: string; away: string; homeScore?: number; awayScore?: number;
  how: string; level: number; counts: Record<string, number>; answers: Record<string, string>; notes: string;
  createdAt: string; submitted?: boolean;
}

const blank = (level: number): GameDoc => ({ id: newId('game'), date: new Date().toISOString().slice(0, 10), league: '', home: '', away: '', how: 'television', level, counts: {}, answers: {}, notes: '', createdAt: new Date().toISOString() });

function Counter({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <div className="gl-counter">
      <span className="label">{label}</span>
      <span className="row">
        <Button small variant="ghost" aria-label={`${label}: one fewer`} disabled={value <= 0} onClick={() => onChange(value - 1)}>−</Button>
        <span className="mono gl-n">{value}</span>
        <Button small variant="ghost" aria-label={`${label}: one more`} onClick={() => onChange(value + 1)}>+</Button>
      </span>
    </div>
  );
}

function Editor({ doc, onClose }: { doc: GameDoc; onClose: () => void }) {
  const [g, setG] = useState(doc); const [status, setStatus] = useState('');
  const set = <K extends keyof GameDoc>(k: K, v: GameDoc[K]) => setG((x) => ({ ...x, [k]: v }));
  const lg = LEAGUES.find((l) => l.id === g.league);
  const teamNames = lg?.teams?.names ?? [];
  const save = async () => { await records().save<GameDoc>('games', g); setStatus('Saved.'); };
  const prompts = PROMPTS[g.level] ?? [];
  const phases: Phase[] = ['before', 'during', 'after'];
  const team = (n: string) => { const t = lg ? teamFor(lg.id, n) : undefined; return t ? <a href={href('almanac', { view: 'teams', team: t.id })}>{n}</a> : n; };
  return (
    <div className="stack">
      <div className="ins-tools">
        <div className="field"><label className="label" htmlFor="gl-date">Date</label><input id="gl-date" type="date" value={g.date} onChange={(e) => set('date', e.target.value)} /></div>
        <Select label="League" value={g.league} onChange={(v) => set('league', v)} options={[{ value: '', label: '— choose —' }, ...LEAGUES.filter((l) => l.active && l.teams?.names.length).map((l) => ({ value: l.id, label: l.abbr ? `${l.abbr} · ${l.name}` : l.name }))]} />
        <div className="field"><label className="label" htmlFor="gl-home">Home</label><input id="gl-home" list="gl-teams" value={g.home} onChange={(e) => set('home', e.target.value)} /></div>
        <div className="field" style={{ maxWidth: 90 }}><label className="label" htmlFor="gl-hs">Goals</label><input id="gl-hs" type="number" min={0} value={g.homeScore ?? ''} onChange={(e) => set('homeScore', e.target.value === '' ? undefined : Number(e.target.value))} /></div>
        <div className="field"><label className="label" htmlFor="gl-away">Away</label><input id="gl-away" list="gl-teams" value={g.away} onChange={(e) => set('away', e.target.value)} /></div>
        <div className="field" style={{ maxWidth: 90 }}><label className="label" htmlFor="gl-as">Goals</label><input id="gl-as" type="number" min={0} value={g.awayScore ?? ''} onChange={(e) => set('awayScore', e.target.value === '' ? undefined : Number(e.target.value))} /></div>
        <Select label="Watched" value={g.how} onChange={(v) => set('how', v)} options={[{ value: 'television', label: 'Television or stream' }, { value: 'arena', label: 'In the arena' }, { value: 'video', label: 'Recording' }]} />
        <Select label="Level" value={String(g.level)} onChange={(v) => set('level', Number(v))} options={LEVELS.map((l) => ({ value: String(l.id), label: `${l.id} · ${l.title}` }))} />
        <datalist id="gl-teams">{teamNames.map((n) => <option key={n} value={n} />)}</datalist>
      </div>
      {g.home || g.away ? <p className="small muted">{team(g.home || '—')} v {team(g.away || '—')}{lg ? <> · <a href={href('almanac', { id: lg.id })}>{lg.abbr || lg.name}</a> in the Almanac</> : null}</p> : null}

      <section><h2 className="rule-top">Count as you watch</h2>
        <div className="gl-counters">{COUNTERS.map((c) => <Counter key={c.id} label={c.label} value={g.counts[c.id] ?? 0} onChange={(v) => set('counts', { ...g.counts, [c.id]: v })} />)}</div>
      </section>

      {phases.map((ph) => { const ps = prompts.filter((p) => p.phase === ph); return ps.length ? (
        <section key={ph}><h2 className="rule-top">{ph === 'before' ? 'Before the game' : ph === 'during' ? 'During the game' : 'After the game'}</h2>
          {ps.map((p) => <div className="field" key={p.id}><label className="label" htmlFor={`gl-${p.id}`} style={{ textTransform: 'none', letterSpacing: 0, fontFamily: 'inherit', fontSize: '.95rem' }}>{p.text}</label>
            <textarea id={`gl-${p.id}`} value={g.answers[p.id] ?? ''} onChange={(e) => set('answers', { ...g.answers, [p.id]: e.target.value })} style={{ minHeight: '4em' }} /></div>)}
        </section>) : null; })}

      <div className="field"><label className="label" htmlFor="gl-notes">Free notes</label><textarea id="gl-notes" value={g.notes} onChange={(e) => set('notes', e.target.value)} /></div>
      <div className="row"><Button onClick={save}>Save report</Button><Button variant="ghost" onClick={async () => { await save(); onClose(); }}>Save and close</Button><Button variant="quiet" onClick={onClose}>Close without saving</Button>{status ? <span className="small" role="status">{status}</span> : null}</div>
    </div>
  );
}

export default function GameLog() {
  const { params } = useRoute();
  const games = useCollection<GameDoc>('games');
  const [draft, setDraft] = useState<GameDoc | null>(null);
  const [level, setLevel] = useState('1');
  const open = draft ?? (params.game ? games.find((x) => x.id === params.game) ?? null : null);
  const sorted = useMemo(() => [...games].sort((a, b) => b.date.localeCompare(a.date)), [games]);
  const close = () => { setDraft(null); navigate('gamelog', {}); };
  const submit = async (g: GameDoc) => {
    const answered = Object.values(g.answers).filter((a) => a.trim()).length;
    await submitArtefact({ collection: 'games', id: g.id, label: `Game report ${g.date}: ${g.home} v ${g.away}`, concepts: ['game-structure', 'line-change', 'strength-state'], note: `${answered} prompts answered at level ${g.level}.` });
    await records().save<GameDoc>('games', { ...g, submitted: true });
  };
  return (
    <div className="page">
      <PageHeader code="14 · Game Log" title="Game Log"
        lede="A companion for watching real games. Choose the game and your level; the log asks what to watch for before, during and after, counts what you count, and keeps your report. It states nothing about the game itself: everything in a report is yours." />
      {open ? <Editor key={open.id} doc={open} onClose={close} /> : (
        <>
          <div className="row" style={{ alignItems: 'flex-end' }}>
            <Select label="Level" value={level} onChange={setLevel} options={LEVELS.map((l) => ({ value: String(l.id), label: `${l.id} · ${l.title}` }))} />
            <Button onClick={() => setDraft(blank(Number(level)))}>New game report</Button>
          </div>
          <h2 className="rule-top">Your games</h2>
          {sorted.length ? (
            <ul className="ins-list">{sorted.map((g) => (
              <li key={g.id}>
                <span className="t"><span className="mono">{g.date}</span> <a href={href('gamelog', { game: g.id })}>{g.home || '—'} v {g.away || '—'}</a>{g.homeScore !== undefined && g.awayScore !== undefined ? <span className="mono"> {g.homeScore}–{g.awayScore}</span> : null}</span>
                <span className="r">level {g.level}</span>
                <span className="d">{Object.values(g.answers).filter((a) => a.trim()).length} of {(PROMPTS[g.level] ?? []).length} prompts answered · saved {fmt.date(g.createdAt)}
                  {' '}{g.submitted ? <Tag>submitted</Tag> : <Button small variant="ghost" onClick={() => submit(g)}>Submit to transcript</Button>}
                  {' '}<Button small variant="quiet" danger onClick={() => records().remove('games', g.id)}>Delete</Button></span>
              </li>))}</ul>
          ) : <Empty title="No games yet">Watch a game, any league. Start a report before the face-off.</Empty>}
        </>
      )}
    </div>
  );
}
