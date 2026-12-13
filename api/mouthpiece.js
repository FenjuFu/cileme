import { MODES, SYSTEM, EN_MODES, EN_SYSTEM } from '../worker/src/prompts.mjs';

// Per warm instance. Provider quotas remain the hard budget across regions.
const hits = new Map();
function limited(ip) {
  const minute = Math.floor(Date.now() / 60000);
  if (hits.get('minute') !== minute) {
    hits.clear();
    hits.set('minute', minute);
  }
  const key = 'ip:' + ip;
  if (hits.get(key) >= 6 || hits.get('total') >= 40) return true;
  hits.set(key, (hits.get(key) || 0) + 1);
  hits.set('total', (hits.get('total') || 0) + 1);
  return false;
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const fail = (status, error) => res.status(status).json({ error });
  if (req.method !== 'POST') return fail(405, 'method');
  if (req.headers.origin !== 'https://' + req.headers.host &&
      !(process.env.VERCEL_ENV !== 'production' && req.headers.origin === 'http://' + req.headers.host))
    return fail(403, 'origin');
  if (!/^application\/json\b/i.test(req.headers['content-type'] || '')) return fail(415, 'format');
  const { quote = '', mode } = req.body || {};
  if (typeof mode !== 'string' || !Object.hasOwn(MODES, mode) ||
      typeof quote !== 'string' || quote.length > 500 || (!quote.trim() && mode !== 'letter'))
    return fail(400, 'input');
  const key = process.env.ASTRON_MAAS_API_KEY;
  if (!key) return fail(503, 'configuration');
  if (limited(req.headers['x-vercel-forwarded-for'] || req.headers['x-real-ip'] || 'unknown'))
    return fail(429, 'rate_limited');
  const en = req.body.lang === "en";
  const spec = (en ? EN_MODES : MODES)[mode];
  const model = process.env.ASTRON_MAAS_MODEL || 'spark-x2.6-4b';
  try {
    const response = await fetch(process.env.ASTRON_MAAS_BASE_URL ||
      'https://maas-api.cn-huabei-1.xf-yun.com/v2/chat/completions', {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(35000),
      headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model, temperature: 0.7, max_tokens: spec.maxTokens, thinking: { type: 'disabled' },
        messages: [
          { role: 'system', content: (en ? EN_SYSTEM : SYSTEM) + '\n' + spec.style },
          { role: 'user', content: en ? (quote.trim() ? "Manager: " + quote.trim() : "Draft my resignation.") : quote.trim() ? '老板原话：' + quote.trim() : '请写一封通用辞职信。' }
        ]
      })
    });
    if (!response.ok) return fail(response.status === 429 ? 429 : 502, 'upstream');
    const choice = (await response.json()).choices?.[0];
    const text = choice?.message?.content?.trim();
    if (!text || choice.finish_reason === 'length') return fail(502, 'incomplete');
    res.status(200).json({ text, mode, label: spec.label + ' · ' + model, source: 'ai' });
  } catch {
    return fail(502, 'upstream');
  }
}
