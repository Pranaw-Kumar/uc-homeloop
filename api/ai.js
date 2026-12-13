// HomeLoop AI proxy: keeps the Gemini key on the server and forwards small requests.
// Set GEMINI_API_KEY in Vercel > Project > Settings > Environment Variables (Production).
const MODELS = () => [process.env.GEMINI_MODEL, 'gemini-flash-latest', 'gemini-2.5-flash', 'gemini-flash-lite-latest', 'gemini-2.5-flash-lite', 'gemini-2.0-flash'].filter(Boolean);
const okOrigin = o => !o || /^https:\/\/homeloop-uc[a-z0-9-]*\.vercel\.app$/.test(o) || /^http:\/\/localhost(:\d+)?$/.test(o);

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const key = process.env.GEMINI_API_KEY;
  if (req.method === 'GET') return res.status(200).json({ ready: !!key });
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  if (!okOrigin(req.headers.origin)) return res.status(403).json({ error: 'origin' });
  if (!key) return res.status(503).json({ error: 'no_key' });
  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = null; } }
  if (!b || !Array.isArray(b.contents) || !b.contents.length || b.contents.length > 30) return res.status(400).json({ error: 'bad_request' });
  if (JSON.stringify(b).length > 60000) return res.status(413).json({ error: 'too_large' });
  const body = { contents: b.contents, generationConfig: { temperature: 0.2, maxOutputTokens: 4096 } };
  if (b.system) body.systemInstruction = { parts: [{ text: String(b.system).slice(0, 8000) }] };
  if (Array.isArray(b.tools) && b.tools.length) body.tools = [{ functionDeclarations: b.tools.slice(0, 12) }];
  let last = null, limited = false;
  // Keep answers fast: ask for little or no "thinking". Each model family names this differently, so try each form.
  const THINK = [{ thinkingLevel: 'low' }, { thinkingBudget: 0 }, null];
  outer: for (const m of MODELS()) {
    for (const t of THINK) {
      const gen = Object.assign({}, body.generationConfig);
      if (t) gen.thinkingConfig = t;
      try {
        const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, {
          method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key }, body: JSON.stringify(Object.assign({}, body, { generationConfig: gen }))
        });
        const d = await r.json().catch(() => ({}));
        if (r.ok) {
          const c = d.candidates && d.candidates[0];
          return res.status(200).json({ model: m, parts: (c && c.content && c.content.parts) || [] });
        }
        last = { status: r.status, message: d.error && d.error.message };
        if (r.status === 429) limited = true;
        if (r.status === 429 || r.status === 404) continue outer; // daily limit is per model: try the next one
        if (r.status === 400 && /think/i.test(last.message || '')) continue;
        break outer;
      } catch (e) { last = { status: 0, message: String(e) }; break outer; }
    }
  }
  if (limited) return res.status(429).json({ error: 'rate_limited' });
  return res.status(502).json({ error: 'upstream', detail: last });
};

module.exports.config = { maxDuration: 60 };
