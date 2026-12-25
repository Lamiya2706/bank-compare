/* Motion helpers. Movement always explains something here: what re-ordered, what is being read, what just arrived. */
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLayoutEffect, useRef, type RefObject } from 'react';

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
      else gsap.fromTo(el, { y: old - top + (Number(gsap.getProperty(el, 'y')) || 0) }, { y: 0, duration: .32, ease: 'power3.out', overwrite: true, clearProps: 'transform' });
    });
    was.current = now;
  }, [order]);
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
