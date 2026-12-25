/* Shapes of banks-data.json (format v1). null means the source does not state it: show "not published", never 0. */
export type Text = { az: string; en: string };
type Item = { id: string; bank: string; src: string; checked: string | null; sourceType?: 'bank' | 'comparison-site' };
export type Bank = { id: string; name: string; site: string; logo: string | null; logoUrl: string | null };
export type Cashback = { category: string; rate: number; min: number | null; note: Text | string | null; of?: string[]; cap?: number | null /* ₼ a month for this category */ };
export type Card = Item & {
  type: 'debit' | 'credit' | 'installment'; name: Text | string; networks: string[];
  fee: { amount: number; currency: string; period: 'year' | 'month' | 'once' | null; note: Text | string | null } | null;
  cashback: Cashback[]; cashbackCap: { amount: number; period: string } | null;
  miles: { program: string; rates: { where: string; miles: number; perAmount: number; currency: string }[]; welcome: number | null; note: Text | string | null } | null;
  credit: { rateMin: number | null; rateMax: number | null; graceDays: number | null; limitMin: number | null; limitMax: number | null; installmentMonthsMax: number | null } | null;
  benefits: Text[]; requirements: Text[]; note?: Text | string | null;
};
export type Campaign = Item & {
  title: Text; summary: Text | null; benefits: Text[]; conditions: Text[]; cards: string[]; partner: string | null;
  start: string | null; end: string | null; status: 'active' | 'upcoming' | 'ended' | 'unknown'; multiplier?: string | null;
};
export type Deposit = Item & {
  name: Text | string; online: boolean | null; currency: string; minAmount: number | null; rates: { months: number; rate: number }[];
  rateMax: number | null; payout: Text | string | null; maxAmount?: number | null; topUp?: boolean | null; earlyWithdrawal?: Text | string | null; note: Text | string | null; monthsMin?: number | null; monthsMax?: number | null;
};
export type Loan = Item & {
  kind: 'cash' | 'car' | 'home'; name: Text | string; rateMin: number | null; rateMax: number | null; aprMin: number | null; aprMax: number | null;
  amountMin: number | null; amountMax: number | null; monthsMin?: number | null; monthsMax: number | null; note: Text | string | null; requirements?: Text[];
};
export type Data = { meta: { version: number; checked: string }; banks: Bank[]; cards: Card[]; campaigns: Campaign[]; deposits: Deposit[]; loans: Loan[] };
