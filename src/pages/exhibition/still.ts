/**
 * Export an on-screen SVG plate as a 3840 × 2160 still for a television in art mode.
 * The SVG is cloned with its computed styles written inline (an SVG drawn as an image cannot see the page's CSS),
 * rasterised, and set on a wall-coloured ground with a museum label beneath.
 */
const PROPS = [
  'fill', 'fill-opacity', 'stroke', 'stroke-width', 'stroke-opacity', 'stroke-dasharray', 'stroke-linecap', 'stroke-linejoin',
  'opacity', 'font-family', 'font-size', 'font-weight', 'font-stretch', 'text-anchor', 'dominant-baseline', 'paint-order', 'visibility', 'display',
] as const;

export interface StillLabel { kicker: string; title: string; caption: string; footer: string }
export const STILL = { width: 3840, height: 2160 } as const;

/** Where the plate and the label go on the still (pure, tested). */
export function stillLayout(aspect: number, W: number = STILL.width, H: number = STILL.height) {
  const margin = Math.round(W * 0.045), labelH = Math.round(H * 0.2);
  const boxW = W - 2 * margin, boxH = H - labelH - 2 * margin;
  const w = Math.min(boxW, boxH * aspect), h = w / aspect;
  return {
    plate: { x: (W - w) / 2, y: margin + (boxH - h) / 2, w, h },
    label: { x: margin, y: H - labelH, w: boxW, h: labelH - margin * 0.6 },
  };
}

function inlineStyles(src: Element, dst: Element, strokeScale: number) {
  const cs = getComputedStyle(src);
  const fixed = cs.getPropertyValue('vector-effect') === 'non-scaling-stroke';
  let style = '';
  for (const p of PROPS) {
    let v = cs.getPropertyValue(p);
    if (!v) continue;
    if (p === 'stroke-width' && fixed) v = `${parseFloat(v) * strokeScale}px`;
    style += `${p}:${v};`;
  }
  if (fixed) style += 'vector-effect:non-scaling-stroke;';
  dst.setAttribute('style', style);
  dst.removeAttribute('class');
  for (let i = 0; i < src.children.length; i++) if (dst.children[i]) inlineStyles(src.children[i], dst.children[i], strokeScale);
}

export async function renderStill(svg: SVGSVGElement, label: StillLabel, colours: { ground: string; ink: string; muted: string; accent: string }): Promise<Blob> {
  const { width: W, height: H } = STILL;
  const vb = svg.viewBox.baseVal;
  const lay = stillLayout(vb.width / vb.height);
  const onScreen = svg.getBoundingClientRect().width || lay.plate.w;
  const clone = svg.cloneNode(true) as SVGSVGElement;
  inlineStyles(svg, clone, lay.plate.w / onScreen);
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.setAttribute('width', String(Math.round(lay.plate.w))); clone.setAttribute('height', String(Math.round(lay.plate.h)));
  const img = new Image();
  await new Promise<void>((ok, fail) => {
    img.onload = () => ok(); img.onerror = () => fail(new Error('the plate could not be rendered'));
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(clone))}`;
  });
  const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H;
  const c = canvas.getContext('2d')!;
  c.fillStyle = colours.ground; c.fillRect(0, 0, W, H);
  c.drawImage(img, lay.plate.x, lay.plate.y, lay.plate.w, lay.plate.h);

  const root = getComputedStyle(document.documentElement);
  const display = root.getPropertyValue('--font-display') || 'sans-serif', text = root.getPropertyValue('--font-text') || 'serif', mono = root.getPropertyValue('--font-mono') || 'monospace';
  await document.fonts.ready;
  const { x, y, w } = lay.label;
  c.textBaseline = 'alphabetic';
  c.fillStyle = colours.accent; c.fillRect(x, y, 96, 6);
  c.fillStyle = colours.muted; c.font = `500 34px ${mono}`; c.fillText(label.kicker.toUpperCase(), x, y + 70);
  c.fillStyle = colours.ink; c.font = `800 96px ${display}`;
  (c as CanvasRenderingContext2D & { fontStretch?: string }).fontStretch = 'extra-condensed';
  c.fillText(label.title.toUpperCase(), x, y + 172);
  (c as CanvasRenderingContext2D & { fontStretch?: string }).fontStretch = 'normal';
  c.font = `400 44px ${text}`;
  // wrap the caption to two lines at most
  let line = '', row = 0;
  for (const word of label.caption.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (c.measureText(next).width > w * 0.72 && line) { c.fillText(line, x, y + 245 + row * 58); line = word; row++; if (row > 1) break; } else line = next;
  }
  if (row <= 1 && line) c.fillText(line, x, y + 245 + row * 58);
  c.fillStyle = colours.muted; c.font = `500 30px ${mono}`; c.textAlign = 'right';
  label.footer.split('\n').forEach((ln, i) => c.fillText(ln, x + w, y + 70 + i * 44));
  return new Promise((ok, fail) => canvas.toBlob((b) => (b ? ok(b) : fail(new Error('could not encode the still'))), 'image/png'));
}
