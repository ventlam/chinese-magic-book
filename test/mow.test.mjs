// 割草地：手指按在错的格子上，按多久松开都只记一次错
import test from 'node:test';
import assert from 'node:assert/strict';

const page = () => new Proxy(function () {}, { get: (_, k) => k === Symbol.toPrimitive ? () => '' : k === 'then' ? undefined : page(), apply: page, construct: page, set: () => true });
Object.assign(globalThis, { window: globalThis, location: { search: '', protocol: 'http:', hash: '' }, document: page(), matchMedia: () => ({ matches: false, addEventListener() {} }), addEventListener() {}, removeEventListener() {}, innerWidth: 1000, innerHeight: 700, devicePixelRatio: 1, requestAnimationFrame() {}, localStorage: { getItem: () => null, setItem() {}, removeItem() {} } });
const { ORDER } = await import('../site/js/course.js');
const { LEVELS } = await import('../site/js/levels/index.js');
const { Game } = await import('../site/js/game.js');

const tick = () => new Promise((r) => setImmediate(r));
async function field() { // 一块草地：记下格子、手指的监听和每次作答
  const cells = [], on = {}, log = [], b = LEVELS[7].beats.find((x) => x.t === 'mow');
  const g = Object.assign(Object.create(Game.prototype), { unit: 7, p: {}, L: LEVELS[7], dead: false, known: () => new Set(ORDER.slice(0, 70)), play: page(), st: page(), snd: page(), tell: async () => {}, remind: async () => {}, backdrop: async () => page(), soon() {}, score() {}, miss() {}, earBtn: page, listenOn: (_, t, f) => { on[t] = f; }, note1: (c, ok) => log.push(ok), ui: { clear() {}, fill() {}, slip() {}, tag: (o) => { const e = { classList: { add() {}, remove() {} }, closest: (s) => s === '.turf' ? e : null }; cells.push({ e, click: o.on }); return { b: e }; } } });
  g.mow({ ...b, n: 1 }).catch((e) => { g.err = e; }); for (let i = 0; i < 9 && !g.now; i++) await tick();
  if (g.err) throw g.err;
  const press = (e, ms) => { on.pointerdown({ target: e }); clock += ms; on.pointerup({ target: e }); cells.find((c) => c.e === e).click(); clock += 1000; };
  return { g, log, press, cells };
}
let clock = 5000; test.mock.method(performance, 'now', () => clock);

test('按在错的格子上，短按长按都只记一次错', async () => {
  for (const ms of [40, 600, 900, 3000]) { const { g, log, press } = await field(); press(g.now.no(), ms); assert.deepEqual(log, [false], ms + ' 毫秒'); }
});

test('长按错格以后再点同一格，算新的一次；不用手指、直接点的也算', async () => {
  const { g, log, press, cells } = await field(), e = g.now.no(); press(e, 900); press(e, 40); assert.deepEqual(log, [false, false]);
  cells.find((c) => c.e !== e && c.e !== g.now.ok()).click(); assert.equal(log.length, 3); // 键盘和读屏软件只发点击，没有按下
});

test('长按对的格子，只记一次对', async () => {
  for (const ms of [40, 900, 3000]) { const { g, log, press } = await field(); press(g.now.ok(), ms); assert.deepEqual(log, [true], ms + ' 毫秒'); }
});
