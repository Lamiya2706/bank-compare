import raw from './banks-data.json';
import art from './card-art.json';
import { BRAND } from './brand';
import type { Bank, Data } from './types';

export const data = raw as unknown as Data;
/* Packages of these cards each have their own rates, and the data lists the best of all packages. They never apply together. */
export const BEST_OF_PACKAGES = new Set(['abb-tam-digi', 'abb-tam-visa']);
export const banks = new Map(data.banks.map(b => [b.id, b]));
export const bankOf = (id: string): Bank => banks.get(id) ?? { id, name: id, site: '#', logo: null, logoUrl: null };
export const brandOf = (id: string) => BRAND[id] ?? { code: bankOf(id).name.slice(0, 2), color: '#4b4766' };
export const bankIndex = (id: string) => data.banks.findIndex(b => b.id === id);

/* Pictures of real cards, taken from each bank's own page (see card-art.json for the address). A card that is not listed keeps our own design. */
export type Art = { src: string; w: number; h: number };
export const artOf = (id: string): Art | null => { const a = (art as Record<string, { w: number; h: number }>)[id]; return a ? { src: `./cards/${id}.webp`, w: a.w, h: a.h } : null; };
/* Three pictures are only published as thumbnails: fine in a list, too small for a large card */
export const bigArt = (id: string) => { const a = artOf(id); return a && Math.max(a.w, a.h) >= 270 ? a : null; };
/* The card that stands for a bank before anyone has searched */
const FACE_CARD: Record<string, string> = { kapital: 'kapital-cashback', abb: 'abb-alpha', xalq: 'xalq-cashback', atb: 'atb-premium', unibank: 'uni-elite', leobank: 'leo-black', access: 'access-mycard_junior', yelo: 'yelo-taksit', bob: 'bob-bolkart', ziraat: 'ziraat-classic', rabita: 'rabita-gamer', yapi: 'yapi-worldcard', premium: 'premium-visa', express: 'express-std-credit' };
export const faceArt = (bank: string) => FACE_CARD[bank] ? bigArt(FACE_CARD[bank]) : null;
