// 台上不能有会闪的地方：颜色不同的两张纸贴在同一个平面上，谁在前面算不准，镜头一动就抢着显示
import test from 'node:test';
import assert from 'node:assert/strict';
import { tap, soup, clashes, viewer } from '../tools/coplanar.mjs';

const page = () => new Proxy(function () {}, { get: (_, k) => k === Symbol.toPrimitive ? () => '' : k === 'then' ? undefined : page(), apply: page, construct: page, set: () => true });
Object.assign(globalThis, { location: { search: '', protocol: 'http:', hash: '' }, document: page(), matchMedia: () => ({ matches: false, addEventListener() {} }), addEventListener() {}, innerWidth: 1000, innerHeight: 700 });
const { Bag, make, rrect } = await import('../site/js/kit.js'); tap(Bag);
const A = await import('../site/js/actors.js');
const eye = (az, el, d) => [Math.sin(az) * Math.cos(el) * d, 1.5 + Math.sin(el) * d, Math.cos(az) * Math.cos(el) * d];
const look = (o, eyes) => { const l = soup(o); return clashes(l, { see: viewer(l, eyes), eps: .0004, min: .0004 }).map((f) => `${f.at.map((v) => v.toFixed(2)).join(', ')}（${f.area.toFixed(4)}）`); };

test('查得出来：两张纸贴在同一个面上，算一处；错开了就不算', () => {
  const two = (z) => { const b = new Bag(); b.box(1, 1, .1, '#fff6df'); b.box(1, .9, .1, '#c8644c', { x: .5, z }); return b.mesh(); }, eyes = [eye(0, .4, 24)];
  assert.equal(look(two(.00001), eyes).length, 1); assert.equal(look(two(.004), eyes).length, 0);
});

test('贴纸片的时候，后贴的总是压在先贴的上面', () => {
  const m = make((b) => { for (let i = 0; i < 6; i++) b.sheet(rrect(i * .2, i * .01, .5, 1), i % 2 ? '#fff6df' : '#c8644c', .035, { z: .4, rx: -.7 }); b.at({ s: .5 }, () => { b.flat(rrect(3, 0, 1, 1), '#fff6df', .02, .3); b.flat(rrect(3.4, .2, 1, 1), '#c8644c', .02, .3); }); });
  assert.deepEqual(look(m, [eye(0, .4, 24), eye(.3, .6, 24)]), []);
});

for (const n of ['door', 'rooms', 'lake', 'town', 'street', 'peak', 'grove', 'post', 'field', 'river', 'shop', 'feast', 'yard', 'pond', 'cloud', 'brook', 'school', 'oak']) test('舞台上没有会闪的地方：' + n, async () => {
  const { build } = await import(`../site/js/scenes/${n}.js`);
  for (const o of n === 'rooms' ? [undefined, { alt: true }] : [undefined]) assert.deepEqual(look(build(o).g, [eye(0, .42, 24), eye(.035, .42, 24), eye(-.035, .52, 24)]), []);
});

test('人物、动物和衣柜里的东西，转来转去也没有会闪的地方', () => {
  const eyes = [-.9, -.45, 0, .45, .9].map((a) => eye(a, .42, 20)), bad = [], see = (name, o) => { o.tick?.(.01, 0); const l = look(o.g || o, eyes); if (l.length) bad.push(name + ' ' + l.join('；')); };
  A.COSTUMES.forEach((_, i) => see('孩子' + i, A.doll(i))); Object.keys(A.GROWN).forEach((k) => see(k, A.grown(k))); Object.keys(A.FOLK).forEach((k) => see(k, A.folk(k)));
  A.WEAR.forEach((w) => see('戴着' + w.id, A.sprite([w.id]))); for (const k of ['cat', 'dog']) for (const b of [true, false]) see(k, A.pet(k, b)); Object.keys(A.FUR).forEach((f) => see(f, A.pet('cat', true, f)));
  for (const i of [0, 1, 2]) { const b = A.bird(i, true); see('鸟' + i, b); b.flying = true; see('飞着的鸟' + i, b); } see('鱼', A.fish()); for (const k of ['cat', 'dog', 'child', 'sprite']) see('手 ' + k, A.palm(k)); for (const k of Object.keys(A.HERD)) for (const b of [true, false]) see(k, A.beast(k, b)); for (const k of ['white', 'yellow']) see(k, A.bird(k, true)); assert.deepEqual(bad, []);
});

test('小鸡、小鸭、小兔、青蛙、小龙、大蛋和单子上的东西，也没有会闪的地方', async () => {
  const Zoo = await import('../site/js/zoo.js'), { thing } = await import('../site/js/things.js'), { THING } = await import('../site/js/measure.js'), { gatePiece, PIECES } = await import('../site/js/scenes/cloud.js'), eyes = [-.45, 0, .45].map((a) => eye(a, .42, 20)), bad = [], see = (name, o) => { o.tick?.(.01, 0); const l = look(o.g || o, eyes); if (l.length) bad.push(name + ' ' + l.join('；')); };
  for (const k of ['chick', 'duck', 'rabbit', 'frog']) for (const b of [true, false]) see(k, Zoo[k](b)); for (const i of [0, 1, 2]) { see('虫' + i, Zoo.bug(i)); see('飞虫' + i, Zoo.gnat(i)); } for (const c of Object.keys(Zoo.DRAGON)) for (const n of [1, 5, 9]) see(c + n, Zoo.dragon(c, n)); const e = Zoo.egg(); see('蛋', e); e.crack(3); see('裂开的蛋', e); Object.keys(THING).forEach((k) => see(k, thing(k))); PIECES.forEach((k) => see(k, gatePiece(k))); assert.deepEqual(bad, []);
});
