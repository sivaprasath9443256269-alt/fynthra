import { fetchMarkets } from '../marketApi';

type Callback = (update: { symbol: string; price: number; change: number }) => void;

class IndianAdapter {
  private listeners: Callback[] = [];
  private interval: any = null;
  private pollInterval = 5000; // 5s polling by default

  subscribe(cb: Callback) {
    this.listeners.push(cb);
    if (!this.interval) this.start();
    return () => { this.listeners = this.listeners.filter(x => x !== cb); if (this.listeners.length === 0) this.stop(); };
  }

  start() {
    if (this.interval) return;
    this.interval = setInterval(() => this.poll().catch(() => {}), this.pollInterval);
    // kick off immediate poll
    this.poll().catch(() => {});
  }

  stop() {
    if (!this.interval) return;
    clearInterval(this.interval);
    this.interval = null;
  }

  async poll() {
    try {
      const data = await fetchMarkets();
      const list = [...(data.stocks || []), ...(data.commodities || []), ...(data.mutualFunds || [])];
      for (const it of list) {
        const update = { symbol: it.symbol, price: it.price, change: it.change };
        this.listeners.forEach(cb => cb(update));
      }
    } catch (e) {
      // swallow
    }
  }

  // optional connect/disconnect for API symmetry
  connect() { this.start(); }
  disconnect() { this.stop(); }
}

const indian = new IndianAdapter();
export default indian;
