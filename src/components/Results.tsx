import { useEffect, useRef, useState } from 'react';
import { bankOf, bigArt } from '../data';
import { azn, lang, months, t, tx } from '../lib/i18n';
import { useMore, useReorder } from '../lib/motion';
import { PURPOSES, type Query } from '../lib/parse';
import type { Hit } from '../lib/rank';
import { cap, CATS, keyFigure, where } from '../lib/words';
import { Button, More, Pick, Text } from './controls';
import { Rows } from './Rows';
import { BankMark, CardMark, Details } from './ui';

const SHORT = 7;
type Props = { q: Query; hits: Hit[]; asked: boolean; open: { id: string } | null; onChange: (q: Query) => void; onApply: (id: string) => void };
export function Results({ q, hits, asked, open, onChange, onApply }: Props) {
  const list = useRef<HTMLDivElement>(null), { more, toggle, reset } = useMore(list, SHORT), [seen, setSeen] = useState<string[]>([]);
  const [best, ...rest] = hits, far = !!open && rest.slice(SHORT).some(h => h.item.id === open.id), rows = more || far ? rest : rest.slice(0, SHORT), k = best && keyFigure(best), art = best?.kind === 'card' ? bigArt(best.item.id) : null;
  useEffect(() => { setSeen([]); }, [hits]);
  useEffect(() => { if (open) setSeen(x => [...new Set([...x, open.id])]); }, [open]);
  useReorder(list, rows.map(h => h.item.id).join());
  const banks = new Set(hits.map(h => h.item.bank)).size;
  const extra = (h: Hit) => h.kind === 'loan' && h.pay ? t(`Cəmi ${azn(h.pay * q.term!)}`, `${azn(h.pay * q.term!)} in total`) : h.kind === 'deposit' && h.gain ? t(`${months(q.term ?? 12)} ərzində ${azn(h.gain).replace('₼', q.cur === 'USD' ? '$' : '₼')} gəlir`, `${azn(h.gain).replace('₼', q.cur === 'USD' ? '$' : '₼')} earned over ${months(q.term ?? 12)}`) : null;
  const apply = (h: Hit) => h.kind === 'loan' && <Button type="button" className="go" onClick={() => onApply(h.item.id)}>{t('Buradan müraciət et', 'Apply here')}</Button>;
  return <section className="band" id="results"><div className="in split">
    <div className="side"><h2>{heading(q)}</h2>
      {best && <p className="sumline">{asked ? '' : t('Nümunə axtarış. ', 'Example search. ')}{t(`${banks} bankdan ${hits.length} təklif, ${q.cat === 'loan' ? 'ən aşağı faiz' : 'ən uyğunu'} öndə.`, `${hits.length} offers from ${banks} banks, ${q.cat === 'loan' ? 'lowest rate' : 'best match'} first.`)}{q.cat === 'loan' ? t(' Ödənişlər ən aşağı faizlə, komissiyasız hesablanıb.', ' Payments use the lowest rate and leave out commission.') : ''}</p>}
      <Refine q={q} onChange={n => { reset(); onChange(n); }} /></div>
    <div>{best ? <>
      <article className={'best' + (art ? ' shown' : '')} data-offer={best.item.id}>
        {art && <img key={best.item.id} className={'art' + (art.w > art.h ? '' : ' tall')} src={art.src} width={art.w} height={art.h} alt={t(`${bankOf(best.item.bank).name} ${tx(best.item.name)} kartının görünüşü`, `The ${bankOf(best.item.bank).name} ${tx(best.item.name)} card`)} />}
        <div className="fig"><b className={k ? '' : 'nm'}>{k ? k[0] : tx(best.item.name)}</b>{k && <span>{k[1]}</span>}{extra(best) && <span>{extra(best)}</span>}</div>
        <div className="who"><BankMark id={best.item.bank} /><div><h3>{bankOf(best.item.bank).name}</h3><p>{tx(best.item.name)}</p></div></div>
        <Details h={best} />{apply(best)}
      </article>
      <Rows box={list} open={seen} onOpen={setSeen} rows={rows.map(h => { const f = keyFigure(h); return { id: h.item.id, mark: h.kind === 'card' ? <CardMark id={h.item.id} bank={h.item.bank} /> : <BankMark id={h.item.bank} />, name: bankOf(h.item.bank).name, sub: tx(h.item.name),
        figure: f ? <><b>{f[0]}</b><span>{f[1]}</span></> : <span>{t('Şərtlər bankın saytında', 'Terms on bank’s site')}</span>, body: () => <>{extra(h) && <p>{extra(h)}</p>}<Details h={h} />{apply(h)}</> }; })} />
      {rest.length > SHORT && !far && <More open={more} onClick={toggle}>{t(`Qalan ${rest.length - SHORT} təklifi göstər`, `Show ${rest.length - SHORT} more`)}</More>}
    </> : <p className="empty">{t('Bu şərtlərə uyğun təklif tapılmadı. Məbləği və ya müddəti dəyişin, ya da başqa məqsəd seçin.', 'No offer fits these terms. Change the amount or term, or choose another purpose.')}</p>}</div>
  </div></section>;
}
function heading(q: Query) {
  if (q.cat === 'loan') return { cash: t('Nağd kreditlər', 'Cash loans'), car: t('Avtomobil kreditləri', 'Car loans'), home: t('İpoteka kreditləri', 'Mortgages') }[q.use ?? 'cash'];
  if (q.cat === 'deposit') return q.cur === 'USD' ? t('Dollar əmanətləri', 'Dollar deposits') : t('Əmanətlər', 'Deposits');
  const debit = q.cat === 'debit';
  return q.purpose ? t(`${cap(where(q.purpose))} üçün ${debit ? 'debet' : 'kredit'} kartları`, `${debit ? 'Debit' : 'Credit'} cards for ${where(q.purpose)}`) : t(debit ? 'Debet kartları' : 'Kredit kartları', debit ? 'Debit cards' : 'Credit cards');
}
function Refine({ q, onChange }: { q: Query; onChange: (q: Query) => void }) {
  const cat = (c: string) => onChange({ ...q, cat: c as Query['cat'], purpose: null, use: c === 'loan' ? 'cash' : null, amount: c === 'loan' ? q.amount || 5000 : c === 'deposit' ? q.amount : null, term: c === 'loan' ? q.term || 24 : null, cur: null, free: false, online: false });
  const use = (u: string) => onChange({ ...q, use: u as Query['use'], ...(u === 'home' ? { term: 240, amount: 80000 } : { term: 24, amount: u === 'car' ? 20000 : 5000 }) });
  const number = (key: 'amount' | 'term', label: string) => <Text label={label} key={key + q[key]} inputMode="numeric" defaultValue={q[key] ?? ''} placeholder={t('istənilən', 'any')} onBlur={e => { const v = +e.target.value.replace(/\D/g, '') || null; if (v !== q[key]) onChange({ ...q, [key]: v }); }} onKeyDown={e => e.key === 'Enter' && e.currentTarget.blur()} />;
  return <div className="refine">
    <Pick label={t('Məhsul', 'Product')} value={q.cat ?? 'debit'} onChange={cat} options={Object.entries(CATS).map(([value, v]) => ({ value, label: v[lang === 'en' ? 1 : 0]! }))} />
    {q.cat === 'loan' && <Pick label={t('Məqsəd', 'For')} value={q.use ?? 'cash'} onChange={use} options={[{ value: 'cash', label: t('Nağd pul', 'Cash') }, { value: 'car', label: t('Avtomobil', 'A car') }, { value: 'home', label: t('Ev', 'A home') }]} />}
    {(q.cat === 'loan' || q.cat === 'deposit') && <>{number('amount', t('Məbləğ', 'Amount'))}{number('term', t('Ay', 'Months'))}</>}
    {q.cat === 'deposit' && <Pick label={t('Valyuta', 'Currency')} value={q.cur ?? 'AZN'} onChange={v => onChange({ ...q, cur: v === 'AZN' ? null : v })} options={[{ value: 'AZN', label: t('Manat', 'Manat') }, { value: 'USD', label: t('Dollar', 'US dollar') }]} />}
    {(q.cat === 'debit' || q.cat === 'credit') && <Pick label={t('Əsasən', 'Mostly for')} value={q.purpose ?? 'all'} onChange={v => onChange({ ...q, purpose: v === 'all' ? null : v })} options={[{ value: 'all', label: t('hər şey', 'everything') }, ...Object.keys(PURPOSES).map(value => ({ value, label: where(value) }))]} />}
  </div>;
}
