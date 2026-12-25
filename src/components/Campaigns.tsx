import { useEffect, useMemo, useRef, useState } from 'react';
import { bankIndex, bankOf, brandOf } from '../data';
import type { Campaign, Card } from '../data/types';
import { daysLeft, showable, spotlight, stateOf } from '../lib/campaigns';
import { day, t, tx } from '../lib/i18n';
import { cardFigure, cardName, facts, host } from '../lib/words';
import { BankMark, CloseButton, Dialog, Ext, Icon, List, Source } from './ui';
import { Light } from './Light';

export function Campaigns({ lang }: { lang: string }) {
  const star = useMemo(() => spotlight(), []), all = useMemo(() => showable().sort((a, b) => (a.end ?? '9').localeCompare(b.end ?? '9')), []);
  const [bank, setBank] = useState(''), [more, setMore] = useState(false), [open, setOpen] = useState<Campaign | null>(null);
  const banks = [...new Set(all.map(c => c.bank))], shown = all.filter(c => !bank || c.bank === bank), list = more ? shown : shown.slice(0, 9);
  if (!all.length) return null;
  return <section className="band camps" id="campaigns"><div className="in">
    {star && <Spotlight {...star} lang={lang} onOpen={setOpen} />}
    <header className="head"><Light>{t('Kart kampaniyaları', 'Card campaigns')}</Light>
      {banks.length > 1 && <label className="inline">{t('Bank', 'Bank')}<select className="field" value={bank} onChange={e => { setBank(e.target.value); setMore(false); }}><option value="">{t('Hamısı', 'All')}</option>{banks.map(b => <option key={b} value={b}>{bankOf(b).name}</option>)}</select></label>}</header>
    <div className="tiles">{list.map(c => <button type="button" className="tile" key={c.id} onClick={() => setOpen(c)}>
      <span className="by"><BankMark id={c.bank} /><span>{bankOf(c.bank).name}{c.partner && <small>{c.partner}</small>}</span></span>
      <b>{tx(c.title)}</b>{c.summary && <span className="sm">{tx(c.summary)}</span>}<When c={c} /></button>)}</div>
    {shown.length > list.length && <button type="button" className="all" onClick={() => setMore(true)}>{t(`Qalan ${shown.length - list.length} kampaniyanı göstər`, `Show ${shown.length - list.length} more`)}</button>}
    <p className="demo">{t('Kampaniyaların müddəti bitəndə siyahıdan özü çıxır. Heç bir bank bu yer üçün ödəmir.', 'Campaigns leave this list when they end. No bank pays to appear here.')}</p>
  </div>{open && <CampaignDialog c={open} onClose={() => setOpen(null)} />}</section>;
}
function When({ c }: { c: Campaign }) {
  const s = stateOf(c), left = c.end ? daysLeft(c.end) : null;
  return <span className={'when' + (left != null && left <= 14 ? ' near' : '')}>{s === 'soon' ? t(`${day(c.start!)} başlayır`, `Starts ${day(c.start!)}`) : left == null ? t('Son tarix göstərilməyib', 'No end date given') : left === 0 ? t('Bu gün bitir', 'Ends today') : left <= 14 ? t(`${left} gün qalıb`, `${left} ${left === 1 ? 'day' : 'days'} left`) : t(`${day(c.end!)} tarixinədək`, `Until ${day(c.end!)}`)}</span>;
}
function CampaignDialog({ c, onClose }: { c: Campaign; onClose: () => void }) {
  return <Dialog onClose={onClose} className="camp"><div className="body"><header><BankMark id={c.bank} /><div><h2>{tx(c.title)}</h2><p>{bankOf(c.bank).name}</p></div><CloseButton onClick={onClose} /></header>
    <p className="span"><When c={c} />{c.start && c.end && <><span className="sm">{day(c.start)} – {day(c.end)}</span></>}</p>
    {c.summary && <p>{tx(c.summary)}</p>}
    {c.benefits.length > 0 && <><h4>{t('Nə qazanırsınız', 'What you get')}</h4><List of={c.benefits} className="ticks" /></>}
    {c.conditions.length > 0 && <><h4>{t('Şərtlər', 'Conditions')}</h4><List of={c.conditions} /></>}
    {c.cards.some(cardName) && <p><b>{t('Kart', 'Card')}:</b> {c.cards.map(cardName).filter(Boolean).join(', ')}</p>}
    <Ext href={c.src} className="go">{t('Bankın səhifəsində bax', 'See it on the bank’s page')} <Icon n="out" /></Ext><Source i={c} /></div></Dialog>;
}

function Spotlight({ card, live, past, lang, onOpen }: { card: Card; live: Campaign[]; past: Campaign | null; lang: string; onOpen: (c: Campaign) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null), root = useRef<HTMLElement>(null), [flat, setFlat] = useState(false), fig = cardFigure(card), brand = brandOf(card.bank);
  useEffect(() => {
    let stop: (() => void) | null = null, gone = false;
    // Build the 3D card only when the section is near
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return; io.disconnect();
      import('../scene/spotlight').then(m => m.openCard({ canvas: canvas.current!, section: root.current!, face: { ...brand, name: tx(card.name), kind: bankIndex(card.bank) % 6, logo: bankOf(card.bank).logo ? './' + bankOf(card.bank).logo : null, fig: fig?.[0], sub: fig?.[1] } })).then(f => { if (gone) f(); else stop = f; }).catch(() => setFlat(true));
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
      <Ext href={card.src} className="go">{t('Kartı bankda sifariş et', 'Get the card at the bank')} <Icon n="out" /></Ext>
      <h3>{t('Hazırda davam edən kampaniyalar', 'Running now')}</h3>
      <ul className="now">{live.map(c => <li key={c.id}><button type="button" onClick={() => onOpen(c)}><b>{tx(c.title)}</b><When c={c} /></button></li>)}</ul>
      {past?.start && past.end && <p className="past"><b>{tx(past.title)}.</b> {t(`Bu kampaniya son dəfə ${day(past.start)} – ${day(past.end)} tarixlərində keçirilib. Yeni tarix hələ elan olunmayıb.`, `This campaign last ran ${day(past.start)} – ${day(past.end)}. No new dates are announced yet.`)} <Ext href={past.src}>{host(past.src)}</Ext></p>}
      <h3>{t('Bu kartı niyə almalısınız', 'Why get this card')}</h3>
      <List of={card.benefits} className="why" />
      <Source i={card} />
    </div>
  </article>;
}
