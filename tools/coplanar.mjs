// 找会闪的地方：两张颜色不同的纸，朝着同一面、又正好贴在同一个平面上，谁在前谁在后算不准，镜头一动就抢着显示。
// 用法：tap(Bag) 记住每张纸从哪儿开始 → soup(根节点) 把纸拆成三角形 → clashes(三角形) 列出叠在一起的每一对
export function tap(Bag, trace) {
  if (Bag.prototype.tapped) return; const { add, mesh } = Bag.prototype; Bag.prototype.tapped = true;
  Bag.prototype.add = function (...a) { (this.parts ||= []).push([this.p.length / 3, trace ? new Error().stack.split('\n').slice(2, 9).map((l) => l.match(/([\w-]+\.js):(\d+):(\d+)/)).filter((m) => m && m[1] !== 'kit.js').map((m) => m.slice(1).join(':')).slice(0, 3).join(' < ') : 0]); return add.apply(this, a); };
  Bag.prototype.mesh = function (...a) { const parts = this.parts || []; this.parts = []; const m = mesh.apply(this, a); m.userData.parts = parts; return m; };
}
let uid = 0;
export function soup(root) {
  const out = []; root.updateWorldMatrix(true, true);
  root.traverseVisible((o) => {
    if (!o.isMesh || o.material.transparent || o.material.visible === false) return; const g = o.geometry, p = g.attributes.position, c = g.attributes.color, ix = g.index, e = o.matrixWorld.elements, parts = o.userData.parts, id = o.userData.cid ||= ++uid, mc = o.material.color, flip = o.matrixWorld.determinant() < 0; let k = -1;
    const N = ix ? ix.count : p.count, V = (i) => { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); return [e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]]; };
    for (let i = 0; i + 2 < N; i += 3) {
      while (parts && k + 1 < parts.length && parts[k + 1][0] <= i) k++;
      const q = [0, 1, 2].map((j) => ix ? ix.getX(i + j) : i + j), a = V(q[0]), b = V(q[flip ? 2 : 1]), d = V(q[flip ? 1 : 2]), u = sub(b, a), v = sub(d, a), n = cross(u, v), l = Math.hypot(...n); if (l < 1e-7) continue; n[0] /= l; n[1] /= l; n[2] /= l;
      const col = [0, 0, 0]; if (c) for (const j of q) { col[0] += c.getX(j) / 3; col[1] += c.getY(j) / 3; col[2] += c.getZ(j) / 3; } else { col[0] = mc?.r ?? 1; col[1] = mc?.g ?? 1; col[2] = mc?.b ?? 1; }
      out.push({ a, b, c: d, n, w: n[0] * a[0] + n[1] * a[1] + n[2] * a[2], col, part: id + ':' + k, obj: o, k });
    }
  }); return out;
}
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
// 两个三角形在 a 的平面上重叠的那一块
function overlap(s, t) {
  const n = s.n, ax = Math.abs(n[0]) > .7 ? [0, 1, 0] : [1, 0, 0], u = cross(ax, n), l = Math.hypot(...u); u[0] /= l; u[1] /= l; u[2] /= l; const v = cross(n, u), P = (p) => [dot(p, u), dot(p, v)]; let poly = [P(t.a), P(t.b), P(t.c)]; const S = [P(s.a), P(s.b), P(s.c)];
  for (let i = 0; i < 3 && poly.length; i++) { const p = S[i], q = S[(i + 1) % 3], ex = q[0] - p[0], ey = q[1] - p[1], sd = (r) => ex * (r[1] - p[1]) - ey * (r[0] - p[0]), o = []; for (let k = 0; k < poly.length; k++) { const a = poly[k], b = poly[(k + 1) % poly.length], da = sd(a), db = sd(b); if (da >= 0) o.push(a); if ((da > 0 && db < 0) || (da < 0 && db > 0)) { const m = da / (da - db); o.push([a[0] + (b[0] - a[0]) * m, a[1] + (b[1] - a[1]) * m]); } } poly = o; }
  if (poly.length < 3) return null; let area = 0, cx = 0, cy = 0; for (let k = 0; k < poly.length; k++) { const a = poly[k], b = poly[(k + 1) % poly.length], w = a[0] * b[1] - a[1] * b[0]; area += w / 2; cx += a[0] / poly.length; cy += a[1] / poly.length; } if (Math.abs(area) < 1e-7) return null;
  const at = (q) => [0, 1, 2].map((i) => n[i] * s.w + u[i] * q[0] + v[i] * q[1]), gap = Math.max(...poly.map((q) => Math.abs((t.w - dot(t.n, at(q))) / dot(t.n, n)))); return { area: Math.abs(area), gap, at: at([cx, cy]) };
}
// eps：前后差不到这么多就算贴在一起；tint：颜色差不到这么多就看不出闪；see(点, 法线)：这个地方看不看得见
export function clashes(tris, { eps = .0012, tint = .025, min = .0008, see, cell = .4 } = {}) {
  const box = new Map(), key = (...a) => a.join(), found = new Map(), done = new Set(); let id = 0;
  for (const t of tris) { if (see && !see(t.a, t.n)) continue; t.id = id++; const lo = [0, 1, 2].map((i) => Math.floor((Math.min(t.a[i], t.b[i], t.c[i]) - eps) / cell)), hi = [0, 1, 2].map((i) => Math.floor((Math.max(t.a[i], t.b[i], t.c[i]) + eps) / cell)), nk = new Set([-1, 1].flatMap((s) => [-1, 1].flatMap((r) => [-1, 1].map((q) => key(Math.round((t.n[0] + s * .004) * 12), Math.round((t.n[1] + r * .004) * 12), Math.round((t.n[2] + q * .004) * 12)))))); if ((hi[0] - lo[0] + 1) * (hi[1] - lo[1] + 1) * (hi[2] - lo[2] + 1) > 4000) continue; for (let x = lo[0]; x <= hi[0]; x++) for (let y = lo[1]; y <= hi[1]; y++) for (let z = lo[2]; z <= hi[2]; z++) for (const n of nk) { const k = key(x, y, z, n), l = box.get(k); l ? l.push(t) : box.set(k, [t]); } }
  for (const l of box.values()) for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) {
    const s = l[i], t = l[j]; if (s.part === t.part || dot(s.n, t.n) < .999) continue; const d = dot(s.n, t.a) - s.w; if (Math.abs(d) > .08) continue; if (Math.abs(s.col[0] - t.col[0]) + Math.abs(s.col[1] - t.col[1]) + Math.abs(s.col[2] - t.col[2]) < tint) continue;
    const k = s.id < t.id ? s.id * 1e7 + t.id : t.id * 1e7 + s.id; if (done.has(k)) continue; done.add(k); const o = overlap(s, t); if (!o || o.gap > eps || (see && !see(o.at, s.n, true))) continue;
    const pk = s.part < t.part ? s.part + '|' + t.part : t.part + '|' + s.part, f = found.get(pk); if (f) { f.area += o.area; if (o.area > f.big) { f.big = o.area; f.at = o.at; } } else found.set(pk, { area: o.area, big: o.area, at: o.at, gap: o.gap, n: s.n, s, t });
  }
  return [...found.values()].filter((f) => f.area > min).sort((a, b) => b.area - a.area);
}
// 从镜头那边看过去，这个点前面有没有别的纸挡着
export function viewer(tris, eyes) {
  const G = .5, grid = new Map(); for (const t of tris) { const lo = [0, 1, 2].map((i) => Math.floor(Math.min(t.a[i], t.b[i], t.c[i]) / G)), hi = [0, 1, 2].map((i) => Math.floor(Math.max(t.a[i], t.b[i], t.c[i]) / G)); if ((hi[0] - lo[0] + 1) * (hi[1] - lo[1] + 1) * (hi[2] - lo[2] + 1) > 4000) continue; for (let x = lo[0]; x <= hi[0]; x++) for (let y = lo[1]; y <= hi[1]; y++) for (let z = lo[2]; z <= hi[2]; z++) { const k = x + ',' + y + ',' + z, l = grid.get(k); l ? l.push(t) : grid.set(k, [t]); } }
  const hit = (t, o, d) => { const dn = dot(d, t.n); if (dn > -1e-6) return Infinity; const s = (t.w - dot(o, t.n)) / dn; if (s < .02) return Infinity; const p = [0, 1, 2].map((i) => o[i] + d[i] * s); for (const [a, b] of [[t.a, t.b], [t.b, t.c], [t.c, t.a]]) if (dot(cross(sub(b, a), sub(p, a)), t.n) < -1e-9) return Infinity; return s; };
  return (p, n, deep) => eyes.some((e) => { const v = sub(e, p), L = Math.hypot(...v), d = v.map((q) => q / L); if (dot(n, d) < .03) return false; if (!deep) return true;
    const o = p.map((q, i) => q + n[i] * .004), back = d.map((q) => -q); const seen = new Set(); for (let s = 0; s < 14; s += G * .45) { const q = [0, 1, 2].map((i) => o[i] + d[i] * s), k = q.map((c) => Math.floor(c / G)).join(','); if (seen.has(k)) continue; seen.add(k); for (const t of grid.get(k) || []) { const far = [0, 1, 2].map((i) => o[i] + d[i] * 40), h = hit(t, far, back); if (h < 40 - .006) return false; } } return true; });
}
