// 纸：把一张张剪好的纸并成一个网格。颜色写在顶点上，剪口露出浅色纸芯
import * as T from './three.js';
export const V3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
export const TAU = Math.PI * 2;
export function rng(seed = 7) { let s = (Math.abs(Math.round(seed * 7919)) + 17) % 2147483647 || 1; return (a = 1, b) => { s = s * 16807 % 2147483647; const r = s / 2147483647; return b === undefined ? r * a : a + r * (b - a); }; }

// ---------- 纸纹 ----------
let grainC;
function grainCanvas() {
  if (grainC) return grainC; const N = 512, c = grainC = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'); x.fillStyle = '#f4f4f4'; x.fillRect(0, 0, N, N); const r = rng(3);
  const wrap = (f) => { for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) { x.save(); x.translate(ox, oy); f(); x.restore(); } };
  for (let i = 0; i < 9000; i++) { const v = r(214, 255) | 0; x.fillStyle = `rgba(${v},${v},${v},.42)`; x.fillRect(r(N), r(N), r(1, 3), r(1, 2.4)); }
  for (let i = 0; i < 46; i++) { const px = r(N), py = r(N), q = r(30, 90), d = r() < .5; wrap(() => { const g = x.createRadialGradient(px, py, 0, px, py, q); g.addColorStop(0, d ? 'rgba(196,190,180,.10)' : 'rgba(255,255,255,.16)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(px - q, py - q, q * 2, q * 2); }); }
  for (let i = 0; i < 420; i++) { const a = r(TAU), px = r(N), py = r(N), l = r(8, 26), w = r(.5, 1.1), k = r(.05, .22), dx = r(-5, 5); x.lineWidth = w; const dark = r() < .6; wrap(() => { x.strokeStyle = dark ? `rgba(120,108,92,${k})` : `rgba(255,255,255,${k * 2})`; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + Math.cos(a) * l * .5 + dx, py + Math.sin(a) * l * .5, px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke(); }); }
  return c;
}
export function grain(rep = .22) { const t = new T.CanvasTexture(grainCanvas()); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep, rep); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }
let pm, em; const own = {};
export const paper = () => pm || (pm = new T.MeshStandardMaterial({ vertexColors: true, roughness: .93, metalness: 0, map: grain(.24), bumpMap: grain(.24), bumpScale: .9 }));
export const glowing = () => em || (em = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, emissive: '#ffb45a', emissiveIntensity: .0, map: grain(.24) }));
export function solid(color, o = {}) { const k = color + JSON.stringify(o); return own[k] || (own[k] = new T.MeshStandardMaterial({ color, roughness: .93, map: grain(.24), ...o })); }

// ---------- 形状 ----------
export const poly = (p) => new T.Shape(p.map((q) => new T.Vector2(q[0], q[1])));
export function spline(p, n = 6) { const N = p.length, v = p.map((q) => new T.Vector2(q[0], q[1])), out = []; for (let i = 0; i < N; i++) { const a = v[(i - 1 + N) % N], b = v[i], c = v[(i + 1) % N], d = v[(i + 2) % N]; for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; out.push(new T.Vector2(.5 * (2 * b.x + (c.x - a.x) * t + (2 * a.x - 5 * b.x + 4 * c.x - d.x) * t2 + (3 * b.x - a.x - 3 * c.x + d.x) * t3), .5 * (2 * b.y + (c.y - a.y) * t + (2 * a.y - 5 * b.y + 4 * c.y - d.y) * t2 + (3 * b.y - a.y - 3 * c.y + d.y) * t3))); } } return out; }
export const smooth = (p, n) => new T.Shape(spline(p, n));
export function curve(p, n = 8) { const c = new T.SplineCurve(p.map((q) => new T.Vector2(q[0], q[1]))); return c.getPoints((p.length - 1) * n); }
export function disc(r, sx = 1, sy = 1, x = 0, y = 0, n = 26) { const s = []; for (let i = 0; i < n; i++) { const a = i / n * TAU; s.push(new T.Vector2(x + Math.cos(a) * r * sx, y + Math.sin(a) * r * sy)); } return new T.Shape(s); }
export function rrect(x, y, w, h, r = .05) { const s = [], q = (cx, cy, a) => { for (let i = 0; i <= 4; i++) { const t = a + i / 4 * Math.PI / 2; s.push(new T.Vector2(cx + Math.cos(t) * r, cy + Math.sin(t) * r)); } }; q(x + w - r, y + h - r, 0); q(x + r, y + h - r, Math.PI / 2); q(x + r, y + r, Math.PI); q(x + w - r, y + r, Math.PI * 1.5); return new T.Shape(s); }
export function arch(w, h, x = 0, y = 0) { const s = [new T.Vector2(x + w / 2, y), new T.Vector2(x + w / 2, y + h - w / 2)]; for (let i = 1; i < 12; i++) { const a = Math.PI * i / 12; s.push(new T.Vector2(x + Math.cos(a) * w / 2, y + h - w / 2 + Math.sin(a) * w / 2)); } s.push(new T.Vector2(x - w / 2, y + h - w / 2), new T.Vector2(x - w / 2, y)); return new T.Shape(s); }
export function star(r, k = .46, n = 5, rot = Math.PI / 2) { const s = []; for (let i = 0; i < n * 2; i++) { const a = rot + i * Math.PI / n, q = i % 2 ? r * k : r; s.push([Math.cos(a) * q, Math.sin(a) * q]); } return poly(s); }
export const hole = (s, ...hs) => { hs.forEach((h) => s.holes.push(new T.Path(h.getPoints(6)))); return s; };
export function band(a, b) { return new T.Shape([...a, ...[...b].reverse()]); }                      // 两条线之间的纸带
export function ring(r0, r1, a0 = 0, a1 = TAU, n = 40) { const o = [], i = []; for (let k = 0; k <= n; k++) { const a = a0 + (a1 - a0) * k / n; o.push(new T.Vector2(Math.cos(a) * r1, Math.sin(a) * r1)); i.push(new T.Vector2(Math.cos(a) * r0, Math.sin(a) * r0)); } return band(o, i); }
export function blob(rx, ry, seed = 1, n = 11, j = .16) { const r = rng(seed), p = []; for (let i = 0; i < n; i++) { const a = i / n * TAU, k = 1 - j / 2 + r(j); p.push([Math.cos(a) * rx * k, Math.sin(a) * ry * k]); } return p; }
export const scaleP = (p, k, ky = k) => p.map((q) => [q[0] * k, q[1] * ky]);
export function crinkle(p, amp, freq, seed = 1) { // 给一圈轮廓加上剪出来的小波浪
  const v = spline(p, 8), r = rng(seed), ph = r(9), out = []; let L = 0; for (let i = 0; i < v.length; i++) { const a = v[(i - 1 + v.length) % v.length], b = v[i], c = v[(i + 1) % v.length]; L += b.distanceTo(a); const nx = c.y - a.y, ny = a.x - c.x, l = Math.hypot(nx, ny) || 1, k = amp * (Math.abs(Math.sin(L * freq + ph)) - .4 + .35 * Math.sin(L * freq * .37 + ph * 2)); out.push(new T.Vector2(b.x + nx / l * k, b.y + ny / l * k)); } return new T.Shape(out);
}

// ---------- 一叠纸 ----------
const _c = new T.Color(), _d = new T.Color(), CORE = new T.Color('#fbf3e2'); const M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), P = V3(), S = V3();
export function xf(o = {}) { E.set(o.rx || 0, o.ry || 0, o.rz || 0, o.order || 'XYZ'); Q.setFromEuler(E); P.set(o.x || 0, o.y || 0, o.z || 0); const s = o.s ?? 1; S.set(o.sx ?? s, o.sy ?? s, o.sz ?? s); return new T.Matrix4().compose(P, Q, S); }
function normalMat(m) { const e = m.clone().invert().transpose().elements; return { apply(w) { const { x, y, z } = w; w.set(e[0] * x + e[4] * y + e[8] * z, e[1] * x + e[5] * y + e[9] * z, e[2] * x + e[6] * y + e[10] * z).normalize(); } }; }
// 把颜色整体提亮：中间和偏暗的颜色提得多，眼睛这种很深的点不动
const HS = {}; export function bright(c) { c.getHSL(HS, T.SRGBColorSpace); const w = Math.min(1, Math.max(0, (HS.l - .14) / .2)); return c.setHSL(HS.h, Math.min(1, HS.s * 1.2), HS.l + (1 - HS.l) * .17 * w, T.SRGBColorSpace); }
const LAYER = .0012; // 垫的这一层有多厚
export class Bag {
  constructor(base) { this.p = []; this.n = []; this.c = []; this.u = []; this.base = base || new T.Matrix4(); }
  at(o, fn) { const old = this.base; this.base = old.clone().multiply(o.isMatrix4 ? o : xf(o)); fn(this); this.base = old; return this; }
  // geo：任意几何体；col：颜色或 (x,y,z,nx,ny,nz)=>颜色；o.edge：侧面颜色；o.g：从下到上的明暗
  add(geo, col, o = {}) {
    if (geo.index) geo = geo.toNonIndexed(); const pos = geo.attributes.position, nor = geo.attributes.normal, uv = geo.attributes.uv, m = this.over(geo, this.base.clone().multiply(xf(o)), o.front), nm = normalMat(m), v = V3(), w = V3(), n = pos.count;
    let lo = 1e9, hi = -1e9; const g = o.g ?? .16; for (let i = 0; i < n; i++) { const y = o.gz ? pos.getZ(i) : pos.getY(i); if (y < lo) lo = y; if (y > hi) hi = y; }
    const sideFrom = geo.groups?.length > 1 ? geo.groups[1].start : (o.side ?? 1e9), fn = typeof col === 'function' ? col : null, base = fn ? null : bright(new T.Color(col)), edge = o.edge ? bright(new T.Color(o.edge)) : null;
    const flip = m.determinant() < 0;
    for (let i = 0; i < n; i++) {
      const j = flip ? (i % 3 === 0 ? i : i % 3 === 1 ? i + 1 : i - 1) : i;
      v.fromBufferAttribute(pos, j); w.fromBufferAttribute(nor, j);
      if (fn) bright(_c.set(fn(v.x, v.y, v.z, w))); else _c.copy(base);
      if (j >= sideFrom) { if (edge) _c.copy(edge); else _c.lerp(CORE, o.core ?? .5); }
      const t = hi > lo ? ((o.gz ? v.z : v.y) - lo) / (hi - lo) : 1; _c.multiplyScalar(1 - g + g * 1.25 * t);
      const ux = uv ? uv.getX(j) : v.x, uy = uv ? uv.getY(j) : v.y;
      v.applyMatrix4(m); nm.apply(w); this.p.push(v.x, v.y, v.z); this.n.push(w.x, w.y, w.z); this.c.push(_c.r, _c.g, _c.b); this.u.push(ux * (o.uv || 1), uy * (o.uv || 1));
    } return this;
  }
  sheet(shape, col, depth = .05, o = {}) { return this.add(new T.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 5 }), col, { ...o, front: depth }); }
  // 两张纸的正面要是正好在同一个平面上，谁在前面算不准，镜头一动就一直闪。后贴的这一张往前垫薄薄一层，永远压在先贴的上面
  over(geo, m, front) {
    if (front === undefined) return m; geo.computeBoundingBox(); const n = V3().setFromMatrixColumn(m, 2).normalize(), at = V3(0, 0, front).applyMatrix4(m), box = geo.boundingBox.clone().applyMatrix4(m), k = [n.x, n.y, n.z].map((v) => Math.round(v * 50)).join(), l = (this.faces ||= {})[k] ||= []; let d = n.dot(at), up = 0;
    for (let again = true, i = 0; again && i < 30; i++) { again = false; for (const f of l) if (Math.abs(f.d - d) < LAYER * .6 && n.dot(f.n) > .99995 && f.box.intersectsBox(box)) { const to = f.d + LAYER; up += to - d; d = to; again = true; break; } }
    l.push({ n, d, box }); return up ? new T.Matrix4().makeTranslation(n.x * up, n.y * up, n.z * up).multiply(m) : m;
  }
  flat(shape, col, depth, y, o = {}) { return this.sheet(shape, col, depth, { rx: -Math.PI / 2, y, g: 0, ...o }); }   // 平放在书页上，形状的 y 朝里
  box(w, h, d, col, o = {}) { const g = new T.BoxGeometry(w, h, d); g.translate(0, h / 2, 0); return this.add(g, col, o); }
  cone(r, h, seg, col, o = {}) { const g = new T.ConeGeometry(r, h, seg, 1, !!o.open).toNonIndexed(); g.translate(0, h / 2, 0); g.computeVertexNormals(); return this.add(g, col, o); }
  tube(r0, r1, h, seg, col, o = {}) { const g = new T.CylinderGeometry(r1, r0, h, seg, 1, !!o.open).toNonIndexed(); g.translate(0, h / 2, 0); g.computeVertexNormals(); return this.add(g, col, o); }
  rock(r, col, o = {}) { const g = new T.IcosahedronGeometry(r, 0), p = g.attributes.position, q = rng(o.seed || 1), mv = {}; for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map((a) => a.toFixed(3)).join(); mv[k] = mv[k] || q(.72, 1.16); p.setXYZ(i, p.getX(i) * mv[k], p.getY(i) * mv[k], p.getZ(i) * mv[k]); } g.computeVertexNormals(); return this.add(g, col, o); }
  get size() { return this.p.length / 3; }
  mesh(material, o = {}) {
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(this.u, 2));
    const m = new T.Mesh(g, material || paper()); m.castShadow = o.cast !== false; m.receiveShadow = o.receive !== false; this.p = this.n = this.c = this.u = this.faces = null; return m;
  }
}
export const make = (fn, material, o) => { const b = new Bag(); fn(b); return b.mesh(material, o); };
export const group = (...c) => { const g = new T.Group(); c.forEach((x) => x && g.add(x)); return g; };
