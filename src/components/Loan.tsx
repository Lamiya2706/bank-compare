/* Loan application and pre-approved offer. Both talk only to the gateway, which is simulated for now. */
import { PinInput, RadioCard } from '@chakra-ui/react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { gateway, type Offer, type Person } from '../api/gateway';
import { bankOf } from '../data';
import type { Loan } from '../data/types';
import { azn, months, pct, t, tx } from '../lib/i18n';
import { finOk, phoneOk } from '../lib/parse';
import { monthly } from '../lib/rank';
import { Button, CloseButton, Dialog, Range, Text, Tick, Title } from './controls';
import { BankMark, Icon } from './ui';

type Fields = Person & { ok: boolean }; const EMPTY: Fields = { fin: '', phone: '', ok: false }, SAMPLE: Fields = { fin: '5AB2C3D', phone: '50 555 01 23', ok: true };
const wrong = (f: Fields) => ({ fin: !finOk(f.fin.trim()), tel: !phoneOk(f.phone), ok: !f.ok });
function Identity({ k, f, set, bad }: { k: string; f: Fields; set: (f: Fields) => void; bad: ReturnType<typeof wrong> | null }) {
  return <>
    <Text id={k + '-fin'} name="fin" label={t('FİN kod', 'FIN code')} maxLength={7} autoComplete="off" autoCapitalize="characters" spellCheck={false} placeholder="5AB2C3D" value={f.fin} onChange={e => set({ ...f, fin: e.target.value })} error={bad?.fin && t('FİN 7 simvoldur: rəqəm və latın hərfləri, I və O olmadan. Şəxsiyyət vəsiqəsindən yoxlayın.', 'A FIN has 7 characters: digits and Latin letters, never I or O. Check your ID card.')} />
    <Text id={k + '-tel'} label={t('Mobil nömrə', 'Mobile number')} before="+994" type="tel" inputMode="tel" autoComplete="off" placeholder="50 555 01 23" value={f.phone} onChange={e => set({ ...f, phone: e.target.value })} error={bad?.tel && t('Nömrəni operator kodu ilə yazın, məsələn 50 555 01 23.', 'Include the operator code, for example 50 555 01 23.')} />
    <div><Tick checked={f.ok} onChange={ok => set({ ...f, ok })} invalid={bad?.ok}>{t('Kredit tarixçəmin yoxlanmasına və məlumatımın seçdiyim banklara ötürülməsinə razıyam.', 'I agree to a credit history check and to my details being passed to the banks I choose.')}</Tick>
      {bad?.ok && <p className="err" role="alert">{t('Davam etmək üçün razılığınız lazımdır.', 'We need your consent to continue.')}</p>}</div>
  </>;
}
const BLANK = ['', '', '', ''];
const DemoNote = ({ fill }: { fill: () => void }) => <p className="demo-box"><b>{t('Sınaq rejimi.', 'Demo mode.')}</b> {t('Heç bir məlumat banka göndərilmir və saxlanmır, ona görə real FİN yazmayın.', 'Nothing is sent to a bank or stored, so please don’t type a real FIN.')} <Button type="button" variant="plain" className="link" onClick={fill}>{t('Nümunə ilə doldur', 'Fill with sample data')}</Button></p>;
const Busy = ({ children }: { children: string }) => <div className="busy" role="status"><span className="weave" aria-hidden="true"><i /><i /><i /><i /></span>{children}</div>;
type Sum = { amount: number; term: number };
const Sliders = ({ k, v, set, a, m }: { k: string; v: Sum; set: (v: Sum) => void; a: [number, number]; m: [number, number] }) => <div className="sum">
  <Range id={k + '-amt'} label={t('Məbləğ', 'Amount')} min={a[0]} max={a[1]} step={100} value={v.amount} show={x => azn(x)} onChange={amount => set({ ...v, amount })} />
  <Range id={k + '-mon'} label={t('Müddət', 'Term')} min={m[0]} max={m[1]} value={v.term} show={months} onChange={term => set({ ...v, term })} /></div>;
const focusBad = (e: FormEvent<HTMLFormElement>) => { const f = e.currentTarget; requestAnimationFrame(() => f.querySelector<HTMLElement>('[aria-invalid=true]')?.focus()); };

export type ApplyTo = Sum & { loan: Loan; rate: number; limit?: number };
export function ApplyDialog({ to, me, onClose }: { to: ApplyTo; me: Person | null; onClose: () => void }) {
  const { loan, rate } = to, bank = bankOf(loan.bank).name, a: [number, number] = [loan.amountMin ?? 300, Math.min(to.limit ?? Infinity, loan.amountMax ?? 50000)], m: [number, number] = [loan.monthsMin ?? 3, loan.monthsMax ?? 59];
  const [v, setV] = useState<Sum>({ amount: Math.min(a[1], Math.max(a[0], to.amount)), term: Math.min(m[1], Math.max(m[0], to.term)) }), [f, setF] = useState(EMPTY), [income, setIncome] = useState(''), [tried, setTried] = useState(false), [step, setStep] = useState<'form' | 'busy' | { ref: string }>('form');
  const pay = Number(income.replace(/\D/g, '')), noIncome = pay <= 0, bad = me ? null : wrong(f), live = useRef(true), done = useRef<HTMLButtonElement>(null);
  useEffect(() => { live.current = true; return () => { live.current = false; }; }, []);
  useEffect(() => { if (typeof step === 'object') done.current?.focus(); }, [step]);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setTried(true); if (noIncome || (bad && Object.values(bad).some(Boolean))) return focusBad(e);
    setStep('busy'); const r = await gateway.apply({ loanId: loan.id, ...v, ...(me ?? { fin: f.fin.trim().toUpperCase(), phone: f.phone }), income: pay }); if (live.current) setStep(r);
  }
  return <Dialog onClose={onClose}>{close => <form noValidate onSubmit={submit}><header><BankMark id={loan.bank} /><div><Title>{t(`${bank}: kredit müraciəti`, `Apply to ${bank}`)}</Title><p>{tx(loan.name)}</p></div><CloseButton onClick={close} /></header>
    <div className="body">{step === 'form' ? <>
      {!me && <DemoNote fill={() => { setF(SAMPLE); setIncome('1200'); }} />}
      <Sliders k="ap" v={v} set={setV} a={a} m={m} /><p className="pay"><strong>{azn(monthly(v.amount, rate, v.term), 2)}</strong> <span>{t(`ayda, ${pct(rate)} ilə. Yekun faizi bank təyin edir.`, `a month at ${pct(rate)}. The bank sets your final rate.`)}</span></p>
      {me ? <p className="known"><Icon n="ok" /> {t('Kimliyiniz təsdiqlənib', 'Identity confirmed')}: {me.fin}, +994 {me.phone}</p> : <Identity k="ap" f={f} set={setF} bad={tried ? bad : null} />}
      <Text id="ap-inc" label={t('Aylıq rəsmi gəlir, ₼', 'Official monthly income, ₼')} inputMode="numeric" placeholder="1200" value={income} onChange={e => setIncome(e.target.value)} error={tried && noIncome && t('Gəliri rəqəmlə yazın, məsələn 1200.', 'Enter your income as a number, for example 1200.')} />
      <Button type="submit" className="go">{t('Müraciəti göndər', 'Send application')}</Button>
    </> : step === 'busy' ? <Busy>{t(`${bank} cavabı gözlənilir`, `Waiting for ${bank}`)}</Busy>
    : <div className="done" role="status"><Icon n="ok" /><h3>{t('Müraciət qəbul edildi', 'Application received')}</h3><p>{t(`${azn(v.amount)}, ${months(v.term)}. ${bank} yekun qərarı SMS ilə bildirəcək.`, `${azn(v.amount)} over ${months(v.term)}. ${bank} will text you its final decision.`)}</p>
      <p className="demo">{t('Bu, nümunə cavabdır: banka heç nə göndərilməyib. İstinad', 'This is a sample reply: nothing was sent to the bank. Reference')}: {step.ref}</p><Button type="button" className="go" ref={done} onClick={close}>{t('Bağla', 'Close')}</Button></div>}
    </div></form>}</Dialog>;
}

export function PreApproved({ me, setMe, onApply }: { me: Person | null; setMe: (p: Person | null) => void; onApply: (to: ApplyTo) => void }) {
  const [f, setF] = useState(EMPTY), [tried, setTried] = useState(false), [demo, setDemo] = useState<string | null>(null), [code, setCode] = useState(BLANK), [badCode, setBadCode] = useState(false), [busy, setBusy] = useState(false), [list, setList] = useState<Offer[] | null>(null), [i, setI] = useState(0), [v, setV] = useState<Sum>({ amount: 0, term: 24 });
  const bad = wrong(f), title = useRef<HTMLHeadingElement>(null), codeBox = useRef<HTMLInputElement>(null), phone = f.phone.trim().replace(/^(\+?994|0)\s*/, '');
  useEffect(() => { if (list) title.current?.focus({ preventScroll: true }); }, [list]); useEffect(() => { if (demo) codeBox.current?.focus({ preventScroll: true }); }, [demo]);
  const start = () => { setMe(null); setF(EMPTY); setTried(false); setDemo(null); setCode(BLANK); setBadCode(false); setList(null); };
  const choose = (n: number, l: Offer[]) => { setI(n); setV({ amount: Math.round(l[n].limit * .7 / 100) * 100, term: 24 }); };
  const who = { fin: f.fin.trim().toUpperCase(), phone };
  async function identify(e: FormEvent<HTMLFormElement>) { e.preventDefault(); setTried(true); if (Object.values(bad).some(Boolean)) return focusBad(e); setBusy(true); const r = await gateway.sendCode(who); setBusy(false); setDemo(r.demoCode); }
  async function confirm(e: FormEvent) { e.preventDefault(); if (code.join('') !== demo) { setBadCode(true); setCode(BLANK); setTimeout(() => codeBox.current?.focus(), 30); return; } setBusy(true); const l = await gateway.preapproved(who); setMe(who); choose(0, l); setList(l); setBusy(false); }
  if (list && me) {
    const o = list[i];
    return <div className="flow-in"><h3 tabIndex={-1} ref={title}>{t('Sizə təsdiqlənmiş limit', 'You are pre-approved for')}</h3><p className="limit">{azn(o.limit)}</p>
      <RadioCard.Root value={String(i)} onValueChange={d => choose(+(d.value ?? 0), list)} aria-label={t('Bank seçin', 'Choose a bank')}>{list.map((x, n) => <RadioCard.Item key={x.loan.id} value={String(n)}><RadioCard.ItemHiddenInput /><BankMark id={x.loan.bank} /><RadioCard.ItemText>{bankOf(x.loan.bank).name}<small>{azn(x.limit)}, {pct(x.rate)}</small></RadioCard.ItemText></RadioCard.Item>)}</RadioCard.Root>
      <Sliders k="of" v={v} set={setV} a={[500, o.limit]} m={[6, Math.min(o.loan.monthsMax ?? 59, 59)]} /><p className="pay"><strong>{azn(monthly(v.amount, o.rate, v.term), 2)}</strong> <span>{t(`ayda, ${pct(o.rate)} ilə`, `a month at ${pct(o.rate)}`)}</span></p>
      <Button type="button" className="go" onClick={() => onApply({ loan: o.loan, rate: o.rate, limit: o.limit, ...v })}>{t('Bu təklifi seç', 'Take this offer')}</Button>
      <p className="demo">{t('Nümunə təklif: limitlər şərtidir, faizlər bankların elan etdiyi ən aşağı faizdir.', 'Sample offer: the limits are made up, the rates are each bank’s lowest published rate.')} <Button type="button" variant="plain" className="link" onClick={start}>{t('Yenidən başla', 'Start again')}</Button></p></div>;
  }
  if (demo) return busy ? <div className="flow-in"><Busy>{t('Banklardan təkliflər toplanır', 'Collecting offers from the banks')}</Busy></div> : <form className="flow-in" noValidate onSubmit={confirm}><h3>{t('SMS kodu yazın', 'Enter the SMS code')}</h3><p>{t(`+994 ${phone} nömrəsinə göndərildi.`, `Sent to +994 ${phone}.`)}</p>
    <PinInput.Root otp invalid={badCode} value={code} onValueChange={d => { setCode(d.value); setBadCode(false); }}><PinInput.Label>{t('4 rəqəmli kod', '4-digit code')}</PinInput.Label><PinInput.HiddenInput /><PinInput.Control>{[0, 1, 2, 3].map(n => <PinInput.Input key={n} index={n} ref={n ? undefined : codeBox} />)}</PinInput.Control></PinInput.Root>{badCode && <p className="err" id="of-code-e">{t('Kod uyğun gəlmir. Yenidən yoxlayın.', 'That code doesn’t match. Check it again.')}</p>}
    <Button type="submit" className="go">{t('Təsdiqlə', 'Confirm')}</Button><p className="demo">{t('Sınaq rejimi, SMS göndərilmir. Kod', 'Demo mode, no SMS is sent. The code is')}: {demo} <Button type="button" variant="plain" className="link" onClick={start}>{t('Nömrəni dəyiş', 'Change number')}</Button></p></form>;
  return <form className="flow-in" noValidate onSubmit={identify}><DemoNote fill={() => setF(SAMPLE)} /><Identity k="of" f={f} set={setF} bad={tried ? bad : null} /><Button type="submit" className="go" disabled={busy}>{busy ? t('Kod göndərilir', 'Sending code') : t('Təklifimi göstər', 'Show my offer')}</Button></form>;
}
