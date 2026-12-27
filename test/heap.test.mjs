// 翻箱子和荡绳子：看得见的东西，点它的正中间就点得到；够得着的那一会儿不能太短
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const page = () => new Proxy(function () {}, { get: (_, k) => k === Symbol.toPrimitive ? () => '' : k === 'then' ? undefined : page(), apply: page, construct: page, set: () => true });
Object.assign(globalThis, { location: { search: '', protocol: 'http:', hash: '' }, document: page(), matchMedia: () => ({ matches: false, addEventListener() {} }), addEventListener() {}, removeEventListener() {}, innerWidth: 1000, innerHeight: 700, devicePixelRatio: 1, requestAnimationFrame() {}, localStorage: { getItem: () => null, setItem() {}, removeItem() {} } });
const T = await import('../site/js/three.js');
const { Stage } = await import('../site/js/stage.js');
const { UI } = await import('../site/js/ui.js');
const { Game } = await import('../site/js/game.js');
const { ROPES } = await import('../site/js/measure.js');
const css = readFileSync(new URL('../site/style.css', import.meta.url), 'utf8');
const tick = () => new Promise((r) => setImmediate(r)), round = (c) => /border-radius:50%/.test(css.match(new RegExp(`\\.tag\\.${c}\\{([^}]*)\\}`))[1]), layer = (c) => +(css.match(new RegExp(`\\.tag\\.${c.join('\\.')}\\{[^}]*z-index:(\\d)`))?.[1] || 0);

// 把翻箱子真的摆出来：按钮用一样的办法量，再看手指按在那一点上，最上面的是谁
const lay = async (w, h, hard) => {
  Object.assign(globalThis, { innerWidth: w, innerHeight: h }); const st = Object.create(Stage.prototype); st.cam = new T.PerspectiveCamera(24, w / h, .1, 900); st.t = 0; st.speed = 1; st.pad = h < 500 ? { t: 80, b: 20, l: 90, r: w * .45 } : { t: 150, b: 90, l: 0, r: 0 }; st.wait = () => new Promise(() => {}); st.tw = () => new Promise(() => {});
  const live = [], ticks = [], group = new T.Group(), tag = (o) => { const set = new Set(o.cls.split(' ')), p = { ...o, free: 1, b: { dataset: {}, style: {}, addEventListener() {}, classList: { add: (c) => set.add(c), remove: (c) => set.delete(c), toggle: (c, v) => v ? set.add(c) : set.delete(c), contains: (c) => set.has(c) } }, set }; live.push(p); return p; };
  const g = Object.assign(Object.create(Game.prototype), { p: {}, dead: false, st, play: { w: group, clear() {}, home() {}, scraps() {} }, snd: page(), ui: { tag, slip() {}, caption() {}, clear() {}, fill() {}, untag() {} }, backdrop: async () => group, brief: async () => {}, remind: async () => {}, tickOn: (f) => { ticks.push(f); return () => {}; }, listenOn() {}, log() {}, miss() {} });
  g.heap({ t: 'heap', id: 'heap', hard }).catch((e) => { throw e; }); await tick(); await tick(); st.cur = null; st.look([-3.3, 3.3, .12, 5.12, 5.3, 5.5], .03, true); st.move(0); st.cam.updateProjectionMatrix(); st.cam.updateMatrixWorld();
  for (let i = 0; i < 400; i++) ticks.forEach((f) => f(1 / 60, i / 60)); group.updateMatrixWorld(true); UI.prototype.follow.call({ live, st });
  const at = (x, y) => live.filter((p) => { const r = p.r; if (!r || p.set.has('tuck') || p.set.has('up') || p.set.has('heapz') && !p.set.has('open') || x < r.l || x > r.r || y < r.t || y > r.b) return false; return !p.set.has('heapf') || !round('heapf') || ((x - (r.l + r.r) / 2) / (r.r - r.l) * 2) ** 2 + ((y - (r.t + r.b) / 2) / (r.b - r.t) * 2) ** 2 <= 1; }).map((p, i) => [p, p.set.has('open') ? layer(['heapz', 'open']) : layer([p.cls]), i]).sort((a, b) => b[1] - a[1] || b[2] - a[2])[0]?.[0];
  return { live, at, things: live.filter((p) => p.cls === 'heapi'), fluff: live.filter((p) => p.cls === 'heapf'), zones: live.filter((p) => p.set.has('heapz')) };
};

test('翻箱子：架子上每样东西的正中间都点得到，按钮跟画的一样大；箱子里没被线团挡住的也一样', async () => {
  assert.ok(layer(['heapf']) > layer(['heapi']) && layer(['heapz', 'open']) > layer(['heapf']));
  let shelf = 0, open = 0; for (const [w, h] of [[1000, 640], [390, 844], [844, 390], [820, 1180]]) for (const hard of [0, 2]) for (let n = 0; n < 4; n++) {
    const { things, fluff, zones, at } = await lay(w, h, hard); assert.equal(things.length, 8); assert.ok(fluff.length >= 6);
    for (const p of things) {
      const [x0, y0, x1, y1] = p.r.see, x = (x0 + x1) / 2, y = (y0 + y1) / 2, top = at(x, y), up = p.r.b < zones[1].r.t + 4;
      if (top?.cls === 'heapf') { assert.ok(!up, `${w}×${h} 架子上的${p.label}被线团挡住`); continue; }
      assert.ok(top === p, `${w}×${h} 点${p.label}的正中间，点到的是${top?.label}`); if (up) { shelf++; assert.ok(p.r.r - p.r.l >= 44 && p.r.b - p.r.t >= 44, `${p.label}的按钮只有 ${p.r.r - p.r.l}×${p.r.b - p.r.t}`); } else open++;
    }
  }
  assert.ok(shelf >= 60, `架子上只看到 ${shelf} 样`); assert.ok(open > 5);
});

test('翻箱子：选好一样以后，对面那一整块都能点，自己这边还能换一样', async () => {
  const { things, zones, at } = await lay(390, 844, 0), mid = (p) => [(p.r.l + p.r.r) / 2, (p.r.t + p.r.b) / 2], [shelf, box] = zones, up = things.filter((p) => p.r.b < box.r.t + 4); assert.ok(up.length >= 2);
  things.forEach((p) => { p.b.classList.remove('sel'); }); box.b.classList.add('open'); for (const k of [.1, .3, .5, .7, .9]) assert.ok(at(box.r.l + (box.r.r - box.r.l) * k, mid(box)[1]) === box, '箱子里点不到'); assert.ok(at(...mid(up[0])) === up[0], '架子上换不了'); box.b.classList.remove('open'); shelf.b.classList.add('open'); assert.ok(at(...mid(up[0])) === shelf, '架子上放不下去');
});

test('荡绳子：每一根绳子，不管从哪一根荡过来，牌子都要亮得够久', () => {
  const lens = [...ROPES[2], ...ROPES[3]].map(([, l]) => ROPES.mine(l)), w0 = 1.75, w9 = 1.75 + .4 + .66;
  for (const n of [2, 3]) ROPES[n].forEach(([px, len], k) => { for (const L of [2.35, ...lens]) { let m = 0; for (let q = 0; q < 2000; q++) { const t = q / 2000 * Math.PI * 2, a = ROPES.amp * Math.sin(t), b = ROPES.sway * Math.sin(t + Math.PI + (k - 1) * .35); if (ROPES.gap([ROPES.x + Math.sin(a) * L, ROPES.top - Math.cos(a) * L], [px + Math.sin(b) * len, ROPES.top - Math.cos(b) * len]) < ROPES.far) m++; } const s = m / 2000 * Math.PI * 2; assert.ok(s / w0 > .8 && s / w9 > .5, `${n} 根里第 ${k + 1} 根，从 ${L} 长的绳子上看：亮 ${(s / w0).toFixed(2)} 秒，最快时 ${(s / w9).toFixed(2)} 秒`); } });
});

test('每一关的封面都翻得开，第几站、第几关写得出来', async () => {
  const { LEVELS } = await import('../site/js/levels/index.js'), seen = [], old = globalThis.document, node = () => new Proxy({}, { get: (_, k) => k === 'then' ? undefined : page(), has: () => true, set: (_, k, v) => { if (k === 'textContent') seen.push(v); return true; } });
  globalThis.document = new Proxy({}, { get: (_, k) => k === 'createElement' ? node : page(), set: () => true });
  try { for (const u in LEVELS) for (const [r, act] of LEVELS[u].acts.entries()) { seen.length = 0; const g = Object.assign(Object.create(Game.prototype), { unit: +u, L: LEVELS[u], p: { flags: {} }, snd: page(), ui: { route: () => null }, tell: async () => {} }); await Promise.race([g.intro(act, r), tick()]); const t = seen.join('|'); assert.match(t, /第[一二三四五六七八九十]+站/, `第 ${u} 组`); assert.match(t, new RegExp('第' + '一二三四'[r] + '关'), `第 ${u} 组`); assert.doesNotMatch(t, /undefined|NaN/); } } finally { globalThis.document = old; }
});
