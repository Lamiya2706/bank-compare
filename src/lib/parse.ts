/* Turns a spoken or typed request, in Azerbaijani or English, into a query */
export type Query = {
  text: string; cat: 'debit' | 'credit' | 'deposit' | 'loan' | null; purpose: string | null; use: 'cash' | 'car' | 'home' | null;
  amount: number | null; term: number | null; cur: string | null; free: boolean; online: boolean;
};
export const PURPOSES: Record<string, [RegExp, string, string]> = {
  fuel: [/yanacaq|benzin|dizel|fuel|petrol|gasoline|\bgas\b|socar/, 'yanacaq', 'fuel'],
  grocery: [/\bmarket|supermarket|erzaq|bazarliq|grocer|\bbravo\b|\baraz\b/, 'market', 'groceries'],
  restaurant: [/restoran|kafe|restaurant|\bcafe|coffee|qehve|dining|eating out/, 'restoran', 'restaurants'],
  travel: [/seyahet|ucus|teyyare|aviabilet|\bmil(ler)?\b|miles|travel|flight|\bfly/, 'səyahət', 'travel'],
  clothing: [/geyim|paltar|cloth|fashion/, 'geyim', 'clothing'],
  online: [/onlayn alis|online shop|shop(ping)? online|trendyol|temu|internet/, 'onlayn alış', 'online shopping'],
  cinema: [/kino|cinema|movie/, 'kino', 'cinema'],
  transport: [/metro|avtobus|\bbus\b|neqliyyat|transport|parking|parkinq/, 'nəqliyyat', 'transport'],
  utilities: [/kommunal|utilit|\bisiq pulu/, 'kommunal', 'utilities'],
  electronics: [/elektronika|electronic/, 'elektronika', 'electronics'],
  kids: [/usa[qg]|ovlad|oglum|qizim|child|\bkids?\b|\bmy son\b|daughter/, 'uşaq', 'a child'],
  salary: [/maas|emek haqqi|salary|payroll/, 'maaş', 'salary']
};
const fold = (s: string) => s.replace(/İ/g, 'i').replace(/I/g, 'i').toLowerCase()
  .replace(/[əıöüşçğâ]/g, c => ({ ə: 'e', ı: 'i', ö: 'o', ü: 'u', ş: 's', ç: 'c', ğ: 'g', â: 'a' })[c]!).replace(/\u0307/g, '').replace(/[’'`]/g, '');
const NUM: Record<string, number | string> = { bir: 1, iki: 2, uc: 3, dord: 4, bes: 5, alti: 6, yeddi: 7, sekkiz: 8, doqquz: 9, on: 10, iyirmi: 20, otuz: 30, qirx: 40, elli: 50, altmis: 60, yetmis: 70, seksen: 80, doxsan: 90, yuz: 'h', min: 'k', milyon: 'm',
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, fifteen: 15, eighteen: 18, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90, hundred: 'h', thousand: 'k', million: 'm' };
// "beş min" -> 5000, "10 000" -> 10000, "20k" -> 20000
function digits(s: string) {
  s = s.replace(/(\d)[ ,.](?=\d{3}\b)/g, '$1').replace(/(\d)k\b/g, '$1 min').replace(/\b(min|yuz)(e|den|lik|dek)\b/g, '$1');
  const w = s.split(/\s+/), out: string[] = [];
  for (let i = 0; i < w.length;) {
    let total = 0, cur = 0, n = 0, j = i;
    for (; j < w.length; j++) {
      const t = w[j].replace(/[^\w.]/g, ''), v = /^\d+(\.\d+)?$/.test(t) ? +t : Object.hasOwn(NUM, t) ? NUM[t] : undefined;
      if (v === undefined || (typeof v === 'number' && n && /\d/.test(w[j - 1]))) break;
      if (v === 'h') cur = (cur || 1) * 100; else if (v === 'k') { total += (cur || 1) * 1e3; cur = 0; } else if (v === 'm') { total += (cur || 1) * 1e6; cur = 0; } else cur += +v;
      n++;
    }
    // the English word "on" is not ten unless a number or unit follows
    if (n === 1 && w[i] === 'on' && !/^(ay|il|manat|azn)/.test(w[j] || '')) n = 0;
    if (n) { out.push(String(total + cur)); i = j; } else out.push(w[i++]);
  }
  return out.join(' ');
}
export function parse(text: string): Query {
  const s = digits(fold(text)), q: Query = { text, cat: null, purpose: null, use: null, amount: null, term: null, cur: null, free: false, online: false };
  if (/kredit kart|credit card|taksit|instal/.test(s)) q.cat = 'credit';
  else if (/debet|debit/.test(s)) q.cat = 'debit';
  else if (/emanet|depozit|deposit|saving|\bsave\b|yigim|qenaet/.test(s)) q.cat = 'deposit';
  else if (/\bkart|\bcards?\b/.test(s)) q.cat = 'debit';
  else if (/kredit|loan|\bborc|borrow|ipoteka|mortgage|nagd pul|finance/.test(s)) q.cat = 'loan';
  if (/ipoteka|mortgage|\bev(i|e)?\b|menzil|\bhouse\b|\bhome\b|apartment|\bflat\b/.test(s)) q.use = 'home';
  else if (/masin|avtomobil|avtokredit|\bcar\b|vehicle/.test(s)) q.use = 'car';
  for (const k in PURPOSES) if (PURPOSES[k][0].test(s)) { q.purpose = k; break; }
  let m: RegExpMatchArray | null | undefined = s.match(/(\d+)\s*-?\s*(ay|month)/); if (m) q.term = +m[1];
  else if ((m = s.match(/(\d+)\s*-?\s*(il|year)/))) q.term = +m[1] * 12;
  m = s.match(/(\d+)\s*(manat|azn|₼|dollar|usd|\$|avro|euro?)/) || [...s.matchAll(/(\d+)(?!\d)(?!\s*-?\s*(?:ay|il|month|year|%|faiz))/g)].find(x => +x[1] >= 100);
  if (m) q.amount = +m[1];
  if (/dollar|usd|\$/.test(s)) q.cur = 'USD';
  q.free = /pulsuz|odenissiz|haqqi olmayan|komissiyasiz|\bfree\b|no fee|without a? ?fee/.test(s);
  q.online = q.cat === 'deposit' && /onlayn|online|reqemsal|digital/.test(s);
  if (!q.cat) q.cat = q.use || (q.amount && q.term) ? 'loan' : q.purpose ? 'debit' : null;
  if (q.cat === 'loan') { q.use = q.use || 'cash'; q.purpose = null; } else q.use = null;
  if (q.cat === 'deposit') q.purpose = null;
  return q;
}

export const finOk = (s: string) => /^[0-9A-HJ-NP-Z]{7}$/.test(s.toUpperCase()); // a FIN never uses I or O
export const phoneOk = (s: string) => /^(10|50|51|55|60|70|77|99)\d{7}$/.test(s.replace(/\D/g, '').replace(/^(994|0)/, ''));
