import { useMemo, useRef, useState } from 'react';
import { bankOf, data } from '../data';
import { money, months, pct, t, tx } from '../lib/i18n';
import { useReorder } from '../lib/motion';
import { depositMonths, rank } from '../lib/rank';
import { Light } from './Light';
import { BankMark, Details, Icon } from './ui';

export function Deposits() {
  const currencies = useMemo(() => ['AZN', 'USD', 'EUR'].filter(c => data.deposits.some(d => d.currency === c && (d.rateMax != null || d.rates.length))), []);
  const [cur, setCur] = useState('AZN'), [amount, setAmount] = useState(10000), [term, setTerm] = useState(12), [online, setOnline] = useState(false), [more, setMore] = useState(false), list = useRef<HTMLDivElement>(null);
  const hits = useMemo(() => rank({ text: '', cat: 'deposit', purpose: null, use: null, amount: amount || null, term, cur, free: false, online }).flatMap(h => h.kind === 'deposit' ? [h] : []), [amount, term, cur, online]);
  const rows = more ? hits : hits.slice(0, 8), best = hits[0]; useReorder(list, rows.map(h => h.item.id).join());
  return <section className="band" id="deposits"><div className="in">
    <Light>{t('Pulunuz bankda nə qədər artar?', 'How much would your savings grow?')}</Light>
    <div className="dep-bar">
      <label>{t('Məbləğ', 'Amount')}<input className="field" inputMode="numeric" value={amount ? String(amount) : ''} onChange={e => setAmount(+e.target.value.replace(/\D/g, '').slice(0, 9))} /></label>
      {currencies.length > 1 && <div className="seg" role="group" aria-label={t('Valyuta', 'Currency')}>{currencies.map(c => <button type="button" key={c} aria-pressed={cur === c} onClick={() => setCur(c)}>{c}</button>)}</div>}
      <div className="seg" role="group" aria-label={t('Müddət', 'Term')}>{[3, 6, 12, 18, 24, 36].map(m => <button type="button" key={m} aria-pressed={term === m} onClick={() => setTerm(m)}>{m} {t('ay', 'mo')}</button>)}</div>
      <label className="check"><input type="checkbox" checked={online} onChange={e => setOnline(e.target.checked)} />{t('Onlayn açılan', 'Opens online')}</label>
    </div>
    {best ? <p className="lead" role="status">{t(`${money(amount, cur)} ${months(term)} üçün ən yüksək faiz: `, `Highest rate for ${money(amount, cur)} over ${months(term)}: `)}<b>{bankOf(best.item.bank).name}, {pct(best.rate)}</b>{best.gain ? t(`, gəlir ${best.exact ? '' : 'ən çoxu '}${money(best.gain, cur)}.`, `, earning ${best.exact ? '' : 'up to '}${money(best.gain, cur)}.`) : '.'}</p> : <p className="empty">{t('Bu şərtlərə uyğun əmanət yoxdur. Məbləği və ya müddəti dəyişin.', 'No deposit fits. Change the amount or the term.')}</p>}
    <div className="list" ref={list}>{rows.map(h => <details key={h.item.id} data-row={h.item.id}><summary><BankMark id={h.item.bank} /><p><b>{bankOf(h.item.bank).name}</b><span>{tx(h.item.name)}{h.item.online ? t(', onlayn', ', online') : ''}</span></p>
      <p className="earn">{h.gain ? <><b>+{money(h.gain, cur)}</b><span>{months(term)}</span></> : null}</p><p className="k"><b>{pct(h.rate)}</b><span>{h.exact ? t('illik', 'a year') : t('illik, ən çoxu', 'a year at most')}</span></p><Icon n="down" /></summary>
      <div className="more"><Details h={h} /></div></details>)}</div>
    {hits.length > rows.length && <button type="button" className="all" onClick={() => setMore(true)}>{t(`Qalan ${hits.length - rows.length} əmanət`, `${hits.length - rows.length} more deposits`)}</button>}
    <p className="demo">{t('Gəlir sadə faizlə, vergi nəzərə alınmadan hesablanır. «Ən çoxu» yazılan yerdə mənbə faizi müddətlər üzrə ayırmır, sizin müddət üçün aşağı ola bilər.', 'Earnings use simple interest before tax. Where it says “at most”, the source doesn’t split the rate by term, so yours may be lower.')} {(() => { const known = hits.filter(h => depositMonths(h.item)[0] != null).length; return known < hits.length ? t('Bəzi əmanətlərin müddəti göstərilməyib.', 'Some deposits don’t publish their terms.') : ''; })()}</p>
  </div></section>;
}
