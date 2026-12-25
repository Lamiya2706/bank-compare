import raw from './banks-data.json';
import { BRAND } from './brand';
import type { Bank, Data } from './types';

export const data = raw as unknown as Data;
export const banks = new Map(data.banks.map(b => [b.id, b]));
export const bankOf = (id: string): Bank => banks.get(id) ?? { id, name: id, site: '#', logo: null, logoUrl: null };
export const brandOf = (id: string) => BRAND[id] ?? { code: bankOf(id).name.slice(0, 2), color: '#4b4766' };
export const bankIndex = (id: string) => data.banks.findIndex(b => b.id === id);
