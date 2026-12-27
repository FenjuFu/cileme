import test from 'node:test';
import assert from 'node:assert/strict';
import handler from './api/mouthpiece.js';

test('rejects invalid requests before upstream and limits requests', async t => {
  process.env.ASTRON_MAAS_API_KEY = 'test';
  const fetch = t.mock.method(globalThis,'fetch', async () =>
    Response.json({choices:[{message:{content:'草稿'}}]}));
  async function send(body,origin='https://example.org') {
    const res = { setHeader(){}, status(code){this.code=code;return this}, json(data){this.data=data} };
    await handler({method:'POST',headers:{origin,host:'example.org','content-type':'application/json'},body},res);
    return res;
  }
  for(const body of [{mode:'constructor'}, {mode:'eq'}, {mode:'yy',quote:'x'.repeat(501)}])
    assert.equal((await send(body)).code,400);
  assert.equal((await send({mode:'letter'},'https://elsewhere.example')).code,403);
  assert.equal(fetch.mock.callCount(),0);
  for(const mode of ['letter','eq','yy','mad','eq','yy']){
    const english = mode !== 'yy';
    const result=await send({mode,lang:english?'en':undefined,quote:mode==='letter'?'':'测试',model:'override'});
    assert.equal(result.data.text,'草稿');
    const payload=JSON.parse(fetch.mock.calls.at(-1).arguments[1].body);
    assert.notEqual(payload.model,'override');
    assert.equal(payload.messages[0].content.includes('Write in English'),english);
    assert.equal(result.data.label.startsWith(english?{eq:'Diplomatic',mad:'Unhinged',letter:'I quit'}[mode]:'阴阳怪气'),true);
  }
  assert.equal((await send({mode:'letter'})).code,429);
  assert.equal(fetch.mock.callCount(),6);
});

test('rights drafts accept only topic, language and a fixed output format', async t => {
  process.env.ASTRON_MAAS_API_KEY = 'test';
  const upstream = t.mock.method(globalThis, 'fetch', async () =>
    Response.json({choices: [{message: {content: 'Draft text'}, finish_reason: 'stop'}]}));
  async function send(body) {
    const res = {setHeader(){}, status(code){this.code = code; return this}, json(data){this.data = data}};
    await handler({method: 'POST', headers: {
      origin: 'https://example.org', host: 'example.org', 'content-type': 'application/json', 'x-real-ip': 'rights-test'
    }, body}, res);
    return res;
  }
  for (const body of [
    {topic: 'toString', lang: 'en'},
    {topic: 'injury', lang: 'en', quote: 'personal information'},
    {topic: 'disease', lang: 'es'},
    {topic: 'harassment'},
    {topic: 'injury', lang: 'en', experience: 'private details'},
    {topic: 'injury', lang: 'en', format: 'private details'}
  ]) {
    assert.equal((await send({mode: 'rights', ...body})).code, 400);
  }
  assert.equal(upstream.mock.callCount(), 0);
  for (const [topic, lang, expected] of [
    ['bullying', 'en', 'Workplace bullying'],
    ['harassment', 'zh', '职场性骚扰'],
    ['injury', 'en', 'Work injury'],
    ['disease', 'zh', '职业病']
  ]) {
    const result = await send({mode: 'rights', topic, lang});
    assert.equal(result.code, 200);
    assert.equal(result.data.mode, 'rights');
    assert.equal(result.data.source, 'ai');
    const request = JSON.parse(upstream.mock.calls.at(-1).arguments[1].body);
    assert.ok(request.messages[1].content.startsWith(expected));
    assert.equal(request.messages[0].content.startsWith('Write a short'), lang === 'en');
  }
  assert.equal((await send({mode: 'rights', topic: 'injury', lang: 'en', format: 'questions'})).code, 200);
  const request = JSON.parse(upstream.mock.calls.at(-1).arguments[1].body);
  assert.match(request.messages[0].content, /Output only the questions/);
  assert.match(request.messages[1].content, /^Work injury/);
});

test('new guided topics request general procedural questions without private fields', async t => {
  process.env.ASTRON_MAAS_API_KEY = 'test';
  const upstream = t.mock.method(globalThis, 'fetch', async () =>
    Response.json({choices: [{message: {content: 'Draft questions'}, finish_reason: 'stop'}]}));
  async function send(topic, fields = {}) {
    const res = {setHeader(){}, status(code){this.code = code; return this}, json(data){this.data = data}};
    await handler({method:'POST',headers:{
      origin:'https://example.org',host:'example.org','content-type':'application/json','x-real-ip':'guided-test',
    },body:{mode:'rights',topic,lang:'en',format:'questions',...fields}},res);
    return res;
  }
  assert.equal((await send('exit',{timeline:['private incident']})).code,400);
  assert.equal(upstream.mock.callCount(),0);
  assert.equal((await send('exit')).code,200);
  assert.match(JSON.parse(upstream.mock.calls.at(-1).arguments[1].body).messages[1].content,/resignation/i);
  assert.equal((await send('unsafe')).code,200);
  assert.match(JSON.parse(upstream.mock.calls.at(-1).arguments[1].body).messages[1].content,/hazardous/i);
});
