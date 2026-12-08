const ask = require('./_claude');
const TOPICS = ['travel','food','health','technology','family','work','school','weather','sports','money','nature','city life','history','music','shopping','friendship','environment','science','art','transport','holidays','news','housing','culture','hobbies','medicine','animals','business','festivals','the future'];
const SHAPE = {
  select: '{"real":[5 real words of the language],"fake":[4 invented words that look plausible but do NOT exist]}',
  fill: '{"pre":"text before the word","stem":"first half of one target word","ans":"missing second half","post":"text after the word"} (one natural sentence)',
  listen: '{"text":"one natural sentence of 8-14 words"}',
  read: '{"text":"one natural sentence of 10-16 words"}',
  write: '{"prompt":"a writing question answerable in 5 minutes"}',
  speak: '{"prompt":"a speaking topic answerable in 60 seconds"}'
};
module.exports = async (req, res) => {
  try {
    if (ask.limit(req)) return res.status(429).json({ error: 'Too many requests, wait a minute.' });
    const { lang = 'English', type = 'select', level = 'B1', seen = [] } = req.body || {};
    if (!SHAPE[type]) return res.status(400).json({ error: 'bad type' });
    const topic = TOPICS[Math.floor(Math.random() * TOPICS.length)];
    const q = await ask('You write language-test items. Reply with JSON only.',
      `Language: ${lang}. CEFR level: ${level}. Item type: ${type}. Topic: ${topic}. Seed: ${Math.random().toString(36).slice(2)}. Return exactly this JSON shape: ${SHAPE[type]}. All item text must be in ${lang}. Never repeat any of these: ${seen.slice(-30).join(' | ')}`);
    res.json({ ...q, type, topic });
  } catch (e) { res.status(500).json({ error: e.message }); }
};
