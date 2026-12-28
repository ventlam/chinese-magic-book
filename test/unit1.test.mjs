// 第一组：动作牌的先后、放纸飞机、换一个字
import test from 'node:test'; import assert from 'node:assert/strict';
const page = () => new Proxy(function () {}, { get: (_, k) => k === Symbol.toPrimitive ? () => '' : k === 'then' ? undefined : page(), apply: page, construct: page, set: () => true });
Object.assign(globalThis, { location: { search: '', protocol: 'http:', hash: '' }, document: page(), matchMedia: () => ({ matches: false, addEventListener() {} }), addEventListener() {}, removeEventListener() {}, innerWidth: 1000, innerHeight: 700, devicePixelRatio: 1, requestAnimationFrame() {}, localStorage: { getItem: () => null, setItem() {}, removeItem() {} } });
const { LEVELS, LAST, shuffle } = await import('../site/js/levels/index.js'), { ORDER, UNITS } = await import('../site/js/course.js'), { lineup } = await import('../site/js/ui.js'), { Game } = await import('../site/js/game.js'), { tickets, written, spoken, GLIDE_SAY, SWAP } = await import('../site/js/measure.js'), { berths } = await import('../site/js/glide.js');

test('换一个角色，动作牌留在原来的位置：能选的一样就共用一个顺序，不一样的各排各的', () => {
  const A = ['a', 'b', 'c', 'd', 'e'], B = ['x', 'y', 'z']; let moved = 0;
  for (let i = 0; i < 60; i++) { const o = lineup([{ key: 'p', opts: A }, { key: 'q', opts: [...A].reverse() }, { key: 'r', opts: B }]); assert.deepEqual(o.p, o.q); assert.deepEqual([...o.p].sort(), A); assert.deepEqual([...o.r].sort(), B); if (o.p.join() !== A.join()) moved++; }
  assert.ok(moved > 40, '下一张纸条要重新洗');
});

test('答错了再选，牌不换位置：先后在试第一次之前就排好，两种摆法都用它', () => {
  const s = String(Game.prototype.note), at = s.indexOf('const order ='), loop = s.indexOf('for (;;)'); assert.ok(at > 0 && at < loop);
  assert.match(s.slice(loop), /putBoard\([^)]*\{[^}]*\border\b/); assert.match(s.slice(loop), /\.board\(ui, P, \{[^}]*\border\b/); assert.doesNotMatch(s.slice(loop, s.indexOf('this.log(', loop)), /shuffle\(|lineup\(/);
});

test('先选哪个角色，不跟着纸条走：同样几个角色，每张纸条都是同一个先后', () => {
  const K = new Set(ORDER.slice(0, LAST * 10)); let n = 0;
  for (const [u, L] of Object.entries(LEVELS)) { const by = {}; for (const t of L.pool()) { const ui = L.ui(t, K); if (!ui || ui.put || ui.count || ui.toggle || ui.slots.length < 2) continue; n++; const ks = ui.slots.map((s) => s.key), id = [...ks].sort().join(); by[id] ||= ks.join(); assert.equal(ks.join(), by[id], `第 ${u} 组 ${t}`); } }
  assert.ok(n > 60);
});

test('放纸飞机的纸条：越往后天上的飞机越多，第三局起一张写两件事；来去大小都考得到', () => {
  const taught = new Set(UNITS[0].chars);
  for (let i = 0; i < 40; i++) for (const hard of [0, 1, 2, 3]) {
    const l = tickets(hard, shuffle), parts = l.flatMap((t) => t.parts); assert.ok(l.length >= 5 && parts.length <= 12); for (const c of ['大', '小', '来', '去']) assert.ok(parts.some((p) => p.includes(c)), c);
    for (const t of l) { assert.ok(t.n >= t.parts.length); if (t.n > 1 || hard) assert.ok(t.parts.every(([s, d]) => SWAP[s] && SWAP[d])); assert.equal(t.parts.length, hard > 1 ? 2 : 1); if (hard > 1) assert.ok(t.parts[0][0] !== t.parts[1][0] && t.parts[0][1] !== t.parts[1][1]); assert.ok(GLIDE_SAY.includes(spoken(t.parts))); assert.deepEqual([...written(t.parts)].filter((c) => /[\u4e00-\u9fff]/.test(c) && !taught.has(c)), []); }
    if (hard) assert.ok(l.every((t) => !t.read), '再玩一局，都要自己看字');
  }
  assert.deepEqual([0, 1, 2, 3].map((h) => Math.max(...tickets(h, shuffle).map((t) => t.n))), [2, 3, 3, 4]);
});

test('天上几架纸飞机，每个时刻相邻两架都不压着：左右的距离大于两架半宽之和，飘的时候一起飘', () => {
  const all = (n) => n ? all(n - 1).flatMap((l) => ['大', '小'].map((s) => [...l, s])) : [[]];
  for (const n of [1, 2, 3, 4]) for (const l of all(n)) { const b = berths(l); assert.equal(b.length, n); for (let i = 1; i < n; i++) assert.ok(b[i].x - b[i - 1].x > b[i - 1].r + b[i].l + .1, l.join('')); assert.ok(Math.abs(b[0].x - b[0].l + b[n - 1].x + b[n - 1].r) < 1e-9, '排在正中间'); }
  const spot = String(Game.prototype.glide).match(/const spot = .*/)[0], x = spot.slice(spot.indexOf('V3('), spot.indexOf(', LIFT')); assert.match(x, /Math\.sin\(t/); assert.doesNotMatch(x.slice(x.indexOf('Math.sin')), /o\./, '左右飘不分哪一架');
});

test('换一个字、放纸飞机：试了四回还不对，就做给孩子看，不记成绩', () => {
  const t = String(Game.prototype.turn), g = String(Game.prototype.glide); assert.match(t, /att > 4\) \{[^}]*press\('关', true\)/); assert.match(t, /if \(!self\) this\.note1\(/); assert.match(g, /t\.att > 4\) \{/); assert.match(g, /send\(a, x\[1\], \.4, true\)/); assert.match(g, /if \(!self\) \[0, 1\]\.forEach/);
});

test('纸条上的整句都有录音，放在第一组自己的包里', async () => {
  const { default: own } = await import('../site/data/narr1.js'); assert.equal(GLIDE_SAY.length, 10); assert.deepEqual(GLIDE_SAY.filter((t) => !own[t]), []);
});

test('先开门、先灭灯，孩子看见了，章才落下来', () => {
  const t = String(Game.prototype.turn), off = t.indexOf("P.set('big-lamp', 0)"), wait = t.indexOf('st.wait(', off), seal = t.indexOf('ui.stamp()', off); assert.ok(off > 0 && wait > off && seal > wait); assert.ok(+t.slice(wait).match(/wait\(([\d.]+)\)/)[1] <= 1, '也别让孩子等太久');
  const o = String(Game.prototype.open); for (const k of ['open-big-door', 'open-big-lamp']) { const a = o.indexOf(k); assert.ok(a > 0 && o.indexOf('ui.stamp()', a) > a); } assert.ok(o.indexOf('ui.stamp()') > o.indexOf('open-big-door'));
  assert.equal(LEVELS[1].beats.filter((b) => b.t === 'turn' && b.new === '关').length, 1);
});
