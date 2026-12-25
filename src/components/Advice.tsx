import { data } from '../data';
import { azn, pct, t } from '../lib/i18n';
import { monthly } from '../lib/rank';
import { bankOf } from '../data';
import { Light } from './Light';

/* Figures in the advice come from the data, so they stay true when it changes */
export function Advice() {
  const a = monthly(5000, 10.9, 12), b = monthly(5000, 10.9, 48);
  const wide = data.loans.filter(l => l.kind === 'cash' && l.aprMin != null && l.aprMax != null).sort((x, y) => (y.aprMax! - y.aprMin!) - (x.aprMax! - x.aprMin!))[0];
  const top = (c: string) => Math.max(0, ...data.deposits.filter(d => d.currency === c).map(d => d.rateMax ?? 0));
  return <section className="band" id="advice"><div className="in"><Light>{t('Qərar verməzdən əvvəl', 'Before you decide')}</Light><div id="tips">
    <article><h3>{t('Faizə yox, FİFD-yə baxın', 'Look at the APR, not the headline rate')}</h3><p>{t('Elan olunan faiz ən aşağı faizdir. FİFD komissiyanı da sayır və daha yüksək ola bilər', 'The advertised rate is the lowest one. The APR (FİFD) also counts commission and can be far higher')}{wide ? t(`: ${bankOf(wide.bank).name} üzrə ${pct(wide.aprMin!)}-dən ${pct(wide.aprMax!)}-dək.`, `: at ${bankOf(wide.bank).name} it runs from ${pct(wide.aprMin!)} to ${pct(wide.aprMax!)}.`) : '.'}</p></article>
    <article><h3>{t('Müddət uzandıqca cəmi ödəniş artır', 'A longer term costs more in total')}</h3><p>{t(`5 000 ₼ kredit 10,9% ilə 1 ilə cəmi ${azn(a * 12)}, 4 ilə isə ${azn(b * 48)} edir. Aylıq ödəniş ${azn(a)}-dan ${azn(b)}-a düşür.`, `5,000 ₼ at 10.9% costs ${azn(a * 12)} in total over 1 year and ${azn(b * 48)} over 4 years, while the monthly payment falls from ${azn(a)} to ${azn(b)}.`)}</p></article>
    <article><h3>{t('Əmanətdə müddəti və valyutanı yoxlayın', 'Check term and currency on a deposit')}</h3><p>{t(`Ən yüksək faiz çox vaxt uzun müddətə aiddir. Topladığımız təkliflərdə dollarla ən yüksək faiz ${pct(top('USD'))}, manatla ${pct(top('AZN'))}-dir.`, `The highest rate usually needs a long term. Among the offers we collected, the top rate is ${pct(top('USD'))} in dollars and ${pct(top('AZN'))} in manat.`)}</p></article>
    <article><h3>{t('Keşbekin aylıq həddi var', 'Cashback has a monthly cap')}</h3><p>{t('Yüksək faiz çox vaxt aylıq məbləğlə məhdudlaşır. Kartı seçməzdən əvvəl həddə baxın.', 'A high rate is often limited to a monthly amount. Check the cap before you choose.')}</p></article>
  </div></div></section>;
}
