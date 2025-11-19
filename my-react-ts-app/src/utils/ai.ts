// Lightweight, feature-flagged AI helper.
// Supports OpenAI (VITE_OPENAI_KEY) and Azure OpenAI (VITE_AZURE_OPENAI_ENDPOINT + VITE_AZURE_OPENAI_KEY + VITE_AZURE_OPENAI_DEPLOYMENT).
export async function askAI(prompt: string): Promise<string> {
  try {
    // If a proxy URL is configured, prefer calling it so keys stay server-side.
    const proxyUrl = (import.meta as any).env?.VITE_PROXY_URL as string | undefined || '/proxy/llm';
    const useProxy = !!((import.meta as any).env?.VITE_USE_PROXY === 'true' || proxyUrl);
    const proxySecret = (import.meta as any).env?.VITE_PROXY_SECRET as string | undefined;

    if (useProxy && proxyUrl) {
      try {
        const body = { prompt };
        const headers: Record<string,string> = { 'Content-Type': 'application/json' };
        // If developer intentionally set a client-side proxy secret (not recommended for prod), include it.
        if (proxySecret) headers['x-proxy-secret'] = proxySecret;
        const r = await fetch(proxyUrl, { method: 'POST', headers, body: JSON.stringify(body) });
        if (!r.ok) return `Proxy AI error: ${r.status} ${r.statusText}`;
        const j = await r.json();
        // Try to read common response shapes
        if (j?.choices?.[0]?.message?.content) return j.choices[0].message.content;
        if (j?.choices?.[0]?.text) return j.choices[0].text;
        if (j?.error) return `AI proxy error: ${JSON.stringify(j.error)}`;
        return JSON.stringify(j);
      } catch (err: any) {
        // fallback to direct provider if proxy unreachable
        console.warn('AI proxy call failed, falling back to direct provider:', err?.message || err);
      }
    }

    // Direct client-side provider calls (fallback) — not recommended for production
    const openaiKey = (import.meta as any).env?.VITE_OPENAI_KEY as string | undefined;
    const azureEndpoint = (import.meta as any).env?.VITE_AZURE_OPENAI_ENDPOINT as string | undefined;
    const azureKey = (import.meta as any).env?.VITE_AZURE_OPENAI_KEY as string | undefined;
    const azureDeployment = (import.meta as any).env?.VITE_AZURE_OPENAI_DEPLOYMENT as string | undefined;

    if (openaiKey) {
      const url = 'https://api.openai.com/v1/chat/completions';
      const body = {
        model: 'gpt-3.5-turbo',
        messages: [{ role: 'system', content: 'You are a concise, practical personal finance advisor.' }, { role: 'user', content: prompt }],
        max_tokens: 400,
      } as any;
      const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${openaiKey}` }, body: JSON.stringify(body) });
      if (!res.ok) return `AI service error: ${res.status} ${res.statusText}`;
      const json = await res.json();
      return json?.choices?.[0]?.message?.content ?? 'No response from AI.';
    }

    if (azureEndpoint && azureKey && azureDeployment) {
      const url = `${azureEndpoint.replace(/\/$/, '')}/openai/deployments/${azureDeployment}/chat/completions?api-version=2023-05-15`;
      const body = {
        messages: [{ role: 'system', content: 'You are a concise, practical personal finance advisor.' }, { role: 'user', content: prompt }],
        max_tokens: 400,
      } as any;
      const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', 'api-key': azureKey }, body: JSON.stringify(body) });
      if (!res.ok) return `AI service error: ${res.status} ${res.statusText}`;
      const json = await res.json();
      return json?.choices?.[0]?.message?.content ?? 'No response from AI.';
    }

    return 'No LLM provider configured. To enable richer AI explanations, run a server proxy (set VITE_PROXY_URL to \'/proxy/llm\') or set VITE_OPENAI_KEY (not recommended) or Azure vars.';
  } catch (e: any) {
    return `AI call failed: ${e?.message ?? String(e)}`;
  }
}

export default { askAI };
