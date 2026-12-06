/** The Atlas graph: neighbourhood of a concept and deterministic layouts. Pure; no physics, no randomness. */
import type { Concept, DepartmentId, RelationType } from '../../content/schema.ts';

export type Side = 'centre' | 'left' | 'right' | 'above' | 'below';
export interface GNode { id: string; depth: 0 | 1 | 2; side: Side; parent?: string }
export interface GEdge { from: string; to: string; type: RelationType }
export interface Neighbourhood { centre: string; nodes: GNode[]; edges: GEdge[]; hidden: number }

/**
 * Where a neighbour stands relative to the concept in the middle:
 * left — what it builds on (its prerequisites, the wider idea it is a kind of);
 * right — what builds on it (dependants, its kinds);
 * above — what it counters or is countered by, and loose relations;
 * below — how it is measured and evidenced.
 */
export function sideOf(type: RelationType, outgoing: boolean): Side {
  switch (type) {
    case 'prerequisite-of': return outgoing ? 'right' : 'left';
    case 'instance-of': return outgoing ? 'left' : 'right';
    case 'counters': case 'related-to': return 'above';
    default: return 'below';
  }
}
const CAP: Record<Side, number> = { centre: 1, left: 7, right: 7, above: 5, below: 5 };

function links(concepts: readonly Concept[], id: string): { other: string; edge: GEdge; outgoing: boolean }[] {
  const out: { other: string; edge: GEdge; outgoing: boolean }[] = [];
  const ids = new Set(concepts.map((c) => c.id));
  const me = concepts.find((c) => c.id === id);
  for (const r of me?.relations ?? []) if (ids.has(r.to) && r.to !== id) out.push({ other: r.to, edge: { from: id, to: r.to, type: r.type }, outgoing: true });
  for (const c of [...concepts].sort((a, b) => a.id.localeCompare(b.id))) {
    if (c.id === id) continue;
    for (const r of c.relations) if (r.to === id) out.push({ other: c.id, edge: { from: c.id, to: id, type: r.type }, outgoing: false });
  }
  return out;
}

export function neighbourhood(concepts: readonly Concept[], centre: string, depth: 1 | 2 = 1, perParent = 2): Neighbourhood {
  const nodes: GNode[] = [{ id: centre, depth: 0, side: 'centre' }];
  const edges: GEdge[] = [];
  const seen = new Map<string, GNode>([[centre, nodes[0]]]);
  const count: Record<string, number> = {};
  let hidden = 0;
  for (const l of links(concepts, centre)) {
    if (!seen.has(l.other)) {
      const side = sideOf(l.edge.type, l.outgoing);
      if ((count[side] ?? 0) >= CAP[side]) { hidden++; continue; }
      count[side] = (count[side] ?? 0) + 1;
      const n: GNode = { id: l.other, depth: 1, side }; nodes.push(n); seen.set(n.id, n);
    }
    edges.push(l.edge);
  }
  if (depth === 2) {
    for (const p of nodes.filter((n) => n.depth === 1)) {
      let k = 0;
      for (const l of links(concepts, p.id)) {
        const known = seen.get(l.other);
        if (known) continue; // edges among already drawn nodes are listed in the panel, not drawn
        if (k >= perParent || (count[`2${p.side}`] ?? 0) >= CAP[p.side]) { hidden++; continue; }
        k++; count[`2${p.side}`] = (count[`2${p.side}`] ?? 0) + 1;
        const n: GNode = { id: l.other, depth: 2, side: p.side, parent: p.id }; nodes.push(n); seen.set(n.id, n);
        edges.push(l.edge);
      }
    }
  }
  return { centre, nodes, edges, hidden };
}

export interface Placed extends GNode { x: number; y: number }
export interface Layout { nodes: Placed[]; w: number; h: number; x0: number; y0: number; width: number; height: number }
export function layout(nb: Neighbourhood, o: { w?: number; h?: number; colGap?: number; rowGap?: number; vGap?: number; hGap?: number } = {}): Layout {
  const w = o.w ?? 148, h = o.h ?? 42, colGap = o.colGap ?? 132, rowGap = o.rowGap ?? 14, vGap = o.vGap ?? 46, hGap = o.hGap ?? 20;
  const pick = (side: Side, depth: number) => nb.nodes.filter((n) => n.side === side && n.depth === depth);
  const tallest = Math.max(1, ...(['left', 'right'] as Side[]).flatMap((s) => [pick(s, 1).length, pick(s, 2).length]));
  const half = (tallest * (h + rowGap) - rowGap) / 2;
  const placed: Placed[] = [];
  for (const n of nb.nodes) if (n.side === 'centre') placed.push({ ...n, x: 0, y: 0 });
  for (const side of ['left', 'right'] as Side[]) for (const d of [1, 2]) {
    const col = pick(side, d);
    col.forEach((n, i) => placed.push({ ...n, x: (side === 'left' ? -1 : 1) * d * (w + colGap), y: (i - (col.length - 1) / 2) * (h + rowGap) }));
  }
  for (const side of ['above', 'below'] as Side[]) for (const d of [1, 2]) {
    const row = pick(side, d);
    const y = (side === 'above' ? -1 : 1) * (half + vGap + h / 2 + (d - 1) * (h + vGap));
    row.forEach((n, i) => placed.push({ ...n, x: (i - (row.length - 1) / 2) * (w + hGap), y }));
  }
  const x0 = Math.min(...placed.map((p) => p.x)) - w / 2 - 12, x1 = Math.max(...placed.map((p) => p.x)) + w / 2 + 12;
  const y0 = Math.min(...placed.map((p) => p.y)) - h / 2 - 12, y1 = Math.max(...placed.map((p) => p.y)) + h / 2 + 12;
  return { nodes: placed, w, h, x0, y0, width: x1 - x0, height: y1 - y0 };
}

/** Point where the segment from the centre of box a towards b leaves a's border. */
export function borderPoint(a: { x: number; y: number }, b: { x: number; y: number }, w: number, h: number): { x: number; y: number } {
  const dx = b.x - a.x, dy = b.y - a.y;
  if (!dx && !dy) return { x: a.x, y: a.y };
  const t = Math.min(dx ? w / 2 / Math.abs(dx) : Infinity, dy ? h / 2 / Math.abs(dy) : Infinity);
  return { x: a.x + dx * t, y: a.y + dy * t };
}

/** The whole Atlas: one column per department, concepts in alphabetical order down the column. */
export function overview(concepts: readonly Concept[], depts: readonly DepartmentId[], o: { colW?: number; rowH?: number } = {}) {
  const colW = o.colW ?? 190, rowH = o.rowH ?? 20;
  const cols = depts.filter((d) => concepts.some((c) => c.department === d));
  const nodes = cols.flatMap((d, ci) => concepts.filter((c) => c.department === d).sort((a, b) => a.name.localeCompare(b.name))
    .map((c, ri) => ({ id: c.id, name: c.name, department: d, x: ci * colW + 8, y: 44 + ri * rowH })));
  const at = new Map(nodes.map((n) => [n.id, n]));
  const edges = concepts.flatMap((c) => c.relations.filter((r) => at.has(r.to) && at.has(c.id)).map((r) => ({ from: c.id, to: r.to, type: r.type })));
  return { cols, nodes, edges, colW, width: Math.max(1, cols.length) * colW, height: 56 + Math.max(0, ...cols.map((d) => concepts.filter((c) => c.department === d).length)) * rowH };
}
