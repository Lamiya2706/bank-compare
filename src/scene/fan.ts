/* Voice version: one card per bank, held as a fan. It holds still while someone speaks, only the lines behind it move. An answer re-deals it. */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { T, stage, slab, portrait, shade, fontReady, calm, loadLogos, logoOf, artMap, rimOf, tag, type Face } from './kit';
export type { Face };
gsap.registerPlugin(ScrollTrigger);

/* The voice, drawn as flowing lines. They drift for a few seconds, rest, and swell while someone speaks. */
const waves = () => {
  const u = { t: { value: 0 }, e: { value: 0 }, show: { value: 0 }, res: { value: new T.Vector2(1, 1) } };
  const m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
    uniforms: u, transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 v; void main(){ v = position.xy; gl_Position = vec4(position.xy, 1., 1.); }',
    fragmentShader: `varying vec2 v; uniform float t, e, show; uniform vec2 res;
      void main(){
        float asp = res.x / res.y; vec2 p = vec2(v.x * asp, v.y) * .5;
        float swell = 1. + e * 1.1;
        float f = p.x * .5 + p.y * .85 + swell * (.085 * sin(p.x * 3.1 + p.y * 1.7 + t * .5) + .05 * sin(p.x * 6.3 - p.y * 4.1 - t * .72) + .026 * sin(p.y * 11. + p.x * 3. + t));
        float phase = f * 150., w = fwidth(phase), s = sin(phase);
        float thick = .15 + .5 * sin(p.x * 2.4 - p.y * 3.2 + t * .3);
        float line = smoothstep(-w, w, s - thick * .7);
        vec2 q = p / vec2(max(asp, .8) * .5, .5);
        float hole = length((q - vec2(0., .16)) * vec2(1.12, 1.25));
        float mask = smoothstep(.72 - e * .16, 1.25 - e * .12, hole) * smoothstep(-1.05, .1, q.y + abs(q.x) * .3);
        float reveal = smoothstep(0., .5, show * 2.2 - (1. - abs(q.x)) - .2);
        vec3 c = mix(vec3(.16, .1, .86), vec3(.56, .3, 1.), clamp(.5 + q.y * .45 + .3 * sin(p.x * 3. + t * .2), 0., 1.));
        gl_FragColor = vec4(c, line * mask * reveal * (.8 + e * .2));
      }` }));
  m.frustumCulled = false; m.renderOrder = -1; return { m, u };
};

/* In the fan every card stands upright. A wide design is turned as a whole, so its left edge is at the top and its logo at the top right. */
const upright = (g: T.BufferGeometry) => { const uv = g.attributes.uv!; for (let i = 0; i < uv.count; i++) uv.setXY(i, 1 - uv.getY(i), uv.getX(i)); return g; };
const CW = 2.15, CH = 3.41, R = 13;
export type Fan = { deal: (list: Face[], first?: boolean) => void; listen: (on: boolean) => void; stir: () => void; close: () => void };
type Options = { canvas: HTMLCanvasElement; hero: HTMLElement; above: HTMLElement; onPick: (id: string) => void };
export async function openFan({ canvas, hero, above, onPick }: Options): Promise<Fan> {
  const { gl, scene, cam, draw, onFrame, close: closeStage } = stage(canvas, 24);
  await fontReady();
  const key = new T.DirectionalLight('#f1ecff', 2.2); key.position.set(-5, 9, 12); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 5; key.shadow.bias = -.0006; key.shadow.normalBias = .02;
  Object.assign(key.shadow.camera, { left: -13, right: 13, top: 8, bottom: -8, near: 1, far: 40 }); scene.add(key, new T.AmbientLight('#fff', .5));
  cam.position.set(0, 0, 30);
  const rimL = new T.DirectionalLight('#7a4dff', 3.2), rimR = new T.DirectionalLight('#4a3bff', 2.6); rimL.position.set(-9, 3, -2); rimR.position.set(9, 4, -1); scene.add(rimL, rimR);
  const field = waves(); scene.add(field.m); let last = 0, speed = calm ? 0 : 1, awake = performance.now() + 9000;
  if (calm) { field.u.show.value = 1; field.u.t.value = 4; }
  const deck = new T.Group(), geo = slab(CW, CH, .17, .055), turned = upright(slab(CW, CH, .17, .055)), label = new T.PlaneGeometry(3.3, 3.3 * 132 / 1024), cards: any[] = []; scene.add(deck);
  const state = { spread: 0, wave: 0, scroll: 0, high: 0, low: 0 }; let on = false, hot: any = null, timeline: gsap.core.Timeline | null = null, top0 = 0, turn = 0;

  // Pose: slot (place in the fan, centre 0), up (raised by rank or pointer)
  function pose() {
    for (const c of cards) {
      const s = c.s, a = s.slot * s.step * state.spread, lift = s.up + s.hover * .45, r = R + lift;
      c.position.set(Math.sin(a) * r, Math.cos(a) * r - R - (1 - state.spread) * 1.4 - s.drop * 6, s.z);
      c.rotation.set(-.2, .26 - s.face * .26, -a);
    }
    deck.position.y = top0 + (state.high * .75 - state.low * .24) * deck.scale.x - state.scroll * 1.6; deck.rotation.z = state.scroll * -.1;
  }
  const poke = () => { if (calm) return; awake = performance.now() + 7000; draw(); };
  onFrame(now => {
    const dt = Math.min(.05, (now - last) / 1000 || 0), resting = now > awake && !on, seen = state.scroll < 1; last = now;
    speed += ((resting ? 0 : 1) - speed) * .03; if (calm || (resting && speed < .02)) speed = 0;
    field.u.t.value += dt * speed * (1 + state.wave * 3.2); field.u.e.value = state.wave; if (on || state.wave > .01) state.wave += ((on ? .55 : 0) - state.wave) * .06; else state.wave = 0; pose(); return seen && (on || state.wave > 0 || speed > 0); });
  const anim = { onUpdate: draw };

  function make(n) {
    while (cards.length < n) {
      const m: any = new T.Mesh(geo, [new T.MeshPhysicalMaterial({ roughness: .42, clearcoat: .7, clearcoatRoughness: .16 }), new T.MeshStandardMaterial({ roughness: .5 })]);
      m.castShadow = m.receiveShadow = true; m.s = { slot: 0, step: .07, up: 0, hover: 0, z: 0, drop: 0, face: 0 }; m.own = null; m.tag = new T.Mesh(label, new T.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false })); m.add(m.tag); deck.add(m); cards.push(m);
    }
  }
  function dress(list) {
    const top = list.find(d => d.best); state.high = top ? 0 : 1; state.low = top?.art ? 1 : 0;
    make(list.length); const mid = (list.length - 1) / 2, wide = list.length > 11;
    cards.forEach((c, i) => {
      c.visible = i < list.length; if (!c.visible) return;
      const d = list[i], [face, edge] = c.material, art = d.art && artMap(gl, d.art.src), side = !!art && d.art.w > d.art.h;
      face.map = art || (c.own = portrait(c.own, d, logoOf(d.logo))); face.clearcoat = art ? .06 : .7; face.specularIntensity = art ? .25 : 1; face.roughness = art ? .55 : .42; face.needsUpdate = true; edge.color.set(art ? rimOf(logoOf(d.art.src)!) : shade(d.color, .3)); c.d = d; c.geometry = side ? turned : geo;
      c.tag.visible = !!art && !!d.fig; if (c.tag.visible) { c.tag.material.map = c.words = tag(c.words, d.fig, d.best ? d.sub ?? '' : ''); c.tag.material.needsUpdate = true; c.tag.position.set(-CW / 2 + 1.72, CH / 2 + .26, .04); }
      const slot = i - mid; Object.assign(c.s, { slot: slot + (d.best || wide ? 0 : Math.sign(slot) * .3), step: wide ? .1 : .15, z: d.best ? .5 : (wide ? -1 : 1) * (i * .06 - list.length * .03), up: 0, hover: 0, face: d.best ? 1 : wide ? 2 : 0 });
    });
  }
  async function deal(list: Face[], first = false) {
    const mine = ++turn; await loadLogos(list.flatMap(d => [d.logo, d.art?.src ?? null])); if (mine !== turn) return; // a newer hand is on its way
    poke();
    timeline?.kill(); hot = null;
    if (calm) { dress(list); cards.forEach(c => c.s.up = c.d?.best ? .75 : 0); state.spread = 1; draw(); return; }
    timeline = gsap.timeline({ defaults: anim });
    if (first) { dress(list); state.spread = 0; cards.forEach(c => c.s.drop = 1); }
    else timeline.to(state, { spread: 0, duration: .34, ease: 'power3.in' }).add(() => dress(list));
    timeline.add(() => {
      const open = gsap.timeline({ defaults: anim }); timeline = open;
      const on = cards.filter(c => c.visible);
      if (first) open.to(on.map(c => c.s), { drop: 0, duration: .7, ease: 'power3.out', stagger: .012 }, 0);
      open.to(state, { spread: 1, duration: first ? 1.15 : .8, ease: 'expo.out' }, first ? .3 : 0);
      const best = on.find(c => c.d.best); if (best) open.to(best.s, { up: .75, duration: .6, ease: 'back.out(1.5)' }, .35);
    });
  }

  function size() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    gl.setSize(w, h, false); field.u.res.value.set(w, h); cam.aspect = w / h; cam.updateProjectionMatrix();
    const H = 2 * cam.position.z * Math.tan(T.MathUtils.degToRad(12)), px = H / h, cw = Math.min(250, Math.max(172, w * .172)), k = cw * px / CW; deck.scale.setScalar(k);
    // The raised card stops just under the search block, whatever the screen
    const y = above.getBoundingClientRect().bottom - canvas.getBoundingClientRect().top + (w < 700 ? 26 : 30);
    if (!on) top0 = (h / 2 - y) * px - (CH / 2 + .75) * k; draw();
  }
  const ro = new ResizeObserver(size); ro.observe(canvas); ro.observe(above); size();

  const ray = new T.Raycaster(), at = new T.Vector2();
  const hit = e => { const b = canvas.getBoundingClientRect(); at.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); ray.setFromCamera(at, cam); return ray.intersectObjects(cards.filter(c => c.visible))[0]?.object; };
  const heat = c => { if (c === hot || (on && c)) return; for (const x of [hot, c]) if (x) gsap.to(x.s, { hover: x === c ? 1 : 0, duration: calm ? 0 : .28, ease: 'power3.out', overwrite: 'auto', ...anim }); hot = c; canvas.style.cursor = c?.d.id ? 'pointer' : ''; };
  hero.addEventListener('pointermove', poke, { passive: true });
  if (!calm) gsap.to(field.u.show, { value: 1, duration: 2.2, ease: 'power2.out', ...anim });
  canvas.addEventListener('pointermove', e => e.pointerType === 'mouse' && heat(hit(e))); canvas.addEventListener('pointerleave', () => heat(null));
  canvas.addEventListener('click', e => { const c: any = hit(e); if (c?.d.id) onPick(c.d.id); });
  const scroll = calm ? null : ScrollTrigger.create({ trigger: hero, start: 'top top', end: 'bottom top', scrub: true, onUpdate: s => { state.scroll = s.progress; draw(); } });
  const close = () => { turn++; timeline?.kill(); ro.disconnect(); scroll?.kill(); hero.removeEventListener('pointermove', poke); closeStage(); };
  return { deal, close, listen: v => { if (calm || on === v) return; on = v; poke(); if (!v) size(); if (v) state.wave = Math.max(state.wave, .1); draw(); }, stir: () => { if (!calm) { state.wave = 1.15; draw(); } } };
}
