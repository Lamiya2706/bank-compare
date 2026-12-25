/* Shared 3D kit: studio light, card / coin / note shapes, and card faces drawn on canvas.
   A card with a picture published by its bank shows that picture, unchanged. Every other card gets our own face,
   which carries the bank's name and colour only and does not imitate the real card. */
import * as T from 'three';
export { T };

export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function stage(canvas: HTMLCanvasElement, fov: number) {
  const gl = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  gl.setPixelRatio(Math.min(devicePixelRatio, 2));
  gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(fov, 1, .1, 200);
  scene.environment = studio(gl); scene.environmentIntensity = .24;
  // Draw only when something moved
  let queued = 0, live: ((now: number) => boolean | void) | null = null;
  const frame = now => { queued = 0; const more = live?.(now); gl.render(scene, cam); if (more) draw(); };
  const draw = () => { queued ||= requestAnimationFrame(frame); };
  return { gl, scene, cam, draw, onFrame: (f: (now: number) => boolean | void) => { live = f; },
    close: () => { cancelAnimationFrame(queued); live = null; gl.dispose(); } };
}

/* A softbox room, for long clean reflections on the plastic */
function studio(gl: T.WebGLRenderer) {
  const s = new T.Scene(), box = (w, h, x, y, z, v) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(v, v, v), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  s.background = new T.Color(.42, .45, .52);
  box(9, 2.4, 0, 7, 3, 9); box(2, 8, -8, 2, 4, 5); box(1.2, 8, 8, 1, 3, 7); box(12, 1, 0, -2, 9, 1.6);
  const p = new T.PMREMGenerator(gl), t = p.fromScene(s, .03).texture; p.dispose(); return t;
}

/* In the fan every card stands upright. A wide design is turned as a whole, so its left edge is at the top and its logo at the top right. */
export const upright = (g: T.BufferGeometry) => { const uv = g.attributes.uv!; for (let i = 0; i < uv.count; i++) uv.setXY(i, 1 - uv.getY(i), uv.getX(i)); return g; };
/* The other way round: an upright design on a card that lies flat, its top edge on the left. */
export const flat = (g: T.BufferGeometry) => { const uv = g.attributes.uv!; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getY(i), 1 - uv.getX(i)); return g; };
/* Rounded slab lying in XY with 0..1 UVs on its faces. Material 0 = faces, 1 = edge. */
export function slab(w: number, h: number, r: number, d: number) {
  const x = w / 2, y = h / 2, s = new T.Shape();
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2);
  s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5);
  const b = Math.min(d * .22, .02), g = new T.ExtrudeGeometry(s, { depth: d - b * 2, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: 2, curveSegments: 10 });
  g.translate(0, 0, -d / 2 + b);
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5);
  return g;
}

const mix = (hex: string, to: string, k: number) => '#' + new T.Color(hex).lerp(new T.Color(to), k).getHexString();
export const shade = (hex: string, k: number) => k < 0 ? mix(hex, '#000010', -k) : mix(hex, '#ffffff', k);

/* Six engraved line patterns, so neighbours differ by more than colour */
function engrave(c, W, H, kind, col) {
  c.save(); c.strokeStyle = col; c.lineWidth = W / 300;
  const line = f => { c.beginPath(); f(); c.stroke(); };
  if (kind === 0) for (let i = 1; i < 26; i++) line(() => c.arc(W * 1.02, H * .86, i * W * .055, 0, 7));
  if (kind === 1) for (let i = -4; i < 44; i++) line(() => { for (let x = 0; x <= W; x += 8) c.lineTo(x, i * H / 34 + Math.sin(x / W * 5 + i * .17) * H * .06); });
  if (kind === 2) for (let i = 0; i < 60; i++) line(() => { const a = i / 60 * Math.PI * 2; c.moveTo(W * .5 + Math.cos(a) * W * .12, H * .62 + Math.sin(a) * W * .12); c.lineTo(W * .5 + Math.cos(a + .9) * W * 1.3, H * .62 + Math.sin(a + .9) * W * 1.3); });
  if (kind === 3) for (let i = 0; i < 24; i++) line(() => { const r = W * .3; c.ellipse(W * .62, H * .66, r * 2, r * .75, i * Math.PI / 24, 0, 7); });
  if (kind === 4) for (let i = -30; i < 34; i++) line(() => { c.moveTo(i * W * .05, H); c.lineTo(i * W * .05 + H * .55, 0); });
  if (kind === 5) for (let i = 1; i < 22; i++) line(() => { const s = i * W * .07; c.save(); c.translate(W * .5, H * .7); c.rotate(Math.PI / 4); c.roundRect(-s / 2, -s / 2, s, s, s * .18); c.restore(); });
  c.restore();
}
const fit = (c, text, max, size, w) => { do c.font = `${w} ${size}px Onest`; while (c.measureText(text).width > max && (size -= 2) > 14); return size; };

/* Portrait card: the corner index holds what matters, so a fanned card still reads */
export type Face = { name: string; code: string; color: string; kind: number; logo: string | null; art?: { src: string; w: number; h: number } | null; id?: string; best?: boolean; fig?: string; sub?: string };
export function portrait(tex: T.CanvasTexture | null, { name, code, color, kind, fig, sub }: Face, logo?: HTMLImageElement | null) {
  const cv: HTMLCanvasElement = (tex?.image as HTMLCanvasElement) || Object.assign(document.createElement('canvas'), { width: 512, height: 812 }), c = cv.getContext('2d')!, W = 512, H = 812;
  const g = c.createLinearGradient(0, 0, W * .6, H); g.addColorStop(0, shade(color, .06)); g.addColorStop(.3, shade(color, -.12)); g.addColorStop(.72, shade(color, -.68)); g.addColorStop(1, shade(color, -.86));
  c.fillStyle = g; c.fillRect(0, 0, W, H); engrave(c, W, H, kind, shade(color, .5) + '66');
  c.fillStyle = '#fff'; c.textBaseline = 'alphabetic';
  if (fig) {
    const x = logo ? 122 : 38; if (logo) tile(c, logo, 34, 30, 72);
    fit(c, name, W - 38 - x, 42, 600); c.fillText(name, x, 80);
    const s = fit(c, fig, W - 76, 124, 700); c.fillText(fig, 34, 104 + s * .95);
    c.fillStyle = '#ffffffe0'; fit(c, sub ?? '', W - 76, 34, 500); c.fillText(sub ?? '', 38, 104 + s * .95 + 56);
  } else {
    if (logo) tile(c, logo, 34, 34, 126);
    else { c.font = '700 132px Onest'; c.letterSpacing = '-6px'; c.fillText(code, 32, 150); c.letterSpacing = '0px'; }
    fit(c, name, W - 76, 44, 600); c.fillText(name, 38, 222);
  }
  chip(c, 40, 380, 104);
  if (!tex) { tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8; }
  tex.needsUpdate = true; return tex;
}
function chip(c, x, y, w) {
  const h = w * .78, g = c.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, '#f4ead0'); g.addColorStop(.5, '#cdb98a'); g.addColorStop(1, '#efe2bf');
  c.fillStyle = g; c.beginPath(); c.roundRect(x, y, w, h, 14); c.fill(); c.strokeStyle = '#6d5c33a0'; c.lineWidth = 2.5;
  c.beginPath(); for (const k of [.33, .67]) { c.moveTo(x, y + h * k); c.lineTo(x + w * .32, y + h * k); c.moveTo(x + w * .68, y + h * k); c.lineTo(x + w, y + h * k); } c.stroke();
  c.beginPath(); c.roundRect(x + w * .32, y + h * .14, w * .36, h * .72, 10); c.stroke();
}

function tile(c, img: HTMLImageElement, x: number, y: number, s: number) {
  c.save(); c.fillStyle = '#fff'; c.beginPath(); c.roundRect(x, y, s, s, s * .24); c.fill(); c.clip();
  const pad = s * .13, k = Math.min((s - pad * 2) / img.naturalWidth, (s - pad * 2) / img.naturalHeight), w = img.naturalWidth * k, h = img.naturalHeight * k;
  c.drawImage(img, x + (s - w) / 2, y + (s - h) / 2, w, h); c.restore();
}
const loaded = new Map<string, HTMLImageElement | null>();
/* The bank's own picture as a texture, and the colour at its edge for the side of the card */
const arts = new WeakMap<T.WebGLRenderer, Map<string, T.Texture>>();
export function artMap(gl: T.WebGLRenderer, src: string) {
  const img = logoOf(src); if (!img) return null;
  const mine = arts.get(gl) ?? arts.set(gl, new Map()).get(gl)!; let x = mine.get(src);
  if (!x) { x = new T.Texture(img); x.colorSpace = T.SRGBColorSpace; x.anisotropy = 8; x.needsUpdate = true; mine.set(src, x); }
  return x;
}
export function rimOf(img: HTMLImageElement) {
  const c = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true })!;
  c.drawImage(img, img.naturalWidth * .3, img.naturalHeight * .97, img.naturalWidth * .4, img.naturalHeight * .02, 0, 0, 1, 1); const [r, g, b] = c.getImageData(0, 0, 1, 1).data;
  return `rgb(${r},${g},${b})`;
}
/* The figure stands above a real card, so nothing is printed over the bank's design */
export function tag(tex: T.CanvasTexture | null, fig: string, sub: string) {
  const cv: HTMLCanvasElement = (tex?.image as HTMLCanvasElement) || Object.assign(document.createElement('canvas'), { width: 1024, height: 132 }), c = cv.getContext('2d')!;
  c.clearRect(0, 0, 1024, 132); c.textBaseline = 'alphabetic'; c.fillStyle = '#fff'; c.font = '600 96px Onest'; c.letterSpacing = '-3px'; c.fillText(fig, 4, 96); const x = c.measureText(fig).width + 26;
  c.letterSpacing = '0px'; c.fillStyle = '#d9d1ff'; fit(c, sub, 1016 - x, 44, 500); if (sub) c.fillText(sub, x, 94);
  if (!tex) { tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8; } tex.needsUpdate = true; return tex;
}
export const loadLogos = (urls: (string | null)[]) => Promise.all([...new Set(urls)].filter((u): u is string => !!u && !loaded.has(u)).map(async u => { const i = new Image(); i.src = u; loaded.set(u, await i.decode().then(() => i.naturalWidth ? i : null, () => null)); }));
export const logoOf = (u: string | null) => u ? loaded.get(u) ?? null : null;
export const fontReady = () => Promise.race([Promise.all(['500', '600', '700'].map(w => document.fonts.load(`${w} 40px Onest`, 'Əəğş₼'))), new Promise(r => setTimeout(r, 2500))]).catch(() => {});
