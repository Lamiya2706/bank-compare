/* Bank gateway. SIMULATED: nothing leaves the page. In production these calls go to our own server,
   which holds each bank's API keys and talks to the chosen bank. Keep the shapes, swap the bodies. */
import { data } from '../data';
import type { Loan } from '../data/types';

export type Person = { fin: string; phone: string };
export type Offer = { loan: Loan; rate: number; limit: number };
export type Application = Person & { loanId: string; amount: number; term: number; income: number };
const wait = (ms: number) => new Promise(r => setTimeout(r, ms));

export const gateway = {
  simulated: true,
  async sendCode(_: Person) { await wait(700); return { demoCode: '4821' }; },
  async preapproved({ fin }: Person): Promise<Offer[]> {
    await wait(1600);
    let h = 7; for (const c of fin.toUpperCase()) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    const limit = 3000 + h % 18 * 1000, loans = data.loans.filter(l => l.kind === 'cash' && l.rateMin != null).sort((a, b) => a.rateMin! - b.rateMin!).slice(0, 6), s = h % loans.length;
    return [0, 1, 2].map(i => ({ loan: loans[(s + i) % loans.length], limit: Math.max(2000, limit - i * 1500) })).map(o => ({ ...o, rate: o.loan.rateMin! })).sort((a, b) => a.rate - b.rate);
  },
  async apply(_: Application) { await wait(1800); return { ref: 'DEMO-' + Math.floor(Math.random() * 9e5 + 1e5) }; }
};
