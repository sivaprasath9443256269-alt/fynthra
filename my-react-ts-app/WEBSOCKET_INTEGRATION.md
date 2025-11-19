WebSocket Market Feed Integration
================================

This project ships with a `mockMarketFeed` for development. To enable a real WebSocket market feed, set the following environment variables in your Vite environment (e.g. `.env` file):

- `VITE_MARKET_WS_URL` — WebSocket URL (wss://...)
- `VITE_MARKET_WS_KEY` — Optional API key or token (sent as an auth message on open)

Behavior
- If `VITE_MARKET_WS_URL` is present, the app will use the WS feed and attempt to connect automatically when `marketFeedClient.connect()` is called.
- If not present, the app uses the built-in `mockMarketFeed` (default).

Expected incoming message formats
---------------------------------
The WebSocket parser in `src/utils/wsMarketFeed.ts` accepts several common shapes and normalizes them into an object:

  { symbol: 'AAPL', price: 157.23, change: -0.41 }
  { s: 'AAPL', p: 157.23, c: -0.41 }
  [ { symbol: 'AAPL', price: 157.23 } ]

If your provider uses a different shape, adapt `parseMessage` in `src/utils/wsMarketFeed.ts` to normalize messages. The only required normalized fields are:
- `symbol` (string)
- `price` (number)
- `change` (number, optional — default 0)

Subscription model
- Some providers require an auth or subscription message after opening the socket. `wsMarketFeed` will send `{ type: 'auth', apiKey: <VITE_MARKET_WS_KEY> }` on open if `VITE_MARKET_WS_KEY` is provided. You can extend `wsMarketFeed.open()` to send subscription messages as needed by your provider.

Security
- Do not commit API keys to the repository. Use `.env` files that are excluded from source control or a secure secrets manager.

Finnhub example
----------------
To use Finnhub's websocket feed set your `.env` like this:

VITE_MARKET_WS_URL=wss://ws.finnhub.io?token=YOUR_TOKEN

Notes:
- Finnhub accepts the token in the query string. The adapter implemented in `src/utils/providers/finnhubAdapter.ts` expects that URL.
- Finnhub trade messages use the format `{ type: 'trade', data: [ { s: 'AAPL', p: 172.12, ... } ] }`. The adapter normalizes these into `{ symbol, price, change }` and emits them via the client subscribe API.
- Finnhub does not require additional subscribe messages for trade-level streaming when using the websocket connection with a token in the query string.

