// 第十六到第十八站的小游戏：箱子堆得稳，连连看连得对，管子接得通，牌子和猜谜的话只有一个答案
import test from 'node:test';
import assert from 'node:assert/strict';
import { pile, HEAP, heapSay, EAT, eatSay, eatWaves, PEN, penSay, penRead, joinPath, turnPipe, flow, CHAIN, pickChains, NAMES, HUES, RULE, allows, HINTS, riddle, SPOKEN2 } from '../site/js/measure.js';
import { ORDER } from '../site/js/course.js';
import { LEVELS } from '../site/js/levels/index.js';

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

// 玩到这个小游戏的时候，哪些字已经教过了
const taughtAt = (u, t) => { const l = LEVELS[u].beats, ok = new Set(ORDER.slice(0, (u - 1) * 10)); l.slice(0, l.findIndex((b) => b.t === t)).forEach((b) => b.new && [...b.new].forEach((c) => ok.add(c))); return (c) => ok.has(c); };

test('学说话：第一局和接着再来的几局，都只说教过的字；字都学完了，每一整句都说得到', () => {
  const ok = taughtAt(18, 'echo'), flip = (l) => [...l].sort(() => Math.random() - .5); assert.ok(ok('答') && !ok('可') && !ok('哪'));
  for (let n = 0; n < 60; n++) { let seen = [], last = []; for (const hard of [0, 1, 2, 3, 3, 3]) { const o = pickChains(hard, ok, seen, flip); seen = o.seen; assert.equal(new Set(o.use.map((x) => x.id)).size, 2); for (const { l } of o.use) { assert.ok(l.length > 2); for (const t of l) assert.deepEqual(han(t).filter((c) => !ok(c)), [], t); } if (hard < 2) { assert.ok(!o.use.some((x) => last.includes(x.id)), '接着再来，换两串没说过的'); last = o.use.map((x) => x.id); } } }
  const first = pickChains(0, ok, [], flip).use.flatMap((o) => han(o.l.at(-1))); for (const c of '答怎么') assert.ok(first.includes(c), c);
  let seen = pickChains(0, ok, [], flip).seen; const said = new Set(); for (let n = 0; n < 3; n++) { const o = pickChains(1, () => true, seen, flip); seen = o.seen; o.use.forEach((x) => said.add(x.l.at(-1))); } assert.deepEqual([...said].sort(), CHAIN.map((l) => l.at(-1)).sort());
});

test('喂书包：“纸”和“画”没教的时候，条子上只有书和笔；教过了就都有', () => {
  const ok = taughtAt(17, 'gobble'); assert.ok(ok('笔') && !ok('纸') && !ok('画'));
  for (const hard of [0, 1, 2, 3]) { for (const [f, all] of [[ok, false], [() => true, true]]) { const l = eatWaves(hard, f); assert.equal(l.length, 5); for (const w of l) { assert.ok(w.every(([k, n]) => EAT[k] && n >= 1 && n <= 3) && new Set(w.map(([k]) => k)).size === w.length); assert.deepEqual(han(eatSay(w)).filter((c) => !f(c)), [], eatSay(w)); } assert.equal(l.flat().some(([k]) => k === 'paper'), all); assert.equal(l.flat().some(([k]) => k === 'picture'), all); } }
});

test('神笔：“字”没教的时候，条子上不写它；教过了照旧写“写‘月’字。”', () => {
  const ok = taughtAt(17, 'magic'); assert.ok(ok('写') && ok('画') && !ok('字'));
  for (const k in PEN) for (const v of ['write', 'draw']) { if (!PEN[k][v]) continue; const t = penSay(v, k, ok); assert.deepEqual(han(t).filter((c) => !ok(c)), [], t); assert.ok(t.startsWith(v === 'write' ? '写' : '画') && t.includes(v === 'write' ? `“${PEN[k].c}”` : '画'), t); assert.equal(penSay(v, k, () => true), PEN[k][v]); for (const f of [ok, () => true]) assert.ok(SPOKEN2[17]().includes(penRead(penSay(v, k, f))), t); }
  assert.equal(penRead('写“月”字。'), '写月字。'); assert.equal(penRead('写一写“月”。'), '写一写“月”。');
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
