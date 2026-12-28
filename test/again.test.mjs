// 能“再玩一局”的小游戏：每一张单子都装得满，要念的话在那一组都装好了，泡泡打得有对有错
import test from 'node:test';
import assert from 'node:assert/strict';

const page = () => new Proxy(function () {}, { get: (_, k) => k === Symbol.toPrimitive ? () => '' : k === 'then' ? undefined : page(), apply: page, construct: page, set: () => true });
Object.assign(globalThis, { location: { search: '', protocol: 'http:', hash: '' }, document: page(), matchMedia: () => ({ matches: false, addEventListener() {} }), addEventListener() {}, removeEventListener() {}, innerWidth: 1000, innerHeight: 700, devicePixelRatio: 1, requestAnimationFrame() {}, localStorage: { getItem: () => null, setItem() {}, removeItem() {} } });
const { NUM, needOf, SHAPE, UNIT, PACK, CLAW, CATCH, ORDERED, THING, phrase, STEPS, HIDES, GOALS, CLUES, FALL, digAt, SPOKEN2 } = await import('../site/js/measure.js');
const { LEVELS } = await import('../site/js/levels/index.js');
const { GAMES13 } = await import('../site/js/games13.js');
const { BUB } = await import('../site/js/games14.js');
const { hold } = await import('../site/js/ui.js');
import { readFileSync, readdirSync } from 'node:fs';
const clauses = (t) => t.split(/[^\u4e00-\u9fff]+/).filter(Boolean);

test('装箱子：每张单子写的数目，跟箱子里该有的件数一样；照着摆正好一格不空', () => {
  for (const Q of PACK) {
    const have = {}, seen = new Set(); let n = 0; Q.in.forEach(([k, x, y]) => { have[UNIT[k]] = (have[UNIT[k]] || 0) + 1; SHAPE[k].forEach(([a, b]) => { n++; seen.add(`${x + a},${y + b}`); assert.ok(x + a < Q.w && y + b < Q.h, Q.t); }); });
    assert.deepEqual(needOf(Q.t), have, Q.t); assert.equal(Object.keys(have).length, clauses(Q.t).length, Q.t);
    assert.equal(n, Q.w * Q.h, Q.t); assert.equal(seen.size, n, Q.t);
  }
});

test('抓抓机和小车的牌子，数目和量词都认得', () => {
  for (const t of ORDERED) { assert.ok(NUM[t[0]], t); assert.ok(Object.keys(THING).some((k) => THING[k].is[0] === t[1]), t); }
  for (const t of [...CLAW, ...CATCH]) assert.ok(ORDERED.includes(t), t);
});

test('接一接：掉得再快也有个头，从天上掉到小车上至少要一秒，玩得再久也接得住', () => {
  for (const hard of [0, 1, 2, 3]) for (const won of [0, 5, 14, 60, 500]) { assert.ok(4.3 / FALL.speed(won, hard) > 1, `${hard} ${won}`); assert.ok(FALL.gap(won, hard) >= .7); }
  assert.match(String(GAMES13.encore), /Math\.min\(k, 3\)/);
});

test('玩到这一组的时候，要念的词句都已经装好，不会等到后面几组才有', async () => {
  const at = {}; for (let g = 0; g <= Math.max(...Object.keys(LEVELS)); g++) for (const k in (await import(`../site/data/voice${g}.js`)).default) at[k] ??= g;
  const late = (u, l) => [...new Set(l.flatMap(clauses))].filter((t) => !(at[t] <= u)).map((t) => `第 ${u} 组 ${t}`);
  assert.deepEqual(late(13, [...Object.keys(THING).map((k) => phrase(k)), ...ORDERED, ...PACK.map((q) => q.t)]), []);
  assert.deepEqual(late(15, [STEPS, HIDES.row, HIDES.shelf, GOALS, CLUES].flatMap((o) => Object.values(o))), []);
  for (const [u, f] of Object.entries(SPOKEN2)) assert.deepEqual(late(+u, f()), []);
  for (const L of Object.values(LEVELS)) assert.deepEqual(late(L.unit, [...L.pool(), ...Object.values(L.meet).map((m) => m.word), ...Object.entries(L.gaps || {}).flatMap(([c, g]) => g.map(([t]) => t.replace('□', c))), ...L.beats.flatMap((b) => [b.text, b.from, b.to, ...(b.texts || []), ...(b.any || []), ...(b.spare || []), ...(b.words || []), ...(b.says || [])]).filter((t) => typeof t === 'string')]), [], L.title);
});

test('三组共用的开头和收场里不写死旁白：写在这里的话，录音只在第十三组的包里', () => {
  for (const k of ['rig', 'brief', 'unrig', 'encore']) assert.doesNotMatch(String(GAMES13[k]), /(?:tell|remind)\('/, k);
});

const start = () => { const l = []; for (let r = 0; r < BUB.ROWS; r++) for (let k = 0; k < BUB.wide(r); k++) { const [x, y] = BUB.pos(r, k); l.push({ x, y }); } return l; };
const reach = (l) => { const s = new Set(); for (let a = -1.2; a <= 1.2; a += .03) { const { h } = BUB.path(l, a); if (h) s.add(h); } return s.size; };
test('泡泡龙：龙嘴跟前是空的，往不同的方向吹，打中的泡泡不一样', () => {
  const l = start(); l.forEach((o) => assert.ok(!BUB.jams(o.x, o.y))); assert.ok(reach(l) >= 3, `只打得着 ${reach(l)} 颗`);
  for (let r = BUB.ROWS; r < 8; r++) for (let k = 0; k < BUB.wide(r); k++) { const [x, y] = BUB.pos(r, k); if (!BUB.jams(x, y)) assert.ok(reach([...l, { x, y }]) >= 3, `${r} 排 ${k}`); } // 打错了粘在下面的，也不能把嘴堵住
});

test('泡泡龙：点错了就是错，挨着对的也不算；看不出认没认识的时候不记', () => {
  const o = (c) => ({ c }), J = (...a) => { const { pop, note } = BUB.judge(...a); return [pop, note]; };
  assert.deepEqual(J('巴', o('巴'), o('巴'), true, true), [true, true]); // 点对，打中
  assert.deepEqual(J('巴', o('长'), o('长'), true, true), [false, false]); // 点了旁边那颗
  assert.deepEqual(J('巴', o('巴'), o('长'), false, true), [false, null]); // 点对了，半路被挡住
  assert.deepEqual(J('巴', undefined, o('巴'), true, true), [true, true]); assert.deepEqual(J('巴', undefined, o('长'), true, true), [true, null]); assert.deepEqual(J('巴', undefined, o('长'), false, true), [false, false]); // 自己瞄的
  assert.deepEqual(J('巴', o('巴'), o('巴'), true, false), [true, null]); // 只打得着这一种字
});

test('挖宝：说得通的土堆都算对；隔着别的东西的不算认反，真的在另一边才算', () => {
  const X = [-2.2, 0, 2.2], all = ['stone', 'flower', 'boat'], perms = all.flatMap((a) => all.filter((b) => b !== a).map((b) => [a, b, all.find((c) => c !== a && c !== b)]));
  for (const low of perms) { const things = low.map((k, i) => ({ k, x: X[i], y: .82 })), piles = things.flatMap(({ k, x }) => [{ id: k + '-left', x: x - .69, y: .6 }, { id: k + '-right', x: x + .69, y: .6 }]), got = (key) => piles.map((h) => digAt(key, h, things));
    for (const key of Object.keys(CLUES)) if (key !== 'tree-mid') assert.equal(digAt(key, piles.find((h) => h.id === key), things), 'yes', key);
    assert.deepEqual(got(low[1] + '-left'), ['far', 'yes', 'yes', 'no', 'no', 'no']); assert.deepEqual(got(low[1] + '-right'), ['no', 'no', 'no', 'yes', 'yes', 'far']); assert.deepEqual(got(low[0] + '-left'), ['yes', 'no', 'no', 'no', 'no', 'no']);
    assert.equal(digAt(low[1] + '-left', { id: 'tree-far', x: -1.45, y: 2.72 }, things), 'far'); // 后面那一排的
    assert.equal(digAt('tree-mid', { id: 'tree-mid', x: 0, y: 2.72 }, things), 'yes'); assert.equal(digAt('tree-mid', piles[0], things), 'no'); }
});

test('拖到一半被系统打断，跟松手不是一回事：球不打出去，爪子不落下', () => {
  const on = {}, a = globalThis.addEventListener, r = globalThis.removeEventListener; globalThis.addEventListener = (t, f) => { on[t] = f; }; globalThis.removeEventListener = (t) => { delete on[t]; };
  try { for (const [type, off] of [['pointerup', false], ['pointercancel', true]]) { let got = null; hold({ pointerId: 3 }, () => {}, (x) => { got = x; }); on[type]({ type, pointerId: 9 }); assert.equal(got, null); on[type]({ type, pointerId: 3 }); assert.equal(got, off, type); assert.deepEqual(Object.keys(on), []); } } finally { globalThis.addEventListener = a; globalThis.removeEventListener = r; }
  // 松手会算数的地方，都得看一眼是不是被打断的
  const dir = new URL('../site/js/', import.meta.url), bad = []; for (const f of readdirSync(dir).filter((x) => /^games\d+\.js$|^put\.js$|^ui\.js$/.test(x))) for (const [, args, body] of readFileSync(new URL(f, dir), 'utf8').matchAll(/hold\(e, \(ev\) => \{.*?\}, \((\w*)\) => (.{0,400})/g)) if (!args && /drop\(|shoot|toss\(|pick\?|f\?\.\(/.test(body.split('listenOn')[0])) bad.push(f + ' ' + body.slice(0, 60)); assert.deepEqual(bad, []);
});

test('台上能点的东西，手指从它身上按下去也能一直拖，浏览器不会半路抢走', () => {
  const css = readFileSync(new URL('../site/style.css', import.meta.url), 'utf8'); assert.match(css.match(/\.tag\{[^}]*\}/)[0], /touch-action:none/);
  for (const c of ['beastc', 'bubc', 'fallc', 'fruitc', 'clawc', 'ballc', 'heapc']) for (const m of css.matchAll(new RegExp(`\\.tag\\.${c}[^{},]*\\{([^}]*)\\}`, 'g'))) assert.doesNotMatch(m[1], /touch-action/, c);
});

test('能再玩一局的小游戏，再来的时候真的会变：每一关都有一个，第一组捉迷藏那一关有两个，玩法里认得“第几局”', async () => {
  const { Game } = await import('../site/js/game.js');
  for (const u of Object.keys(LEVELS)) for (const r of [0, 1, 2, 3]) { const f = LEVELS[u].beats.filter((b) => b.r === r && b.fun); assert.equal(f.length, +u === 1 && r === 2 ? 2 : 1, `第 ${u} 组第 ${r + 1} 关`); f.forEach((b) => assert.match(String(Game.prototype[b.t]), /hard/, b.id)); }
});

test('月亮跑过来：四种挡路的东西，头一次遇到都有一句话说明，图也都有', async () => {
  const b = LEVELS[1].beats.find((x) => x.t === 'shy'), KEYS = ['close-lamp', 'open-door', 'open-lamp', 'close-door']; assert.deepEqual(b.turns.map((q) => q.want).sort(), [...KEYS].sort()); b.turns.forEach((q) => assert.ok(q.say));
});

test('跳跳云：再来一局换着考的四个词，正确的都在选项里，选项不重样', () => {
  const b = LEVELS[1].beats.find((x) => x.t === 'climb'); for (const q of [...b.phrases, ...b.more]) { assert.ok(q.opts.includes(q.t)); assert.equal(new Set(q.opts).size, 3); } assert.equal(b.more.length, 4);
});
