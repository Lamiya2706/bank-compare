/* Motion helpers. Movement always explains something here: what re-ordered, what is being read, what just arrived. */
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';

gsap.registerPlugin(useGSAP, ScrollTrigger);
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* When a ranked list changes order, rows travel to their new place. Interrupting it mid-way starts from where the row is. */
export function useReorder(list: RefObject<HTMLElement | null>, order: string) {
  const was = useRef(new Map<string, number>());
  useLayoutEffect(() => {
    const now = new Map<string, number>();
    list.current?.querySelectorAll<HTMLElement>('[data-row]').forEach(el => {
      const id = el.dataset.row!, top = el.offsetTop, old = was.current.get(id); now.set(id, top);
      if (calm || !was.current.size || old === top) return;
      if (old == null) gsap.fromTo(el, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: .26, ease: 'power3.out', overwrite: true, clearProps: 'transform,opacity' });
      else gsap.fromTo(el, { y: old - top + (Number(gsap.getProperty(el, 'y')) || 0) }, { y: 0, opacity: 1, duration: .32, ease: 'power3.out', overwrite: true, clearProps: 'transform,opacity' }) /* opacity: the row may still be arriving */;
    });
    was.current = now;
  }, [order]);
}

/* Which section is being read: the one crossing a line 40% down the screen. A chosen link stays active while the page travels past the others. */
export function useSection(ids: string[]): [string, (id: string) => void] {
  const [at, setAt] = useState(ids[0]!), held = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => {
    let raf = 0;
    const read = () => { raf = 0; if (held.current) return; const line = innerHeight * .4; let now = ids[0]!; for (const id of ids) { const el = document.getElementById(id); if (el && el.getBoundingClientRect().top <= line) now = id; } setAt(now); };
    const queue = () => { raf ||= requestAnimationFrame(read); }, settle = () => { clearTimeout(held.current); held.current = undefined; queue(); };
    addEventListener('scroll', queue, { passive: true }); addEventListener('resize', queue); addEventListener('scrollend', settle); addEventListener('wheel', settle, { passive: true }); addEventListener('touchmove', settle, { passive: true }); read();
    return () => { cancelAnimationFrame(raf); clearTimeout(held.current); removeEventListener('scroll', queue); removeEventListener('resize', queue); removeEventListener('scrollend', settle); removeEventListener('wheel', settle); removeEventListener('touchmove', settle); };
  }, []);
  return [at, id => { setAt(id); clearTimeout(held.current); held.current = setTimeout(() => { held.current = undefined; dispatchEvent(new Event('scroll')); }, 1500); }];
}

/* A list that starts short. Opening and closing change its height smoothly, and the button under it keeps its place on screen when closing. */
export function useMore(box: RefObject<HTMLElement | null>, short: number) {
  const [more, setMore] = useState(false), from = useRef<number | null>(null), run = useRef<gsap.core.Tween | null>(null);
  const clear = () => { gsap.set(box.current, { clearProps: 'height,overflow' }); run.current = null; };
  useLayoutEffect(() => {
    const el = box.current, h = from.current; from.current = null; if (!el || h == null || !more) return;
    run.current = gsap.fromTo(el, { height: h, overflow: 'hidden' }, { height: el.scrollHeight, duration: .34, ease: 'power3.out', onComplete: clear });
  }, [more]);
  function toggle() {
    const el = box.current; run.current?.kill(); run.current = null;
    const next = el?.nextElementSibling as HTMLElement | null | undefined, at = next?.getBoundingClientRect().top ?? 0, keep = () => { if (next) scrollBy({ top: next.getBoundingClientRect().top - at, behavior: 'instant' }); };
    if (!el || calm) { setMore(!more); if (more) requestAnimationFrame(keep); return; }
    if (!more) { from.current = el.offsetHeight; return setMore(true); }
    const last = el.querySelectorAll<HTMLElement>('[data-row]')[short - 1]; if (!last) return setMore(false);
    run.current = gsap.fromTo(el, { height: el.offsetHeight, overflow: 'hidden' }, { height: last.offsetTop + last.offsetHeight, duration: .3, ease: 'power3.out', onUpdate: keep, onComplete: () => { setMore(false); clear(); requestAnimationFrame(keep); } });
  }
  return { more, toggle, reset: () => { run.current?.kill(); clear(); setMore(false); } };
}

/* Section titles light up word by word as they are read into view; `.benefit` lines light up as they pass the reading line */
export function useReading(scope: RefObject<HTMLElement | null>, deps: unknown[]) {
  useGSAP(() => {
    if (calm) return;
    gsap.utils.toArray<HTMLElement>('[data-light]').forEach(el => gsap.fromTo(el.querySelectorAll('span'), { opacity: .16 }, { opacity: 1, stagger: .5, ease: 'none', scrollTrigger: { trigger: el, start: 'top 90%', end: 'top 58%', scrub: .4 } }));
    gsap.utils.toArray<HTMLElement>('.why li').forEach(el => gsap.fromTo(el, { opacity: .28, x: 0 }, { opacity: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 82%', end: 'top 62%', scrub: .3 } }));
    // One entrance per group, first items first, gaps shrinking
    ScrollTrigger.batch('.tile', { start: 'top 92%', once: true, onEnter: els => gsap.fromTo(els, { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: .55, ease: 'power3.out', stagger: { amount: .26, ease: 'power2.out' }, clearProps: 'transform,opacity' }) });
  }, { scope, dependencies: deps, revertOnUpdate: true });
}
export { gsap, ScrollTrigger };
