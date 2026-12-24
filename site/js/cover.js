// 点的范围照着画面走：把台上的一个东西投到屏幕上，量出它看得见的那一块，按钮就盖在那一块上
import { V3 } from './kit.js';
const ROWS = 14, seen = new WeakMap(), q = V3();
// 一块纸片的轮廓只量一次：从下到上、从后到前各切成十几层，每一层只留最左和最右的点。成对的东西（眼、耳、手）用 side 只要左边或右边那一半
export function rim(geo, side = 0) {
  const had = seen.get(geo) || {}; if (had[side]) return had[side]; const p = geo.attributes.position, all = []; for (let i = 0; i < p.count; i++) if (!side || p.getX(i) * side > 0) all.push(V3().fromBufferAttribute(p, i)); seen.set(geo, had); if (!all.length) return (had[side] = []);
  const pick = new Set(); for (const k of ['y', 'z']) { let a = all[0], b = a; for (const v of all) { if (v[k] > a[k]) a = v; if (v[k] < b[k]) b = v; } pick.add(a).add(b); const L = [], R = []; for (const v of all) { const i = Math.min(ROWS - 1, (v[k] - b[k]) / (a[k] - b[k] || 1) * ROWS | 0); if (!L[i] || v.x < L[i].x) L[i] = v; if (!R[i] || v.x > R[i].x) R[i] = v; } L.forEach((v) => pick.add(v)); R.forEach((v) => pick.add(v)); }
  return (had[side] = [...pick]);
}
// 屏幕上的一块。o 是一个东西，或者好几个一起。edge 是挡在前面的东西的上沿，沿下面的看不见，不算。四边多让出一点，小手指也点得到；还没露头就是 null
export function cover(st, o, { edge = null, side = 0, pad = 8, min = 60 } = {}) {
  const low = edge ? st.screen(edge).y : Infinity; let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  const walk = (m) => { if (!m.visible) return; if (m.isMesh) for (const p of rim(m.geometry, side)) { const s = st.screen(q.copy(p).applyMatrix4(m.matrixWorld)); y1 = Math.max(y1, s.y); if (s.y > low) continue; x0 = Math.min(x0, s.x); x1 = Math.max(x1, s.x); y0 = Math.min(y0, s.y); } m.children.forEach(walk); };
  for (const one of [o].flat()) { one.updateWorldMatrix(true, true); walk(one); }
  y1 = Math.min(y1, low); if (!(y1 - y0 > 6)) return null; const x = (x0 + x1) / 2, y = (y0 + y1) / 2, w = Math.max(min, x1 - x0 + pad * 2) / 2, h = Math.max(min, y1 - y0 + pad * 2) / 2; return { l: x - w, r: x + w, t: y - h, b: y + h, see: [x0, y0, x1, y1] };
}
// 挨得近的两块，让出来的边会压到旁边那一个：看两张画左右隔得开还是上下隔得开，就从那一边的正中间分开，点谁就是谁
export function apart(list) {
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) { let a = list[i], c = list[j]; if (a.l >= c.r || c.l >= a.r || a.t >= c.b || c.t >= a.b) continue;
    const mid = (r, k) => (r.see[k] + r.see[k + 2]) / 2, room = (k) => Math.max(a.see[k], c.see[k]) - Math.min(a.see[k + 2], c.see[k + 2]), flat = room(0) >= room(1), n = flat ? 0 : 1; if (mid(c, n) < mid(a, n)) [a, c] = [c, a]; const m = (a.see[n + 2] + c.see[n]) / 2; if (flat) { a.r = Math.min(a.r, m); c.l = Math.max(c.l, m); } else { a.b = Math.min(a.b, m); c.t = Math.max(c.t, m); } }
  return list;
}
