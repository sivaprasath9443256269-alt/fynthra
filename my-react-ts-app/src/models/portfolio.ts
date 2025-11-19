export type Transaction = {
  id: string;
  symbol: string;
  type: 'buy' | 'sell';
  quantity: number;
  price: number; // per-unit
  currency?: 'USD' | 'INR';
  date: string; // ISO
  fee?: number;
};

export type Holding = {
  symbol: string;
  quantity: number;
  avgCost: number;
  marketPrice?: number;
};

export type Portfolio = {
  id: string;
  name: string;
  transactions: Transaction[];
};
