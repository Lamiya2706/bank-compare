/* Azerbaijani first, English second. The app re-renders from the top when the language changes, so plain functions are enough. */
import type { Text } from '../data/types';

export type Lang = 'az' | 'en';
export let lang: Lang = 'az';
try { if (localStorage.getItem('lang') === 'en') lang = 'en'; } catch { /* storage can be blocked */ }
export function setLang(l: Lang) { lang = l; try { localStorage.setItem('lang', l); } catch { /* same */ } }

export const t = (az: string, en: string) => lang === 'en' ? en : az;
export const tx = (v: Text | string | null | undefined) => v == null ? '' : typeof v === 'string' ? v : v[lang] || v.az || v.en;

export const num = (n: number, d = 0) => {
  const [i, f] = n.toFixed(d).split('.');
  return i.replace(/\B(?=(\d{3})+$)/g, lang === 'en' ? ',' : '\u00a0') + (f ? (lang === 'en' ? '.' : ',') + f : '');
};
export const pct = (n: number) => (lang === 'en' ? String(n) : String(n).replace('.', ',')) + '%';
export const azn = (n: number, d = 0) => num(n, d) + '\u00a0₼';
export const money = (n: number, currency: string, d = 0) => currency === 'AZN' ? azn(n, d) : `${num(n, d)}\u00a0${{ USD: '$', EUR: '€' }[currency] ?? currency}`;
export const months = (n: number) => n % 12 === 0 && n >= 12 ? `${n / 12}\u00a0${t('il', n === 12 ? 'year' : 'years')}` : `${n}\u00a0${t('ay', n === 1 ? 'month' : 'months')}`;
export const upTo = (s: string) => t(`${s}-dək`, `up to ${s}`);
export const range = (a: number | null | undefined, b: number | null | undefined, f: (n: number) => string) =>
  a == null && b == null ? '' : a == null ? (f === months ? t(`ən çox ${f(b!)}`, `up to ${f(b!)}`) : upTo(f(b!))) : b == null ? t(`${f(a)}-dən`, `from ${f(a)}`) : a === b ? f(a) : `${f(a)} – ${f(b)}`;
const MONTHS = { az: ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avqust', 'sentyabr', 'oktyabr', 'noyabr', 'dekabr'], en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] };
export const day = (iso: string) => { const [y, m, d] = iso.split('-').map(Number); return `${d} ${MONTHS[lang][m - 1]} ${y}`; };
