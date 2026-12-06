/**
 * The rink as a list of drawing primitives in metres. The SVG component, the 3D ice texture
 * and the 4K exhibition stills are all rendered from this one list.
 */
import { boardsPath, creasePath, halfWidthAt, trapezoidPoints, type RinkGeometry, type Side } from './geometry.ts';

export type Layer =
  | 'ice' | 'boards' | 'red-fill' | 'blue-fill' | 'red-stroke' | 'blue-stroke' | 'crease' | 'goal' | 'soft';

export type Prim =
  | { t: 'path'; d: string; layer: Layer; thin?: boolean; w?: number }
  | { t: 'circle'; cx: number; cy: number; r: number; layer: Layer; thin?: boolean; w?: number }
  | { t: 'line'; x1: number; y1: number; x2: number; y2: number; layer: Layer; thin?: boolean; w?: number }
  | { t: 'rect'; x: number; y: number; w: number; h: number; layer: Layer };

export interface MarkingOptions { trapezoid?: boolean; refereeCrease?: boolean; hashMarks?: boolean }

export function rinkMarkings(g: RinkGeometry, opt: MarkingOptions = {}): Prim[] {
  const { trapezoid = true, refereeCrease = true, hashMarks = true } = opt;
  const out: Prim[] = [];
  const thinW = 0.05; // 2 in / 5 cm lines
  out.push({ t: 'path', d: boardsPath(g), layer: 'ice' });

  // centre line and blue lines at their true widths
  out.push({ t: 'rect', x: -g.centreLineWidth / 2, y: -g.halfWidth, w: g.centreLineWidth, h: g.halfWidth * 2, layer: 'red-fill' });
  for (const s of [-1, 1]) {
    out.push({ t: 'rect', x: s * g.blueLineX - g.blueLineWidth / 2, y: -g.halfWidth, w: g.blueLineWidth, h: g.halfWidth * 2, layer: 'blue-fill' });
  }
  // centre circle and spot
  out.push({ t: 'circle', cx: 0, cy: 0, r: g.circleRadius, layer: 'blue-stroke', thin: true, w: thinW });
  out.push({ t: 'circle', cx: 0, cy: 0, r: g.centreSpotRadius, layer: 'blue-fill' });
  if (refereeCrease) {
    const r = g.refereeCreaseRadius, y = g.halfWidth;
    out.push({ t: 'path', d: `M${-r},${y} A${r},${r} 0 0 1 ${r},${y}`, layer: 'red-stroke', thin: true, w: thinW });
  }

  for (const side of [-1, 1] as Side[]) {
    const gx = side * g.goalLineX;
    const hw = halfWidthAt(g, gx);
    // goalkeeper's restricted area
    const trap = trapezoid ? trapezoidPoints(g, side) : null;
    if (trap) {
      out.push({ t: 'line', x1: trap[0].x, y1: trap[0].y, x2: trap[1].x, y2: trap[1].y, layer: 'red-stroke', thin: true, w: thinW });
      out.push({ t: 'line', x1: trap[3].x, y1: trap[3].y, x2: trap[2].x, y2: trap[2].y, layer: 'red-stroke', thin: true, w: thinW });
    }
    // crease, goal line, goal frame
    out.push({ t: 'path', d: creasePath(g, side), layer: 'crease', thin: true, w: thinW });
    out.push({ t: 'line', x1: gx, y1: -hw, x2: gx, y2: hw, layer: 'red-stroke', thin: true, w: g.goalLineWidth });
    const gw = g.goalWidth / 2, gd = g.goalDepth;
    out.push({ t: 'path', d: `M${gx},${-gw} L${gx + side * gd * 0.75},${-gw} Q${gx + side * gd},${-gw} ${gx + side * gd},${-gw * 0.55} L${gx + side * gd},${gw * 0.55} Q${gx + side * gd},${gw} ${gx + side * gd * 0.75},${gw} L${gx},${gw}`, layer: 'goal', thin: true, w: 0.06 });

    for (const sy of [-1, 1]) {
      // end-zone circles, spots, hash marks
      const ex = side * g.endSpot.x, ey = sy * g.endSpot.y;
      out.push({ t: 'circle', cx: ex, cy: ey, r: g.circleRadius, layer: 'red-stroke', thin: true, w: thinW });
      out.push({ t: 'circle', cx: ex, cy: ey, r: g.spotRadius, layer: 'red-fill' });
      if (hashMarks) {
        const off = 0.88, len = 0.61; // illustrative: the 2 ft hash marks either side of the circle
        for (const hx of [-off, off]) for (const vy of [-1, 1]) {
          const cy = Math.sqrt(Math.max(0, g.circleRadius ** 2 - hx ** 2));
          out.push({ t: 'line', x1: ex + hx, y1: ey + vy * cy, x2: ex + hx, y2: ey + vy * (cy + len), layer: 'red-stroke', thin: true, w: thinW });
        }
      }
      // neutral-zone spots
      out.push({ t: 'circle', cx: side * g.neutralSpot.x, cy: sy * g.neutralSpot.y, r: g.spotRadius, layer: 'red-fill' });
    }
  }
  out.push({ t: 'path', d: boardsPath(g), layer: 'boards', w: 0.12 });
  return out;
}

export interface RinkPalette { ice: string; boards: string; red: string; blue: string; crease: string; goal: string; soft: string }

export const PRINT_PALETTE: RinkPalette = { ice: '#fbfdff', boards: '#0b1f3a', red: '#c8102e', blue: '#1257b8', crease: '#cfe6f6', goal: '#0b1f3a', soft: '#b9c9d8' };
export const NIGHT_PALETTE: RinkPalette = { ice: '#0d2033', boards: '#c9d8e6', red: '#e5546b', blue: '#5a9fe8', crease: '#153a57', goal: '#e8f0f7', soft: '#2c4560' };

/** Read the live theme's rink colours from CSS. */
export function themePalette(el: Element = document.documentElement): RinkPalette {
  const cs = getComputedStyle(el);
  const v = (n: string, d: string) => cs.getPropertyValue(n).trim() || d;
  return {
    ice: v('--rink-ice', PRINT_PALETTE.ice), boards: v('--rink-boards', PRINT_PALETTE.boards), red: v('--rink-red', PRINT_PALETTE.red),
    blue: v('--rink-blue', PRINT_PALETTE.blue), crease: v('--rink-crease', PRINT_PALETTE.crease), goal: v('--rink-goal', PRINT_PALETTE.goal),
    soft: v('--rink-soft', PRINT_PALETTE.soft),
  };
}

/** Standalone SVG markup of the rink (for textures and exported stills). `minLine` is the thinnest stroke in metres. */
export function rinkSvg(g: RinkGeometry, palette: RinkPalette, o: { pad?: number; minLine?: number; background?: string; markings?: MarkingOptions } = {}): { svg: string; width: number; height: number; pad: number } {
  const pad = o.pad ?? 0.5, minLine = o.minLine ?? 0.08;
  const W = g.halfLength * 2 + pad * 2, H = g.halfWidth * 2 + pad * 2;
  const fill: Partial<Record<Layer, string>> = { ice: palette.ice, 'red-fill': palette.red, 'blue-fill': palette.blue, crease: palette.crease };
  const stroke: Partial<Record<Layer, string>> = { boards: palette.boards, 'red-stroke': palette.red, 'blue-stroke': palette.blue, crease: palette.red, goal: palette.goal, soft: palette.soft };
  const body = rinkMarkings(g, o.markings).map((p) => {
    const f = fill[p.layer] ?? 'none', s = stroke[p.layer];
    const w = 'w' in p && p.t !== 'rect' ? Math.max(p.w ?? minLine, minLine) : minLine;
    const st = `fill="${f}"${s ? ` stroke="${s}" stroke-width="${w}"` : ''}`;
    if (p.t === 'path') return `<path d="${p.d}" ${st}/>`;
    if (p.t === 'circle') return `<circle cx="${p.cx}" cy="${p.cy}" r="${p.r}" ${st}/>`;
    if (p.t === 'line') return `<line x1="${p.x1}" y1="${p.y1}" x2="${p.x2}" y2="${p.y2}" ${st}/>`;
    return `<rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" fill="${f}"/>`;
  }).join('');
  const clip = `<clipPath id="ice"><path d="${boardsPath(g)}"/></clipPath>`;
  const bg = o.background ? `<rect x="${-W / 2}" y="${-H / 2}" width="${W}" height="${H}" fill="${o.background}"/>` : '';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-W / 2} ${-H / 2} ${W} ${H}"><defs>${clip}</defs>${bg}<g clip-path="url(#ice)">${body}</g><path d="${boardsPath(g)}" fill="none" stroke="${palette.boards}" stroke-width="0.14"/></svg>`;
  return { svg, width: W, height: H, pad };
}
