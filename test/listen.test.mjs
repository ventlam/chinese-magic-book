// 听音题：念出来一样的字不能一起当选项；“他、她、它”只看图来认
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const page = () => new Proxy(function () {}, { get: (_, k) => k === Symbol.toPrimitive ? () => '' : k === 'then' ? undefined : page(), apply: page, construct: page, set: () => true });
Object.assign(globalThis, { location: { search: '', protocol: 'http:', hash: '' }, document: page(), matchMedia: () => ({ matches: false, addEventListener() {} }), addEventListener() {}, removeEventListener() {}, innerWidth: 1000, innerHeight: 700, devicePixelRatio: 1, requestAnimationFrame() {}, localStorage: { getItem: () => null, setItem() {}, removeItem() {} } });
const { alike, BYPIC } = await import('../site/js/words.js');
const { ORDER } = await import('../site/js/course.js');
const { LEVELS, LAST } = await import('../site/js/levels/index.js');
const { Game } = await import('../site/js/game.js');
const ALL = ORDER.slice(0, LAST * 10), known = () => new Set(ALL), clash = (l) => l.flatMap((a, i) => l.slice(i + 1).filter((b) => alike(a, b)).map((b) => a + b));

test('哪些字念出来分不开', () => {
  for (const p of ['他她', '他它', '她它', '门们', '妈吗', '石十', '是十', '四十', '喝河', '过果']) assert.ok(alike(...p) && alike(p[1], p[0]), p);
  for (const p of ['水谁', '鱼雨', '爸把', '二耳', '他他']) assert.ok(!alike(...p), p);
});

test('每一关的听音小游戏，自带的字里没有念起来一样的', () => {
  const src = readFileSync(new URL('../site/js/games14.js', import.meta.url), 'utf8'), cores = [...src.matchAll(/core = '([\u4e00-\u9fff]+)'/g)].map((m) => m[1]); assert.equal(cores.length, 3); cores.forEach((c) => assert.deepEqual(clash([...c]), [], c)); // 吐舌头、长尾巴、泡泡龙
  const look = new Set(['sort', 'scope', 'note', 'pair', 'gap', 'swap', 'make', 'send', 'road', 'pour', 'drift', 'bells', 'skewer', 'absent', 'heap', 'cart', 'gobble', 'magic', 'guard', 'whois']); // 这些是看着做的
  for (const L of Object.values(LEVELS)) for (const b of L.beats) if (!look.has(b.t)) assert.deepEqual(clash([...new Set([].concat(b.set || []).join('') + (b.core || '') + (b.with || ''))]), [], L.title + ' ' + b.id);
});

const fake = (o = {}) => Object.assign(Object.create(Game.prototype), { unit: LAST, p: {}, known, dead: false, tell: async () => {}, remind: async () => {}, soon() {}, log() {}, score1: () => 0, earBtn: page, app: { fast: true } }, o);
const tick = () => new Promise((r) => setImmediate(r));

test('复习里听音找字：选项里没有念起来一样的；他、她、它改成看图找', async () => {
  for (const c of ALL) for (let n = 0; n < 12; n++) {
    let opts = null, told = ''; const g = fake({ tell: async (t) => { told += t; }, ui: { props: (l) => { opts = l; return page(); }, fill() {} } });
    g.findOne(c, { set: '他她它们门妈吗', skin: 'kite', taskId: 't' }).catch(() => {}); await tick(); // 这里画不出图，只看选项
    assert.ok(opts.includes(c));
    if (BYPIC[c]) { assert.match(told, /画上是谁/); assert.ok(['他', '她', '它'].every((x) => opts.includes(x)), opts.join('')); } else assert.deepEqual(opts.filter((x) => alike(x, c)), [], c);
  }
});

test('复习里的纸飞机：不放念起来一样的字；只剩他、她、它时换成看图找', async () => {
  for (const c of ALL) for (let n = 0; n < 6; n++) {
    const tags = []; let find = null; const g = fake({ find: async (b) => { find = b.set; }, st: page(), snd: page(), play: page(), ui: { fill() {}, tag: (o) => { tags.push(o.c); return { b: page() }; }, clear() {} } });
    g.planes({ t: 'planes', id: 't', list: [c], set: '他她它们门妈吗' }); await tick();
    if (BYPIC[c]) { assert.equal(find, c); assert.deepEqual(tags, []); } else { assert.ok(tags.includes(c), c); assert.deepEqual(tags.filter((x) => alike(x, c)), [], c); }
  }
});

test('小游戏临时挑的干扰字，也没有念起来一样的', () => {
  for (const c of ALL) assert.deepEqual(fake().others(c, '他她它们门妈吗', 90).filter((x) => alike(x, c)), [], c);
});

// 去掉行里的注释：引号里的不算，网址里的 // 也不算
const bare = (s) => s.split('\n').map((l) => { let q = ''; for (let i = 0; i < l.length; i++) { const c = l[i]; if (q) { if (c === '\\') i++; else if (c === q) q = ''; } else if (c === "'" || c === '"' || c === '`') q = c; else if (c === '/' && l[i + 1] === '/' && l[i - 1] !== ':') return [l.slice(0, i), l.slice(i + 2)]; } return [l, '']; });
const files = () => readdirSync(new URL('../site/js/', import.meta.url)).filter((f) => /^(games?\d*|flight)\.js$/.test(f)).map((f) => [f, bare(readFileSync(new URL('../site/js/' + f, import.meta.url), 'utf8'))]);

test('注释后面没有跟着代码：跟在后面的会一起变成注释', () => {
  for (const [f, ls] of files()) ls.forEach(([, note], i) => assert.ok(!/(;|\})\s*$/.test(note) && !/\bthis\.\w+ = |\b(const|let|await) \w+/.test(note), `${f}:${i + 1} ${note.slice(0, 60)}`));
});

test('听字的小游戏，每一轮都先记下要念什么，再去念', () => {
  let n = 0; for (const [f, ls] of files()) { const s = ls.map((l) => l[0]).join('\n'); for (const m of s.matchAll(/this\.soon\(([^,)]*)/g)) { n++; const at = `${f}：${s.slice(m.index - 80, m.index + 40)}`; assert.match(m[1], /^\w+$/, '要念的得先起个名字，跟 cue 是同一个：' + at); const from = Math.max(s.lastIndexOf(m[1] + ' = ', m.index), s.lastIndexOf('\n  async ', m.index)); assert.match(s.slice(from, m.index), new RegExp(`this\\.cue = (?:[^;]*: )?${m[1]}\\b`), at); } } assert.ok(n > 20, String(n));
});

test('照萤火虫：每一只飞起来，都念出要找的字；再来一局也一样', async () => {
  for (const hard of [0, 1, 3]) {
    const heard = [], spots = Array.from({ length: 9 }, (_, i) => ({ x: i, y: 1, clone() { return { ...this }; } })), at = Object.fromEntries([...'开门灯'].map((c, i) => [c, spots[i]])); let tap = null, asked = 0, done = false;
    const g = fake({ night: async () => {}, found: async () => {}, score() {}, note1() {}, hideEnd() {}, tickOn: () => () => {}, miss() {}, play: page(), snd: { say: async (c) => { heard.push(c); }, tap() {} }, ui: { fill() {}, clear() {}, caption() {} }, st: { wait: async () => {} }, soon(say) { if (this.cue === say) return say(); }, hideOut(cs, p, on) { const tags = cs.map(() => ({ b: page(), at: p[0] })); if (this.cue) tap = (c) => on(c, tags[cs.indexOf(c)]); else setImmediate(() => on(cs[0], tags[0])); return tags; } });
    const run = g.torch({ id: 'torch', new: '开门灯', at, spots, hard, say: '找字' }).then(() => { done = true; });
    for (let i = 0; i < 80 && !done; i++) { await tick(); if (!tap) continue; asked++; assert.equal(heard.length, asked, `第 ${asked} 只没有念`); const f = tap; tap = null; f(heard.at(-1)); } await run; assert.equal(asked, hard ? 7 : 6, '每一只都要念');
  }
});

test('捡门牌：街上不会有两块长得一样的半边；听电话：线上不会有正确的词拆出来的字', async () => {
  const { strays, lineMates } = await import('../site/js/games5.js'), twin = { 好: '女', 妈: '女', 猫: '犭', 狗: '犭', 是: '日', 星: '日' }, all = { has: () => true };
  for (const c of '好妈你猫狗那的和爸家爱是星花') for (const keep of [0, 1]) for (let i = 0; i < 60; i++) { const l = [c, ...strays(c, keep, '好妈爸家和爱', all)]; assert.equal(l.length, 3, c); assert.equal(new Set(l.map((x) => keep && twin[x] || x)).size, 3, l.join('')); }
  const B = LEVELS[5].beats.find((b) => b.t === 'phone'), vocab = [...new Set(B.lines.flat())];
  for (const l of [...B.lines, ...B.more.map(([, ...q]) => q)]) for (const x of l) for (let i = 0; i < 40; i++) { const m = lineMates(x, l, vocab); assert.ok(m.length >= 2, x); assert.ok(m.every((v) => !v.includes(x) && !x.includes(v)), x + ' ' + m); }
});

test('念的是“饭，米饭”，旁边就不放“米”：陪着的字不会出现在念的那个词里', async () => {
  const { wordFor } = await import('../site/js/words.js');
  for (const L of Object.values(LEVELS)) for (const b of L.beats) if (L.unit > 3 && b.fun && b.set && b.core && /^[\u4e00-\u9fff]+$/.test(b.set)) for (const c of b.core) for (let i = 0; i < 12; i++) { const l = fake().others(c, b.set, 2), w = wordFor(c, known()); assert.equal(l.length, 2); assert.ok(l.every((x) => !w.includes(x)), `${L.unit} ${b.t} ${w} ${l}`); }
});
