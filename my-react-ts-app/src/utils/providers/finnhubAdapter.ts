type Callback = (update: { symbol: string; price: number; change: number }) => void;

class FinnhubAdapter {
  private ws: WebSocket | null = null;
  private listeners: Callback[] = [];
  private url: string | null = null;
  private shouldReconnect = false;
  private reconnectDelay = 1000;
  private subscribed: Set<string> = new Set();

  connect(url: string) {
    this.disconnect();
    this.url = url;
    this.shouldReconnect = true;
    this.open();
  }

  private open() {
    if (!this.url) return;
    try { this.ws = new WebSocket(this.url); } catch { this.scheduleReconnect(); return; }
    this.ws.onopen = () => { this.reconnectDelay = 1000; };
    this.ws.onmessage = (ev) => this.handleMessage(ev.data);
    this.ws.onclose = () => { this.ws = null; if (this.shouldReconnect) this.scheduleReconnect(); };
    this.ws.onerror = () => { /* let onclose handle */ };
  }

  private scheduleReconnect() { setTimeout(() => { this.reconnectDelay = Math.min(this.reconnectDelay*1.8, 30000); this.open(); }, this.reconnectDelay); }

  disconnect() { this.shouldReconnect = false; try { this.ws?.close(); } catch {} this.ws = null; }

  subscribe(cb: Callback) { this.listeners.push(cb); return () => { this.listeners = this.listeners.filter(x => x !== cb); }; }

  // provider-level subscription to reduce bandwidth (Finnhub supports subscribe/unsubscribe messages)
  subscribeSymbols(symbols: string[]) {
    symbols.forEach(s => this.subscribed.add(s));
    try { this.ws?.send(JSON.stringify({ type: 'subscribe', symbol: symbols })); } catch (e) {}
  }

  unsubscribeSymbols(symbols: string[]) {
    symbols.forEach(s => this.subscribed.delete(s));
    try { this.ws?.send(JSON.stringify({ type: 'unsubscribe', symbol: symbols })); } catch (e) {}
  }

  // Finnhub sends { type: 'trade', data: [ { s:'AAPL', p:123.4, ... } ] }
  private handleMessage(raw: any) {
    try {
      const msg = typeof raw === 'string' ? JSON.parse(raw) : raw;
      if (msg.type === 'trade' && Array.isArray(msg.data)) {
        msg.data.forEach((d: any) => {
          if (d.s && (d.p || d.price)) {
            const symbol = d.s;
            const price = Number(d.p ?? d.price);
            const change = 0; // Finnhub doesn't include change inside trade event; compute client-side if desired
            this.listeners.forEach(cb => cb({ symbol, price, change }));
          }
        });
      }
    } catch (e) { /* ignore */ }
  }
}

const finnhub = new FinnhubAdapter();
export default finnhub;
