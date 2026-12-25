import { useMemo, useRef, useState } from 'react';
import { bankOf, data } from '../data';
import type { Card } from '../data/types';
import { azn, t, tx } from '../lib/i18n';
import { useMore, useReorder } from '../lib/motion';
import { hasTag, monthlyCashback } from '../lib/rank';
import { cap, feeText, rateText, smallPrint, where } from '../lib/words';
import { Button, Fold, More, Range, Segments } from './controls';
import { Light } from './Light';
import { CardMark, Ext, Icon } from './ui';

const START: Record<string, number> = { grocery: 300, restaurant: 100, fuel: 100, utilities: 80, clothing: 80, online: 60, transport: 20 };
const COLS = [...Object.keys(START), 'electronics', 'cinema', 'pharmacy', 'travel', 'any', 'pick', 'partner'];

const SHORT = 7;
export function Cashback() {
  const [spend, setSpend] = useState(START), [credit, setCredit] = useState(false), [table, setTable] = useState(false), list = useRef<HTMLOListElement>(null), { more, toggle, reset } = useMore(list, SHORT);
  const pool = useMemo(() => data.cards.filter(c => c.cashback.length && !hasTag(c, 'kids') && (c.type !== 'debit') === credit), [credit]);
  const ranked = useMemo(() => pool.map(c => ({ c, ...monthlyCashback(c, spend) })).filter(x => x.sum >= .005)
    .sort((a, b) => b.sum - a.sum)
    // Cards of one bank that return the same amount share a row
    .reduce<(ReturnType<typeof monthlyCashback> & { c: Card; twins: Card[] })[]>((out, x) => { const same = out.find(y => y.c.bank === x.c.bank && Math.abs(y.sum - x.sum) < .005); if (same) same.twins.push(x.c); else out.push({ ...x, twins: [] }); return out; }, []), [pool, spend]);
  const rows = more ? ranked : ranked.slice(0, SHORT), total = Object.values(spend).reduce((a, b) => a + b, 0), cols = COLS.filter(k => pool.some(c => c.cashback.some(x => x.category === k)));
  useReorder(list, rows.map(x => x.c.id).join());
  return <section className="band" id="cashback"><div className="in">
    <Light>{t('Hansı kart sizə daha çox qaytarır?', 'Which card gives you more back?')}</Light>
    <div className="split calc">
      <div className="side"><p className="sumline">{t('Ayda nəyə nə qədər xərclədiyinizi göstərin.', 'Set what you spend in a month.')}</p>
        <Segments label={t('Kartın növü', 'Card type')} value={credit ? 'credit' : 'debit'} onChange={v => { reset(); setCredit(v === 'credit'); }} options={[{ value: 'debit', label: t('Debet', 'Debit') }, { value: 'credit', label: t('Kredit', 'Credit') }]} />
        <div className="sum">{Object.keys(START).map(k => <Range key={k} id={'s-' + k} label={cap(where(k))} min={0} max={1000} step={10} value={spend[k]!} show={v => azn(v)} onChange={v => setSpend(s => ({ ...s, [k]: v }))} />)}</div>
        <p className="tot">{t('Cəmi', 'Total')} <b>{azn(total)}</b></p></div>
      <div>{rows.length ? <ol className="rank" ref={list}>{rows.map(({ c, sum, capped, cap: top, perCategory, twins }) => <li key={c.id} data-row={c.id}>
        <CardMark id={c.id} bank={c.bank} /><p><b>{bankOf(c.bank).name}</b><span>{[c, ...twins].map(x => tx(x.name)).join(', ')}</span></p>
        <p className="k"><b>{azn(sum, 2)}</b><span>{capped ? t(`ayda, hədd ${azn(top!)}`, `a month, capped at ${azn(top!)}`) : t('ayda', 'a month')}{top == null && !perCategory && t(', hədd göstərilməyib', ', cap not published')}</span></p>
        <p className="fee">{twins.some(x => feeText(x) !== feeText(c)) ? t('Kartların haqqı fərqlidir', 'Card fees differ') : feeText(c) ? t(`Kartın haqqı: ${feeText(c)}`, `Card fee: ${feeText(c)}`) : t('Kartın haqqı göstərilməyib', 'Card fee not published')}{smallPrint(c) && !twins.length ? `. ${smallPrint(c)}` : ''}. <Ext href={c.src}>{t('Mənbə', 'Source')}</Ext></p></li>)}</ol>
        : <p className="empty">{t('Xərclərinizi göstərin, kartları sıralayaq.', 'Set some spending and we’ll rank the cards.')}</p>}
        {ranked.length > SHORT && <More open={more} onClick={toggle}>{t(`Qalan ${ranked.length - SHORT} kart`, `${ranked.length - SHORT} more cards`)}</More>}
        <p className="demo">{t('Pilləli faizlərdə ən aşağı pillə götürülür, kateqoriya seçilən kartlarda ən sərfəli üç kateqoriya hesablanır. Tərəfdaş mağazaların keşbeki və kartın haqqı hesaba daxil deyil.', 'Tiered rates count at their lowest tier, and cards with chosen categories get their three best. Partner-shop cashback and the card fee are not included.')}</p></div>
    </div>
    <Button type="button" variant="outline" className="all" id="rates-open" aria-expanded={table} onClick={() => setTable(!table)}>{table ? t('Faiz cədvəlini bağla', 'Hide the rate table') : t('Bütün keşbek faizlərini göstər', 'Show every cashback rate')}<span className={'turn' + (table ? ' on' : '')}><Icon n="down" /></span></Button>
    <Fold open={table}><div className="rates" id="rates" tabIndex={0} role="region" aria-label={t('Keşbek faizləri', 'Cashback rates')}><table><thead><tr><th scope="col">{t('Kart', 'Card')}</th>{cols.map(k => <th scope="col" key={k}>{cap(where(k))}</th>)}<th scope="col">{t('Aylıq hədd', 'Monthly cap')}</th></tr></thead>
      <tbody>{pool.map(c => <tr key={c.id}><th scope="row"><b>{bankOf(c.bank).name}</b><span>{tx(c.name)}</span></th>{cols.map(k => { const x = c.cashback.find(y => y.category === k); return <td key={k} className={x ? '' : 'no'}>{x ? rateText(x) : '–'}</td>; })}<td>{c.cashbackCap ? azn(c.cashbackCap.amount) : <span className="no">{t('göstərilməyib', 'not published')}</span>}</td></tr>)}</tbody></table></div></Fold>
  </div></section>;
}
