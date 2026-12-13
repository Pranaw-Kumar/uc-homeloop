/* HomeLoop: talks to the site's AI function (/api/ai). Same shape as Claude's sample(): sample(promptOrMessages, {tools, onText}) -> {text} */
window.HLAI = (function () {
  let ready = null;
  async function check() {
    if (ready !== null) return ready;
    try { const r = await fetch('/api/ai', { cache: 'no-store' }); const d = await r.json(); ready = !!d.ready; } catch (e) { ready = false; }
    return ready;
  }
  async function call(contents, tools) {
    const r = await fetch('/api/ai', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ contents, tools }) });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) { const e = new Error(d.error || 'ai_error'); e.code = r.status === 429 ? 'rate_limited' : (d.error || 'ai_error'); throw e; }
    return d.parts || [];
  }
  const plain = v => JSON.parse(JSON.stringify(v === undefined ? null : v));
  async function sample(input, opts) {
    opts = opts || {};
    const msgs = typeof input === 'string' ? [{ role: 'user', content: input }] : input;
    const contents = [];
    msgs.forEach(m => {
      const role = m.role === 'assistant' ? 'model' : 'user';
      const text = String(m.content);
      if (contents.length && contents[contents.length - 1].role === role) contents[contents.length - 1].parts.push({ text });
      else contents.push({ role, parts: [{ text }] });
    });
    const tools = opts.tools || [];
    const decl = tools.map(t => ({ name: t.name, description: t.description, parameters: t.inputSchema }));
    for (let step = 0; step < 6; step++) {
      const parts = await call(contents, decl.length ? decl : undefined);
      const fcs = parts.filter(p => p.functionCall);
      if (!fcs.length) {
        const text = parts.filter(p => p.text && !p.thought).map(p => p.text).join('').trim();
        if (opts.onText) opts.onText({ text });
        return { text };
      }
      contents.push({ role: 'model', parts });
      const out = [];
      for (const p of fcs) {
        const t = tools.find(x => x.name === p.functionCall.name);
        let result;
        try { result = t ? await t.execute(p.functionCall.args || {}) : { error: 'unknown tool' }; } catch (e) { result = { error: String(e) }; }
        out.push({ functionResponse: { name: p.functionCall.name, response: { result: plain(result) } } });
      }
      contents.push({ role: 'user', parts: out });
    }
    return { text: '' };
  }
  return { check, sample };
})();
