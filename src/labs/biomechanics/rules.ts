/**
 * Rulebook quantities used by the physical models, read from the verified rule records
 * (research/verified/rules_facts.json). Pure: the lookup is passed in, so this can be tested without the Library.
 *
 * Where a record is missing or unverified, a fallback is used and flagged — the UI then says
 * "rule value pending verification".
 */
import type { RuleFact } from '../../content/schema.ts';

export type Lookup = (id: string) => RuleFact | undefined;

const LENGTH: Record<string, number> = { in: 0.0254, inch: 0.0254, inches: 0.0254, ft: 0.3048, cm: 0.01, mm: 0.001, m: 1 };
const MASS: Record<string, number> = { oz: 0.028349523125, ounce: 0.028349523125, ounces: 0.028349523125, g: 0.001, grams: 0.001, kg: 1 };

export interface RuleValue {
  id: string;
  /** value in SI units (m or kg) */
  si: number;
  /** true if it comes from a verified rule record */
  verified: boolean;
  /** as the rulebook prints it, e.g. "3 in" */
  shown: string;
  /** e.g. "NHL 2026-27, Rule 13.1" — or the pending notice */
  cite: string;
}
export interface RuleRange extends Omit<RuleValue, 'si'> { min: number; max: number }

export const PENDING = 'rule value pending verification';

export function citeRule(f: RuleFact): string {
  const edition = f.edition.split(' (')[0];
  return `${f.league} ${edition}${f.rule ? `, Rule ${f.rule}` : ''}`;
}

/** A single length from a rule record, in metres. */
export function ruleLength(lookup: Lookup, id: string, fallbackMetres: number): RuleValue {
  const f = lookup(id);
  const k = f?.unit ? LENGTH[f.unit] : undefined;
  if (f && f.status === 'verified' && typeof f.value === 'number' && k) {
    return { id, si: f.value * k, verified: true, shown: `${f.value} ${f.unit}`, cite: citeRule(f) };
  }
  return { id, si: fallbackMetres, verified: false, shown: `${fallbackMetres} m`, cite: PENDING };
}

/**
 * A mass given by the rule as a range ("between 5.5 and 6 ounces", "between 156 g and 170 g").
 * The record carries no single value, so the two bounds are read from its verified statement.
 */
export function ruleMassRange(lookup: Lookup, id: string, fallbackKg: [number, number]): RuleRange {
  const f = lookup(id);
  if (f && f.status === 'verified') {
    if (typeof f.value === 'number' && f.unit && MASS[f.unit]) {
      const si = f.value * MASS[f.unit];
      return { id, min: si, max: si, verified: true, shown: `${f.value} ${f.unit}`, cite: citeRule(f) };
    }
    const m = /between\s+([\d.]+)\s*([a-z]*)\s+and\s+([\d.]+)\s*([a-z]+)/i.exec(f.statement);
    if (m) {
      const unit = m[4].toLowerCase(), k = MASS[unit];
      const lo = Number(m[1]), hi = Number(m[3]);
      if (k && isFinite(lo) && isFinite(hi) && hi >= lo && lo > 0) {
        const u = unit.startsWith('o') ? 'oz' : unit;
        return { id, min: lo * k, max: hi * k, verified: true, shown: `${lo}–${hi} ${u}`, cite: citeRule(f) };
      }
    }
  }
  return { id, min: fallbackKg[0], max: fallbackKg[1], verified: false, shown: `${(fallbackKg[0] * 1000).toFixed(0)}–${(fallbackKg[1] * 1000).toFixed(0)} g`, cite: PENDING };
}

export interface PuckSpec { diameter: RuleValue; thickness: RuleValue; mass: RuleRange }

/* Fallbacks — pending rulebook verification. Used only if the rule records are absent or not verified. */
const FALLBACK_DIAMETER_M = 0.0762;   // pending rulebook verification
const FALLBACK_THICKNESS_M = 0.0254;  // pending rulebook verification
const FALLBACK_MASS_KG: [number, number] = [0.156, 0.170]; // pending rulebook verification

export function puckSpec(lookup: Lookup, standard: 'NHL' | 'IIHF'): PuckSpec {
  const p = standard.toLowerCase();
  return {
    diameter: ruleLength(lookup, `${p}.puck.diameter`, FALLBACK_DIAMETER_M),
    thickness: ruleLength(lookup, `${p}.puck.thickness`, FALLBACK_THICKNESS_M),
    mass: ruleMassRange(lookup, `${p}.puck.weight`, FALLBACK_MASS_KG),
  };
}

/** Keep a chosen puck mass inside the rule's range; without a choice, the middle of the range. */
export function puckMass(spec: PuckSpec, chosenKg?: number): number {
  const mid = (spec.mass.min + spec.mass.max) / 2;
  if (chosenKg === undefined || !isFinite(chosenKg)) return mid;
  return Math.min(spec.mass.max, Math.max(spec.mass.min, chosenKg));
}
