/* The words around a product: its key figure, its published terms, where it came from */
import { data } from '../data';
import type { Card } from '../data/types';
import { azn, day, money, months, num, pct, range, t, tx, upTo } from './i18n';
import { PURPOSES } from './parse';
import { depositMonths, type CardRate, type Hit } from './rank';

export const CATS = { debit: ['Debet kartı', 'Debit cards'], credit: ['Kredit kartı', 'Credit cards'], deposit: ['Əmanət', 'Deposits'], loan: ['Kredit', 'Loans'] } as const;
const MORE: Record<string, [string, string]> = { any: ['hər alışa', 'on every purchase'], pick: ['seçdiyiniz kateqoriyalara', 'in categories you choose'], partner: ['tərəfdaş mağazalarda', 'at partner shops'], pharmacy: ['aptek', 'pharmacies'], other: ['digər', 'other'] };
export const where = (k: string) => { const p = PURPOSES[k]; return p ? t(p[1], p[2]) : MORE[k] ? t(...MORE[k]) : k; };
export const cap = (s: string) => s.charAt(0).toLocaleUpperCase(t('az', 'en')) + s.slice(1);
export const rateText = (r: { rate: number; min: number | null; how?: string; category?: string }) => (r.min != null && r.min !== r.rate ? `${pct(r.min).replace('%', '')}–` : (r.how ?? r.category) === 'partner' ? '≤ ' : '') + pct(r.rate);

export const milesText = (c: Card) => {
  const r = c.miles?.rates.length ? [...c.miles.rates].sort((a, b) => b.miles / b.perAmount - a.miles / a.perAmount)[0] : null;
  return r ? t(`${money(r.perAmount, r.currency)} = ${num(r.miles, r.miles % 1 ? 1 : 0)} mil`, `${money(r.perAmount, r.currency)} = ${num(r.miles, r.miles % 1 ? 1 : 0)} ${r.miles === 1 ? 'mile' : 'miles'}`) : null;
};
export function keyFigure(h: Hit): [string, string] | null {
  if (h.kind === 'loan') return h.pay ? [azn(h.pay, 2), t(`ayda, ${pct(h.item.rateMin!)} ilə`, `a month at ${pct(h.item.rateMin!)}`)] : [pct(h.item.rateMin!), t('illik, ən aşağı', 'a year, lowest rate')];
  if (h.kind === 'deposit') return [pct(h.rate), h.from ? t(`illik, ${h.from} aylıq faiz`, `a year, ${h.from}-month rate`) : h.exact ? t('illik', 'a year') : t('illik, ən çoxu', 'a year at most')];
  return cardFigure(h.item, h.cb);
}
export function cardFigure(c: Card, cb?: CardRate | null): [string, string] | null {
  if (cb) return [rateText(cb), t('keşbek, ', 'cashback, ') + where(cb.how)];
  const m = milesText(c); if (m) return [m, tx(c.miles!.program)];
  if (c.credit?.graceDays) return [`${c.credit.graceDays} ${t('gün', 'days')}`, t('faizsiz müddət', 'interest-free')];
  if (c.credit?.limitMax) return [azn(c.credit.limitMax), t('ən yüksək limit', 'highest limit')];
  return null;
}
export const feeText = (c: Card) => !c.fee ? null : c.fee.amount === 0 ? t('Pulsuz', 'Free') : money(c.fee.amount, c.fee.currency) + (c.fee.period === 'year' ? t(' ildə', ' a year') : c.fee.period === 'month' ? t(' ayda', ' a month') : '');

/* The small print that changes what a figure is worth: how the fee changes, how cashback is paid, any other note */
export const smallPrint = (c: Card) => [...new Set([c.fee?.note, ...c.cashback.map(x => x.note), c.note].map(x => tx(x ?? null).replace(/\.$/, '')).filter(Boolean))].join('. ');
export function facts(h: Hit): [string, string][] {
  const f: [string, string | null | undefined | false | 0][] = [];
  if (h.kind === 'loan') {
    const l = h.item;
    f.push([t('İllik faiz', 'Yearly rate'), range(l.rateMin, l.rateMax, pct)], [t('Real faiz (FİFD)', 'Real rate (APR)'), range(l.aprMin, l.aprMax, pct)], [t('Məbləğ', 'Amount'), range(l.amountMin, l.amountMax, azn)], [t('Müddət', 'Term'), range(l.monthsMin, l.monthsMax, months)]);
  } else if (h.kind === 'deposit') {
    const d = h.item;
    f.push([t('Ən yüksək faiz', 'Highest rate'), d.rateMax != null && pct(d.rateMax)], [t('Valyuta', 'Currency'), d.currency], [t('Ən az məbləğ', 'Minimum'), d.minAmount != null && money(d.minAmount, d.currency)], [t('Ən çox məbləğ', 'Maximum'), d.maxAmount != null && money(d.maxAmount, d.currency)], [t('Müddət', 'Term'), range(...depositMonths(d), months)],
      [t('Faizin ödənişi', 'Interest paid'), tx(d.payout)], [t('Onlayn açılır', 'Opens online'), d.online == null ? null : d.online ? t('Bəli', 'Yes') : t('Filialda', 'At a branch')], [t('Artırmaq olar', 'Can top up'), d.topUp == null ? null : d.topUp ? t('Bəli', 'Yes') : t('Xeyr', 'No')], [t('Vaxtından əvvəl çıxarsanız', 'If you withdraw early'), tx(d.earlyWithdrawal ?? null)]);
  } else {
    const c = h.item, k = c.credit;
    f.push([t('İllik faiz', 'Yearly rate'), k && range(k.rateMin, k.rateMax ?? k.rateMin, pct)], [t('Faizsiz müddət', 'Interest-free'), k?.graceDays && t(`${k.graceDays} günədək`, `up to ${k.graceDays} days`)], [t('Limit', 'Limit'), k && range(k.limitMin, k.limitMax, azn)], [t('Taksit', 'Instalments'), k?.installmentMonthsMax && t(`${k.installmentMonthsMax} ayadək`, `up to ${k.installmentMonthsMax} months`)],
      [t('Keşbek', 'Cashback'), c.cashback.map(x => `${where(x.category)} ${rateText(x)}`).join(', ')], [t('Keşbek həddi', 'Cashback cap'), c.cashbackCap && upTo(azn(c.cashbackCap.amount)) + (c.cashbackCap.period === 'month' ? t(', ayda', ' a month') : '')],
      [t('Millər', 'Miles'), milesText(c)], [t('Hədiyyə mil', 'Welcome miles'), c.miles?.welcome && num(c.miles.welcome)], [t('Kartın haqqı', 'Card fee'), feeText(c)]);
  }
  return f.filter((x): x is [string, string] => !!x[1]);
}
export const cardName = (id: string) => { const c = data.cards.find(x => x.id === id); return c ? tx(c.name) : ''; };
export const host = (url: string) => { try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return url; } };
export const sourceLine = (i: { checked: string | null; sourceType?: string }) => (i.sourceType === 'comparison-site' ? t('müqayisə saytı, ', 'comparison site, ') : '') + (i.checked ? t(`yoxlanıb: ${day(i.checked)}`, `checked ${day(i.checked)}`) : t('tarix göstərilməyib', 'no date given'));
