import { useEffect, useMemo, useRef, useState } from 'react';
import type { Person } from './api/gateway';
import { Advice } from './components/Advice';
import { Campaigns } from './components/Campaigns';
import { Cashback } from './components/Cashback';
import { Deposits } from './components/Deposits';
import { Hero } from './components/Hero';
import { Light } from './components/Light';
import { ApplyDialog, PreApproved, type ApplyTo } from './components/Loan';
import { Results } from './components/Results';
import { data } from './data';
import { lang as savedLang, setLang as saveLang, t, type Lang } from './lib/i18n';
import { calm, useReading } from './lib/motion';
import { parse, type Query } from './lib/parse';
import { rank } from './lib/rank';

type Kept = { q: Query; text: string } | undefined;
const hot = (window as any).claude?.hot; // keeps a search through an update of the hosted preview; FIN and phone are never kept

export function App() {
  const [lang, setLang] = useState<Lang>(savedLang), kept: Kept = hot?.data?.q ? hot.data : undefined;
  const [q, setQ] = useState<Query>(() => kept?.q ?? parse('Yanacaq üçün debet kartı')), [text, setText] = useState(kept?.text ?? ''), [asked, setAsked] = useState(!!kept), [hint, setHint] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null), [apply, setApply] = useState<ApplyTo | null>(null), [me, setMe] = useState<Person | null>(null), root = useRef<HTMLDivElement>(null);
  const hits = useMemo(() => rank(q), [q]);
  const now = useRef<Kept>(undefined); now.current = asked ? { q, text } : undefined;
  useEffect(() => { hot?.snapshot?.(() => now.current ?? {}); }, []);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  useReading(root, [lang]);

  function change(l: Lang) { saveLang(l); setLang(l); }
  function ask(s: string) {
    const n = parse(s); setText(s);
    if (!n.cat) return setHint(t('Kart, əmanət, yoxsa kredit? Məsələn: «yanacaq üçün kart».', 'A card, a deposit or a loan? For example: “a card for fuel”.'));
    if (n.cat === 'loan') { n.amount ??= 5000; n.term ??= n.use === 'home' ? 240 : 24; }
    setHint(null); setQ(n); setAsked(true); setOpen(null);
  }
  function show(id: string) { setOpen(id); requestAnimationFrame(() => document.getElementById('o-' + id)?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' })); }
  const applyFor = (id: string) => { const loan = data.loans.find(l => l.id === id); if (loan) setApply({ loan, rate: loan.rateMin!, amount: q.amount ?? 5000, term: q.term ?? 24 }); };

  return <div ref={root}>
    <a className="skip" href="#results">{t('Nəticələrə keç', 'Skip to results')}</a>
    <nav aria-label={t('Əsas', 'Main')}><a className="logo" href="#top">Hansıbank</a>
      <div className="links"><a href="#campaigns">{t('Kampaniyalar', 'Campaigns')}</a><a href="#cashback">{t('Keşbek', 'Cashback')}</a><a href="#deposits">{t('Əmanətlər', 'Deposits')}</a><a className="keep" href="#offer">{t('Mənim təklifim', 'My offer')}</a></div>
      <div className="lang" role="group" aria-label="Dil / Language">{(['az', 'en'] as const).map(l => <button type="button" key={l} aria-pressed={lang === l} onClick={() => change(l)}>{l.toUpperCase()}</button>)}</div></nav>
    <main>
      <Hero text={text} asked={asked} hits={hits} loan={q.cat === 'loan'} lang={lang} hint={hint} onAsk={ask} onPick={show} />
      <Results q={q} hits={hits} asked={asked} open={open} onApply={applyFor} onChange={n => { setQ(n); setAsked(true); setHint(null); setOpen(null); }} />
      <Campaigns lang={lang} />
      <Cashback />
      <Deposits />
      <section className="band offer" id="offer"><div className="in two"><Waves />
        <div><Light>{t('Sizə əvvəlcədən təsdiqlənmiş kredit', 'Your pre-approved loan')}</Light><p>{t('FİN kodunuzu və mobil nömrənizi yazın. Banklara bir dəfə sorğu göndəririk və hər birinin sizə nə qədər kredit verməyə hazır olduğunu müraciətdən əvvəl göstəririk.', 'Enter your FIN and mobile number. We ask the banks once and show what each one is ready to lend you, before you apply.')}</p></div>
        <div id="flow"><PreApproved me={me} setMe={setMe} onApply={setApply} /></div></div></section>
      <Advice />
    </main>
    <footer className="band"><div className="in"><p className="logo">Hansıbank</p><p className="foot"><a href="#campaigns">{t('Kampaniyalar', 'Campaigns')}</a><a href="#cashback">{t('Keşbek', 'Cashback')}</a><a href="#deposits">{t('Əmanətlər', 'Deposits')}</a><a href="#offer">{t('Mənim təklifim', 'My offer')}</a></p><p>{t('Sınaq versiyası. Məlumat açıq mənbələrdən götürülüb, hər təklifin yanında mənbə və tarix var. Sıralama yalnız göstərilən rəqəmə görədir, ödənişli yer yoxdur. Loqolar banklara məxsusdur. Yekun şərtləri bank təyin edir.', 'Prototype. The data comes from public sources, and each offer shows its source and date. Ranking follows the figure shown, with no paid places. Logos belong to the banks. The bank sets the final terms.')}</p></div></footer>
    {apply && <ApplyDialog to={apply} me={me} onClose={() => setApply(null)} />}
  </div>;
}
const LINES = Array.from({ length: 34 }, (_, i) => { let d = ''; for (let x = 0; x <= 1200; x += 30) d += `${x ? 'L' : 'M'}${x} ${(i * 24 - 110 + Math.sin(x * .006 + i * .09) * 58 + Math.sin(x * .013 - i * .13) * 24).toFixed(1)}`; return { d, w: 2 + 2.5 * (1 + Math.sin(i * .5)) }; });
const Waves = () => <svg className="lines" aria-hidden="true" preserveAspectRatio="xMaxYMid slice" viewBox="0 0 1200 600">{LINES.map(l => <path key={l.d} d={l.d} strokeWidth={l.w.toFixed(1)} />)}</svg>;
