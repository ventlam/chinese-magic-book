// 站在纸上的立体字
import * as T from './three.js';
import O from '../data/outline.js';
import { solid } from './kit.js';
const geo = {};
const area = (p) => { let a = 0; for (let i = 0; i < p.length; i++) { const b = p[(i + 1) % p.length]; a += p[i].x * b.y - b.x * p[i].y; } return a / 2; };
const inside = (q, p) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i].y > q.y) !== (p[j].y > q.y) && q.x < (p[j].x - p[i].x) * (q.y - p[i].y) / (p[j].y - p[i].y) + p[i].x) c = !c; return c; };
function build(ch) {
  if (geo[ch]) return geo[ch]; const cs = O[ch].map((c) => { const p = new T.Path(); let i = 0; const n = () => c[i++] / 1000; while (i < c.length) { const k = c[i++]; if (k === 'M') p.moveTo(n(), n()); else if (k === 'L') p.lineTo(n(), n()); else if (k === 'Q') p.quadraticCurveTo(n(), n(), n(), n()); else p.bezierCurveTo(n(), n(), n(), n(), n(), n()); } return p.getPoints(5); }).map((p) => ({ p, a: area(p) })).filter((x) => Math.abs(x.a) > 1e-5);
  const big = cs.reduce((m, x) => Math.abs(x.a) > Math.abs(m.a) ? x : m), sg = Math.sign(big.a), outs = cs.filter((x) => Math.sign(x.a) === sg).map((x) => ({ ...x, s: new T.Shape(x.p) })); cs.filter((x) => Math.sign(x.a) !== sg).forEach((h) => { const o = outs.filter((x) => inside(h.p[0], x.p)).sort((a, b) => Math.abs(a.a) - Math.abs(b.a))[0]; if (o) o.s.holes.push(new T.Path(h.p)); });
  const g = new T.ExtrudeGeometry(outs.map((o) => o.s), { depth: .12, bevelEnabled: false, curveSegments: 4 }); g.translate(-.5, .12, -.06); return geo[ch] = g;
}
export const has = (ch) => !!O[ch];
export function glyph(ch, size = 1.6, color = '#a74428', edge = '#e9c9a4') { const m = new T.Mesh(build(ch), [solid(color), solid(edge)]); m.scale.setScalar(size); m.castShadow = m.receiveShadow = true; const g = new T.Group(); g.add(m); g.userData.m = m; return g; }
