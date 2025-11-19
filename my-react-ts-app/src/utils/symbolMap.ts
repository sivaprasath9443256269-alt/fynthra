export function toNseSymbol(symbol: string) {
  // if already ends with .NS return as-is
  if (symbol.endsWith('.NS')) return symbol;
  // if numeric or plain, append .NS
  if (/^[A-Z0-9]+$/.test(symbol) && symbol.length <= 10) return `${symbol}.NS`;
  return symbol;
}

export function detectExchange(symbol: string) {
  if (symbol.endsWith('.NS')) return 'NSE';
  if (symbol.endsWith('.BO')) return 'BSE';
  if (symbol.startsWith('CMD')) return 'MCX';
  if (symbol.startsWith('MF')) return 'MF';
  return 'UNKNOWN';
}
