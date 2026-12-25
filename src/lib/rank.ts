/* Which products serve a request, best first. Products that cannot serve it are left out. No DOM here. */
import { data } from '../data';
import type { Card, Deposit, Loan } from '../data/types';
import type { Query } from './parse';

export type Hit =
  | { kind: 'loan'; item: Loan; score: number; pay?: number }
  | { kind: 'deposit'; item: Deposit; score: number; rate: number; exact: boolean; gain?: number }
  | { kind: 'card'; item: Card; score: number; cb?: CardRate | null };
export type CardRate = { rate: number; how: string; min: number | null };

export const monthly = (sum: number, rate: number, n: number) => { const i = rate / 1200; return i ? sum * i / (1 - (1 + i) ** -n) : sum / n; };

/* The cashback a card gives for one kind of spending, or its strongest rate when none is named */
export function cashbackFor(c: Card, purpose?: string | null): CardRate | null {
  const get = (k: string) => c.cashback.find(x => x.category === k), as = (x: { rate: number; min: number | null } | undefined, how: string) => x ? { rate: x.rate, how, min: x.min } : null;
  if (purpose) {
    const pick = get('pick');
    return as(get(purpose), purpose) ?? (pick && (!pick.of || pick.of.includes(purpose)) ? as(pick, 'pick') : null) ?? as(get('any'), 'any');
  }
  const best = c.cashback.filter(x => x.category !== 'partner').sort((a, b) => b.rate - a.rate)[0];
  return as(get('any'), 'any') ?? as(get('pick'), 'pick') ?? as(best, best?.category) ?? as(get('partner'), 'partner');
}
const nameOf = (c: Card) => typeof c.name === 'string' ? c.name : `${c.name.az} ${c.name.en}`;
export const hasTag = (c: Card, tag: string) => tag === 'travel' ? !!c.miles || /miles|\bmil\b/i.test(nameOf(c)) : tag === 'kids' ? /junior|uşaq|kids/i.test(nameOf(c)) : /maaş|salary/i.test(nameOf(c));
/* A card we know by name only */
export const isBare = (c: Card) => !c.fee && !c.cashback.length && !c.miles && !c.credit && !c.benefits.length;

/* Published rate for a term: the exact one, or the bank's highest when terms are not broken down */
export function depositRate(d: Deposit, term?: number | null) {
  const exact = term ? d.rates.find(r => r.months === term) : null;
  if (exact) return { rate: exact.rate, exact: true };
  const max = d.rateMax ?? (d.rates.length ? Math.max(...d.rates.map(r => r.rate)) : null);
  return max == null ? null : { rate: max, exact: false };
}
export const depositMonths = (d: Deposit): [number | null, number | null] => d.rates.length ? [Math.min(...d.rates.map(r => r.months)), Math.max(...d.rates.map(r => r.months))] : [d.monthsMin ?? null, d.monthsMax ?? null];

export function rank(q: Query): Hit[] {
  const out: Hit[] = [];
  if (q.cat === 'loan') for (const l of data.loans) {
    if (l.kind !== (q.use ?? 'cash') || l.rateMin == null) continue;
    if (q.amount && ((l.amountMin && q.amount < l.amountMin) || (l.amountMax && q.amount > l.amountMax))) continue;
    if (q.term && ((l.monthsMin && q.term < l.monthsMin) || (l.monthsMax && q.term > l.monthsMax))) continue;
    out.push({ kind: 'loan', item: l, score: -l.rateMin, pay: q.amount && q.term ? monthly(q.amount, l.rateMin, q.term) : undefined });
  }
  if (q.cat === 'deposit') for (const d of data.deposits) {
    const r = depositRate(d, q.term), [lo, hi] = depositMonths(d);
    if (d.currency !== (q.cur ?? 'AZN') || !r || (q.online && !d.online) || (q.amount && d.minAmount && q.amount < d.minAmount)) continue;
    if (q.term && ((lo && q.term < lo) || (hi && q.term > hi))) continue;
    out.push({ kind: 'deposit', item: d, ...r, score: r.rate + (d.online ? .01 : 0), gain: q.amount ? q.amount * r.rate / 100 * (q.term ?? 12) / 12 : undefined });
  }
  if (q.cat === 'debit' || q.cat === 'credit') for (const c of data.cards) {
    if ((c.type === 'debit') !== (q.cat === 'debit') || (q.free && c.fee?.amount !== 0)) continue;
    const bare = isBare(c), tag = ['travel', 'kids', 'salary'].includes(q.purpose ?? '') && q.purpose;
    if (tag) {
      const cb = tag === 'travel' ? c.cashback.find(x => x.category === 'travel') : null;
      if (hasTag(c, tag) || cb) out.push({ kind: 'card', item: c, score: (c.miles ? 10 + Math.max(0, ...c.miles.rates.map(r => r.miles / r.perAmount)) : 0) + (bare ? 0 : 5) + c.benefits.length / 100, cb: cb ? { rate: cb.rate, how: 'travel', min: cb.min } : null });
      continue;
    }
    const cb = cashbackFor(c, q.purpose); if (q.purpose && !cb) continue;
    // A tiered rate counts as its midpoint. With no purpose named, a rate on every purchase beats one narrow category.
    const mid = cb ? (cb.how === 'partner' ? .3 : (cb.min != null ? (cb.min + cb.rate) / 2 : cb.rate) * (q.purpose || cb.how === 'any' ? 1 : cb.how === 'pick' ? .6 : .05)) : 0;
    const score = q.cat === 'credit' && !q.purpose ? (c.credit?.graceDays ?? 0) + (c.credit?.limitMax ?? 0) / 1e4 - (bare ? 50 : 0)
      : mid - (bare ? 1 : 0) + (c.fee?.amount === 0 ? .2 : 0) + (q.purpose && cb?.how === q.purpose ? .1 : 0);
    out.push({ kind: 'card', item: c, score, cb });
  }
  return out.sort((a, b) => b.score - a.score);
}

/* What a card would return in a month for given spending. Tiered rates count at their lowest published tier,
   "choose your categories" cards are given the three best allowed categories, partner-only cashback is left out. */
export function monthlyCashback(c: Card, spend: Record<string, number>) {
  const own = new Map(c.cashback.map(x => [x.category, x.min ?? x.rate])), top = new Map(c.cashback.map(x => [x.category, x.cap ?? Infinity])), any = own.get('any') ?? 0, pick = c.cashback.find(x => x.category === 'pick');
  const rows = Object.entries(spend).filter(([, v]) => v > 0).map(([k, v]) => ({ k, v, r: own.get(k) ?? any }));
  if (pick) rows.filter(x => (!pick.of || pick.of.includes(x.k)) && pick.rate > x.r).sort((a, b) => b.v - a.v).slice(0, 3).forEach(x => { x.r = pick.min ?? pick.rate; });
  const back = (x: { k: string; v: number; r: number }) => Math.min(x.v * x.r / 100, top.get(x.k) ?? Infinity);
  const sum = rows.reduce((a, x) => a + back(x), 0), cap = c.cashbackCap?.period === 'month' ? c.cashbackCap.amount : null;
  return { sum: cap != null ? Math.min(sum, cap) : sum, capped: cap != null && sum > cap, cap, perCategory: c.cashback.some(x => x.cap != null) };
}
