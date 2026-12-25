import { useEffect, useRef, useState } from 'react';
import { bankIndex, bankOf, bigArt, brandOf, data, faceArt } from '../data';
import { t, tx } from '../lib/i18n';
import type { Hit } from '../lib/rank';
import { keyFigure } from '../lib/words';
import { useVoice } from '../lib/voice';
import type { Fan, Face } from '../scene/fan';
import { Icon } from './ui';

const TRIES: [string, string][] = [['Yanacaq üçün debet kartı', 'A debit card for fuel'], ['5 min manat kredit, 2 illik', 'A 5,000 manat loan for 2 years'], ['10 min manatı 1 illik əmanətə qoymaq', 'Save 10,000 manat for 1 year'], ['Səyahət üçün kart', 'A card for travel']];
const face = (b: string): Face => ({ name: bankOf(b).name, ...brandOf(b), kind: bankIndex(b) % 6, logo: bankOf(b).logo ? './' + bankOf(b).logo : null });

/* Before a search: one card per bank, with the banks whose real card we can show in the middle */
const firstHand: Face[] = data.banks.map(b => ({ ...face(b.id), art: faceArt(b.id) })).sort((a, b) => +!!b.art - +!!a.art).reduce<Face[]>((a, x, i) => i % 2 ? [...a, x] : [x, ...a], []);

/* Best offer in the middle, the next ones to its right and left in turn */
function hand(hits: Hit[]): Face[] {
  const seen = new Set<string>(), list = hits.filter(h => !seen.has(h.item.bank) && seen.add(h.item.bank)).slice(0, 9).map((h, i) => { const k = keyFigure(h); return { ...face(h.item.bank), art: h.kind === 'card' ? bigArt(h.item.id) : null, id: h.item.id, best: !i, fig: k?.[0], sub: k?.[1] }; });
  return list.reduce<Face[]>((a, x, i) => i % 2 ? [...a, x] : [x, ...a], []);
}

type Props = { text: string; asked: boolean; hits: Hit[]; loan: boolean; lang: string; hint: string | null; onAsk: (text: string) => void; onPick: (id: string) => void };
export function Hero({ text, asked, hits, loan, lang, hint, onAsk, onPick }: Props) {
  const [input, setInput] = useState(text), hero = useRef<HTMLElement>(null), above = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), box = useRef<HTMLInputElement>(null);
  const fan = useRef<Fan | null>(null), pick = useRef(onPick); pick.current = onPick;
  const cards = () => asked ? hand(hits) : firstHand, latest = useRef(cards); latest.current = cards;
  const voice = useVoice({ onText: setInput, onDone: s => { setInput(s); onAsk(s); }, onSound: () => fan.current?.stir(), onFail: () => box.current?.focus() });

  useEffect(() => setInput(text), [text]);
  useEffect(() => {
    let gone = false;
    // The page works without WebGL: it simply has no fan
    import('../scene/fan').then(m => m.openFan({ canvas: canvas.current!, hero: hero.current!, above: above.current!, onPick: id => pick.current(id) })).then(f => { if (gone) return f.close(); fan.current = f; f.deal(latest.current(), true); }).catch(e => console.warn('No 3D scene:', e));
    return () => { gone = true; fan.current?.close(); fan.current = null; };
  }, []);
  useEffect(() => { fan.current?.deal(latest.current()); }, [hits, asked, lang]);
  useEffect(() => { fan.current?.listen(voice.on); }, [voice.on]);

  const best = asked ? hits[0] : null, k = best && keyFigure(best);
  return <section className="hero" id="top" ref={hero}>
    <canvas ref={canvas} aria-hidden="true" />
    <div className="ask" ref={above}>
      <h1>{t('Bankdan nə', 'Say what you')} <VoiceLines on={voice.on} /> {t('istədiyinizi deyin', 'need from a bank')}</h1>
      <form id="ask" role="search" onSubmit={e => { e.preventDefault(); onAsk(input.trim() || t(...TRIES[0])); }}>
        <button type="button" id="mic" aria-pressed={voice.on} aria-label={t('Səslə axtar', 'Search by voice')} onClick={voice.toggle}><Icon n="mic" /></button>
        <input id="q" ref={box} enterKeyHint="search" autoComplete="off" value={input} onChange={e => setInput(e.target.value)} aria-label={t('Nə axtarırsınız?', 'What are you looking for?')} placeholder={t(...TRIES[0])} />
        <button id="find" aria-label={t('Tap', 'Find')}><Icon n="search" />{t('Tap', 'Find')}</button>
      </form>
      <div className="reply">
        <p id="say" role="status" className={best && (voice.on || !voice.message) && !hint ? 'found' : ''}>{voice.message ?? hint ?? (best
          ? <><span>{loan ? t('Ən aşağı faiz', 'Lowest rate') : t('Ən uyğunu', 'Best match')}: <b>{bankOf(best.item.bank).name}, {k ? k[0] : tx(best.item.name)}</b> {k?.[1]}</span> <a href="#results">{t(`${hits.length} təklifin hamısı`, hits.length === 1 ? 'See the offer' : `See all ${hits.length} offers`)}<Icon n="down" /></a></>
          : asked ? t('Bu şərtlərə uyğun təklif tapılmadı. Məbləği və ya müddəti dəyişin.', 'No offer fits these terms. Try another amount or term.')
          : t('Mikrofona basıb danışın və ya yazın.', 'Press the microphone and speak, or type.'))}</p>
        <div className="tries">{TRIES.map(x => <button type="button" key={x[1]} onClick={() => onAsk(t(...x))}>{t(...x)}</button>)}</div>
      </div>
    </div>
  </section>;
}

/* The small voice drawn in the headline */
function VoiceLines({ on }: { on: boolean }) {
  const svg = useRef<SVGSVGElement>(null), s = useRef({ level: .35, t: 0 });
  useEffect(() => {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches; let raf = 0;
    const draw = () => svg.current?.querySelectorAll('path').forEach((p, k) => {
      let d = ''; for (let x = 14; x <= 106; x += 3) { const env = Math.sin((x - 14) / 92 * Math.PI) ** 2; d += `${d ? 'L' : 'M'}${x} ${(32 + env * 21 * s.current.level * Math.sin(x * (.13 + k * .045) + s.current.t * (1 + k * .3) + k) * (1 - k * .22)).toFixed(1)}`; } p.setAttribute('d', d);
    });
    const step = () => { s.current.level += ((on ? .75 : .35) - s.current.level) * .1; s.current.t += .16; draw(); if (on || s.current.level > .37) raf = requestAnimationFrame(step); };
    if (calm) draw(); else step();
    return () => cancelAnimationFrame(raf);
  }, [on]);
  return <svg className="voice" viewBox="0 0 120 64" aria-hidden="true" ref={svg}><path /><path /><path /></svg>;
}
