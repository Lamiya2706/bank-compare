/* Speech to text: the browser's own recogniser first, the host page's dictation as a fallback */
import { useEffect, useRef, useState } from 'react';
import { lang, t } from './i18n';

type Handlers = { onText: (s: string) => void; onDone: (s: string) => void; onSound: () => void; onFail: () => void };
export function useVoice(h: Handlers) {
  const [on, setOn] = useState(false), [message, setMessage] = useState<string | null>(null);
  const cb = useRef(h); cb.current = h;
  const live = useRef<any>(null), dict = useRef<any>(null), w = window as any, SR = w.SpeechRecognition || w.webkitSpeechRecognition, viaDict = useRef(!SR);
  useEffect(() => { w.claude?.use?.('dictation').then((d: any) => { dict.current = d; }).catch(() => {}); return () => live.current?.abort?.(); }, []);

  const start = () => { setOn(true); setMessage(t('Dinləyirəm. Nə istədiyinizi deyin.', 'Listening. Say what you need.')); };
  const stop = (m: string | null = null) => { setOn(false); setMessage(m); };
  const none = () => { stop(t('Bu brauzerdə mikrofon işləmir. İstəyinizi yazın.', 'The microphone isn’t available here. Type your request instead.')); cb.current.onFail(); };
  function toggle() {
    if (on) { live.current?.stop?.(); if (viaDict.current) dict.current?.stop(); return; }
    if (viaDict.current) {
      const d = dict.current; if (!d) return none();
      let text = ''; d.onPartial((p: any) => { cb.current.onText(text + p.text); cb.current.onSound(); }); d.onFinal((f: any) => { text += f.text + ' '; cb.current.onText(text); });
      d.onState((s: any) => { if (s.state === 'listening') start(); else if (s.state === 'idle') { stop(); if (text.trim()) cb.current.onDone(text.trim()); } });
      d.start().catch(none); return;
    }
    const r = live.current = new SR(); r.lang = lang === 'en' ? 'en-US' : 'az-AZ'; r.interimResults = true; let heard = '', failed = false;
    r.onresult = (e: any) => { heard = [...e.results].map((x: any) => x[0].transcript).join(' ').trim(); cb.current.onText(heard); cb.current.onSound(); };
    r.onerror = (e: any) => { failed = true; if (e.error === 'no-speech') stop(t('Səs eşitmədim. Yenidən basıb deyin.', 'I didn’t hear anything. Press and try again.')); else if (e.error === 'aborted') stop(); else { if (dict.current) viaDict.current = true; none(); } };
    r.onend = () => { if (failed) return; stop(); if (heard) cb.current.onDone(heard); };
    try { r.start(); start(); } catch { none(); }
  }
  return { on, message, toggle };
}
