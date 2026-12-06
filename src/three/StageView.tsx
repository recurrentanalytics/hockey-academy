/**
 * React wrapper around RinkStage. Three.js is loaded on demand the first time a stage mounts.
 *   <StageView standard="NHL" players={…} puck={…} arrows={…} view="broadcast" onStage={(s) => …} />
 */
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { Pt } from '../rink/geometry.ts';
import type { Standard } from '../rink/rulebook.ts';
import type { RinkStage, StageArrow, StagePlayer, ViewPreset } from './stage.ts';
import { effectiveTheme } from '../app/settings.ts';

export interface StageViewProps {
  standard?: Standard;
  players?: StagePlayer[];
  puck?: (Pt & { z?: number }) | null;
  arrows?: StageArrow[];
  view?: ViewPreset;
  /** called once the stage exists (and with null on teardown) — for custom objects and cameras */
  onStage?: (stage: RinkStage | null) => void;
  style?: CSSProperties;
  className?: string;
  ariaLabel?: string;
}

export function StageView({ standard = 'NHL', players, puck, arrows, view = 'perspective', onStage, style, className, ariaLabel }: StageViewProps) {
  const host = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState<RinkStage | null>(null);
  const [error, setError] = useState<string | null>(null);
  const cb = useRef(onStage); cb.current = onStage;

  useEffect(() => {
    let alive = true; let made: RinkStage | null = null;
    import('./stage.ts').then(({ RinkStage }) => {
      if (!alive || !host.current) return;
      try { made = new RinkStage(host.current, { standard, theme: effectiveTheme(), view }); }
      catch (e) { setError((e as Error).message || 'WebGL is not available'); return; }
      setStage(made); cb.current?.(made);
    }).catch((e) => setError(String(e.message ?? e)));
    return () => { alive = false; cb.current?.(null); made?.dispose(); setStage(null); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [standard]);

  useEffect(() => { if (stage) stage.setView(view); }, [stage, view]);
  useEffect(() => { if (stage && players) stage.setPlayers(players); }, [stage, players]);
  useEffect(() => { if (stage && puck !== undefined) stage.setPuck(puck); }, [stage, puck]);
  useEffect(() => { if (stage && arrows) stage.setArrows(arrows); }, [stage, arrows]);
  // follow theme switches
  useEffect(() => {
    if (!stage) return;
    const obs = new MutationObserver(() => stage.setTheme(effectiveTheme()));
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => obs.disconnect();
  }, [stage]);

  return (
    <div ref={host} className={className} role="img" aria-label={ariaLabel ?? '3D view of the rink'}
      style={{ position: 'relative', width: '100%', aspectRatio: '16 / 9', minHeight: 260, background: 'var(--plane-2)', borderRadius: 'var(--radius)', overflow: 'hidden', ...style }}>
      {error ? <div className="empty" style={{ position: 'absolute', inset: 12 }}><h4>3D view unavailable</h4><div className="small">{error}</div></div> : null}
      {!stage && !error ? <span className="kicker" style={{ position: 'absolute', left: 12, top: 10 }}>Preparing the ice…</span> : null}
    </div>
  );
}
