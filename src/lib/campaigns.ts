import { bigArt, data } from '../data';
import type { Campaign, Card } from '../data/types';

/* Local calendar date. A campaign counts through the end of its last day. */
export const today = (now = new Date()) => `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
export const stateOf = (c: Campaign, on = today()): 'live' | 'soon' | 'over' | 'undated' =>
  c.end && c.end < on ? 'over' : c.start && c.start > on ? 'soon' : c.status === 'ended' ? 'over' : c.end || c.status === 'active' ? 'live' : 'undated';
export const daysLeft = (end: string, on = today()) => Math.round((Date.parse(end) - Date.parse(on)) / 864e5);
export const showable = (on = today()) => data.campaigns.filter(c => ['live', 'soon'].includes(stateOf(c, on)));

/* The campaign space at the top shows one card: the one with the most to say, and of equals the one whose real design we can show. No bank pays for it. */
export function spotlight(on = today()): { card: Card; live: Campaign[]; past: Campaign[] } | null {
  const best = data.cards.map(card => ({ card, live: showable(on).filter(c => c.cards.includes(card.id)) })).filter(x => x.live.length && x.card.benefits.length)
    .sort((a, b) => b.live.length * 3 + b.card.benefits.length - a.live.length * 3 - a.card.benefits.length || +!!bigArt(b.card.id) - +!!bigArt(a.card.id))[0];
  if (!best) return null;
  const past = data.campaigns.filter(c => c.cards.includes(best.card.id) && stateOf(c, on) === 'over').sort((a, b) => (b.end ?? '').localeCompare(a.end ?? ''));
  return { ...best, past: past.slice(0, 2) };
}
