/* The menu. A white pill follows the section being read; on a phone the menu says where you are and opens downwards. */
import { Button } from '@chakra-ui/react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { t, type Lang } from '../lib/i18n';
import { useSection } from '../lib/motion';
import { Fold, Segments } from './controls';

const items = () => [
  { id: 'results', name: t('Nəticələr', 'Results') }, { id: 'campaigns', name: t('Kampaniyalar', 'Campaigns') }, { id: 'cashback', name: t('Keşbek', 'Cashback') },
  { id: 'deposits', name: t('Əmanətlər', 'Deposits') }, { id: 'offer', name: t('Mənim təklifim', 'My offer') }, { id: 'advice', name: t('Məsləhətlər', 'Advice') }
];
const IDS = ['top', 'results', 'campaigns', 'cashback', 'deposits', 'offer', 'advice'];

export function Nav({ lang, onLang }: { lang: Lang; onLang: (l: Lang) => void }) {
  const list = items(), [at, go] = useSection(IDS), [open, setOpen] = useState(false), root = useRef<HTMLElement>(null), row = useRef<HTMLDivElement>(null), pill = useRef<HTMLDivElement>(null), here = list.find(x => x.id === at);

  // The white copy of the links is cut to the active one, so its text changes colour exactly where the pill passes
  useLayoutEffect(() => {
    const place = () => {
      const box = row.current, p = pill.current, link = box?.querySelector<HTMLElement>('[aria-current]'); if (!box || !p) return;
      p.dataset.on = String(!!link); if (!link) return;
      const l = link.offsetLeft, r = box.clientWidth - l - link.offsetWidth; p.style.clipPath = `inset(0 ${r}px 0 ${l}px round 13px)`;
    };
    place(); const ro = new ResizeObserver(place); ro.observe(row.current!); return () => ro.disconnect();
  }, [at, lang]);
  useEffect(() => {
    if (!open) return;
    const out = (e: PointerEvent) => { if (!root.current!.contains(e.target as Node)) setOpen(false); }, esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); root.current!.querySelector<HTMLElement>('.burger')?.focus(); } };
    document.addEventListener('pointerdown', out); document.addEventListener('keydown', esc); return () => { document.removeEventListener('pointerdown', out); document.removeEventListener('keydown', esc); };
  }, [open]);

  const link = (x: { id: string; name: string }) => <a key={x.id} href={'#' + x.id} aria-current={x.id === at ? 'true' : undefined} onClick={() => { go(x.id); setOpen(false); }}>{x.name}</a>;
  const tongue = <Segments quiet label="Dil / Language" value={lang} onChange={v => onLang(v as Lang)} options={[{ value: 'az', label: 'AZ' }, { value: 'en', label: 'EN' }]} />;
  return <nav aria-label={t('Əsas', 'Main')} ref={root} data-open={open}>
    <div className="bar"><a className="logo" href="#top" onClick={() => { go('top'); setOpen(false); }}>Hansıbank</a>
      <div className="links" ref={row}>{list.map(link)}<div className="pill" aria-hidden="true" ref={pill} data-on="false">{list.map(x => <span key={x.id}>{x.name}</span>)}</div></div>
      <span className="here" aria-hidden="true">{here && <span key={here.id + lang}>{here.name}</span>}</span>
      <div className="speak">{tongue}</div>
      <Button type="button" variant="ghost" className="burger" aria-expanded={open} aria-label={open ? t('Menyunu bağla', 'Close the menu') : t('Menyunu aç', 'Open the menu')} onClick={() => setOpen(!open)}><i /><i /></Button></div>
    <div className="sheet"><Fold open={open}><div className="menu">{list.map(link)}<div className="speak in">{tongue}</div></div></Fold></div>
  </nav>;
}
