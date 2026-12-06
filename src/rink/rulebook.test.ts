import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { SPECS, type RinkSpec, type Sourced } from './rulebook.ts';

interface Fact { id: string; status: string; value?: number; unit?: string; rule: string; edition: string }
const facts = new Map<string, Fact>((JSON.parse(readFileSync('research/verified/rules_facts.json', 'utf8')) as Fact[]).map((f) => [f.id, f]));

const TO_M: Record<string, number> = { m: 1, cm: 0.01, ft: 0.3048, in: 0.0254 };
function sourced(spec: RinkSpec): [string, Sourced][] {
  const out: [string, Sourced][] = [];
  for (const [k, v] of Object.entries(spec)) {
    if (v && typeof v === 'object' && 'fact' in v) out.push([k, v as Sourced]);
    else if (k === 'trapezoid' && v) for (const [k2, v2] of Object.entries(v)) out.push([`trapezoid.${k2}`, v2 as Sourced]);
  }
  return out;
}

describe.each(Object.values(SPECS))('$standard rink specification', (spec) => {
  it('rests every dimension on a verified rule record with rule number and edition', () => {
    for (const [name, s] of sourced(spec)) {
      const f = facts.get(s.fact);
      expect(f, `${name}: record ${s.fact}`).toBeDefined();
      expect(f!.status, `${name}: ${s.fact}`).toBe('verified');
      expect(f!.rule && f!.edition, `${name}: ${s.fact} needs rule and edition`).toBeTruthy();
    }
  });
  it('uses the record’s own number unless a derivation is stated', () => {
    for (const [name, s] of sourced(spec)) {
      if (s.derived) continue;
      const f = facts.get(s.fact)!;
      expect(typeof f.value, `${name}: ${s.fact} has no single value; state a derivation`).toBe('number');
      expect(s.value * TO_M[spec.unit], `${name} vs ${s.fact}`).toBeCloseTo(f.value! * TO_M[f.unit ?? spec.unit], 6);
    }
  });
});
