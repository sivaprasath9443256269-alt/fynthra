/**
 * Simple proxy server example to keep API keys off the client.
 * Usage (dev):
 *   NODE_ENV=development FINNHUB_KEY=... ALPHAVANTAGE_KEY=... node api/proxy.js
 * This file is intentionally minimal and for local/dev use only. Do NOT deploy with keys in source.
 */
const express = require('express');
const fetch = require('node-fetch');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const FINNHUB = process.env.FINNHUB_KEY;
const ALPHA = process.env.ALPHAVANTAGE_KEY;
const OPENAI = process.env.OPENAI_KEY;
const AZURE_ENDPOINT = process.env.AZURE_OPENAI_ENDPOINT;
const AZURE_KEY = process.env.AZURE_OPENAI_KEY;
const PROXY_SECRET = process.env.PROXY_SECRET; // optional header-based secret to lock down proxy

app.get('/proxy/finnhub/:path', async (req, res) => {
  if (!FINNHUB) return res.status(400).json({ error: 'Missing FINNHUB_KEY in server env' });
  const path = req.params.path;
  const q = new URLSearchParams();
  Object.entries(req.query || {}).forEach(([k,v]) => { if (v !== undefined) q.set(k, String(v)); });
  q.set('token', FINNHUB);
  const url = `https://finnhub.io/api/v1/${path}?${q.toString()}`;
  try {
    const r = await fetch(url);
    const json = await r.json();
    res.json(json);
  } catch (err) {
    res.status(502).json({ error: String(err) });
  }
});

app.get('/proxy/alphavantage', async (req, res) => {
  if (!ALPHA) return res.status(400).json({ error: 'Missing ALPHAVANTAGE_KEY in server env' });
  const q = new URLSearchParams();
  Object.entries(req.query || {}).forEach(([k,v]) => { if (v !== undefined) q.set(k, String(v)); });
  q.set('apikey', ALPHA);
  const url = `https://www.alphavantage.co/query?${q.toString()}`;
  try {
    const r = await fetch(url);
    const json = await r.json();
    res.json(json);
  } catch (err) {
    res.status(502).json({ error: String(err) });
  }
});

// POST /proxy/llm
// Body: { provider?: 'openai'|'azure', model?: string, deployment?: string, messages?: [...], prompt?: string }
app.post('/proxy/llm', async (req, res) => {
  try {
    // optional proxy secret check
    if (PROXY_SECRET) {
      const hdr = req.headers['x-proxy-secret'];
      if (!hdr || String(hdr) !== PROXY_SECRET) return res.status(401).json({ error: 'Missing or invalid proxy secret' });
    }

    const body = req.body || {};
    const provider = body.provider || (OPENAI ? 'openai' : (AZURE_ENDPOINT ? 'azure' : null));
    if (!provider) return res.status(400).json({ error: 'No LLM provider configured on server' });

    if (provider === 'openai') {
      if (!OPENAI) return res.status(400).json({ error: 'OPENAI_KEY not configured on server' });
      // support both 'prompt' (legacy) and chat 'messages'
      const url = 'https://api.openai.com/v1/chat/completions';
      const payload = {
        model: body.model || 'gpt-3.5-turbo',
        messages: body.messages || [{ role: 'user', content: body.prompt || '' }],
        max_tokens: body.max_tokens || 400,
      };
      const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${OPENAI}` }, body: JSON.stringify(payload) });
      const j = await r.json();
      return res.status(r.status).json(j);
    }

    if (provider === 'azure') {
      if (!AZURE_ENDPOINT || !AZURE_KEY) return res.status(400).json({ error: 'Azure OpenAI not configured on server' });
      const deployment = body.deployment || process.env.AZURE_OPENAI_DEPLOYMENT;
      if (!deployment) return res.status(400).json({ error: 'Azure deployment name not provided' });
      const url = `${AZURE_ENDPOINT.replace(/\/$/, '')}/openai/deployments/${deployment}/chat/completions?api-version=2023-05-15`;
      const payload = {
        messages: body.messages || [{ role: 'user', content: body.prompt || '' }],
        max_tokens: body.max_tokens || 400,
      };
      const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', 'api-key': AZURE_KEY }, body: JSON.stringify(payload) });
      const j = await r.json();
      return res.status(r.status).json(j);
    }

    return res.status(400).json({ error: 'Unsupported provider' });
  } catch (err) {
    return res.status(502).json({ error: String(err) });
  }
});

const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`Proxy server listening on http://localhost:${port}`));
