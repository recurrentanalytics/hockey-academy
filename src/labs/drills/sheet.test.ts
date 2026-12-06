import { describe, it, expect } from 'vitest';
import { addEntity, blankScenario, duplicateFrame, patchFrame } from '../tactics/engine/model.ts';
import { drillMarkdown, toLines } from './sheet.ts';

describe('drill sheet', () => {
  it('writes the sheet with sequence, counts and lists', () => {
    let s = blankScenario('drill', 'IIHF');
    s = addEntity(s, { kind: 'player', team: 'A', role: '1' }, { x: 0, y: 0 });
    s = addEntity(s, { kind: 'cone' }, { x: 5, y: 0 });
    s = addEntity(s, { kind: 'cone' }, { x: 8, y: 0 });
    s = patchFrame(duplicateFrame(s, 0), 1, { title: 'Go', note: 'Skate through the cones.', duration: 3 });
    s = { ...s, title: 'Slalom', drill: { ...s.drill!, objective: 'Edges', progressions: ['Add a puck'], coachingPoints: [], commonMistakes: ['Looking down'] } };
    const md = drillMarkdown(s);
    expect(md).toContain('# Slalom');
    expect(md).toContain('**Objective.** Edges');
    expect(md).toContain('1 dark players, 2 cones');
    expect(md).toContain('2. **Go.** Skate through the cones. _(3.0 s)_');
    expect(md).toContain('## Progressions\n- Add a puck');
    expect(md).toContain('## Common mistakes\n- Looking down');
    expect(md).not.toContain('## Coaching points');
    expect(md).toContain('IIHF, full ice');
  });
  it('splits text into trimmed lines', () => {
    expect(toLines(' a \n\n b\n')).toEqual(['a', 'b']);
  });
});
