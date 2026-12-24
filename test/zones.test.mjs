// 摆图的圈：门里、门外、水上、水里，画在哪里、鸟停在哪里
import test from 'node:test';
import assert from 'node:assert/strict';

// 搭舞台要用到网页，这里用一个什么都答应的假对象顶替
const page = () => new Proxy(function () {}, { get: (_, k) => k === Symbol.toPrimitive ? () => '' : k === 'then' ? undefined : page(), apply: page, construct: page, set: () => true });
Object.assign(globalThis, { location: { search: '', protocol: 'http:', hash: '' }, document: page(), matchMedia: () => ({ matches: false, addEventListener() {} }), addEventListener() {}, innerWidth: 1000, innerHeight: 700 });
const T = await import('../site/js/three.js');
const { Stage } = await import('../site/js/stage.js');
const { outline, gap, tapOn } = await import('../site/js/put.js');
const { LakePlay } = await import('../site/js/theatre.js');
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
  for (const [w, h] of [[1280, 800], [1611, 839], [820, 1180], [390, 844], [360, 640], [844, 390], [667, 375]]) {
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
