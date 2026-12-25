import type { ComponentProps, CSSProperties } from 'react';
import { artOf, bankOf, brandOf } from '../data';
import { t, tx } from '../lib/i18n';
import type { Text } from '../data/types';
import type { Hit } from '../lib/rank';
import { facts, host, smallPrint, sourceLine } from '../lib/words';

const ICON = {
  mic: <><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></>, search: <><circle cx="11" cy="11" r="6.5" /><path d="m16 16 5 5" /></>,
  x: <path d="M5 5l14 14M19 5 5 19" />, ok: <path d="m4 12.5 5.5 5.5L20 6.5" />, down: <path d="m5 9 7 7 7-7" />, out: <path d="M8 16 17 7M9 7h8v8" />
};
export const Icon = ({ n }: { n: keyof typeof ICON }) => <svg className="i" viewBox="0 0 24 24" aria-hidden="true">{ICON[n]}</svg>;

/* A bank's icon: its logo, or a small card in its colour when we have no logo file */
export function BankMark({ id }: { id: string }) {
  const { logo } = bankOf(id), b = brandOf(id);
  return logo ? <span className="mark"><img src={'./' + logo} alt="" loading="lazy" /></span> : <span className="mono" style={{ '--b': b.color } as object} aria-hidden="true">{b.code}</span>;
}
/* A card in a list: the bank's own picture of it, or the bank's mark when no picture is published */
/* Outside the fan every card lies flat. An upright design is turned as a whole, so its top edge is on the left. */
export function CardArt({ src, w, h, alt = '', className = '' }: { src: string; w: number; h: number; alt?: string; className?: string }) {
  return <span className={`lying ${h > w ? 'turned ' : ''}${className}`} style={{ '--r': Math.min(w, h) / Math.max(w, h) } as CSSProperties}><img src={src} width={w} height={h} alt={alt} loading="lazy" /></span>;
}
export function CardMark({ id, bank }: { id: string; bank: string }) {
  const a = artOf(id);
  return <span className="pic">{a ? <CardArt src={`./cards/s/${id}.webp`} w={a.w} h={a.h} /> : <BankMark id={bank} />}</span>;
}
export const Ext = ({ children, ...a }: ComponentProps<'a'>) => <a {...a} target="_blank" rel="noopener">{children}</a>;
export const List = ({ of, className }: { of: Text[]; className?: string }) => <ul className={className}>{of.map(x => <li key={x.az}>{tx(x)}</li>)}</ul>;
export const Source = ({ i }: { i: { src: string; checked: string | null; bank: string; sourceType?: string } }) =>
  <p className="src">{t('Mənbə', 'Source')}: <Ext href={i.src}>{host(i.src)}</Ext>, {sourceLine(i)}. <Ext href={bankOf(i.bank).site}>{t('Bankın saytı', "Bank's website")}</Ext></p>;

export function Details({ h }: { h: Hit }) {
  const f = facts(h), i = h.item, req = 'requirements' in i ? i.requirements ?? [] : [], benefits = 'benefits' in i ? i.benefits : [];
  return <>
    {f.length > 0 && <dl className="facts">{f.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>}
    {h.kind === 'deposit' && h.item.rates.length > 0 && <dl className="facts terms">{h.item.rates.map(r => <div key={r.months}><dt>{r.months} {t('ay', 'mo')}</dt><dd>{String(r.rate).replace('.', t(',', '.'))}%</dd></div>)}</dl>}
    {benefits.length > 0 && <><h4>{t('Üstünlüklər', 'Benefits')}</h4><List of={benefits} className="ticks" /></>}
    <p className="needs">{h.kind !== 'deposit' && (req.length ? <><b>{t('Tələblər', 'Requirements')}:</b> {req.map(x => tx(x)).join(', ')}. </> : t('Tələbləri mənbəmiz göstərmir, bankdan dəqiqləşdirin. ', 'Our source doesn’t list the requirements. Check with the bank. '))}{h.kind === 'card' ? smallPrint(h.item) : i.note ? tx(i.note).replace(/\.?$/, '.') : ''}</p>
    <Source i={i} />
  </>;
}
