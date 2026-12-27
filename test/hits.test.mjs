// 点得准：台上看得见的东西，看得见哪里就点得到哪里；猫和狗的手，不看颜色也分得出来
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const page = () => new Proxy(function () {}, { get: (_, k) => k === Symbol.toPrimitive ? () => '' : k === 'then' ? undefined : page(), apply: page, construct: page, set: () => true });
Object.assign(globalThis, { location: { search: '', protocol: 'http:', hash: '' }, document: page(), matchMedia: () => ({ matches: false, addEventListener() {} }), addEventListener() {}, innerWidth: 1000, innerHeight: 700 });
const T = await import('../site/js/three.js');
const { V3 } = await import('../site/js/kit.js');
const { Stage } = await import('../site/js/stage.js');
const { cover, apart } = await import('../site/js/cover.js');
const { palm } = await import('../site/js/actors.js');
const { POP, popUp, limbs, PART_K } = await import('../site/js/games4.js');
const { Puppet } = await import('../site/js/theatre2.js');

const st = Object.create(Stage.prototype); st.cam = new T.PerspectiveCamera(24, 1, .1, 900); st.t = 0;
const SCREENS = [[1733, 989], [1280, 800], [820, 1180], [390, 844], [320, 568], [844, 390], [568, 320]];
const view = (w, h, box, el) => { globalThis.innerWidth = w; globalThis.innerHeight = h; st.pad = h < 500 ? { t: 60, b: 40, l: 0, r: 0 } : { t: 210, b: 60, l: 0, r: 0 }; st.cam.aspect = w / h; st.cur = null; st.look(box, el, true); st.move(0); st.cam.updateProjectionMatrix(); st.cam.updateMatrixWorld(); };
// 画出来的每一个点落在屏幕的哪里
const dots = (o) => { const l = []; o.updateWorldMatrix(true, true); const walk = (m) => { if (!m.visible) return; if (m.isMesh) { const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) l.push(st.screen(V3().fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld))); } m.children.forEach(walk); }; walk(o); return l; };
const inside = (r, s, e = 1) => s.x >= r.l - e && s.x <= r.r + e && s.y >= r.t - e && s.y <= r.b + e;

test('击掌：木栏上面露出来的手和脑袋，每一处都在按钮里，按钮也不会大出去一圈', () => {
  const G = 0, XS = (w) => w < 560 ? [-1.45, .15, 1.75] : [-2.1, -.65, .8, 2.25];
  for (const [w, h] of SCREENS) { const xs = XS(w); view(w, h, [xs[0] - 1, xs.at(-1) + 1, .5, 3.6, 1.6, 2.6]);
    for (const [kind, n] of [['palm', 'cat'], ['palm', 'dog'], ['palm', 'child'], ['palm', 'sprite'], ['head', 'cat'], ['head', 'dog']]) for (const x of xs) for (const a of [.6, 1]) for (const tilt of [-.1, .1]) {
      const g = popUp(kind, n), { up, low } = POP[kind], edge = V3(x, G + POP.edge, POP.z + .45), name = `${kind}-${n} ${w}x${h}`; g.position.set(x, G + low + (up - low) * a, POP.z); g.rotation.z = tilt;
      const r = cover(st, g, { edge }), low2 = st.screen(edge).y, see = dots(g).filter((s) => s.y <= low2); assert.ok(r, name); for (const s of see) assert.ok(inside(r, s), `${name}：有一处点不到`);
      const xs2 = see.map((s) => s.x), top = Math.min(...see.map((s) => s.y)); assert.ok(r.r - r.l <= Math.max(60, Math.max(...xs2) - Math.min(...xs2) + 18) && r.b - r.t <= Math.max(60, low2 - top + 18), `${name}：按钮比画的大出去太多`);
    } }
});

test('击掌：猫和狗探出头来，整张脸都在木栏上面', () => {
  for (const [w, h] of SCREENS) { view(w, h, [-3.1, 3.25, .5, 3.6, 1.6, 2.6]); const top = st.screen(V3(0, 1.5, POP.z + .45)).y; // 木板的尖
    for (const n of ['cat', 'dog']) { const g = popUp('head', n); g.position.set(0, POP.head.up, POP.z); g.updateWorldMatrix(true, true); const mouth = st.screen(g.localToWorld(V3(0, .52, .1))).y; assert.ok(mouth < top, `${n} ${w}x${h}`); } }
});

test('动起来的东西，按钮跟着变：翅膀抬起来，按钮就高一些；藏起来了就没有按钮', async () => {
  const { bird } = await import('../site/js/actors.js'); view(1280, 800, [-3, 3, 0, 4, -1, 1]); const b = bird(0, true); b.flying = true; const hs = [];
  for (let i = 0; i < 24; i++) { b.tick(.03); const r = cover(st, b.g); dots(b.g).forEach((s) => assert.ok(inside(r, s, 1.5), '翅膀在按钮外面')); hs.push(r.b - r.t); } assert.ok(Math.max(...hs) - Math.min(...hs) > 10);
  b.g.visible = false; assert.equal(cover(st, b.g), null);
});

test('挨得近的两个，从中间分开，不会点了这个算那个', () => {
  const box = (x, y, w = 20) => ({ l: x - 30, r: x + 30, t: y - 30, b: y + 30, see: [x - w / 2, y - 15, x + w / 2, y + 15] });
  const [a, c, d] = apart([box(100, 100), box(133, 104), box(300, 100)]); assert.ok(a.r <= c.l && a.r > 110 && c.l < 123); assert.deepEqual([d.l, d.r], [270, 330]); const [u, v] = apart([box(100, 150), box(104, 112)]); assert.ok(v.b <= u.t && v.b >= 127 && u.t <= 135);
});

test('木偶跳舞：点到眼睛就算眼睛，点到嘴就算嘴，很小的屏幕也一样', () => {
  for (const [w, h] of SCREENS) { view(w, h, [-2.9, 3.5, .3, 4.95, 1.6, 2.6]); const pu = new Puppet(1); ['head', 'eye', 'ear', 'hand'].forEach((k) => pu.put(k, 'big')); pu.g.scale.setScalar(1.55); pu.g.position.set(.3, 2.05, 2.2);
    const cs = [...'头眼耳手口'], L = limbs(pu, cs).map((o) => ({ ...o, r: cover(st, o.of, o) })); new Set(L.map((o) => o.over)).forEach((k) => apart(L.filter((o) => o.over === k).map((o) => o.r))); const [l, r, m] = L.filter((o) => o.over === '脸').map((o) => o.r), eyes = dots(pu.on.eye), mouth = dots(pu.mouth); eyes.forEach((s) => { assert.ok(!inside(m, s, -.5), `${w}x${h}：眼睛被嘴盖住了`); assert.ok(inside(l, s) || inside(r, s)); }); mouth.forEach((s) => assert.ok(inside(m, s) && !inside(l, s, -.5) && !inside(r, s, -.5), `${w}x${h}：嘴有一处点不到`));
    // 画出来的虚线圆圈：里面任何一点都算圈自己的字，圈和圈不碰，也不盖住旁边的东西
    const d = pu.ring(st) / 2 + 2, at = cs.map((c) => st.screen(pu.spot(PART_K[c]))), under = (s) => L.filter((o) => { const x = (s.x - (o.r.l + o.r.r) / 2) / (o.r.r - o.r.l) * 2, y = (s.y - (o.r.t + o.r.b) / 2) / (o.r.b - o.r.t) * 2; return o.cls.includes('round') ? Math.hypot(x, y) <= 1 : Math.max(Math.abs(x), Math.abs(y)) <= 1; }).at(-1)?.c; assert.ok(d >= 11, `${w}x${h}：圆圈只有 ${d * 2}`);
    cs.forEach((c, i) => { at.forEach((q, j) => { if (j > i) assert.ok(Math.hypot(q.x - at[i].x, q.y - at[i].y) > d * 2, `${w}x${h}：${c}和${cs[j]}的圆圈碰到了`); }); for (let k = 0; k < 24; k++) for (const e of [0, .5, 1]) { const s = { x: at[i].x + Math.cos(k * Math.PI / 12) * d * e, y: at[i].y + Math.sin(k * Math.PI / 12) * d * e }, u = under(s); assert.ok(u === c || c === '口' && u === '头', `${w}x${h}：${c}的圆圈里有一处是${u}`); } }); }
});

test('要孩子去点的画，按钮的大小都照着画量，不写死', () => {
  // 这几个不用量：窗纸点了只是响一声，半块门牌就画在按钮里，头像自己就是按钮，石板自己有四块，圆圈只是指个地方（整只耳朵、整个头另外量过），飞机、月亮想的样子就画在按钮里，赛跑时点的是左右两大片
  const FREE = ['shade', 'halfm', 'seat', 'slabs', 'part', 'plane', 'bub', 'lanec'], dir = new URL('../site/js/', import.meta.url), bad = [], css = readFileSync(new URL('../site/style.css', import.meta.url), 'utf8');
  for (const f of readdirSync(dir).filter((x) => /^(games\d*|flight)\.js$/.test(x))) { const s = readFileSync(new URL(f, dir), 'utf8');
    for (let i = s.indexOf('ui.tag({'); i >= 0; i = s.indexOf('ui.tag({', i + 8)) { let j = i + 7, d = 0; do { if ('({['.includes(s[j])) d++; if (')}]'.includes(s[j])) d--; j++; } while (d); const t = s.slice(i, j), cls = t.match(/cls: '([^']+)/)?.[1] || '', first = cls.split(' ');
      if (!/\bon:/.test(t) || first.some((c) => FREE.includes(c))) continue; const letter = /html: `<b/.test(t); const scaled = first.some((c) => new RegExp(`\\.tag\\.${c}\\{width:calc\\(var\\(--px\\)`).test(css)); /* 跟着画面一起变大变小 */ if (!letter && !scaled && !/\bof:/.test(t)) bad.push(`${f} ${cls}`);
      if (/\bof:/.test(t)) for (const c of first.filter((x) => x !== 'dewh')) for (const m of css.matchAll(new RegExp(`\\.tag\\.(?:dewh\\.)?${c}\\{([^}]*)\\}`, 'g'))) if (/(^|;)(width|height):/.test(m[1])) bad.push(`style.css .${c} 又写死了大小`); } }
  assert.deepEqual(bad, []);
});

// 只看剪影：把画面涂成一个颜色，数一数两只手有多少地方对不上
const shape = (o, N = 90) => { const g = new Uint8Array(N * N), m = o.isMesh ? o : o.children[0], p = m.geometry.attributes.position, ix = m.geometry.index, at = (i) => { const k = ix ? ix.getX(i) : i; return [(p.getX(k) + .45) / .9 * N, (p.getY(k) + .25) / .9 * N]; }, n = ix ? ix.count : p.count;
  for (let i = 0; i < n; i += 3) { const [a, b, c] = [at(i), at(i + 1), at(i + 2)], ar = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); if (Math.abs(ar) < 1e-6) continue; for (let y = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))); y < Math.min(N, Math.max(a[1], b[1], c[1])); y++) for (let x = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))); x < Math.min(N, Math.max(a[0], b[0], c[0])); x++) { const q = [x + .5, y + .5], e = (u, v) => ((v[0] - u[0]) * (q[1] - u[1]) - (v[1] - u[1]) * (q[0] - u[0])) / ar; if (e(a, b) >= 0 && e(b, c) >= 0 && e(c, a) >= 0) g[y * N + x] = 1; } } return g; };
test('猫和狗的手，涂成一个颜色也不一样：轮廓至少差出两成', () => {
  const a = shape(palm('cat')), b = shape(palm('dog')); let both = 0, any = 0; a.forEach((v, i) => { any += v | b[i]; both += v & b[i]; }); assert.ok(any > 500); assert.ok(1 - both / any > .2, `只差 ${(100 - both / any * 100).toFixed(0)}%`);
});
