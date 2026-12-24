// 要按住的大按钮：手指、键盘怎么按，什么时候算松手，什么时候算反悔
import test from 'node:test';
import assert from 'node:assert/strict';

const page = () => new Proxy(function () {}, { get: (_, k) => k === Symbol.toPrimitive ? () => '' : k === 'then' ? undefined : page(), apply: page, construct: page, set: () => true });
const node = () => { const on = {}; return { on, addEventListener: (t, f, first) => { (on[t] ||= [])[first === true ? 'unshift' : 'push'](f); }, removeEventListener() {}, send: (t, e = {}) => { const ev = { defaultPrevented: false, preventDefault() { ev.defaultPrevented = true; }, ...e }; (on[t] || []).forEach((f) => f(ev)); return ev; } }; };
const win = node(); Object.assign(globalThis, { window: win, location: { search: '', protocol: 'http:', hash: '' }, document: page(), matchMedia: () => ({ matches: false, addEventListener() {} }), addEventListener() {}, removeEventListener() {}, innerWidth: 1000, innerHeight: 700, devicePixelRatio: 1, requestAnimationFrame() {}, localStorage: { getItem: () => null, setItem() {}, removeItem() {} } });
const { GAMES2 } = await import('../site/js/games2.js');
let clock = 5000; test.mock.method(performance, 'now', () => clock);

const IN = { clientX: 50, clientY: 50, pointerId: 7 }, OUT = { clientX: 300, clientY: 50, pointerId: 7 };
function button() { // 100×100 的按钮，记下开始、松手、反悔各几次；ready 是现在能不能按
  Object.keys(win.on).forEach((k) => { win.on[k] = []; }); const log = [], b = Object.assign(node(), { querySelector: () => ({}), classList: { toggle() {} }, setAttribute() {}, isConnected: true, getBoundingClientRect: () => ({ left: 0, top: 0, right: 100, bottom: 100 }) }), s = { ready: true, log, left: 0 };
  win.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !e.defaultPrevented) s.left++; }); // app.js 比按钮先登记：没人接住的 Esc 就离开这一关
  s.hold = GAMES2.holdBtn.call({ listenOn: GAMES2.listenOn }, b, { span: ['按住', '松手', '不要'], start: () => { if (!s.ready) return false; log.push('按下'); }, end: () => log.push('松手'), drop: () => log.push('反悔') });
  s.down = () => b.send('pointerdown', IN); s.move = (e) => win.send('pointermove', e); s.up = (e = IN) => { win.send('pointerup', e); if (e === IN) b.send('click', { detail: 1 }); }; s.key = () => b.send('click', { detail: 0 }); return s;
}

test('按住再松手，只算一次；按多久都一样', () => { for (const ms of [40, 500, 3000]) { const s = button(); s.down(); clock += ms; s.up(); clock += 900; assert.deepEqual(s.log, ['按下', '松手']); assert.equal(s.hold.on, false); } });

test('还不能按的时候就按着等，松手以后不会自己走起来', () => {
  for (const ms of [40, 900, 3000]) { const s = button(); s.ready = false; s.down(); clock += ms; s.ready = true; s.up(); assert.deepEqual(s.log, [], ms + ' 毫秒'); assert.equal(s.hold.on, false); clock += 900; s.down(); clock += 600; s.up(); assert.deepEqual(s.log, ['按下', '松手']); }
});

test('手指滑出去再松开，是反悔；滑回来再松开，还算', () => {
  const a = button(); a.down(); a.move(OUT); clock += 600; a.up(OUT); assert.deepEqual(a.log, ['按下', '反悔']);
  const b = button(); b.down(); b.move(OUT); b.move(IN); clock += 600; b.up(); assert.deepEqual(b.log, ['按下', '松手']);
});

test('键盘和读屏软件：按一下开始，再按一下松手', () => { const s = button(); s.key(); assert.equal(s.hold.on, true); clock += 100; s.key(); assert.deepEqual(s.log, ['按下', '松手']); });

test('按着的时候按 Esc，只是这一次不算，不离开这一关；没按着的时候按 Esc 才离开', () => {
  const s = button(), esc = () => win.send('keydown', { key: 'Escape' });
  s.down(); clock += 600; esc(); assert.deepEqual([s.log, s.left, s.hold.on], [['按下', '反悔'], 0, false]); s.up(); assert.deepEqual(s.log, ['按下', '反悔']);
  clock += 900; s.key(); clock += 600; esc(); assert.deepEqual([s.log.length, s.left], [4, 0]);
  esc(); assert.deepEqual([s.log.length, s.left], [4, 1]);
});
