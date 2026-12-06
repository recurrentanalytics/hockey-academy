/** Drawing tools and the inspector for the selected piece. */
import { Button, Toggle } from '../../../ui/index.tsx';
import { patchFrame, removeEntity, type Scenario } from '../engine/model.ts';
import type { Tool } from './Board.tsx';
import type { Editor } from './useEditor.ts';

const DRAW: { value: Tool; label: string; title: string }[] = [
  { value: 'move', label: 'Move', title: 'Drag a piece. Drop the puck on a player to give it to them.' },
  { value: 'skate', label: 'Skate', title: 'Draw a skating route (solid line)' },
  { value: 'carry', label: 'Carry', title: 'Draw skating with the puck (wavy line)' },
  { value: 'pass', label: 'Pass', title: 'Draw a pass (dashed line)' },
  { value: 'shot', label: 'Shot', title: 'Draw a shot (double line)' },
  { value: 'erase', label: 'Erase', title: 'Click a line or a piece to remove it' },
];
const ADD: { value: Tool; label: string }[] = [
  { value: 'add-A', label: '+ Dark' }, { value: 'add-B', label: '+ White' },
];
const PROPS: { value: Tool; label: string }[] = [
  { value: 'add-cone', label: '+ Cone' }, { value: 'add-net', label: '+ Net' }, { value: 'add-pucks', label: '+ Pucks' },
];

export function Toolbar({ ed, props = false }: { ed: Editor; props?: boolean }) {
  const group = (items: { value: Tool; label: string; title?: string }[], label: string) => (
    <div className="seg" role="group" aria-label={label}>
      {items.map((o) => <button key={o.value} type="button" aria-pressed={ed.tool === o.value} title={o.title} onClick={() => ed.setTool(o.value)}>{o.label}</button>)}
    </div>
  );
  return (
    <div className="tb-toolbar">
      {group(DRAW, 'Drawing tool')}
      {group(props ? [...ADD, ...PROPS] : ADD, 'Add a piece')}
      <div className="row" style={{ gap: 6, marginLeft: 'auto' }}>
        <Button small variant="quiet" onClick={ed.undo} disabled={!ed.canUndo}>Undo</Button>
        <Button small variant="quiet" onClick={ed.redo} disabled={!ed.canRedo}>Redo</Button>
      </div>
    </div>
  );
}

export function PieceInspector({ ed }: { ed: Editor }) {
  const s = ed.scenario;
  const e = s.entities.find((x) => x.id === ed.selected);
  if (!e || e.kind !== 'player') return <p className="small muted">Select a player on the board to change the role, the sweater or who has the puck.</p>;
  const f = s.frames[ed.frame];
  const patch = (p: Partial<typeof e>): Scenario => ({ ...s, entities: s.entities.map((x) => (x.id === e.id ? { ...x, ...p } : x)) });
  return (
    <div className="tb-inspector">
      <label className="field"><span className="label">Role</span>
        <input type="text" maxLength={3} value={e.role ?? ''} onFocus={ed.begin} onChange={(ev) => ed.change(patch({ role: ev.target.value.toUpperCase() }))} />
      </label>
      <div className="seg" role="group" aria-label="Sweater">
        <button type="button" aria-pressed={e.team === 'A'} onClick={() => ed.commit(patch({ team: 'A' }))}>Dark</button>
        <button type="button" aria-pressed={e.team === 'B'} onClick={() => ed.commit(patch({ team: 'B' }))}>White</button>
      </div>
      <Toggle label="Goaltender" checked={!!e.goalie} onChange={(v) => ed.commit(patch({ goalie: v }))} />
      <Toggle label="Has the puck in this frame" checked={f.carrier === e.id}
        onChange={(v) => ed.commit(patchFrame(s, ed.frame, v ? { carrier: e.id, pos: { ...f.pos, puck: { ...f.pos[e.id] } } } : { carrier: null }))} />
      <Button small variant="quiet" danger onClick={() => { ed.commit(removeEntity(s, e.id)); ed.select(null); }}>Remove player</Button>
    </div>
  );
}
