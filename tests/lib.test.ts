import { describe, expect, it } from 'vitest';
import type { Deposit, Campaign, Card } from '../src/data/types';
import { daysLeft, stateOf } from '../src/lib/campaigns';
import { finOk, parse, phoneOk } from '../src/lib/parse';
import { depositRate, monthly, monthlyCashback, rank } from '../src/lib/rank';

describe('understanding a request', () => {
  it.each([
    ['Yanacaq üçün debet kartı', { cat: 'debit', purpose: 'fuel' }],
    ['5 min manat kredit, 2 illik', { cat: 'loan', use: 'cash', amount: 5000, term: 24 }],
    ['beş min manat kredit istəyirəm', { cat: 'loan', amount: 5000 }],
    ['10 min manatı 1 illik əmanətə qoymaq', { cat: 'deposit', amount: 10000, term: 12 }],
    ['Səyahət üçün kart', { cat: 'debit', purpose: 'travel' }],
    ['I want to save 3000 dollars for 6 months', { cat: 'deposit', amount: 3000, term: 6, cur: 'USD' }],
    ['credit card with no fee', { cat: 'credit', free: true }],
    ['salam', { cat: null }]
  ])('%s', (text, want) => expect(parse(text)).toMatchObject(want));
});

describe('ranking', () => {
  it('puts the lowest loan rate first and respects limits', () => {
    const hits = rank(parse('5 min manat kredit, 2 illik'));
    expect(hits.length).toBeGreaterThan(3);
    const rates = hits.map(h => h.kind === 'loan' ? h.item.rateMin! : 0);
    expect(rates).toEqual([...rates].sort((a, b) => a - b));
    for (const h of rank(parse('90000 manat kredit'))) if (h.kind === 'loan' && h.item.amountMax) expect(h.item.amountMax).toBeGreaterThanOrEqual(90000);
  });
  it('never mixes currencies', () => { for (const h of rank(parse('dollar əmanəti'))) expect(h.kind === 'deposit' && h.item.currency).toBe('USD'); });
  it('computes an annuity', () => expect(monthly(5000, 8.5, 24)).toBeCloseTo(227.28, 2));
});

describe('cashback calculator', () => {
  const card = (o: Partial<Card>) => ({ cashback: [], cashbackCap: null, ...o }) as unknown as Card;
  it('uses the lowest tier and stops at the cap', () => {
    const c = card({ cashback: [{ category: 'fuel', rate: 6, min: 1, note: null }], cashbackCap: { amount: 2, period: 'month' } });
    expect(monthlyCashback(c, { fuel: 100 }).sum).toBe(1);
    expect(monthlyCashback(c, { fuel: 500 })).toMatchObject({ sum: 2, capped: true });
  });
  it('honours a cap set for one category', () => {
    const c = card({ cashback: [{ category: 'fuel', rate: 5, min: null, note: null, cap: 15 }, { category: 'transport', rate: 25, min: null, note: null, cap: 5 }] });
    expect(monthlyCashback(c, { fuel: 1000, transport: 100 }).sum).toBe(20);
  });
  it('gives chosen categories to three at most, and ignores partner rates', () => {
    const c = card({ cashback: [{ category: 'pick', rate: 3, min: null, note: null, of: ['fuel', 'grocery', 'restaurant', 'clothing'] }, { category: 'partner', rate: 30, min: null, note: null }] });
    expect(monthlyCashback(c, { fuel: 100, grocery: 100, restaurant: 100, clothing: 100 }).sum).toBe(9);
  });
});

describe('deposit rate for a term', () => {
  const d = { rates: [{ months: 12, rate: 10 }, { months: 24, rate: 10.5 }], rateMax: 10.5 } as unknown as Deposit;
  it('uses the exact term, then the nearest shorter one', () => {
    expect(depositRate(d, 24)).toEqual({ rate: 10.5, exact: true });
    expect(depositRate(d, 18)).toEqual({ rate: 10, exact: true, from: 12 });
  });
  it('says so when only the highest rate is known', () => expect(depositRate({ ...d, rates: [] }, 12)).toEqual({ rate: 10.5, exact: false }));
});

describe('campaign dates', () => {
  const c = (o: Partial<Campaign>) => ({ start: null, end: null, status: 'active', ...o }) as Campaign;
  it('counts the last day and drops the next', () => {
    expect(stateOf(c({ end: '2026-12-31' }), '2026-12-31')).toBe('live');
    expect(stateOf(c({ end: '2026-12-31' }), '2027-01-01')).toBe('over');
    expect(stateOf(c({ start: '2026-12-29', end: '2027-01-02' }), '2026-12-25')).toBe('soon');
    expect(stateOf(c({ status: 'unknown' }), '2026-12-25')).toBe('undated');
    expect(daysLeft('2026-12-31', '2026-12-25')).toBe(6);
  });
});

it('checks FIN and phone formats', () => {
  expect(finOk('5ab2c3d')).toBe(true); expect(finOk('5AB2C3I')).toBe(false);
  expect(phoneOk('050 555 01 23')).toBe(true); expect(phoneOk('+994 50 555 01 23')).toBe(true); expect(phoneOk('12 555 01 23')).toBe(false);
});
