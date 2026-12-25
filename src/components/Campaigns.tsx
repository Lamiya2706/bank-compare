import { useEffect, useMemo, useRef, useState } from 'react';
import { bankIndex, bankOf, bigArt, brandOf } from '../data';
import type { Campaign, Card } from '../data/types';
import { daysLeft, showable, spotlight, stateOf } from '../lib/campaigns';
import { useMore } from '../lib/motion';
import { day, t, tx } from '../lib/i18n';
import { cardFigure, cardName, facts, host } from '../lib/words';
import { Button, CloseButton, Dialog, More, Pick, Title } from './controls';
import { BankMark, Ext, Icon, List, Source } from './ui';
import { Light } from './Light';

const SHORT = 9;
export function Campaigns({ lang }: { lang: string }) {
  const star = useMemo(() => spotlight(), []), all = useMemo(() => showable().sort((a, b) => (a.end ?? '9').localeCompare(b.end ?? '9')), []);
  const [bank, setBank] = useState(''), tiles = useRef<HTMLDivElement>(null), { more, toggle, reset } = useMore(tiles, SHORT), [open, setOpen] = useState<Campaign | null>(null);
  const banks = [...new Set(all.map(c => c.bank))], shown = all.filter(c => !bank || c.bank === bank), list = more ? shown : shown.slice(0, SHORT);
  if (!all.length) return null;
  return <section className="band camps" id="campaigns"><div className="in">
    {star && <Spotlight {...star} lang={lang} onOpen={setOpen} />}
    <header className="head"><Light>{t('Bankların kampaniyaları', 'Bank campaigns')}</Light>
      {banks.length > 1 && <div className="which"><Pick label={t('Bank', 'Bank')} value={bank || 'all'} onChange={v => { reset(); setBank(v === 'all' ? '' : v); }} options={[{ value: 'all', label: t('Hamısı', 'All') }, ...banks.map(b => ({ value: b, label: bankOf(b).name }))]} /></div>}</header>
    <div className="tiles" ref={tiles}>{list.map(c => <button type="button" className="tile" key={c.id} data-row={c.id} onClick={() => setOpen(c)}>
      <span className="by"><BankMark id={c.bank} /><span>{bankOf(c.bank).name}{c.partner && <small>{c.partner}</small>}</span></span>
      <b>{tx(c.title)}</b>{c.summary && <span className="sm">{tx(c.summary)}</span>}<When c={c} /></button>)}</div>
    {shown.length > SHORT && <More open={more} onClick={toggle}>{t(`Qalan ${shown.length - SHORT} kampaniyanı göstər`, `Show ${shown.length - SHORT} more`)}</More>}
    <p className="demo">{t('Kampaniyaların müddəti bitəndə siyahıdan özü çıxır. Heç bir bank bu yer üçün ödəmir.', 'Campaigns leave this list when they end. No bank pays to appear here.')}</p>
  </div>{open && <CampaignDialog c={open} onClose={() => setOpen(null)} />}</section>;
}
function When({ c }: { c: Campaign }) {
  const s = stateOf(c), left = c.end ? daysLeft(c.end) : null;
  return <span className={'when' + (left != null && left <= 14 ? ' near' : '')}>{s === 'soon' ? t(`${day(c.start!)} başlayır`, `Starts ${day(c.start!)}`) : left == null ? t('Son tarix göstərilməyib', 'No end date given') : left === 0 ? t('Bu gün bitir', 'Ends today') : left <= 14 ? t(`${left} gün qalıb`, `${left} ${left === 1 ? 'day' : 'days'} left`) : t(`${day(c.end!)} tarixinədək`, `Until ${day(c.end!)}`)}</span>;
}
function CampaignDialog({ c, onClose }: { c: Campaign; onClose: () => void }) {
  return <Dialog onClose={onClose} className="camp">{close => <div className="body"><header><BankMark id={c.bank} /><div><Title>{tx(c.title)}</Title><p>{bankOf(c.bank).name}</p></div><CloseButton onClick={close} /></header>
    <p className="span"><When c={c} />{c.start && c.end && <><span className="sm">{day(c.start)} – {day(c.end)}</span></>}</p>
    {c.summary && <p>{tx(c.summary)}</p>}
    {c.benefits.length > 0 && <><h4>{t('Nə qazanırsınız', 'What you get')}</h4><List of={c.benefits} className="ticks" /></>}
    {c.conditions.length > 0 && <><h4>{t('Şərtlər', 'Conditions')}</h4><List of={c.conditions} /></>}
    {c.cards.some(cardName) && <p><b>{t('Kart', 'Card')}:</b> {c.cards.map(cardName).filter(Boolean).join(', ')}</p>}
    <Button asChild className="go"><Ext href={c.src}>{t('Bankın səhifəsində bax', 'See it on the bank’s page')} <Icon n="out" /></Ext></Button><Source i={c} /></div>}</Dialog>;
}

function Spotlight({ card, live, past, lang, onOpen }: { card: Card; live: Campaign[]; past: Campaign[]; lang: string; onOpen: (c: Campaign) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null), root = useRef<HTMLElement>(null), [flat, setFlat] = useState(false), fig = cardFigure(card), brand = brandOf(card.bank);
  useEffect(() => {
    let stop: (() => void) | null = null, gone = false;
    // Build the 3D card only when the section is near
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return; io.disconnect();
      import('../scene/spotlight').then(m => m.openCard({ canvas: canvas.current!, section: root.current!, face: { ...brand, art: bigArt(card.id), name: tx(card.name).split(' / ')[0], kind: bankIndex(card.bank) % 6, logo: bankOf(card.bank).logo ? './' + bankOf(card.bank).logo : null, fig: fig?.[0], sub: fig?.[1] } })).then(f => { if (gone) f(); else stop = f; }).catch(() => setFlat(true));
    }, { rootMargin: '600px' });
    io.observe(root.current!);
    return () => { gone = true; io.disconnect(); stop?.(); };
  }, [lang]);
  const f = facts({ kind: 'card', item: card, score: 0 });
  return <article className={'spot' + (flat ? ' flat' : '')} ref={root}>
    <div className="stage"><canvas ref={canvas} key={lang} aria-hidden="true" /></div>
    <div className="story">
      <p className="by"><BankMark id={card.bank} /><span>{bankOf(card.bank).name}</span></p>
      <h2>{tx(card.name)}</h2>
      <dl className="facts">{f.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
      <Button asChild className="go"><Ext href={card.src}>{t('Kartı bankda sifariş et', 'Get the card at the bank')} <Icon n="out" /></Ext></Button>
      <h3>{t('Hazırda davam edən kampaniyalar', 'Running now')}</h3>
      <ul className="now">{live.map(c => <li key={c.id}><button type="button" onClick={() => onOpen(c)}><b>{tx(c.title)}</b><When c={c} /></button></li>)}</ul>
      {past.map(p => p.start && p.end && <p className="past" key={p.id}><b>{tx(p.title)}.</b> {t(`Son dəfə ${day(p.start)} – ${day(p.end)} tarixlərində keçirilib. Yeni tarix hələ elan olunmayıb.`, `Last ran ${day(p.start)} – ${day(p.end)}. No new dates are announced yet.`)} <Ext href={p.src}>{host(p.src)}</Ext></p>)}
      <h3>{t('Bu kartı niyə almalısınız', 'Why get this card')}</h3>
      <List of={card.benefits} className="why" />
      <Source i={card} />
    </div>
  </article>;
}
