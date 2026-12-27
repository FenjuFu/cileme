import { MODES, SYSTEM, EN_MODES, EN_SYSTEM } from '../worker/src/prompts.mjs';

const rightsTopics = {
  exit: ['离职谈话或被要求签署辞职文件。询问书面说明、需要留存的材料和独立咨询渠道。', 'A resignation discussion or request to sign a resignation form. Ask what written explanation and records to request and where to seek independent advice.'],
  unsafe: ['危险作业与安全报告。询问报告渠道、防护安排和如何取得书面回复。', 'Hazardous work and safety reporting. Ask about reporting routes, protective measures and how to obtain a written reply.'],
  bullying: ['职场霸凌。询问保密咨询、受理时限和防止报复的安排。', 'Workplace bullying. Ask about confidential support, deadlines and protection from retaliation.'],
  harassment: ['职场性骚扰。询问独立求助、安全提交材料和信息共享范围。', 'Workplace sexual harassment. Ask about independent support, secure submission and who can see the information.'],
  injury: ['工伤。询问报告和申请分别由谁办理、需要的材料、时限和回执。', 'Work injury. Ask who reports and who files a claim, what documents and deadlines apply and how to get confirmation.'],
  disease: ['职业病。询问职业健康评估机构、需要的岗位和暴露记录，以及报告和申请流程。', 'Occupational disease. Ask who can assess it, what work and exposure records to prepare, and how reporting and claims work.']
};
const rightsSystem = [
  '用简体中文写一份简短的第一人称求助询问，只输出可复制的正文。用提问确认流程，具体经历留作待填占位符。不得虚构事件、机构、链接、法律、诊断、赔偿或具体时限。不要建议辞职、对质或公开发布。',
  'Write a short first-person request for help in English. Output only the draft, phrased as procedural questions, with a placeholder for personal details. Do not invent events, organisations, links, laws, diagnoses, compensation or exact deadlines. Do not advise resignation, confrontation or a public post.'
];

const rightsQuestionSystem = [
  '按给定议题写 1 到 2 句可以直接放进求助信的流程问题。用纯文本，只输出问题。不要写称呼、标题、个人经历、结论或具体法条、机构和时限。',
  'Write one or two plain-text procedural questions for a worker to include in a help request about the topic. Output only the questions. Omit greetings, headings, personal facts, conclusions, specific laws, organisations and deadlines.'
];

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
  const { quote = '', mode, topic, lang, format = 'draft' } = req.body || {};
  const rights = mode === 'rights';
  if (rights) {
    if (typeof topic !== 'string' || !Object.hasOwn(rightsTopics, topic) ||
        (lang !== 'zh' && lang !== 'en') || (format !== 'draft' && format !== 'questions') ||
        Object.keys(req.body).some(field => !['mode', 'topic', 'lang', 'format'].includes(field)))
      return fail(400, 'input');
  } else if (typeof mode !== 'string' || !Object.hasOwn(MODES, mode) ||
             typeof quote !== 'string' || quote.length > 500 || (!quote.trim() && mode !== 'letter')) {
    return fail(400, 'input');
  }
  const key = process.env.ASTRON_MAAS_API_KEY;
  if (!key) return fail(503, 'configuration');
  if (limited(req.headers['x-vercel-forwarded-for'] || req.headers['x-real-ip'] || 'unknown'))
    return fail(429, 'rate_limited');
  const en = lang === 'en';
  const spec = rights
    ? { label: en ? 'Help request draft' : '求助草稿', maxTokens: 512 }
    : (en ? EN_MODES : MODES)[mode];
  const system = rights
    ? (format === 'questions' ? rightsQuestionSystem : rightsSystem)[Number(en)]
    : (en ? EN_SYSTEM : SYSTEM) + '\n' + spec.style;
  const user = rights
    ? rightsTopics[topic][Number(en)]
    : en ? (quote.trim() ? 'Manager: ' + quote.trim() : 'Draft my resignation.')
    : quote.trim() ? '老板原话：' + quote.trim() : '请写一封通用辞职信。';
  const model = process.env.ASTRON_MAAS_MODEL || 'spark-x2.6-4b';
  try {
    const response = await fetch(process.env.ASTRON_MAAS_BASE_URL ||
      'https://maas-api.cn-huabei-1.xf-yun.com/v2/chat/completions', {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(35000),
      headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model, temperature: rights ? 0.3 : 0.7, max_tokens: spec.maxTokens, thinking: { type: 'disabled' },
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: user }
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
