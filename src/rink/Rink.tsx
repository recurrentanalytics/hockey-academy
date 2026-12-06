/**
 * <Rink> — the Academy's recurring motif and the base of every 2D laboratory.
 *
 * Children are drawn in rink coordinates (metres, origin at centre ice), so an overlay is just SVG:
 *     <Rink standard="NHL" view="right"><circle cx={20} cy={0} r={0.5} /></Rink>
 * `useRink()` inside an overlay gives the geometry and a screen→rink converter for pointer work.
 */
import { createContext, useCallback, useContext, useId, useMemo, useRef, type PointerEvent as RPointerEvent, type ReactNode } from 'react';
import { boardsPath, getRink, type Pt, type RinkGeometry } from './geometry.ts';
import { rinkMarkings, type MarkingOptions } from './markings.ts';
import type { Standard } from './rulebook.ts';

export type RinkView = 'full' | 'left' | 'right' | 'left-zone' | 'right-zone' | 'neutral';

export interface RinkContextValue {
  g: RinkGeometry;
  /** Convert a pointer position (clientX/clientY) to rink metres. */
  toRink: (clientX: number, clientY: number) => Pt;
  /** Rotated so the long axis is vertical (the right goal is at the top). */
  vertical: boolean;
}
const Ctx = createContext<RinkContextValue | null>(null);
export function useRink(): RinkContextValue {
  const v = useContext(Ctx);
  if (!v) throw new Error('useRink must be used inside <Rink>');
  return v;
}

export interface RinkProps {
  standard?: Standard;
  view?: RinkView;
  /** Draw the long axis vertically (good for phones and half-rink studies). */
  vertical?: boolean;
  /** Extra room around the boards, in metres. */
  pad?: number;
  markings?: MarkingOptions;
  className?: string;
  ariaLabel?: string;
  children?: ReactNode;
  /** Layer drawn under the markings but clipped to the ice (heat maps, control fields). */
  underlay?: ReactNode;
  onPointerDown?: (p: Pt, e: RPointerEvent<SVGSVGElement>) => void;
  onPointerMove?: (p: Pt, e: RPointerEvent<SVGSVGElement>) => void;
  onPointerUp?: (p: Pt, e: RPointerEvent<SVGSVGElement>) => void;
  style?: React.CSSProperties;
}

export function viewBounds(g: RinkGeometry, view: RinkView, pad: number): { x0: number; x1: number; y0: number; y1: number } {
  const L = g.halfLength + pad, W = g.halfWidth + pad;
  switch (view) {
    case 'left': return { x0: -L, x1: 1.5, y0: -W, y1: W };
    case 'right': return { x0: -1.5, x1: L, y0: -W, y1: W };
    case 'left-zone': return { x0: -L, x1: -g.blueLineX + 2.5, y0: -W, y1: W };
    case 'right-zone': return { x0: g.blueLineX - 2.5, x1: L, y0: -W, y1: W };
    case 'neutral': return { x0: -g.blueLineX - 3, x1: g.blueLineX + 3, y0: -W, y1: W };
    default: return { x0: -L, x1: L, y0: -W, y1: W };
  }
}

export function Rink({
  standard = 'NHL', view = 'full', vertical = false, pad = 0.6, markings, className = '', ariaLabel,
  children, underlay, onPointerDown, onPointerMove, onPointerUp, style,
}: RinkProps) {
  const g = getRink(standard);
  const clipId = useId().replace(/:/g, '');
  const inner = useRef<SVGGElement>(null);
  const prims = useMemo(() => rinkMarkings(g, markings), [g, markings]);
  const b = viewBounds(g, view, pad);
  const w = b.x1 - b.x0, h = b.y1 - b.y0;
  // vertical: rotate −90° so +x (right goal) points up; (x, y) → (y, −x)
  const viewBox = vertical ? `${b.y0} ${-b.x1} ${h} ${w}` : `${b.x0} ${b.y0} ${w} ${h}`;

  const toRink = useCallback((cx: number, cy: number): Pt => {
    const el = inner.current;
    const m = el?.getScreenCTM();
    if (!el || !m) return { x: 0, y: 0 };
    const p = new DOMPoint(cx, cy).matrixTransform(m.inverse());
    return { x: p.x, y: p.y };
  }, []);
  const ctx = useMemo(() => ({ g, toRink, vertical }), [g, toRink, vertical]);
  const wrap = (fn?: (p: Pt, e: RPointerEvent<SVGSVGElement>) => void) =>
    fn ? (e: RPointerEvent<SVGSVGElement>) => fn(toRink(e.clientX, e.clientY), e) : undefined;

  return (
    <svg
      className={`rink ${className}`} viewBox={viewBox} role="img" style={style}
      aria-label={ariaLabel ?? `${g.spec.label} rink, top-down`}
      onPointerDown={wrap(onPointerDown)} onPointerMove={wrap(onPointerMove)} onPointerUp={wrap(onPointerUp)}
    >
      <defs><clipPath id={clipId}><path d={boardsPath(g)} /></clipPath></defs>
      <g ref={inner} transform={vertical ? 'rotate(-90)' : undefined}>
        <g clipPath={`url(#${clipId})`}>
          <path d={boardsPath(g)} className="ice" />
          {underlay}
          {prims.map((p, i) => {
            if (p.layer === 'ice' || p.layer === 'boards') return null;
            const sw = p.t !== 'rect' && p.thin ? { strokeWidth: 1.15, vectorEffect: 'non-scaling-stroke' as const } : {};
            if (p.t === 'path') return <path key={i} d={p.d} className={p.layer} {...sw} />;
            if (p.t === 'circle') return <circle key={i} cx={p.cx} cy={p.cy} r={p.r} className={p.layer} {...sw} />;
            if (p.t === 'line') return <line key={i} x1={p.x1} y1={p.y1} x2={p.x2} y2={p.y2} className={p.layer} {...sw} />;
            return <rect key={i} x={p.x} y={p.y} width={p.w} height={p.h} className={p.layer} />;
          })}
        </g>
        <path d={boardsPath(g)} className="boards" strokeWidth={2} vectorEffect="non-scaling-stroke" />
        <Ctx.Provider value={ctx}>{children}</Ctx.Provider>
      </g>
    </svg>
  );
}

/** Text that stays upright and legible whatever the rink's orientation. Size in metres. */
export function RinkLabel({ x, y, size = 1.1, children, anchor = 'middle', className }: { x: number; y: number; size?: number; children: ReactNode; anchor?: 'start' | 'middle' | 'end'; className?: string }) {
  const { vertical } = useRink();
  return (
    <text x={x} y={y} fontSize={size} textAnchor={anchor} dominantBaseline="middle" className={className}
      transform={vertical ? `rotate(90 ${x} ${y})` : undefined}>{children}</text>
  );
}
