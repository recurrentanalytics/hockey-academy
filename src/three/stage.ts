/**
 * RinkStage — the Academy's 3D kit. One rink, built from the same geometry and markings as the
 * 2D drawing, with players, puck, trajectories and velocity vectors as functional glyphs.
 *
 * World axes: x = rink x (length), z = rink y (width), y = up. Units are metres.
 * This module pulls in Three.js; import it lazily (`await import('../../three/stage.ts')`).
 */
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { boardsPath, getRink, halfWidthAt, type Pt, type RinkGeometry } from '../rink/geometry.ts';
import { NIGHT_PALETTE, PRINT_PALETTE, rinkSvg, type RinkPalette } from '../rink/markings.ts';
import type { Standard } from '../rink/rulebook.ts';

export type ViewPreset = 'top' | 'side' | 'perspective' | 'broadcast' | 'end-left' | 'end-right';
export interface StagePlayer { id: string; x: number; y: number; team: 'A' | 'B'; label?: string; goalie?: boolean; highlight?: boolean; facing?: number }
export interface StageArrow { from: Pt; to: Pt; kind: 'pass' | 'skate' | 'shot' | 'vector'; lift?: number; color?: string }
export interface StageTheme { background: string; palette: RinkPalette; teamA: string; teamB: string; teamBLine: string; puck: string; boards: string; ink: string }

export const STAGE_THEMES: Record<'light' | 'dark', StageTheme> = {
  light: { background: '#e9f0f6', palette: PRINT_PALETTE, teamA: '#0b1f3a', teamB: '#ffffff', teamBLine: '#c8102e', puck: '#111418', boards: '#f4f7fa', ink: '#0b1f3a' },
  dark: { background: '#050c14', palette: NIGHT_PALETTE, teamA: '#f2c230', teamB: '#e8f0f7', teamBLine: '#e5546b', puck: '#f4f8fb', boards: '#16283b', ink: '#e8f0f7' },
};
const ARROW_COLOR: Record<StageArrow['kind'], string> = { pass: '#1257b8', skate: '#6a7b92', shot: '#c8102e', vector: '#1c6b4a' };

export const BOARD_HEIGHT = 1.07; // 42 in dasher boards, drawn for orientation only

function iceTexture(g: RinkGeometry, palette: RinkPalette, onReady: () => void): THREE.CanvasTexture {
  const pxPerM = 34;
  const { svg, width, height } = rinkSvg(g, palette, { pad: 0, minLine: 0.07 });
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(width * pxPerM); canvas.height = Math.round(height * pxPerM);
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = palette.ice; ctx.fillRect(0, 0, canvas.width, canvas.height);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const img = new Image();
  img.onload = () => { ctx.drawImage(img, 0, 0, canvas.width, canvas.height); tex.needsUpdate = true; onReady(); };
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.replace('<svg ', `<svg width="${canvas.width}" height="${canvas.height}" `))}`;
  return tex;
}

function rinkShape(g: RinkGeometry, inset = 0): THREE.Shape {
  const L = g.halfLength - inset, W = g.halfWidth - inset, r = Math.max(0.01, g.cornerRadius - inset);
  const s = new THREE.Shape();
  s.moveTo(-L + r, -W); s.lineTo(L - r, -W); s.absarc(L - r, -W + r, r, -Math.PI / 2, 0, false);
  s.lineTo(L, W - r); s.absarc(L - r, W - r, r, 0, Math.PI / 2, false);
  s.lineTo(-L + r, W); s.absarc(-L + r, W - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(-L, -W + r); s.absarc(-L + r, -W + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}

function labelSprite(text: string, color: string, bg: string): THREE.Sprite {
  const c = document.createElement('canvas'); c.width = 128; c.height = 64;
  const x = c.getContext('2d')!;
  x.font = '700 40px "Archivo Variable", Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillStyle = bg; x.globalAlpha = 0.0; x.fillRect(0, 0, 128, 64); x.globalAlpha = 1;
  x.lineWidth = 6; x.strokeStyle = bg; x.strokeText(text, 64, 34);
  x.fillStyle = color; x.fillText(text, 64, 34);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true }));
  sp.scale.set(2.2, 1.1, 1); sp.renderOrder = 10;
  return sp;
}

export class RinkStage {
  readonly g: RinkGeometry;
  readonly scene = new THREE.Scene();
  readonly camera: THREE.PerspectiveCamera;
  readonly renderer: THREE.WebGLRenderer;
  readonly controls: OrbitControls;
  /** add your own objects here; `clearCustom()` empties it */
  readonly custom = new THREE.Group();
  theme: StageTheme;
  private container: HTMLElement;
  private rinkGroup = new THREE.Group();
  private players = new THREE.Group();
  private arrows = new THREE.Group();
  private puck: THREE.Mesh;
  private raf = 0;
  private dirty = true;
  private ro: ResizeObserver;
  private frameCbs = new Set<(t: number) => void>();
  private disposed = false;

  constructor(container: HTMLElement, opts: { standard?: Standard; theme?: 'light' | 'dark'; view?: ViewPreset } = {}) {
    this.container = container;
    this.g = getRink(opts.standard ?? 'NHL');
    this.theme = STAGE_THEMES[opts.theme ?? 'light'];
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, preserveDrawingBuffer: true });
    this.renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    this.renderer.domElement.style.cssText = 'display:block;width:100%;height:100%;touch-action:none';
    container.appendChild(this.renderer.domElement);
    this.camera = new THREE.PerspectiveCamera(38, 1, 0.1, 400);
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true; this.controls.dampingFactor = 0.12;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.02; this.controls.minDistance = 2; this.controls.maxDistance = 160;
    this.controls.addEventListener('change', () => { this.dirty = true; });

    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x8899aa, 1.25));
    const sun = new THREE.DirectionalLight(0xffffff, 1.1); sun.position.set(20, 40, 15); this.scene.add(sun);
    this.scene.add(this.rinkGroup, this.arrows, this.players, this.custom);
    this.puck = new THREE.Mesh(new THREE.CylinderGeometry(0.0381 * 3, 0.0381 * 3, 0.0254 * 3, 24), new THREE.MeshStandardMaterial({ color: this.theme.puck }));
    this.puck.visible = false; this.scene.add(this.puck);

    this.buildRink();
    this.setView(opts.view ?? 'perspective');
    this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(container);
    this.resize();
    const loop = (t: number) => {
      if (this.disposed) return;
      this.raf = requestAnimationFrame(loop);
      for (const cb of this.frameCbs) cb(t);
      if (this.controls.update() || this.dirty) { this.dirty = false; this.renderer.render(this.scene, this.camera); }
    };
    this.raf = requestAnimationFrame(loop);
  }

  /** rink point (metres) → world position at height h */
  toWorld(p: Pt, h = 0): THREE.Vector3 { return new THREE.Vector3(p.x, h, p.y); }
  invalidate() { this.dirty = true; }
  onFrame(cb: (t: number) => void) { this.frameCbs.add(cb); return () => { this.frameCbs.delete(cb); }; }

  private buildRink() {
    const g = this.g, th = this.theme;
    this.rinkGroup.clear();
    this.scene.background = new THREE.Color(th.background);
    // ice with the rulebook markings as a texture
    const iceGeo = new THREE.ShapeGeometry(rinkShape(g), 24);
    const pos = iceGeo.attributes.position, uv = iceGeo.attributes.uv;
    for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) + g.halfLength) / (2 * g.halfLength), 1 - (pos.getY(i) + g.halfWidth) / (2 * g.halfWidth));
    const ice = new THREE.Mesh(iceGeo, new THREE.MeshStandardMaterial({ map: iceTexture(g, th.palette, () => this.invalidate()), roughness: 0.35, metalness: 0.02, side: THREE.DoubleSide }));
    ice.rotation.x = Math.PI / 2; ice.scale.y = 1; // shape y → world z
    this.rinkGroup.add(ice);
    // boards: a thin wall following the outline
    const wall = rinkShape(g, -0.12); wall.holes.push(new THREE.Path(rinkShape(g).getPoints(16)));
    const boards = new THREE.Mesh(new THREE.ExtrudeGeometry(wall, { depth: BOARD_HEIGHT, bevelEnabled: false, curveSegments: 16 }),
      new THREE.MeshStandardMaterial({ color: th.boards, roughness: 0.8, transparent: true, opacity: 0.92 }));
    boards.rotation.x = Math.PI / 2; boards.position.y = BOARD_HEIGHT;
    this.rinkGroup.add(boards);
    // goals: red frame, pale net volume
    for (const side of [-1, 1]) {
      const grp = new THREE.Group();
      const red = new THREE.MeshStandardMaterial({ color: th.palette.red, roughness: 0.5 });
      const bar = (len: number) => new THREE.CylinderGeometry(0.03, 0.03, len, 10);
      const hw = g.goalWidth / 2, h = g.goalHeight;
      const p1 = new THREE.Mesh(bar(h), red); p1.position.set(0, h / 2, -hw);
      const p2 = new THREE.Mesh(bar(h), red); p2.position.set(0, h / 2, hw);
      const cb = new THREE.Mesh(bar(g.goalWidth), red); cb.rotation.x = Math.PI / 2; cb.position.set(0, h, 0);
      const net = new THREE.Mesh(new THREE.BoxGeometry(g.goalDepth, h, g.goalWidth), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.22, depthWrite: false }));
      net.position.set(side * g.goalDepth / 2, h / 2, 0);
      grp.add(p1, p2, cb, net); grp.position.set(side * g.goalLineX, 0, 0);
      this.rinkGroup.add(grp);
    }
    void halfWidthAt; void boardsPath;
  }

  setTheme(theme: 'light' | 'dark') {
    this.theme = STAGE_THEMES[theme];
    (this.puck.material as THREE.MeshStandardMaterial).color.set(this.theme.puck);
    this.buildRink(); this.setPlayers(this.cast); this.invalidate();
  }

  setView(v: ViewPreset | { position: [number, number, number]; target: [number, number, number] }) {
    const g = this.g;
    let p: [number, number, number], t: [number, number, number] = [0, 0, 0];
    if (typeof v !== 'string') { p = v.position; t = v.target; }
    else switch (v) {
      case 'top': p = [0, 72, 0.01]; break;
      case 'side': p = [0, 9, g.halfWidth + 34]; break;
      case 'broadcast': p = [0, 17, g.halfWidth + 20]; t = [0, 0, 2]; break;
      case 'end-left': p = [-g.halfLength - 20, 13, 0]; t = [-8, 0, 0]; break;
      case 'end-right': p = [g.halfLength + 20, 13, 0]; t = [8, 0, 0]; break;
      default: p = [-30, 30, g.halfWidth + 30];
    }
    this.camera.position.set(...p); this.controls.target.set(...t); this.camera.lookAt(...t);
    this.controls.update(); this.invalidate();
  }

  private cast: StagePlayer[] = [];
  setPlayers(list: StagePlayer[]) {
    this.cast = list.map((p) => ({ ...p }));
    for (const c of this.players.children) c.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose?.(); });
    this.players.clear();
    const th = this.theme;
    for (const pl of list) {
      const grp = new THREE.Group();
      const fill = pl.team === 'A' ? th.teamA : th.teamB;
      const r = pl.goalie ? 0.48 : 0.36, h = pl.goalie ? 1.5 : 1.62;
      const body = new THREE.Mesh(new THREE.CapsuleGeometry(r, h - 2 * r, 6, 18), new THREE.MeshStandardMaterial({ color: fill, roughness: 0.7 }));
      body.position.y = h / 2 + 0.06;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r + 0.1, 0.045, 8, 32), new THREE.MeshBasicMaterial({ color: pl.highlight ? th.palette.red : pl.team === 'A' ? th.teamA : th.teamBLine }));
      ring.rotation.x = Math.PI / 2; ring.position.y = 0.03;
      grp.add(body, ring);
      if (pl.facing !== undefined) {
        const nose = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.5, 10), new THREE.MeshBasicMaterial({ color: th.ink }));
        nose.rotation.z = -Math.PI / 2; nose.position.set(r + 0.35, 0.06, 0); // points along +x; the group turns
        grp.add(nose); grp.rotation.y = -pl.facing;
      }
      if (pl.label) { const sp = labelSprite(pl.label, pl.team === 'A' ? (th === STAGE_THEMES.dark ? '#0b1f3a' : '#ffffff') : '#0b1f3a', fill); sp.position.y = h + 0.75; grp.add(sp); }
      grp.position.set(pl.x, 0, pl.y); grp.userData.id = pl.id;
      this.players.add(grp);
    }
    this.invalidate();
  }

  /**
   * Move players that already exist (cheap: for animation). Returns false when the cast differs,
   * in which case call `setPlayers` instead.
   */
  movePlayers(list: readonly { id: string; x: number; y: number; facing?: number }[]): boolean {
    if (list.length !== this.players.children.length) return false;
    const byId = new Map(this.players.children.map((c) => [c.userData.id as string, c]));
    for (const pl of list) {
      const grp = byId.get(pl.id); if (!grp) return false;
      grp.position.set(pl.x, 0, pl.y);
      if (pl.facing !== undefined) grp.rotation.y = -pl.facing;
      const kept = this.cast.find((c) => c.id === pl.id);
      if (kept) { kept.x = pl.x; kept.y = pl.y; if (pl.facing !== undefined) kept.facing = pl.facing; }
    }
    this.invalidate();
    return true;
  }

  setPuck(p: (Pt & { z?: number }) | null) {
    this.puck.visible = !!p;
    if (p) this.puck.position.set(p.x, (p.z ?? 0) + 0.04, p.y);
    this.invalidate();
  }

  /** Passes (flat), shots (lifted arc), skating routes and velocity vectors. */
  setArrows(list: StageArrow[]) {
    this.arrows.clear();
    for (const a of list) {
      const color = new THREE.Color(a.color ?? ARROW_COLOR[a.kind]);
      const from = this.toWorld(a.from, 0.08), to = this.toWorld(a.to, a.kind === 'shot' ? (a.lift ?? 0.6) : 0.08);
      const mid = from.clone().lerp(to, 0.5); mid.y += a.kind === 'shot' ? (a.lift ?? 0.6) * 0.5 : 0;
      const curve = new THREE.QuadraticBezierCurve3(from, mid, to);
      const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, a.kind === 'skate' ? 0.05 : 0.07, 8, false), new THREE.MeshBasicMaterial({ color, transparent: a.kind === 'skate', opacity: a.kind === 'skate' ? 0.7 : 1 }));
      const dir = to.clone().sub(curve.getPoint(0.95)).normalize();
      const head = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.6, 12), new THREE.MeshBasicMaterial({ color }));
      head.position.copy(to); head.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      this.arrows.add(tube, head);
    }
    this.invalidate();
  }

  clearCustom() { this.custom.clear(); this.invalidate(); }

  /** PNG data URL of the current view. */
  snapshot(): string { this.renderer.render(this.scene, this.camera); return this.renderer.domElement.toDataURL('image/png'); }

  private resize() {
    const w = Math.max(1, this.container.clientWidth), h = Math.max(1, this.container.clientHeight);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h; this.camera.fov = w / h < 1 ? 55 : 38; this.camera.updateProjectionMatrix();
    this.invalidate();
  }

  dispose() {
    this.disposed = true; cancelAnimationFrame(this.raf); this.ro.disconnect(); this.controls.dispose();
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose?.();
      const mat = m.material as THREE.Material | THREE.Material[] | undefined;
      for (const x of Array.isArray(mat) ? mat : mat ? [mat] : []) { (x as THREE.MeshStandardMaterial).map?.dispose?.(); x.dispose(); }
    });
    this.renderer.dispose(); this.renderer.domElement.remove();
  }
}
export { THREE };
