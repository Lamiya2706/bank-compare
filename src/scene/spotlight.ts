/* One large card for the campaign area. It turns with the scroll, and leans a little towards the pointer. */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { T, stage, slab, portrait, shade, fontReady, calm, loadLogos, logoOf, artMap, rimOf, type Face } from './kit';
gsap.registerPlugin(ScrollTrigger);

export async function openCard({ canvas, section, face }: { canvas: HTMLCanvasElement; section: HTMLElement; face: Face }) {
  const { gl, scene, cam, draw, onFrame, close } = stage(canvas, 26);
  await fontReady(); await loadLogos([face.logo, face.art?.src ?? null]);
  const key = new T.DirectionalLight('#f1ecff', 2.4), rimL = new T.DirectionalLight('#7a4dff', 6), rimR = new T.DirectionalLight('#4a3bff', 5);
  key.position.set(-3, 5, 9); rimL.position.set(-9, 2, -3); rimR.position.set(9, 4, -3); scene.add(key, rimL, rimR, new T.AmbientLight('#fff', .5));
  const art = face.art && artMap(gl, face.art.src), side = !!art && face.art!.w > face.art!.h, map = art || portrait(null, face, logoOf(face.logo)), card = new T.Mesh(side ? slab(3.41, 2.15, .17, .07) : slab(2.15, 3.41, .17, .07), [new T.MeshPhysicalMaterial({ map, roughness: .36, clearcoat: art ? .15 : 1, specularIntensity: art ? .4 : 1, clearcoatRoughness: .1 }), new T.MeshStandardMaterial({ color: art ? rimOf(logoOf(face.art!.src)!) : shade(face.color, .35), roughness: .4 })]);
  scene.add(card); cam.position.z = 10.4;
  const s = { p: calm ? .45 : 0, x: 0, y: 0 };
  onFrame(() => { card.rotation.set(-.16 + s.p * .34 + s.y * .16, -.95 + s.p * 1.75 + s.x * .22, .2 - s.p * .34); card.position.y = (s.p - .5) * -.35; });
  const x = gsap.quickTo(s, 'x', { duration: .5, ease: 'power3.out', onUpdate: draw }), y = gsap.quickTo(s, 'y', { duration: .5, ease: 'power3.out', onUpdate: draw });
  const lean = (e: PointerEvent) => { if (e.pointerType !== 'mouse') return; const b = canvas.getBoundingClientRect(); x((e.clientX - b.left) / b.width * 2 - 1); y((e.clientY - b.top) / b.height * 2 - 1); };
  const size = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; gl.setSize(w, h, false); cam.aspect = w / h; cam.position.z = Math.max(side ? 13.6 : 10.4, (side ? 11.4 : 7.4) / Math.min(1, cam.aspect * 1.15)); cam.updateProjectionMatrix(); draw(); };
  const ro = new ResizeObserver(size); ro.observe(canvas); size();
  const turn = calm ? null : gsap.to(s, { p: 1, ease: 'none', onUpdate: draw, scrollTrigger: { trigger: section, start: 'top 85%', end: 'bottom 45%', scrub: .6 } });
  if (!calm) section.addEventListener('pointermove', lean);
  return () => { ro.disconnect(); turn?.scrollTrigger?.kill(); turn?.kill(); section.removeEventListener('pointermove', lean); close(); };
}
