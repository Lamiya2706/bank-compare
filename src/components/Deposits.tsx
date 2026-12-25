import { useMemo, useRef, useState } from 'react';
import { bankOf, data } from '../data';
import { money, months, pct, t, tx } from '../lib/i18n';
import { useMore, useReorder } from '../lib/motion';
import { depositMonths, rank } from '../lib/rank';
import { keyFigure } from '../lib/words';
import { Light } from './Light';
import { More, Segments, Text, Tick } from './controls';
import { Rows } from './Rows';
import { BankMark, Details } from './ui';

const SHORT = 8;
export function Deposits() {
  const currencies = useMemo(() => ['AZN', 'USD', 'EUR'].filter(c => data.deposits.some(d => d.currency === c && (d.rateMax != null || d.rates.length))), []);
  const [cur, setCur] = useState('AZN'), [amount, setAmount] = useState(10000), [term, setTerm] = useState(12), [online, setOnline] = useState(false), list = useRef<HTMLDivElement>(null), { more, toggle } = useMore(list, SHORT);
  const hits = useMemo(() => rank({ text: '', cat: 'deposit', purpose: null, use: null, amount: amount || null, term, cur, free: false, online }).flatMap(h => h.kind === 'deposit' ? [h] : []), [amount, term, cur, online]);
  const rows = more ? hits : hits.slice(0, SHORT), best = hits[0]; useReorder(list, rows.map(h => h.item.id).join());
  return <section className="band" id="deposits"><div className="in">
    <Light>{t('Pulunuz bankda nə qədər artar?', 'How much would your savings grow?')}</Light>
    <div className="dep-bar">
      <div className="sumbox"><Text label={t('Məbləğ', 'Amount')} inputMode="numeric" value={amount ? String(amount) : ''} onChange={e => setAmount(+e.target.value.replace(/\D/g, '').slice(0, 9))} /></div>
      {currencies.length > 1 && <Segments label={t('Valyuta', 'Currency')} value={cur} onChange={setCur} options={currencies.map(c => ({ value: c, label: c }))} />}
      <Segments label={t('Müddət', 'Term')} value={String(term)} onChange={v => setTerm(+v)} options={[3, 6, 12, 18, 24, 36].map(m => ({ value: String(m), label: `${m} ${t('ay', 'mo')}` }))} />
      <Tick checked={online} onChange={setOnline}>{t('Onlayn açılan', 'Opens online')}</Tick>
    </div>
    {best ? <p className="lead" role="status">{t(`${money(amount, cur)} ${months(term)} üçün ən yüksək faiz: `, `Highest rate for ${money(amount, cur)} over ${months(term)}: `)}<b>{bankOf(best.item.bank).name}, {pct(best.rate)}</b>{best.gain ? t(`, gəlir ${best.exact ? '' : 'ən çoxu '}${money(best.gain, cur)}.`, `, earning ${best.exact ? '' : 'up to '}${money(best.gain, cur)}.`) : '.'}</p> : <p className="empty">{t('Bu şərtlərə uyğun əmanət yoxdur. Məbləği və ya müddəti dəyişin.', 'No deposit fits. Change the amount or the term.')}</p>}
    <Rows box={list} rows={rows.map(h => ({ id: h.item.id, mark: <BankMark id={h.item.bank} />, name: bankOf(h.item.bank).name, sub: tx(h.item.name) + (h.item.online ? t(', onlayn', ', online') : ''),
      mid: h.gain ? <><b>+{money(h.gain, cur)}</b><span>{months(term)}</span></> : null, figure: <><b>{pct(h.rate)}</b><span>{keyFigure(h)![1]}</span></>, body: () => <Details h={h} /> }))} />
    {hits.length > SHORT && <More open={more} onClick={toggle}>{t(`Qalan ${hits.length - SHORT} əmanət`, `${hits.length - SHORT} more deposits`)}</More>}
    <p className="demo">{t('Gəlir sadə faizlə, vergi nəzərə alınmadan hesablanır. «Ən çoxu» yazılan yerdə mənbə faizi müddətlər üzrə ayırmır, sizin müddət üçün aşağı ola bilər.', 'Earnings use simple interest before tax. Where it says “at most”, the source doesn’t split the rate by term, so yours may be lower.')} {(() => { const known = hits.filter(h => depositMonths(h.item)[0] != null).length; return known < hits.length ? t('Bəzi əmanətlərin müddəti göstərilməyib.', 'Some deposits don’t publish their terms.') : ''; })()}</p>
  </div></section>;
}
