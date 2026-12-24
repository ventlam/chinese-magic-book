// 台词框里的字：答错后的提醒只留到答对为止，答对了换回原来的话
import test from 'node:test';
import assert from 'node:assert/strict';

// 游戏代码要在网页里跑，这里用一个什么都答应的假对象顶替页面
const page = () => new Proxy(function () {}, { get: (_, k) => k === Symbol.toPrimitive ? () => '' : k === 'then' ? undefined : page(), apply: page, construct: page, set: () => true });
Object.assign(globalThis, { location: { search: '', protocol: 'http:', hash: '' }, document: page(), matchMedia: () => ({ matches: false, addEventListener() {} }), addEventListener() {}, innerWidth: 1000, innerHeight: 700 });
const { Game } = await import('../site/js/game.js');

function stage() {
  const say = { textContent: '' }, g = Object.create(Game.prototype);
  return Object.assign(g, { say, beat: { t: 'drum' }, p: { flags: {} }, app: {}, st: { wait: async () => {} }, snd: { narrate: async () => {}, combo() {}, hmm() {} }, ui: { say, caption(t, big) { say.textContent = t; say.big = !!big; }, star() {}, toast() {} } });
}
const LONG = '船来了。帆上写着几，就敲几下鼓，敲完等一等。';

test('答对以后，提醒换回原来的话，字号也换回来', async () => {
  const g = stage();
  await g.tell(LONG); g.miss(); await g.remind('再敲一次。');
  assert.deepEqual([g.say.textContent, g.say.big], ['再敲一次。', true]);
  g.miss(); g.score();
  assert.deepEqual([g.say.textContent, g.say.big, g.last], [LONG, false, LONG]);
});

test('连错到底、没得星就进下一步，再答对时还是下一步的话', async () => {
  for (const reminded of [true, false]) {
    const g = stage();
    await g.tell('第一步的话。'); g.miss(); if (reminded) await g.remind('再来一次。'); g.miss(); g.miss();
    await g.tell('第二步的话。'); g.score();
    assert.equal(g.say.textContent, '第二步的话。');
    g.miss(); await g.remind('再来一次。'); g.score();
    assert.equal(g.say.textContent, '第二步的话。');
  }
});
