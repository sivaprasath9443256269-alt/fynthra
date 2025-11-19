import mockFeed from './mockMarketFeed';
import wsFeed from './wsMarketFeed';
import finnhub from './providers/finnhubAdapter';
import indian from './providers/indianAdapter';

type Callback = (update: { symbol: string; price: number; change: number }) => void;

const envUrl = import.meta.env.VITE_MARKET_WS_URL as string | undefined;
const envKey = import.meta.env.VITE_MARKET_WS_KEY as string | undefined;

const client = {
  subscribe(cb: Callback) {
    // if an Indian provider or API is configured, use the polling Indian adapter
    const indianProvider = import.meta.env.VITE_INDIAN_PROVIDER as string | undefined;
    if (indianProvider || import.meta.env.VITE_MARKET_API) {
      return indian.subscribe(cb);
    }
    if (envUrl) {
      if (envUrl.includes('finnhub.io')) return finnhub.subscribe(cb);
      return wsFeed.subscribe(cb);
    }
    return mockFeed.subscribe(cb);
  },
  connect() {
    const indianProvider = import.meta.env.VITE_INDIAN_PROVIDER as string | undefined;
    if (indianProvider || import.meta.env.VITE_MARKET_API) return indian.connect();
    if (envUrl) {
      if (envUrl.includes('finnhub.io')) return finnhub.connect(envUrl);
      return wsFeed.connect({ url: envUrl, apiKey: envKey });
    }
    else mockFeed.start();
  },
  disconnect() {
    const indianProvider = import.meta.env.VITE_INDIAN_PROVIDER as string | undefined;
    if (indianProvider || import.meta.env.VITE_MARKET_API) return indian.disconnect();
    if (envUrl) {
      if (envUrl.includes('finnhub.io')) return finnhub.disconnect();
      return wsFeed.disconnect();
    }
    else mockFeed.stop();
  }
};

export default client;
