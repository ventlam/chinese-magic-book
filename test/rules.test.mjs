// 第十六到第十八站的小游戏：箱子堆得稳，连连看连得对，管子接得通，牌子和猜谜的话只有一个答案
import test from 'node:test';
import assert from 'node:assert/strict';
import { pile, HEAP, heapSay, EAT, eatSay, PEN, joinPath, turnPipe, flow, CHAIN, NAMES, HUES, RULE, allows, HINTS, riddle, SPOKEN2 } from '../site/js/measure.js';
import { ORDER } from '../site/js/course.js';

const sub = (a, b) => { let k = 0; for (const c of b) if (c === a[k]) k++; return k === a.length; }; // a 里的字按先后都在 b 里
const han = (t) => [...t].filter((c) => /[\u4e00-\u9fff]/.test(c));

test('要念的话只用学过的字', () => {
  for (const [u, f] of Object.entries(SPOKEN2)) { const ok = new Set(ORDER.slice(0, u * 10)), l = f(); assert.ok(l.length > 20 && new Set(l).size > 20); for (const t of l) assert.deepEqual(han(t).filter((c) => !ok.has(c)), [], t); }
  for (const v of ['找', '拿', '放']) for (const k in HEAP) assert.ok(SPOKEN2[16]().includes(heapSay(v, k)));
});

test('翻箱子：东西堆下来不会穿出箱子，也不会叠在一起；手里拿着的不动', () => {
  const X = 2.75, F = .42, l = Array.from({ length: 16 }, (_, i) => ({ x: (i % 5) - 2, y: 1 + i * .5, px: (i % 5) - 2, py: 1 + i * .5, r: i % 2 ? .46 : .58, a: 0 })), held = l[3];
  for (let i = 0; i < 900; i++) pile(l, [-X, X, F], 1 / 60, held);
  assert.deepEqual([held.x, held.y], [1, 2.5]);
  for (const o of l) { if (o === held) continue; assert.ok(Number.isFinite(o.x + o.y) && Math.abs(o.x) <= X - o.r + .06 && o.y >= F + o.r - .06, `${o.x} ${o.y}`); for (const z of l) if (z !== o && z !== held) assert.ok(Math.hypot(o.x - z.x, o.y - z.y) > (o.r + z.r) * .72, '叠在一起了'); }
});

test('连连看：最多拐两个弯，路上没有别的牌', () => {
  const g = (...r) => r.map((s) => [...s].map((c) => c === '.' ? null : c)), turns = (p) => p.length - 2;
  assert.deepEqual(joinPath(g('A.A'), [0, 0], [0, 2]), [[0, 0], [0, 2]]);
  assert.equal(turns(joinPath(g('ABA'), [0, 0], [0, 2])), 2); // 从外面绕过去
  assert.equal(joinPath(g('CCCCC', 'CACCC', 'CCCAC', 'CCCCC'), [1, 1], [2, 3]), null);
  for (let i = 0; i < 400; i++) { const f = Array.from({ length: 4 }, () => Array.from({ length: 6 }, () => Math.random() < .5 ? 'x' : null)), a = [0, 1], b = [3, 4]; f[0][1] = f[3][4] = 'A'; const p = joinPath(f, a, b); if (!p) continue; assert.ok(turns(p) <= 2 && turns(p) >= 0); for (let k = 1; k < p.length; k++) { const [r, c] = p[k - 1], [y, x] = p[k]; assert.ok(r === y || c === x); const n = Math.max(Math.abs(y - r), Math.abs(x - c)); for (let j = 1; j <= n; j++) { const q = [r + (y - r) / n * j, c + (x - c) / n * j]; if (q[0] === b[0] && q[1] === b[1]) continue; assert.ok(!f[q[0]]?.[q[1]], '穿过了别的牌'); } } }
});

test('传声筒：转四下回到原样；两边的口对上了才流得过去', () => {
  for (let m = 0; m < 16; m++) assert.equal(turnPipe(turnPipe(turnPipe(turnPipe(m)))), m);
  assert.deepEqual([...flow([[10, 10, 10]], 0)], ['0,0', '0,1', '0,2']);
  assert.equal(flow([[10, 5, 10]], 0).size, 1); assert.equal(flow([[5, 10, 10]], 0).size, 0);
  assert.deepEqual([...flow([[10, 12], [10, 3]], 0)], ['0,0', '0,1', '1,1']);
});

test('学说话：每次多说一点，前面说过的都还在', () => {
  for (const l of CHAIN) l.forEach((t, i) => { if (i) assert.ok(han(t).length > han(l[i - 1]).length && sub(han(l[i - 1]), han(t)), t); });
});

test('看门人：每块牌子都有人可以进、有人不可以进，念的跟判的一样', () => {
  const all = [...Object.keys(NAMES).map((kind) => ({ kind })), ...Object.keys(HUES).flatMap((hue) => [{ kind: 'bird', hue }, { kind: 'dragon', hue }])];
  for (const r of RULE) { const l = all.filter((v) => !r.hue || v.hue), yes = l.filter((v) => allows(r, v)); assert.ok(yes.length && yes.length < l.length, r.say); assert.equal(r.only, r.say.startsWith('只有'), r.say); const said = r.hue ? HUES[r.hue] : (r.kinds || [r.kind]).map((k) => NAMES[k]); [].concat(said).forEach((t) => assert.ok(r.say.includes(t), r.say)); l.forEach((v) => { const named = r.hue ? v.hue === r.hue : (r.kinds || [r.kind]).includes(v.kind); assert.equal(allows(r, v), r.only === named, r.say); }); }
});

test('猜猜是谁：每句话都盖得掉牌，最后只剩一张，就是谜底', () => {
  for (const [n, w] of [[6, 2], [6, 3], [8, 3], [8, 4]]) for (let i = 0; i < 60; i++) { const R = riddle(n, w); assert.ok(R); assert.equal(R.cards.length, n); assert.equal(R.clues.length, w); let l = R.cards; for (const id of R.clues) { const m = l.filter(HINTS[id].of); assert.ok(m.length && m.length < l.length); l = m; } assert.deepEqual(l, [R.cards[R.who]]); }
});

test('喂书包和神笔的条子，数目、量词都写得对', () => {
  for (const k in EAT) for (const n of [1, 2, 3]) assert.match(eatSay([[k, n]]), /^给我[一两三][本支张幅].+。$/);
  for (const k in PEN) { if (PEN[k].write) assert.match(PEN[k].write, /^写.*“.”/); if (PEN[k].draw) assert.match(PEN[k].draw, /^画/); assert.ok(!PEN[k].draw || PEN[k].draw !== PEN[k].write); }
});
