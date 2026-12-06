import { describe, expect, it } from 'vitest';
import { addCategory, categoryOf, DEFAULT_CATEGORIES, defaultCategories, parseList, removeCategory, suggestCode, updateCategory } from './categories.ts';
import type { Marker } from './project.ts';

describe('default categories', () => {
  it('covers the situations the studio promises', () => {
    const labels = DEFAULT_CATEGORIES.map((c) => c.label.toLowerCase()).join(' | ');
    for (const word of ['carried', 'dumped', 'passed', 'zone exit', 'forecheck', 'breakout', 'regroup', 'shot attempt', 'scoring chance', 'turnover', 'face-off', 'penalty', 'goaltender', 'other']) {
      expect(labels).toContain(word);
    }
  });
  it('has unique ids and unique codes, so a code identifies a category without colour', () => {
    expect(new Set(DEFAULT_CATEGORIES.map((c) => c.id)).size).toBe(DEFAULT_CATEGORIES.length);
    expect(new Set(DEFAULT_CATEGORIES.map((c) => c.code)).size).toBe(DEFAULT_CATEGORIES.length);
  });
  it('never relies on tone alone: no two categories share tone and shape', () => {
    const keys = DEFAULT_CATEGORIES.map((c) => `${c.tone}/${c.shape}`);
    expect(new Set(keys).size).toBe(keys.length);
  });
  it('gives every entry type the same outcome vocabulary', () => {
    const entries = DEFAULT_CATEGORIES.filter((c) => c.entry);
    expect(entries.map((c) => c.entry).sort()).toEqual(['carried', 'dumped', 'passed']);
    for (const c of entries) expect(c.outcomes).toEqual(['controlled', 'uncontrolled', 'failed']);
  });
  it('hands out copies, not the shared defaults', () => {
    const a = defaultCategories();
    a[0].outcomes.push('x');
    a[0].label = 'changed';
    expect(DEFAULT_CATEGORIES[0].outcomes).not.toContain('x');
    expect(defaultCategories()[0].label).not.toBe('changed');
  });
});

describe('editing categories', () => {
  it('parses lists of outcomes', () => {
    expect(parseList(' won, lost ;  neutral\nWon,, ')).toEqual(['won', 'lost', 'neutral']);
    expect(parseList('')).toEqual([]);
  });
  it('adds a category with a unique id and code', () => {
    const cats = addCategory(defaultCategories(), { label: 'Board battle', outcomes: ['won', 'lost'] });
    const c = cats[cats.length - 1];
    expect(c.id).toBe('board-battle');
    expect(c.code).toBe('BB');
    expect(c.outcomes).toEqual(['won', 'lost']);
    const again = addCategory(cats, { label: 'Board battle' });
    expect(again[again.length - 1].id).toBe('board-battle-2');
    expect(again[again.length - 1].code).not.toBe('BB');
    expect(new Set(again.map((x) => x.code)).size).toBe(again.length);
  });
  it('suggests codes that are free', () => {
    const cats = defaultCategories();
    expect(suggestCode(cats, 'Shot')).not.toBe('S');
    expect(suggestCode(cats, 'Line change')).toBe('LC');
  });
  it('updates label, code and outcomes but never the id', () => {
    const cats = updateCategory(defaultCategories(), 'turnover', { label: 'Giveaway', code: 'gv!', outcomes: ['a', 'a', 'b'] });
    const c = categoryOf(cats, 'turnover');
    expect(c.label).toBe('Giveaway');
    expect(c.code).toBe('GV');
    expect(c.outcomes).toEqual(['a', 'b']);
    expect(categoryOf(updateCategory(cats, 'turnover', { label: '  ', code: '' }), 'turnover').label).toBe('Giveaway');
  });
  it('refuses to remove a category that markers still use, or the last one', () => {
    const cats = defaultCategories();
    const markers: Marker[] = [{ id: 'm1', t: 1, category: 'turnover', note: '' }];
    const r = removeCategory(cats, 'turnover', markers);
    expect(r.ok).toBe(false);
    const ok = removeCategory(cats, 'other', markers);
    expect(ok.ok && ok.categories.length).toBe(cats.length - 1);
    expect(removeCategory([cats[0]], cats[0].id, []).ok).toBe(false);
  });
  it('stands in for a category that no longer exists', () => {
    expect(categoryOf(defaultCategories(), 'gone').code).toBe('?');
  });
});
