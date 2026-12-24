// 剪纸小物件：树、山、塔、房子、云、水。b 是普通纸，w 是会透光的窗纸
import * as T from './three.js';
import { V3, TAU, rng, poly, smooth, spline, curve, disc, rrect, arch, star, hole, band, ring, blob, scaleP, crinkle } from './kit.js';

export const C = {
  page: '#efe5d0', cream: '#f4ead6', earth: ['#b8965a', '#a07d44', '#c4a468', '#8c6a38', '#ad8a4e', '#967240'], stone: ['#a59c8c', '#8d877c', '#bdb4a2', '#7a766e'],
  leaf: ['#6f9166', '#8bab6c', '#567c5f', '#a6ba79', '#4a7058', '#7f9f68'], teal: ['#4d7f80', '#5d9390', '#3d6b70', '#74a5a0'], wall: ['#dbb58a', '#e6cba4', '#c99d74', '#d2a981'], rose: ['#c08078', '#ad6a66', '#cf968a'], terra: ['#c67359', '#b0614a', '#d5886d', '#df9f86'],
  slate: ['#5b7391', '#4a617f', '#7389a6'], gold: ['#dcae54', '#c9953c', '#ecca82'], sea: ['#35626b', '#417781', '#558f93', '#73a9a8', '#98c2bd', '#cfe2da'], wood: ['#8a5f3c', '#a5774c', '#6f4a2e'], night: ['#2b4358', '#35526a', '#22384c', '#48667c'],
};
const pick = (a, r) => a[Math.floor(r(a.length)) % a.length];

// 叠出来的台地：侧面是一层层纸，顶上一张带花边的绿纸
export function plateau(b, pts, y0, y1, o = {}) {
  const n = o.n || Math.max(2, Math.round((y1 - y0) / .13)), h = (y1 - y0) / n, r = rng(o.seed || 5), side = o.side || C.earth;
  for (let i = 0; i < n; i++) { const k = 1 + (n - i) * (o.slope ?? .012) + r(-.008, .008); b.flat(crinkle(scaleP(pts, k), .035, 3.4 + r(2), i + (o.seed || 1)), pick(side, r), h * 1.02, y0 + i * h, { g: 0, core: .28 }); }
  if (o.top !== null) { b.flat(crinkle(scaleP(pts, 1.02), .07, 4.6, (o.seed || 1) + 40), o.top || C.leaf[1], .045, y1, { core: .45 }); if (o.top2) b.flat(crinkle(scaleP(pts, .9), .06, 4.1, (o.seed || 1) + 60), o.top2, .035, y1 + .045, { core: .45 }); }
  return y1 + (o.top === null ? 0 : .045) + (o.top2 ? .035 : 0);
}
export function pleat(b, r0, r1, h, n, c1, c2, o = {}) { // 折扇一样的锥面
  const p = [], q = [], R = o.in || .84; for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * TAU, a2 = (i + 1) / (n * 2) * TAU, k = i % 2 ? R : 1, k2 = i % 2 ? 1 : R; const A = [Math.cos(a) * r0 * k, 0, Math.sin(a) * r0 * k], B = [Math.cos(a2) * r0 * k2, 0, Math.sin(a2) * r0 * k2], D = [Math.cos(a) * r1 * k, h, Math.sin(a) * r1 * k], E = [Math.cos(a2) * r1 * k2, h, Math.sin(a2) * r1 * k2]; p.push(...A, ...D, ...B); if (r1 > .001) p.push(...B, ...D, ...E); else p.push(...B, ...D, ...E); q.push(i); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(p.length / 3 * 2 | 0 ? Float32Array.from({ length: p.length / 3 * 2 }, (_, i) => i % 2 ? p[(i >> 1) * 3 + 1] : p[(i >> 1) * 3] + p[(i >> 1) * 3 + 2]) : [], 2)); g.computeVertexNormals();
  let k = 0; return b.add(g, () => (Math.floor(k++ / 6) % 2 ? c1 : c2), { g: .12, ...o });
}
export function pine(b, x, y, z, h, o = {}) {
  const r = rng(o.seed || (x * 13 + z * 7 + 50 | 0)), c = o.c || C.leaf[4], c2 = o.c2 || C.leaf[2]; b.at({ x, y, z, ry: r(3) }, () => { b.tube(h * .045, h * .035, h * .22, 6, C.wood[2]); const n = o.n || 4; for (let i = 0; i < n; i++) { const k = i / n; pleat(b, h * .27 * (1 - k * .72), h * .05 * (1 - k), h * .36 * (1 - k * .32), 7, c, c2, { y: h * (.14 + k * .66), ry: i * .5 }); } });
}
export function tree(b, x, y, z, h, o = {}) { // 几层树冠前后错开
  const r = rng(o.seed || (x * 17 + z * 11 + 90 | 0)), pal = o.pal || [C.leaf[2], C.leaf[0], C.leaf[1], C.leaf[3]], tr = o.trunk || C.wood[0];
  b.at({ x, y, z, ry: r(-.25, .25) }, () => {
    const t = h * .05; b.sheet(smooth([[-t * 1.7, 0], [-t * .8, h * .2], [-t * 1.1, h * .42], [-h * .2, h * .62], [-h * .17, h * .64], [-t * .2, h * .5], [0, h * .7], [t * .9, h * .5], [h * .18, h * .66], [h * .2, h * .63], [t * 1.3, h * .4], [t, h * .2], [t * 1.9, 0]], 4), tr, .06, { z: -.03 });
    b.sheet(smooth([[-t * 1.2, 0], [-t * .6, h * .3], [0, h * .6], [t * .6, h * .3], [t * 1.2, 0]], 4), C.wood[2], .05, { ry: Math.PI / 2, x: -.02 });
    const L = [[-.2, .6, .2, .15, -.16, 0], [.21, .62, .21, .15, -.12, 0], [0, .8, .24, .17, -.05, 1], [-.13, .63, .21, .13, .07, 2], [.14, .68, .19, .12, .13, 2], [.0, .56, .16, .09, .2, 3]];
    L.forEach(([a, c, rx, ry, dz, k], i) => { const p = blob(rx * h, ry * h, i * 3 + (x * 5 | 0) + 2, 9, .2), at = { x: a * h, y: c * h, z: dz * h * .75, ry: r(-.3, .3), rx: r(-.12, .12) }; b.sheet(crinkle(p, h * .02, 34 / h, i + 1), pal[k], .035, { ...at, g: .22 }); b.at(at, () => b.sheet(crinkle(scaleP(p, .62), h * .015, 38 / h, i + 9), new T.Color(pal[k]).lerp(new T.Color('#e8e4b8'), .16), .02, { z: .035, x: -h * .01, y: h * .015, g: .18, core: .3 })); });
  });
}
export function bush(b, x, y, z, s, o = {}) { const pal = o.pal || [C.leaf[4], C.leaf[0], C.leaf[3]], r = rng(o.seed || (x * 31 + z * 5 + 70 | 0)); pal.forEach((c, i) => { const w = s * (1 - i * .24); b.sheet(crinkle([[-w * .6, 0], [-w * .5, w * .3], [-w * .2, w * .52], [w * .15, w * .5], [w * .48, w * .3], [w * .6, 0]], s * .035, 22 / s, i + 3), c, .03, { x: x + r(-.12, .12) * s, y, z: z + i * .1 * s, ry: r(-.2, .2) }); }); }
export function fern(b, x, y, z, s, c, o = {}) { // 一丛叶子，叶脉是压出来的
  const r = rng(o.seed || (x * 23 + z * 19 + 33 | 0)), n = o.n || 6; for (let i = 0; i < n; i++) { const a = (i / (n - 1) - .5) * 1.9, l = s * (1 - Math.abs(a) * .22) * r(.85, 1.1), w = s * .1; b.at({ x, y, z: z + r(-.06, .06), rz: -a, rx: -r(.05, .4), ry: r(-.3, .3) }, () => { b.sheet(smooth([[0, 0], [-w, l * .4], [-w * .6, l * .78], [0, l], [w * .6, l * .78], [w, l * .4]], 4), typeof c === 'string' ? c : c[i % c.length], .018); b.sheet(rrect(-w * .07, l * .06, w * .14, l * .8, .003), '#e9e2be', .008, { z: .018, core: 0 }); }); }
}
export function coral(b, x, y, z, s, c) { for (let i = 0; i < 5; i++) { const a = (i - 2) * .36, l = s * (1 - Math.abs(i - 2) * .14); b.at({ x, y, z: z + (i % 2) * .04, rz: -a }, () => { b.sheet(rrect(-s * .03, 0, s * .06, l * .8, .01), c, .02); [0, 1, 2].forEach((k) => b.sheet(disc(s * .075, 1, 1, 0, 0, 10), c, .025, { y: l * (.45 + k * .2), x: (k - 1) * s * .05, core: .6 })); }); } }
export function flower(b, x, y, z, s, c, o = {}) { b.sheet(rrect(-s * .04, 0, s * .08, s, .01), C.leaf[2], .02, { x, y, z }); const p = star(s * .34, .55, o.n || 6); b.sheet(p, c, .02, { x, y: y + s, z: z + .03, rx: -.35 }); b.sheet(disc(s * .11, 1, 1, 0, 0, 10), C.gold[0], .025, { x, y: y + s, z: z + .055, rx: -.35 }); }
export function rock(b, x, y, z, s, o = {}) { const r = rng(o.seed || (x * 41 + z * 3 + 60 | 0)); b.rock(s, pick(o.pal || C.stone, r), { x, y: y + s * .35, z, sy: o.sy || .8, ry: r(3), seed: 1 + r(90) | 0, g: .3 }); }
export function cloud(b, x, y, z, w, o = {}) { const c = o.c || ['#e9e1d0', '#f5efe1', '#fffaf0'], r = rng(o.seed || (x * 7 + y * 3 + 40 | 0)); [1, .78, .52].forEach((k, i) => { const W = w * k; b.sheet(spl([[-W * .5, 0], [-W * .46, W * .13], [-W * .3, W * .15], [-W * .22, W * .29], [-W * .02, W * .33], [W * .14, W * .24], [W * .3, W * .23], [W * .4, W * .11], [W * .5, W * .06], [W * .46, 0], [0, -W * .03]]), c[i], .035, { x: x + r(-.08, .08) * w, y: y - i * .01 * w, z: z + i * .09, g: .1 }); }); }
const spl = (p) => smooth(p, 5);

// ---------- 塔和房子 ----------
export function win(w, x, y, z, ww, h, o = {}) { w.sheet(arch(ww, h, 0, 0), '#ffd58a', .012, { x, y, z, ry: o.ry || 0, g: .1, core: 0 }); }
export function winFrame(b, x, y, z, ww, h, c, o = {}) { const t = ww * .16; b.at({ x, y, z, ry: o.ry || 0 }, () => { b.sheet(hole(arch(ww + t * 2, h + t * 1.6, 0, -t * .6), arch(ww, h, 0, 0)), c, .03, { g: 0 }); b.sheet(rrect(-t * .18, 0, t * .36, h, .003), c, .024, { g: 0 }); b.sheet(rrect(-ww / 2, h * .45, ww, t * .36, .003), c, .024, { g: 0 }); }); }
export function roofCone(b, r, h, y, c1, c2, o = {}) { // 一圈圈叠起来的瓦
  const n = o.n || 5; for (let i = 0; i < n; i++) { const k = i / n, k2 = Math.min(1, (i + 1.35) / n); pleat(b, r * (1 - k) + .015, r * (1 - k2), h * (k2 - k), o.seg || 8, i % 2 ? c1 : c2, i % 2 ? c2 : c1, { y: y + h * k, x: o.x || 0, z: o.z || 0, ry: i * .19, in: .93 }); }
  b.tube(.012, .008, h * .3, 5, C.gold[1], { y: y + h * .97, x: o.x || 0, z: o.z || 0 }); if (o.flag) b.sheet(smooth([[0, 0], [.2, .03], [.4, -.02], [.32, .07], [.4, .15], [.2, .2], [0, .17]], 4), o.flag, .012, { x: o.x || 0, y: y + h * 1.07, z: (o.z || 0) - .006 });
}
export function tower(b, w, x, y, z, r, h, o = {}) {
  const wall = o.wall || C.wall[0], seg = 12; b.at({ x, y, z }, () => {
    const g = new T.CylinderGeometry(r * .96, r * 1.06, h, seg, Math.max(3, h / .22 | 0)).toNonIndexed(); g.translate(0, h / 2, 0); g.computeVertexNormals(); const q = rng(x * 9 + 7 | 0), A = new T.Color(wall), B = new T.Color(C.wall[2]); let i = 0, cc = A; b.add(g, () => { if (i++ % 6 === 0) cc = q() < .2 ? B.clone().lerp(A, .5) : A; return cc; }, { g: .2 });
    b.tube(r * 1.08, r * 1.24, r * .3, seg, C.wall[1], { y: h - r * .1 }); for (let k = 0; k < seg; k += 1) if (k % 2) b.box(r * .36, r * .3, r * .16, C.wall[1], { x: Math.cos(k / seg * TAU) * r * 1.13, z: Math.sin(k / seg * TAU) * r * 1.13, y: h + r * .2, ry: -k / seg * TAU + Math.PI / 2, g: .05 });
    roofCone(b, r * 1.18, o.rh || r * 3.4, h + r * .28, ...(o.roof || [C.teal[1], C.teal[0]]), { flag: o.flag, n: o.rn || 5 });
    (o.win || [[0, .55]]).forEach(([a, k, s = 1]) => { const ww = r * .42 * s, hh = r * .8 * s; b.at({ ry: a }, () => { winFrame(b, 0, h * k, r * 1.0 + .015, ww, hh, C.cream); if (w) { const old = w.base; w.base = b.base; win(w, 0, h * k, r * 1.0 + .01, ww, hh); w.base = old; } }); });
  });
}
export function house(b, w, x, y, z, W, H, D, o = {}) { // 山墙朝前的小房子
  const wall = o.wall || C.wall[1], rh = o.rh || W * .62, roof = o.roof || C.terra; b.at({ x, y, z, ry: o.ry || 0 }, () => {
    const gable = () => poly([[-W / 2, 0], [W / 2, 0], [W / 2, H], [0, H + rh], [-W / 2, H]]); b.sheet(o.cut ? hole(gable(), ...o.cut) : gable(), wall, .05, { z: D / 2 - .05, g: .2 }); b.sheet(gable(), wall, .05, { z: -D / 2 }); [-1, 1].forEach((s) => b.box(.05, H, D - .02, C.wall[2], { x: s * (W / 2 - .031) })); // 侧墙往里收一点，不和前后的山墙贴在一个面上
    const L = Math.hypot(W / 2, rh), a = Math.atan2(rh, W / 2), ov = W * .13, n = o.rows || 5; [-1, 1].forEach((s) => b.at({ y: H + rh + .02, rz: s > 0 ? -a : a - Math.PI, sy: s > 0 ? 1 : -1 }, () => { for (let i = 0; i < n; i++) { const p = [], q = (L + ov) / n, x0 = i * q - (i ? q * .28 : 0), x1 = (i + 1) * q, m = 6, zz = D + W * .2 + i % 2 * .008; p.push([x0, -zz / 2], [x0, zz / 2]); for (let k = m; k >= 0; k--) { p.push([x1, zz * (k / m - .5)]); if (k) p.push([x1 + q * .16, zz * ((k - .5) / m - .5)]); } b.sheet(poly(p), roof[i % 2 ? 0 : 2 % roof.length], .022, { rx: Math.PI / 2, y: .02 + (n - i) * .012, g: .06, core: .35 }); } }));
    if (o.chimney) { b.box(W * .13, W * .5, W * .13, C.terra[1], { x: W * .24, y: H + rh * .35, z: -D * .12 }); b.box(W * .18, W * .06, W * .18, C.cream, { x: W * .24, y: H + rh * .35 + W * .5, z: -D * .12 }); }
    (o.win || []).forEach(([wx, wy, ww, hh]) => { winFrame(b, wx, wy, D / 2 + .002, ww, hh, C.cream); if (w) { const old = w.base; w.base = b.base; win(w, wx, wy, D / 2 + .001, ww, hh); w.base = old; } });
    if (o.door) { const [dx, dw, dh, dc] = o.door; b.sheet(arch(dw * 1.24, dh * 1.1, dx, 0), C.cream, .02, { z: D / 2 }); b.sheet(arch(dw, dh, dx, 0), dc || C.teal[0], .02, { z: D / 2 + .02 }); }
  });
}
export function mountain(b, x, y, z, w, h, o = {}) { // 折纸山，山尖留白
  const r = rng(o.seed || 8), n = o.n || 9, rows = 4, P = [], cx = r(-.1, .1); for (let j = 0; j <= rows; j++) { const k = j / rows, row = []; for (let i = 0; i < n; i++) { const a = i / n * TAU, q = (1 - k) * (i % 2 ? .82 : 1.04) * r(.86, 1.08); row.push(V3(Math.cos(a) * w / 2 * q + cx * k * w, h * Math.pow(k, 1.12) * (j === rows ? 1 : r(.9, 1.06)), Math.sin(a) * w / 2 * q * (o.flat || .7))); } P.push(row); }
  const p = []; for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) { const a = P[j][i], c = P[j][(i + 1) % n], d = P[j + 1][i], e = P[j + 1][(i + 1) % n]; if (j === rows - 1) p.push(a, P[rows][0], c); else p.push(a, d, c, c, d, e); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p.flatMap((v) => [v.x, v.y, v.z]), 3)); g.setAttribute('uv', new T.Float32BufferAttribute(p.flatMap((v) => [v.x + v.z, v.y]), 2)); g.computeVertexNormals(); const pal = o.pal || ['#7f9a94', '#698883', '#93aca4'], cap = o.cap ?? .66; let i = 0, cc; b.add(g, (X, Y) => { if (i++ % 3 === 0) cc = pick(pal, r); return Y > h * cap ? '#f6f1e6' : cc; }, { x, y, z, g: .12 });
}
export function stairs(b, x, y, z, n, w, rise, run, o = {}) { b.at({ x, y, z, ry: o.ry || 0 }, () => { for (let i = 0; i < n; i++) b.box(w * (1 + (n - i) * .02), rise * (n - i), run * 1.0, i % 2 ? '#e3d0a8' : '#d8c296', { z: i * run, g: .1 }); }); }
export function fence(b, x0, z0, x1, z1, y, o = {}) { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(2, Math.round(L / .24)), a = -Math.atan2(z1 - z0, x1 - x0), h = o.h || .42, c = o.c || C.cream; b.at({ x: x0, y, z: z0, ry: a }, () => { for (let i = 0; i <= n; i++) b.sheet(poly([[-.045, 0], [.045, 0], [.045, h * .84], [0, h], [-.045, h * .84]]), c, .03, { x: i * L / n }); [.3, .64].forEach((k) => b.sheet(rrect(-.04, h * k, L + .08, .05, .01), c, .02, { z: -.02 })); }); }
export function hang(b, x, yTop, z, len, r, o = {}) { b.sheet(rrect(-.006, -len, .012, len, .002), '#d9c9a4', .006, { x, y: yTop, z, core: 0 }); if (o.fn) return o.fn(x, yTop - len, z); b.sheet(star(r, o.k || .42, o.n || 5), o.c || C.gold[0], .03, { x, y: yTop - len - r * .6, z: z - .012 }); b.sheet(star(r * .55, o.k || .42, o.n || 5), o.c2 || C.gold[2], .016, { x, y: yTop - len - r * .6, z: z + .018 }); }
// 水：一层一层的波纹纸
export function water(b, pts, y, o = {}) { const pal = o.pal || C.sea, n = o.n || 6; for (let i = 0; i < n; i++) { const k = 1 - i * (o.step || .13); const s = i * 3 + (o.seed || 2), a = .05 + i * .012, f = 2.6 + i * .5, at = { x: (o.dx || 0) * i, z: (o.dz || 0) * i }, c = pal[Math.min(pal.length - 2, (i % 2 ? i - 1 : i + 1) % 4 + (o.from || 0))]; b.flat(crinkle(scaleP(pts, k), a, f, s), '#dfeae0', .022, y + i * .034, { ...at, core: 0 }); b.flat(crinkle(scaleP(pts, k * .985, k * .94), a, f, s), c, .022, y + i * .034 + .008, { ...at, core: .1 }); } }
export function wave(b, x, y, z, w, h, c, o = {}) { // 立着的一排浪，浪尖压白边
  const n = Math.round(w / (h * 1.5)), up = [], r = rng(o.seed || 4); for (let i = 0; i <= n * 8; i++) { const t = i / 8, f = t % 1; up.push(new T.Vector2(-w / 2 + t * w / n, h * (.42 + .5 * Math.pow(Math.sin(f * Math.PI), 1.5) * (f < .5 ? 1 : .86) + .05 * Math.sin(t * 1.7 + r(1))))); }
  const lo = up.map((p) => new T.Vector2(p.x, p.y - h * .1)), dn = up.map((p) => new T.Vector2(p.x, 0)); b.sheet(band(up, dn), c, .035, { x, y, z, g: .24, ry: o.ry || 0 }); b.sheet(band(up, lo), '#eaf1ea', .012, { x, y, z: z + .036, g: 0, core: 0, ry: o.ry || 0 }); [.3, .52].forEach((k) => b.sheet(band(up.map((p) => new T.Vector2(p.x, p.y - h * k)), up.map((p) => new T.Vector2(p.x, p.y - h * k - h * .035))), new T.Color(c).lerp(new T.Color('#fff'), .28), .01, { x, y, z: z + .036, g: 0, core: 0, ry: o.ry || 0 }));
}
export function bridge(b, x0, x1, y, z, w, rise, c, o = {}) { const n = 12, L = x1 - x0, top = [], bot = []; for (let i = 0; i <= n; i++) { const t = i / n, h = Math.sin(t * Math.PI) * rise; top.push(new T.Vector2(t * L, h + .16)); bot.push(new T.Vector2(t * L, Math.max(-.12, h * 1.0 - .06 - (Math.abs(t - .5) > .4 ? .3 : 0)))); } [[-w / 2, 0], [w / 2 - .06, 1]].forEach(([dz]) => b.sheet(band(top.map((p) => new T.Vector2(p.x, p.y + .14)), bot), c, .06, { x: x0, y, z: z + dz })); for (let i = 0; i < n; i++) { const a = top[i], d = top[i + 1], l = a.distanceTo(d); b.box(l * 1.02, .03, w - .04, '#dfc79a', { x: x0 + (a.x + d.x) / 2, y: y + (a.y + d.y) / 2 - .06, z, rz: Math.atan2(d.y - a.y, d.x - a.x), g: 0 }); } }
