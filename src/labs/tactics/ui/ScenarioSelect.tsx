/** Scenario picker (library by family, then the student's own) and the camera presets, shared by the rooms that show scenarios. */
import type { ViewPreset } from '../../../three/stage.ts';
import { FAMILIES, LIBRARY, libraryScenario } from '../engine/library.ts';
import type { Scenario } from '../engine/model.ts';

export const CAMERAS: { value: ViewPreset; label: string }[] = [
  { value: 'broadcast', label: 'Broadcast' }, { value: 'perspective', label: 'Corner' }, { value: 'top', label: 'Overhead' },
  { value: 'end-right', label: 'Behind the net' }, { value: 'side', label: 'Bench' },
];

export function ScenarioSelect({ value, mine, onChange, label = 'Scenario' }: { value: string; mine: Scenario[]; onChange: (id: string) => void; label?: string }) {
  return (
    <label className="field tl-select">
      <span className="label">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {!libraryScenario(value) && !mine.some((m) => m.id === value) ? <option value={value}>Unsaved scenario</option> : null}
        {FAMILIES.map((fam) => (
          <optgroup key={fam} label={fam}>
            {LIBRARY.filter((s) => s.family === fam).map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
          </optgroup>
        ))}
        {mine.length ? <optgroup label="My scenarios">{mine.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}</optgroup> : null}
      </select>
    </label>
  );
}

