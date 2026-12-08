const hits = new Map();
async function ask(system, user, max = 600) {
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': process.env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({ model: process.env.MODEL || 'claude-haiku-5-5', max_tokens: max, system, messages: [{ role: 'user', content: user }] })
  });
  const d = await r.json();
  if (!r.ok) throw new Error(d.error?.message || 'API error');
  const t = d.content.map(c => c.text || '').join('');
  return JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1));
}
// simple per-IP limit (30 requests/minute) to protect your API bill
ask.limit = req => {
  const ip = String(req.headers['x-forwarded-for'] || 'x').split(',')[0];
  const k = ip + Math.floor(Date.now() / 6e4);
  hits.set(k, (hits.get(k) || 0) + 1);
  if (hits.size > 5000) hits.clear();
  return hits.get(k) > 30;
};
module.exports = ask;
