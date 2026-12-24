// 摆图的圈：门里、门外、水上、水里，画在哪里、鸟停在哪里
import test from 'node:test';
import assert from 'node:assert/strict';

// 搭舞台要用到网页，这里用一个什么都答应的假对象顶替
const page = () => new Proxy(function () {}, { get: (_, k) => k === Symbol.toPrimitive ? () => '' : k === 'then' ? undefined : page(), apply: page, construct: page, set: () => true });
Object.assign(globalThis, { location: { search: '', protocol: 'http:', hash: '' }, document: page(), matchMedia: () => ({ matches: false, addEventListener() {} }), addEventListener() {}, innerWidth: 1000, innerHeight: 700 });
const T = await import('../site/js/three.js');
const { Stage } = await import('../site/js/stage.js');
const { outline, gap } = await import('../site/js/put.js');
const S = {}; for (const n of ['lake', 'rooms', 'street']) S[n] = (await import(`../site/js/scenes/${n}.js`)).build();

test('门外的鸟都站在草地上，停着的、飞着的都不在门洞里', () => {
  const { area, seat, hover, gate } = S.lake, inside = (p, r) => Math.hypot((p.x - r.at.x) / (r.w / 2), (p.z - r.at.z) / (r.d / 2)) <= 1.001;
  for (const p of [...seat.out, ...hover.out]) assert.ok(inside(p, area.out), JSON.stringify(p));
  for (const p of [...seat.water, ...hover.water]) assert.ok(inside(p, area.water), JSON.stringify(p));
  assert.ok(area.out.at.z - area.out.d / 2 > gate.z + 2, '草地这一片没有碰到台阶');
  for (const p of seat.in) assert.ok(Math.abs(p.x - area.in.at.x) < area.in.w / 2 && Math.abs(p.y - area.in.at.y) < area.in.h / 2);
});

test('每种屏幕上，里和外、水上和水里的圈都不叠在一起', () => {
  const st = Object.create(Stage.prototype); st.cam = new T.PerspectiveCamera(24, 1, .1, 900); st.pad = { t: 210, b: 150, l: 0, r: 0 }; st.t = 0;
  for (const [w, h] of [[1280, 800], [1611, 839], [820, 1180], [390, 844], [844, 390]]) {
    globalThis.innerWidth = w; globalThis.innerHeight = h; st.pad = h < 500 ? { t: 90, b: 100, l: 0, r: 0 } : { t: 210, b: 150, l: 0, r: 0 };
    for (const n in S) {
      const { area, box } = S[n]; st.cam.aspect = w / h; st.cur = null; st.look(w / h < .8 ? box.putTall : box.put, w / h < .8 ? .38 : undefined, true); st.move(0); st.cam.updateProjectionMatrix(); st.cam.updateMatrixWorld();
      const o = Object.fromEntries(Object.entries(area).filter(([k]) => k !== 'under' || n === 'lake').map(([k, r]) => [k, outline(r, (v) => st.screen(v))])), ks = Object.keys(o);
      for (const a of ks) for (const b of ks) if (a < b) { const p = o[a], q = o[b], away = Math.max(Math.abs(p.x - q.x) - (p.w + q.w) / 2, Math.abs(p.y - q.y) - (p.h + q.h) / 2); assert.ok(away > -8, `${n} ${w}x${h} ${a} 和 ${b} 叠了 ${Math.round(-away)}`); }
    }
  }
});

test('画多大就判多大：圈里面算进去了，圈外面按离边多远算', () => {
  assert.ok(gap(0, 0, 80, 20, true) < 0); assert.ok(gap(79, 0, 80, 20, true) < 0); assert.ok(gap(70, 18, 80, 20, true) > 0);
  assert.equal(Math.round(gap(0, 50, 80, 20, true)), 30); assert.ok(gap(70, 85, 80, 90, false) < 0); assert.equal(gap(0, 100, 80, 90, false), 10);
});
