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
