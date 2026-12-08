// Visit /api/health to check setup, or /api/health?test=1 to make one real Gemini call.
// It never shows the key itself.
module.exports = async (req, res) => {
  const key = (process.env.GEMINI_API_KEY || '').trim();
  const out = {
    geminiKeyFound: !!key,
    keyLooksValid: /^(AIza[\w-]{35}|AQ\.[\w.-]{30,})$/.test(key),
    keyStart: key ? key.slice(0, 4) : null,
    keyEnd: key ? key.slice(-4) : null,
    keyLength: key.length,
    anthropicKeyFound: !!process.env.ANTHROPIC_API_KEY,
    model: process.env.MODEL || 'gemini-2.5-flash'
  };
  if (req.query && req.query.test && key) {
    try {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${out.model}:generateContent`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: 'Say OK' }] }] })
      });
      const d = await r.json();
      out.geminiStatus = r.status;
      out.geminiReply = r.ok ? 'works' : (d.error && d.error.message) || 'error';
    } catch (e) { out.geminiReply = e.message; }
  }
  res.json(out);
};
