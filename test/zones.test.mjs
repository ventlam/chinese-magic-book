// 摆图的圈：门里、门外、水上、水里，画在哪里、鸟停在哪里
import test from 'node:test';
import assert from 'node:assert/strict';

// 搭舞台要用到网页，这里用一个什么都答应的假对象顶替
const page = () => new Proxy(function () {}, { get: (_, k) => k === Symbol.toPrimitive ? () => '' : k === 'then' ? undefined : page(), apply: page, construct: page, set: () => true });
Object.assign(globalThis, { location: { search: '', protocol: 'http:', hash: '' }, document: page(), matchMedia: () => ({ matches: false, addEventListener() {} }), addEventListener() {}, innerWidth: 1000, innerHeight: 700 });
const T = await import('../site/js/three.js');
const { Stage } = await import('../site/js/stage.js');
const { outline, gap, tapOn, shape } = await import('../site/js/put.js');
const { UI } = await import('../site/js/ui.js');
const { LakePlay } = await import('../site/js/theatre.js');
const { BIRD } = await import('../site/js/actors.js');
const { lake } = await import('../site/js/lang.js');
const { whyOff } = await import('../site/js/game.js');
const U3 = (await import('../site/js/levels/u03.js')).default;
const MORE = {}; for (const n of ['river', 'shop', 'yard', 'pond', 'cloud']) MORE[n] = (await import(`../site/js/scenes/${n}.js`)).build();
const S = {}; for (const n of ['lake', 'rooms', 'street']) S[n] = (await import(`../site/js/scenes/${n}.js`)).build();

const st = Object.create(Stage.prototype); st.cam = new T.PerspectiveCamera(24, 1, .1, 900); st.t = 0;
const SCREENS = [[1280, 800], [1611, 839], [820, 1180], [390, 844], [360, 640], [844, 390], [667, 375]];
const view = (w, h, box) => { globalThis.innerWidth = w; globalThis.innerHeight = h; st.pad = h < 500 ? { t: 90, b: 100, l: 0, r: 0 } : { t: 210, b: 150, l: 0, r: 0 }; st.cam.aspect = w / h; st.cur = null; st.look(w / h < .8 ? box.putTall : box.put, w / h < .8 ? .38 : undefined, true); st.move(0); st.cam.updateProjectionMatrix(); st.cam.updateMatrixWorld(); };
const seat = (place, i, big, fly, n) => LakePlay.prototype.seat.call({ S: S.lake }, place, i, { g: { scale: { y: big ? BIRD.big : BIRD.small } } }, fly, n);

test('门外的鸟都站在草地上，停着的、飞着的都不在门洞里', () => {
  const { area, gate } = S.lake, inside = (p, r) => Math.hypot((p.x - r.at.x) / (r.w / 2), (p.z - r.at.z) / (r.d / 2)) <= 1.001;
  for (const place of ['out', 'water']) for (const fly of [false, true]) for (const big of [false, true]) for (const n of [1, 2, 3]) for (let i = 0; i < n; i++) { const p = seat(place, i, big, fly, n); assert.ok(inside(p, area[place]), `${place} ${n} ${i} ${JSON.stringify(p)}`); }
  assert.ok(area.out.at.z - area.out.d / 2 > gate.z + 2, '草地这一片没有碰到台阶');
  for (let i = 0; i < 3; i++) { const p = seat('in', i, true, false, 3); assert.ok(Math.abs(p.x - area.in.at.x) < area.in.w / 2 && Math.abs(p.y - area.in.at.y) < area.in.h / 2); }
});

test('从屏幕上看，一只鸟在圈的正中间，几只鸟的身子也都在圈里', () => {
  for (const [w, h] of SCREENS) {
    view(w, h, S.lake.box); const out = outline(S.lake.area.out, (v) => st.screen(v)), water = outline(S.lake.area.water, (v) => st.screen(v));
    for (const [place, o, fly] of [['out', out, false], ['out', out, true], ['water', water, true]]) for (const big of [false, true]) for (const n of [1, 2, 3]) for (let i = 0; i < n; i++) {
      const q = st.screen(seat(place, i, big, fly, n)), x = (q.x - o.x) / (o.w / 2), y = (q.y - o.y) / (o.h / 2);
      assert.ok(Math.hypot(x, y) < (n > 1 ? .8 : .3), `${w}x${h} ${place} ${fly ? '飞' : '停'} ${big ? '大' : '小'} ${n} 只里的第 ${i + 1} 只，偏了 ${x.toFixed(2)}, ${y.toFixed(2)}`);
    }
  }
});

test('答错以后，只有放错的那几只会晃', () => {
  const known = new Set([...'一二三只鸟飞水鱼门里外上大小在有不了']), wrong = (text, l) => { const { put } = U3.ui(text, known), e = lake(text).expect; return l.filter(([id, at]) => { const item = put.items.find((x) => x.id === id); assert.ok(item, text + ' 没有 ' + id); return put.off({ item, at }, e); }).map(([id, at]) => id + '@' + at); };
  assert.deepEqual(wrong('小鱼在水里，小鸟在门里。', [['fish-small', 'under'], ['bird-small', 'out']]), ['bird-small@out']);
  assert.deepEqual(wrong('小鱼在水里，小鸟在门里。', [['fish-big', 'under'], ['bird-small', 'in']]), ['fish-big@under']);
  assert.deepEqual(wrong('大鸟在门里，小鸟在门外。', [['bird-big', 'out'], ['bird-small', 'out']]), ['bird-big@out']);
  assert.deepEqual(wrong('三只大鸟在水上飞。', [['bird-big-fly', 'water'], ['bird-small-fly', 'water'], ['bird-big-rest', 'water']]), ['bird-small-fly@water', 'bird-big-rest@water']);
  assert.deepEqual(wrong('门外有三只鸟。', [['bird', 'out'], ['bird', 'out']]), []); // 只是少了一只，已经摆好的都没错
});

test('答错以后，说的是真正放错的那一样', () => {
  const known = new Set([...'一二三只鸟飞水鱼门里外上大小在有不了']), why = (text, l) => { const { slots, put } = U3.ui(text, known), e = lake(text).expect; return whyOff(slots, put.read(l.map(([id, at]) => ({ item: put.items.find((x) => x.id === id), at })), e), e, true); };
  assert.equal(why('一只鸟在水上飞。', [['bird-rest', 'water']]), ''); // 地方放对了，只是没选飞着的，不能说地方不对
  assert.match(why('一只鸟在水上飞。', [['bird-fly', 'out']]), /地方不对/);
  assert.match(why('小鱼在水里，小鸟在门里。', [['fish-small', 'under'], ['bird-small', 'out']]), /地方不对/);
  assert.match(why('小鱼在水里，小鸟在门里。', [['fish-small', 'under'], ['bird-big', 'in']]), /大的还是小的/);
  assert.match(why('三只大鸟在水上飞。', [['bird-big-fly', 'water'], ['bird-big-fly', 'water']]), /数一数/);
});

test('镜头推近、拉远，手机转过来，圈的大小都跟着变', () => {
  const ring = (area) => { const css = {}, z = { free: 1, at: area.at, area, b: { style: { setProperty: (k, v) => { css[k] = parseInt(v, 10); } } } }; z.fit = () => shape(st, z); z.fit(); return { z, css }; };
  for (const s of [{ box: S.lake.box, l: Object.values(S.lake.area) }, { box: { put: MORE.shop.box.near, putTall: MORE.shop.box.tall }, l: MORE.shop.room }, { box: { put: MORE.river.box.near, putTall: MORE.river.box.tall }, l: Object.values(MORE.river.area) }]) { view(1280, 800, s.box); const l = s.l.filter((a) => a?.at && a.w).map(ring), ui = { st, live: l.map((r) => r.z) }; assert.ok(l.length); let was = '';
    for (const go of [() => {}, () => { st.cur.d *= 1.4; st.move(0); st.cam.updateMatrixWorld(); }, () => view(844, 390, s.box), () => view(390, 844, s.box)]) { go(); UI.prototype.follow.call(ui); for (const { z, css } of l) { const o = outline(z.area, (v) => st.screen(v)); assert.deepEqual([css['--zw'], css['--zh']], [Math.round(o.w), Math.round(o.h)]); } const now = JSON.stringify(l.map((r) => r.css)); assert.notEqual(now, was, '镜头动了，圈没变'); was = now; } }
});

test('每种屏幕上，里和外、水上和水里的圈都不叠在一起', () => {
  for (const [w, h] of SCREENS) {
    for (const n in S) {
      const { area, box } = S[n]; view(w, h, box);
      const o = Object.fromEntries(Object.entries(area).filter(([k]) => k !== 'under' || n === 'lake').map(([k, r]) => [k, outline(r, (v) => st.screen(v))])), ks = Object.keys(o);
      for (const a of ks) for (const b of ks) if (a < b) { const p = o[a], q = o[b], away = Math.max(Math.abs(p.x - q.x) - (p.w + q.w) / 2, Math.abs(p.y - q.y) - (p.h + q.h) / 2); assert.ok(away > -8, `${n} ${w}x${h} ${a} 和 ${b} 叠了 ${Math.round(-away)}`); }
    }
  }
});

test('过河和点心铺：一张纸条里要用的几个圈，在每种屏幕上都分得开，也都够大', () => {
  const near = (n, w, h) => view(w, h, { put: MORE[n].box.near, putTall: MORE[n].box.tall }), R = MORE.river.area, sets = [['river', [R.bridge, R.boat, R.cart]], ['river', [R.near, R.far]], ['river', [R.ford, R.bridge, R.road]], ['shop', MORE.shop.room], ['yard', ['dad', 'mum', 'cat', 'dog'].map((k) => MORE.yard.area[k])], ['yard', ['big', 'small', 'tree'].map((k) => MORE.yard.area[k])], ['pond', ['river', 'bridge', 'hill', 'home'].map((k) => MORE.pond.area[k])], ['cloud', ['left', 'mid', 'right'].map((k) => MORE.cloud.area[k])], ['cloud', ['tree-front', 'tree-back', 'stone-top', 'stone-side'].map((k) => MORE.cloud.area[k])]];
  for (const [w, h] of SCREENS) for (const [n, l] of sets) {
    near(n, w, h); const o = l.map((r) => outline(r, (v) => st.screen(v)));
    o.forEach((p, i) => { assert.ok(p.w > 40 && p.h > 26, `${n} ${w}x${h} 第 ${i + 1} 个圈只有 ${Math.round(p.w)}x${Math.round(p.h)}`); o.slice(i + 1).forEach((q, j) => { const away = Math.max(Math.abs(p.x - q.x) - (p.w + q.w) / 2, Math.abs(p.y - q.y) - (p.h + q.h) / 2); assert.ok(away > -8, `${n} ${w}x${h} 第 ${i + 1} 个和第 ${i + j + 2} 个叠了 ${Math.round(-away)}`); }); });
  }
});

test('画多大就判多大：圈里面算进去了，圈外面按离边多远算', () => {
  assert.ok(gap(0, 0, 80, 20, true) < 0); assert.ok(gap(79, 0, 80, 20, true) < 0); assert.ok(gap(70, 18, 80, 20, true) > 0);
  assert.equal(Math.round(gap(0, 50, 80, 20, true)), 30); assert.ok(gap(70, 85, 80, 90, false) < 0); assert.equal(gap(0, 100, 80, 90, false), 10);
});

test('手里拿着图片时，点到台上的鸟也算往那儿放，不会把它请走', () => {
  const bird = { id: 'bird', to: ['in', 'out'] }, tap = (o) => tapOn({ held: null, sole: null, at: 'out', zone: undefined, x: false, ...o });
  assert.equal(tap({ held: bird }), 'out'); assert.equal(tap({ held: bird, zone: 'in' }), 'in'); assert.equal(tap({ held: bird, zone: 'under' }), 'out');
  assert.equal(tap({}), null); assert.equal(tap({ zone: 'out' }), null);
  assert.equal(tap({ sole: bird, zone: 'out' }), 'out'); assert.equal(tap({ sole: bird }), null); assert.equal(tap({ sole: bird, zone: 'out', x: true }), null);
});

test('打水漂的石片从小精灵手边飞出去', async () => {
  const P = Object.create(LakePlay.prototype), g = new T.Object3D(); let from = null;
  Object.assign(P, { S: S.lake, w: { add(m) { P.stone ||= m; }, remove() {} }, temp: new Set(), snd: { drum() {} }, sprite: { g }, child: {}, reach: async () => async () => {}, ripple: async () => {}, put: (a, p) => a.g?.position.copy(p), st: { wait: async () => {}, tw: async (d, f) => { f(0, 0); from ||= P.stone.position.clone(); f(1, 1); } } });
  P.home(); await P.skip(1);
  assert.ok(Math.hypot(from.x - g.position.x, from.z - g.position.z) < .4, `石片离小精灵 ${Math.hypot(from.x - g.position.x, from.z - g.position.z).toFixed(2)}`);
});
