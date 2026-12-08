// Visit /api/health to check setup. It never shows the key itself.
module.exports = (req, res) => res.json({
  geminiKeyFound: !!process.env.GEMINI_API_KEY,
  keyLooksValid: /^AIza[\w-]{35}$/.test((process.env.GEMINI_API_KEY || '').trim()),
  anthropicKeyFound: !!process.env.ANTHROPIC_API_KEY,
  model: process.env.MODEL || 'gemini-2.5-flash'
});
