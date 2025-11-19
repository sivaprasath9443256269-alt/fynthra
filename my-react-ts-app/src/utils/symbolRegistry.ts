import isinData from '../data/isin-map.json';

type Entry = { symbol: string; isin?: string; exchange?: string };

const mapBySymbol: Record<string, Entry> = {};
const mapByIsin: Record<string, Entry> = {};

(isinData as Entry[]).forEach(e => { mapBySymbol[e.symbol] = e; if (e.isin) mapByIsin[e.isin] = e; });

export function lookupBySymbol(symbol: string): Entry | undefined { return mapBySymbol[symbol]; }
export function lookupByIsin(isin: string): Entry | undefined { return mapByIsin[isin]; }

export function enrichInstrument<T extends { symbol: string }>(inst: T) {
  const meta = lookupBySymbol(inst.symbol);
  return { ...inst, isin: meta?.isin, exchange: meta?.exchange } as T & { isin?: string; exchange?: string };
}

export default { lookupBySymbol, lookupByIsin, enrichInstrument };
