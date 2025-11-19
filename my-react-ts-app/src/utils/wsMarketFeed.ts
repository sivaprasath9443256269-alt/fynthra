type MarketUpdate = { symbol: string; price: number; change: number };

class MarketWebSocketFeed {
  private ws: WebSocket | null = null;
  private url: string | null = null;
  private apiKey: string | null = null;
  private shouldReconnect = false;
  private reconnectDelay = 1000;
  private listeners: ((u: MarketUpdate) => void)[] = [];
  private buffer: Record<string, MarketUpdate> = {};
  private flushTimer: any = null;
  private flushInterval = 250;

  subscribe(cb: (u: MarketUpdate) => void) {
    this.listeners.push(cb);
    return () => { this.listeners = this.listeners.filter(x => x !== cb); };
  }

  connect(opts: { url: string; apiKey?: string }) {
    this.disconnect();
    this.url = opts.url;
    this.apiKey = opts.apiKey ?? null;
    this.shouldReconnect = true;
    this.open();
  }

  disconnect() {
    this.shouldReconnect = false;
    try { this.ws?.close(); } catch {}
    this.ws = null;
    if (this.flushTimer) { clearTimeout(this.flushTimer); this.flushTimer = null; }
  }

  private open() {
    if (!this.url) return;
    try { this.ws = new WebSocket(this.url); } catch { this.scheduleReconnect(); return; }
    this.ws.onopen = () => {
      this.reconnectDelay = 1000;
      if (this.apiKey) {
        try { this.ws?.send(JSON.stringify({ type: 'auth', key: this.apiKey })); } catch {}
      }
    };
    this.ws.onmessage = (ev) => this.handleMessage(ev.data);
    this.ws.onclose = () => { this.ws = null; if (this.shouldReconnect) this.scheduleReconnect(); };
    this.ws.onerror = () => { /* let onclose handle */ };
  }

  private scheduleReconnect() { setTimeout(() => { this.reconnectDelay = Math.min(this.reconnectDelay * 1.8, 30000); this.open(); }, this.reconnectDelay); }

  private handleMessage(raw: any) {
    try {
      const msg = typeof raw === 'string' ? JSON.parse(raw) : raw;
      if (msg.type === 'trade' && Array.isArray(msg.data)) {
        msg.data.forEach((d: any) => this.enqueue(d.s || d.symbol, d.p ?? d.price, d.change ?? 0));
      } else if (msg.symbol && (msg.price || msg.p)) {
        this.enqueue(msg.symbol, msg.price ?? msg.p, msg.change ?? 0);
      } else if (Array.isArray(msg)) {
        msg.forEach((d: any) => { if (d.s && (d.p || d.price)) this.enqueue(d.s, d.p ?? d.price, d.change ?? 0); });
      }
    } catch (e) { /* ignore */ }
  }

  private enqueue(symbol: string, price: number, change: number) {
    if (!symbol) return;
    this.buffer[symbol] = { symbol, price: Number(price), change: Number(change) };
    if (!this.flushTimer) this.flushTimer = setTimeout(() => this.flush(), this.flushInterval);
  }

  private flush() {
    const items = Object.values(this.buffer);
    this.buffer = {};
    this.flushTimer = null;
    if (!items.length) return;
    for (const it of items) this.listeners.forEach(cb => cb(it));
  }
}

const wsFeed = new MarketWebSocketFeed();
export default wsFeed;
