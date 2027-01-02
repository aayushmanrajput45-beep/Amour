// BYOK only: no built-in paid model. Supports Gemini, Groq, OpenAI, and ANY OpenAI-compatible endpoint.
const TIMEOUT_MS = 30_000;
const MAX_OUTPUT = 500;
const RETRY_OUTPUT = 350;
const RETRY_HISTORY = 12;

async function fetchWithTimeout(url, options, timeoutMs = TIMEOUT_MS) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: ctrl.signal });
  } catch (e) {
    if (e.name === 'AbortError') throw new Error(`Request timed out after ${Math.round(timeoutMs / 1000)}s`);
    throw new Error('Network error: ' + (e.message || 'could not reach provider'));
  } finally {
    clearTimeout(timer);
  }
}

// Never expose the API key, even if a provider echoes it back.
function safeError(msg, apiKey) {
  const s = String(msg || 'Request failed');
  return apiKey ? s.replaceAll(apiKey, '[hidden]') : s;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Timeout ya 503/high-demand hi retry ke layak hai; baaki errors (galat key aadi) turant fail,
// taaki sahi problem turant clear dikhe.
const isRetryable = (e) => /timed out|503|high demand|experiencing high demand/i.test(e?.message || '');
const is503 = (e) => /503|high demand/i.test(e?.message || '');

// Dono koshish fail hon to technical English ki jagah friendly Hinglish bubble.
function friendlySlow(name) {
  const err = new Error(`${name} thoda slow hai cutu, ek baar phir se bhejo 🥺`);
  err.friendly = true;
  return err;
}

async function geminiCall(url, apiKey, body) {
  const res = await fetchWithTimeout(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': apiKey },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(safeError(data.error?.message || `HTTP ${res.status}`, apiKey));
  return data.candidates?.[0] || {};
}

export async function callAI({ provider, apiKey, model, baseUrl, system, messages }) {
  if (!apiKey) throw new Error(`Add your own API key for ${provider} in Settings first (free tier).`);

  if (provider === 'gemini') {
    const m = model || 'gemini-3.8-flash';
    const tag = `Gemini (${m})`;
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(m)}:generateContent`;
    const toContents = (msgs) => msgs.map((x) => ({
      role: x.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: x.text }],
    }));
    const body = {
      systemInstruction: { parts: [{ text: system }] },
      contents: toContents(messages),
      generationConfig: { maxOutputTokens: MAX_OUTPUT, temperature: 0.85 },
    };
    // Retry halke settings ke saath: chhota output (350) + sirf last 12 history messages.
    const lightBody = {
      systemInstruction: body.systemInstruction,
      contents: toContents(messages.slice(-RETRY_HISTORY)),
      generationConfig: { maxOutputTokens: RETRY_OUTPUT, temperature: 0.85 },
    };
    try {
      let cand;
      try {
        cand = await geminiCall(url, apiKey, body);
      } catch (e1) {
        if (!isRetryable(e1)) throw e1;
        if (is503(e1)) await sleep(3000);
        try {
          cand = await geminiCall(url, apiKey, lightBody);
        } catch (e2) {
          if (isRetryable(e2)) throw friendlySlow('Gemini');
          throw e2;
        }
      }
      let reply = cand.content?.parts?.map((p) => p.text).join('') || '';

      // If Gemini hit the token limit, make one continuation call and append
      // so the message never ends abruptly in the middle of a word.
      if (cand.finishReason === 'MAX_TOKENS' && reply) {
        const next = await geminiCall(url, apiKey, {
          ...body,
          contents: [
            ...body.contents,
            { role: 'model', parts: [{ text: reply }] },
            { role: 'user', parts: [{ text: 'Continue your previous message exactly from where you stopped. Do not repeat, apologize, or add a new greeting.' }] },
          ],
        });
        reply += next.content?.parts?.map((p) => p.text).join('') || '';
      }
      return reply;
    } catch (e) {
      if (e?.friendly) { const err = new Error(e.message); err.friendly = true; throw err; }
      throw new Error(`${tag}: ${safeError(e.message, apiKey)}`);
    }
  }

  const endpoints = {
    groq: baseUrl || 'https://api.groq.com/openai/v1',
    openai: baseUrl || 'https://api.openai.com/v1',
    custom: baseUrl,
  };
  const base = endpoints[provider];
  if (!base) throw new Error(`Unknown provider: ${provider}`);
  const m = model || (provider === 'groq' ? 'llama-3.3-70b-versatile' : 'gpt-4o-mini');
  const tag = `${provider} (${m})`;
  const pretty = provider === 'groq' ? 'Groq' : provider === 'openai' ? 'OpenAI' : 'AI';
  const oaiCall = async (msgs, maxTokens) => {
    const res = await fetchWithTimeout(`${base.replace(/\/$/, '')}/chat/completions`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: m,
        temperature: 0.85,
        max_tokens: maxTokens,
        messages: [{ role: 'system', content: system }, ...msgs],
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(safeError(data.error?.message || `HTTP ${res.status}`, apiKey));
    return data.choices?.[0]?.message?.content || '';
  };
  try {
    try {
      return await oaiCall(messages, MAX_OUTPUT);
    } catch (e1) {
      if (!isRetryable(e1)) throw e1;
      if (is503(e1)) await sleep(3000);
      try {
        return await oaiCall(messages.slice(-RETRY_HISTORY), RETRY_OUTPUT);
      } catch (e2) {
        if (isRetryable(e2)) throw friendlySlow(pretty);
        throw e2;
      }
    }
  } catch (e) {
    if (e?.friendly) { const err = new Error(e.message); err.friendly = true; throw err; }
    throw new Error(`${tag}: ${safeError(e.message, apiKey)}`);
  }
}
