type Callback = (update: { symbol: string; price: number; change: number }) => void;

class MockFeed {
  listeners: Callback[] = [];
  timer: any = null;
  symbols: string[] = ['AAPL','MSFT','SPX','XAU','XAG','OIL'];

  start() {
    if (this.timer) return;
    this.timer = setInterval(() => {
      const sym = this.symbols[Math.floor(Math.random()*this.symbols.length)];
      const price = +(100 + Math.random()*200).toFixed(2);
      const change = +(Math.random()*2 - 1).toFixed(2);
      this.listeners.forEach(cb => cb({ symbol: sym, price, change }));
    }, 2000);
  }

  stop() { clearInterval(this.timer); this.timer = null; }

  subscribe(cb: Callback) { this.listeners.push(cb); this.start(); return () => { this.listeners = this.listeners.filter(x => x !== cb); if (!this.listeners.length) this.stop(); }; }
}

const feed = new MockFeed();
export default feed;
