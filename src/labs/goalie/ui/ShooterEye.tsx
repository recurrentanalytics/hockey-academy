/**
 * Shooter's eye: the shared 3-D stage with the camera placed at the puck, looking at the middle of the goal.
 * The goalkeeper model is drawn as plain matt boxes (no figure), the exact shadow as a patch on the goal plane.
 * From the puck the patch is hidden exactly behind the block — that is what "shadow" means; release the camera
 * to walk round and see the rays.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '../../../ui/index.tsx';
import { StageView } from '../../../three/StageView.tsx';
import type { RinkStage } from '../../../three/stage.ts';
import { toRink } from '../engine/frame.ts';
import { projectPoint, shapePoint } from '../engine/projection.ts';
import type { Scene } from '../state.ts';

const MIN_EYE = 0.1;

function cssColour(name: string, fallback: string): string {
  if (typeof document === 'undefined') return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}

/** Re-render when the theme attribute or the system scheme changes, so custom objects are recoloured. */
function useThemeTick(): number {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const bump = () => setTick((t) => t + 1);
    const obs = new MutationObserver(bump);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    const mq = matchMedia('(prefers-color-scheme: dark)');
    mq.addEventListener('change', bump);
    return () => { obs.disconnect(); mq.removeEventListener('change', bump); };
  }, []);
  return tick;
}

export function ShooterEye({ scene }: { scene: Scene }) {
  const [stage, setStage] = useState<RinkStage | null>(null);
  const [locked, setLocked] = useState(true);
  const [size, setSize] = useState(0);
  const wrap = useRef<HTMLDivElement>(null);
  const themeTick = useThemeTick();
  const { g, puck, mouth } = scene;
  const eyeH = Math.max(MIN_EYE, puck.h);

  // follow the size of the canvas: the stage changes its field of view with the aspect ratio
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setSize(Math.round(el.clientWidth) * 10000 + Math.round(el.clientHeight)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /* ---- the model's own objects ---- */
  useEffect(() => {
    if (!stage) return;
    let alive = true;
    import('../../../three/stage.ts').then(({ THREE }) => {
      if (!alive) return;
      const grp = stage.custom;
      grp.traverse((o) => {
        const m = o as unknown as { geometry?: { dispose(): void }; material?: { dispose(): void } };
        m.geometry?.dispose(); m.material?.dispose();
      });
      grp.clear();
      const blockColour = new THREE.Color(cssColour('--ink-2', stage.theme.ink));
      const shadowColour = new THREE.Color(cssColour('--ink', stage.theme.ink));
      const rayColour = new THREE.Color(cssColour('--blue', stage.theme.ink));
      const matt = new THREE.MeshStandardMaterial({ color: blockColour, roughness: 1, metalness: 0 });
      const thick = 0.05;
      for (const s of scene.shapes) {
        const ss = s.outline.map((p) => p.s), zs = s.outline.map((p) => p.z);
        const s0 = Math.min(...ss), s1 = Math.max(...ss), z0 = Math.min(...zs), z1 = Math.max(...zs);
        const box = new THREE.Mesh(new THREE.BoxGeometry(s1 - s0, z1 - z0, thick), matt.clone());
        const mid = shapePoint(s, (s0 + s1) / 2, 0);
        // unit normal of the piece towards the puck, in the goal frame: n = (−t.d, t.u)
        const n = { u: -s.tangent.d, d: s.tangent.u };
        const back = toRink(g, { u: mid.u - (n.u * thick) / 2, d: mid.d - (n.d * thick) / 2 });
        box.position.set(back.x, (z0 + z1) / 2, back.y);
        // local x → the tangent, which in world axes is (−t.d, 0, t.u)
        box.rotation.y = Math.atan2(-s.tangent.u, -s.tangent.d);
        grp.add(box);
      }
      matt.dispose();
      // the exact shadow, as a patch just in front of the goal plane
      for (const poly of scene.shadow.clipped) {
        const shape = new THREE.Shape();
        poly.forEach((p, i) => (i ? shape.lineTo(p.u, p.z) : shape.moveTo(p.u, p.z)));
        const patch = new THREE.Mesh(new THREE.ShapeGeometry(shape), new THREE.MeshBasicMaterial({ color: shadowColour, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false }));
        patch.rotation.y = -Math.PI / 2; // local x (u) → world z, local y (z) → world y
        patch.position.set(g.goalLineX - 0.02, 0, 0);
        grp.add(patch);
      }
      // rays from the puck through the corners of the main block to the goal plane
      const main = scene.shapes[0];
      if (main) {
        const from = toRink(g, puck);
        const pts: number[] = [];
        for (const c of main.outline) {
          const img = projectPoint(puck, shapePoint(main, c.s, c.z));
          if (!img) continue;
          pts.push(from.x, Math.max(0.02, puck.h), from.y, g.goalLineX, img.z, img.u);
        }
        if (pts.length) {
          const geo = new THREE.BufferGeometry();
          geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
          grp.add(new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: rayColour, transparent: true, opacity: 0.7 })));
        }
      }
      stage.invalidate();
    });
    return () => { alive = false; };
  }, [stage, scene, g, puck, themeTick]);

  /* ---- camera ---- */
  const eye = toRink(g, puck);
  const stagePuck = useMemo(() => (locked ? null : { x: eye.x, y: eye.y, z: puck.h }), [locked, eye.x, eye.y, puck.h]);
  useEffect(() => {
    if (!stage) return;
    const c = stage.controls, cam = stage.camera;
    if (locked) {
      c.enabled = false; c.minDistance = 0.05; c.maxPolarAngle = Math.PI - 0.01;
      const target: [number, number, number] = [g.goalLineX, mouth.height / 2, 0];
      stage.setView({ position: [eye.x, eyeH, eye.y], target });
      // zoom so that the mouth takes about half of the picture, whatever the distance
      const dist = Math.hypot(g.goalLineX - eye.x, eye.y);
      const tanV = Math.tan((cam.fov * Math.PI) / 360), tanH = tanV * cam.aspect;
      const halfMouth = Math.max(1e-3, Math.tan(((scene.mouthAngleDeg / 2) * Math.PI) / 180));
      const zoomW = (0.5 * tanH) / halfMouth, zoomH = (0.42 * tanV) / (mouth.height / 2 / Math.max(0.3, dist));
      cam.zoom = Math.min(16, Math.max(1, Math.min(zoomW, zoomH)));
    } else {
      c.enabled = true; c.minDistance = 2; c.maxPolarAngle = Math.PI / 2 - 0.02;
      cam.zoom = 1;
    }
    cam.updateProjectionMatrix();
    stage.invalidate();
  }, [stage, locked, eye.x, eye.y, eyeH, g, mouth.height, scene.mouthAngleDeg, size]);

  // on release: step back and up once, then leave the camera to the student
  const release = () => {
    setLocked(false);
    if (!stage) return;
    const dx = eye.x - g.goalLineX, dy = eye.y, len = Math.hypot(dx, dy) || 1;
    stage.controls.enabled = true; stage.controls.minDistance = 2; stage.controls.maxPolarAngle = Math.PI / 2 - 0.02;
    stage.camera.zoom = 1; stage.camera.updateProjectionMatrix();
    stage.setView({ position: [eye.x + (dx / len) * 6 + (dy / len) * 3, 4.5, eye.y + (dy / len) * 6 - (dx / len) * 3], target: [g.goalLineX, 0.4, 0] });
  };

  return (
    <div className="gk-eye">
      <div className="gk-eye-bar">
        <span className="kicker">{locked ? `Shooter's eye · camera at the puck, ${eyeH.toFixed(2)} m above the ice` : 'Free camera · drag to orbit, wheel to move in'}</span>
        {locked
          ? <Button small variant="ghost" onClick={release}>Release camera</Button>
          : <Button small variant="ghost" onClick={() => setLocked(true)}>Return to the puck</Button>}
      </div>
      <div ref={wrap}>
        <StageView
          standard={scene.g.standard} view="end-right" onStage={setStage}
          puck={stagePuck}
          ariaLabel="Three-dimensional view from the puck towards the goal: the goalkeeper block hides part of the net"
          style={{ aspectRatio: '16 / 9', minHeight: 240 }}
        />
      </div>
    </div>
  );
}
