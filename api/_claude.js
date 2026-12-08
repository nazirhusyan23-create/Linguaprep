// Uses Gemini if GEMINI_API_KEY is set, otherwise Claude if ANTHROPIC_API_KEY is set.
// Keys must live in Vercel environment variables, never in this code.
const hits = new Map();
const parse = t => JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1));

async function gemini(system, user, max) {
  const model = process.env.MODEL || 'gemini-2.5-flash';
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': (process.env.GEMINI_API_KEY || '').trim() },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: 'user', parts: [{ text: user }] }],
      generationConfig: { responseMimeType: 'application/json', maxOutputTokens: max * 2, temperature: 1, thinkingConfig: { thinkingBudget: 0 } }
    })
  });
  const d = await r.json();
  if (!r.ok) throw new Error(d.error?.message || 'Gemini API error');
  return parse((d.candidates?.[0]?.content?.parts || []).map(p => p.text || '').join(''));
}

async function claude(system, user, max) {
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': process.env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({ model: process.env.MODEL || 'claude-haiku-5-5', max_tokens: max, system, messages: [{ role: 'user', content: user }] })
  });
  const d = await r.json();
  if (!r.ok) throw new Error(d.error?.message || 'API error');
  return parse(d.content.map(c => c.text || '').join(''));
}

async function ask(system, user, max = 600) {
  if (process.env.GEMINI_API_KEY) return gemini(system, user, max);
  if (process.env.ANTHROPIC_API_KEY) return claude(system, user, max);
  throw new Error('Server is missing GEMINI_API_KEY');
}

// simple per-IP limit (30 requests/minute) to protect your quota
ask.limit = req => {
  const ip = String(req.headers['x-forwarded-for'] || 'x').split(',')[0];
  const k = ip + Math.floor(Date.now() / 6e4);
  hits.set(k, (hits.get(k) || 0) + 1);
  if (hits.size > 5000) hits.clear();
  return hits.get(k) > 30;
};
module.exports = ask;
