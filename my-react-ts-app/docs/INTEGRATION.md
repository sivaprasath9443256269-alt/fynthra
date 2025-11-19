Integration guide — Market data providers and secure proxy

Goal

- Show real-time prices from Indian exchanges (NSE, BSE) and commodity exchanges (MCX) and mutual fund NAVs, without placing API keys in the browser.

Options

1) Use a third-party paid provider that supports Indian exchanges (recommended for production):
   - Examples: Xignite, Tickertape (paid), Quandl (limited), local data vendors in India.
   - These typically provide REST/WebSocket APIs, tick-level data, historicals, and mutual fund NAVs.

2) Use WebSocket-based providers (Finnhub, Polygon)
   - Finnhub supports US and some global exchanges. For Indian exchanges, you usually need a provider that supports NSE/BSE.

3) Mutual funds and NAVs
   - Many mutual funds publish NAVs daily; providers often provide endpoints for mutual fund NAVs by ISIN or scheme code.

How to wire this repository

- Do NOT put API keys in the React client. Use a small server-side proxy to forward requests and keep secrets.
- This repository includes `api/proxy.js` as a minimal example using Express. It proxies requests to Finnhub or AlphaVantage with API keys set in the environment.

Local dev example

1. Create a `.env.local` (not committed) with your keys:

FINNHUB_KEY=your_finnhub_key
ALPHAVANTAGE_KEY=your_alpha_key
VITE_PROXY_URL=http://localhost:4000

2. Start the proxy server:

NODE_ENV=development node api/proxy.js

3. Configure the frontend to use the proxy (either set `VITE_PROXY_URL` in your `.env` or set `VITE_MARKET_WS_URL` to a provider websocket URL).

Using the adapter

- The repo includes `src/utils/providers/alphaVantageAdapter.ts` as a simple example. To use it, import and call `fetchSymbolQuote(symbol)` which will use your proxy if `VITE_PROXY_URL` is set.

Notes about NSE/BSE/MCX

- Free public APIs for NSE/BSE are limited and unreliable; for production use, choose a licensed data vendor.
- Mutual fund NAVs are typically updated daily; they are not real-time like stock tickers.
- Commodities on MCX may have different tick and settlement conventions; use a provider that supports MCX directly.

Security

- Never commit API keys.
- For production, host the proxy as a small serverless function or microservice with proper authentication, rate-limiting and caching.


