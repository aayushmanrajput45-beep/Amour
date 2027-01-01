// BYOK only: no built-in paid model. Supports Gemini, Groq, OpenAI, and ANY OpenAI-compatible endpoint.
export async function callAI({ provider, apiKey, model, baseUrl, system, messages }) {
  if (!apiKey) throw new Error('Add your own API key in Settings first (free tier).');

  if (provider === 'gemini') {
    const m = model || 'gemini-2.0-flash';
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(m)}:generateContent`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: messages.map((x) => ({
          role: x.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: x.text }],
        })),
        generationConfig: { maxOutputTokens: 350, temperature: 0.85 },
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message || 'Gemini request failed');
    return data.candidates?.[0]?.content?.parts?.map((p) => p.text).join('') || '';
  }

  const endpoints = {
    groq: baseUrl || 'https://api.groq.com/openai/v1',
    openai: baseUrl || 'https://api.openai.com/v1',
    custom: baseUrl,
  };
  const base = endpoints[provider];
  if (!base) throw new Error('Unknown provider');
  const m = model || (provider === 'groq' ? 'llama-3.3-70b-versatile' : 'gpt-4o-mini');
  const res = await fetch(`${base.replace(/\/$/, '')}/chat/completions`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      model: m,
      temperature: 0.85,
      max_tokens: 350,
      messages: [{ role: 'system', content: system }, ...messages],
    }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error?.message || 'AI request failed');
  return data.choices?.[0]?.message?.content || '';
}
