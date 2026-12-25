import { useState } from 'react';
import { bankOf } from '../data';
import { azn, lang, months, t, tx } from '../lib/i18n';
import { PURPOSES, type Query } from '../lib/parse';
import type { Hit } from '../lib/rank';
import { cap, CATS, keyFigure, where } from '../lib/words';
import { BankMark, Details, Icon } from './ui';

type Props = { q: Query; hits: Hit[]; asked: boolean; open: string | null; onChange: (q: Query) => void; onApply: (id: string) => void };
export function Results({ q, hits, asked, open, onChange, onApply }: Props) {
  const [all, setAll] = useState(false), [best, ...rest] = hits, rows = all || rest.slice(7).some(h => h.item.id === open) ? rest : rest.slice(0, 7), k = best && keyFigure(best);
  const banks = new Set(hits.map(h => h.item.bank)).size;
  const extra = (h: Hit) => h.kind === 'loan' && h.pay ? t(`Cəmi ${azn(h.pay * q.term!)}`, `${azn(h.pay * q.term!)} in total`) : h.kind === 'deposit' && h.gain ? t(`${months(q.term ?? 12)} ərzində ${azn(h.gain).replace('₼', q.cur === 'USD' ? '$' : '₼')} gəlir`, `${azn(h.gain).replace('₼', q.cur === 'USD' ? '$' : '₼')} earned over ${months(q.term ?? 12)}`) : null;
  const apply = (h: Hit) => h.kind === 'loan' && <button type="button" className="go" onClick={() => onApply(h.item.id)}>{t('Buradan müraciət et', 'Apply here')}</button>;
  return <section className="band" id="results"><div className="in split">
    <div className="side"><h2>{heading(q)}</h2>
      {best && <p className="sumline">{asked ? '' : t('Nümunə axtarış. ', 'Example search. ')}{t(`${banks} bankdan ${hits.length} təklif, ${q.cat === 'loan' ? 'ən aşağı faiz' : 'ən uyğunu'} öndə.`, `${hits.length} offers from ${banks} banks, ${q.cat === 'loan' ? 'lowest rate' : 'best match'} first.`)}{q.cat === 'loan' ? t(' Ödənişlər ən aşağı faizlə, komissiyasız hesablanıb.', ' Payments use the lowest rate and leave out commission.') : ''}</p>}
      <Refine q={q} onChange={n => { setAll(false); onChange(n); }} /></div>
    <div>{best ? <>
      <article className="best" id={'o-' + best.item.id}>
        <div className="fig"><b className={k ? '' : 'nm'}>{k ? k[0] : tx(best.item.name)}</b>{k && <span>{k[1]}</span>}{extra(best) && <span>{extra(best)}</span>}</div>
        <div className="who"><BankMark id={best.item.bank} /><div><h3>{bankOf(best.item.bank).name}</h3><p>{tx(best.item.name)}</p></div></div>
        <Details h={best} />{apply(best)}
      </article>
      <div className="list">{rows.map(h => { const f = keyFigure(h); return <details key={h.item.id + (h.item.id === open)} id={'o-' + h.item.id} open={h.item.id === open || undefined}>
        <summary><BankMark id={h.item.bank} /><p><b>{bankOf(h.item.bank).name}</b><span>{tx(h.item.name)}</span></p><p className="k">{f ? <><b>{f[0]}</b><span>{f[1]}</span></> : <span>{t('Şərtlər bankın saytında', 'Terms on bank’s site')}</span>}</p><Icon n="down" /></summary>
        <div className="more">{extra(h) && <p>{extra(h)}</p>}<Details h={h} />{apply(h)}</div></details>; })}</div>
      {rest.length > rows.length && <button type="button" className="all" onClick={() => setAll(true)}>{t(`Qalan ${rest.length - rows.length} təklifi göstər`, `Show ${rest.length - rows.length} more`)}</button>}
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
  const number = (key: 'amount' | 'term', label: string) => <label>{label}<input key={key + q[key]} inputMode="numeric" defaultValue={q[key] ?? ''} placeholder={t('istənilən', 'any')} onBlur={e => { const v = +e.target.value.replace(/\D/g, '') || null; if (v !== q[key]) onChange({ ...q, [key]: v }); }} onKeyDown={e => e.key === 'Enter' && e.currentTarget.blur()} /></label>;
  return <div className="refine">
    <label>{t('Məhsul', 'Product')}<select value={q.cat ?? 'debit'} onChange={e => cat(e.target.value)}>{Object.entries(CATS).map(([k, v]) => <option key={k} value={k}>{v[lang === 'en' ? 1 : 0]}</option>)}</select></label>
    {q.cat === 'loan' && <label>{t('Məqsəd', 'For')}<select value={q.use ?? 'cash'} onChange={e => use(e.target.value)}><option value="cash">{t('Nağd pul', 'Cash')}</option><option value="car">{t('Avtomobil', 'A car')}</option><option value="home">{t('Ev', 'A home')}</option></select></label>}
    {(q.cat === 'loan' || q.cat === 'deposit') && <>{number('amount', t('Məbləğ', 'Amount'))}{number('term', t('Ay', 'Months'))}</>}
    {q.cat === 'deposit' && <label>{t('Valyuta', 'Currency')}<select value={q.cur ?? 'AZN'} onChange={e => onChange({ ...q, cur: e.target.value === 'AZN' ? null : e.target.value })}><option value="AZN">{t('Manat', 'Manat')}</option><option value="USD">{t('Dollar', 'US dollar')}</option></select></label>}
    {(q.cat === 'debit' || q.cat === 'credit') && <label>{t('Əsasən', 'Mostly for')}<select value={q.purpose ?? ''} onChange={e => onChange({ ...q, purpose: e.target.value || null })}><option value="">{t('hər şey', 'everything')}</option>{Object.keys(PURPOSES).map(k => <option key={k} value={k}>{where(k)}</option>)}</select></label>}
  </div>;
}
