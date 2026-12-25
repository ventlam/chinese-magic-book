// 听音题：念出来一样的字不能一起当选项；“他、她、它”只看图来认
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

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
  const look = new Set(['sort', 'scope', 'note', 'pair', 'gap', 'swap', 'make', 'send', 'road', 'pour', 'drift', 'bells', 'skewer', 'absent']); // 这些是看着做的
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
