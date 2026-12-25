/* Checks src/data/banks-data.json before a build: ids, links, dates and figures that would break ranking. */
import { existsSync, readFileSync } from 'node:fs';
const d = JSON.parse(readFileSync(new URL('../src/data/banks-data.json', import.meta.url), 'utf8')), bad = [];
const banks = new Set(d.banks.map(b => b.id)), ids = new Set(), date = /^\d{4}-\d{2}-\d{2}$/;
for (const b of d.banks) if (b.logo && !existsSync(new URL('../public/' + b.logo, import.meta.url))) bad.push(`bank ${b.id}: ${b.logo} is missing from public/`);
for (const kind of ['cards', 'campaigns', 'deposits', 'loans']) for (const x of d[kind]) {
  const at = `${kind} ${x.id}`;
  if (ids.has(x.id)) bad.push(`${at}: id used twice`); ids.add(x.id);
  if (!banks.has(x.bank)) bad.push(`${at}: unknown bank ${x.bank}`);
  if (!/^https?:\/\//.test(x.src ?? '')) bad.push(`${at}: no source link`);
  for (const k of ['start', 'end', 'checked']) if (x[k] && !date.test(x[k])) bad.push(`${at}: ${k} is not YYYY-MM-DD`);
  if (x.start && x.end && x.start > x.end) bad.push(`${at}: ends before it starts`);
  for (const [a, b] of [['rateMin', 'rateMax'], ['amountMin', 'amountMax'], ['monthsMin', 'monthsMax']]) if (x[a] != null && x[b] != null && x[a] > x[b]) bad.push(`${at}: ${a} is above ${b}`);
  for (const c of x.cashback ?? []) if (!(c.rate >= 0 && c.rate <= 100)) bad.push(`${at}: cashback rate ${c.rate}`);
}
const art = JSON.parse(readFileSync(new URL('../src/data/card-art.json', import.meta.url), 'utf8')), cards = new Set(d.cards.map(c => c.id));
for (const [id, a] of Object.entries(art)) {
  if (!cards.has(id)) bad.push(`card-art ${id}: no such card`);
  if (!/^https:\/\//.test(a.from ?? '')) bad.push(`card-art ${id}: no address of the bank's picture`);
  for (const f of [`cards/${id}.webp`, `cards/s/${id}.webp`]) if (!existsSync(new URL('../public/' + f, import.meta.url))) bad.push(`card-art ${id}: public/${f} is missing`);
}
console.log(bad.length ? bad.join('\n') : `OK: ${d.banks.length} banks, ${d.cards.length} cards (${Object.keys(art).length} with the bank's picture), ${d.campaigns.length} campaigns, ${d.deposits.length} deposits, ${d.loans.length} loans`);
process.exit(bad.length ? 1 : 0);
