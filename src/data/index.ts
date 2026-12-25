import raw from './banks-data.json';
import { BRAND } from './brand';
import type { Bank, Data } from './types';

export const data = raw as unknown as Data;
/* Packages of these cards each have their own rates, and the data lists the best of all packages. They never apply together. */
export const BEST_OF_PACKAGES = new Set(['abb-tam-digi', 'abb-tam-visa']);
export const banks = new Map(data.banks.map(b => [b.id, b]));
export const bankOf = (id: string): Bank => banks.get(id) ?? { id, name: id, site: '#', logo: null, logoUrl: null };
export const brandOf = (id: string) => BRAND[id] ?? { code: bankOf(id).name.slice(0, 2), color: '#4b4766' };
export const bankIndex = (id: string) => data.banks.findIndex(b => b.id === id);
