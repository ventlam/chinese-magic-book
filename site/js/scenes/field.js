// 第九组的舞台：运动场。中间一扇木头大门，门后面是坡，门前面是跑道，右边有一棵树
import * as T from '../three.js';
import { V3, TAU, rng, Bag, make, group, poly, smooth, disc, rrect, star, ring, blob, crinkle } from '../kit.js';
import { C, plateau, pine, tree, bush, fern, rock, cloud, mountain, fence, hang } from '../props.js';

export const HUES = ['#c8644c', '#e0b04e', '#5d9390', '#f3e3bd', '#cf8a7c'];
export const rope = (b, x0, y0, x1, y1, z, sag, n) => { const at = (t) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - Math.sin(t * Math.PI) * sag]; for (let i = 0; i < n * 2; i++) { const [a, c] = at(i / n / 2), [d, e] = at((i + 1) / n / 2); b.sheet(poly([[a, c - .012], [d, e - .012], [d, e + .012], [a, c + .012]]), '#8a7a58', .02, { z, core: 0 }); } for (let i = 0; i < n; i++) { const [a, c] = at((i + .5) / n); b.sheet(poly([[-.13, 0], [.13, 0], [0, -.29]]), HUES[i % 5], .02, { x: a, y: c, z: z + .01, core: .2 }); } };
export function build() {
  const g = new T.Group(), b = new Bag(), S = { g }, G = S.G = .4;
  const base = [[-6.2, -.5], [-5.8, 1.7], [-4.0, 2.9], [-1.4, 3.3], [1.4, 3.2], [4.0, 3.0], [5.7, 1.8], [6.2, 0], [5.7, -2.3], [3.3, -3.4], [.1, -3.6], [-3.5, -3.5], [-5.8, -2.5]].map(([x, z]) => [x, -z]); plateau(b, base, .02, .32, { top: '#a6c07b', top2: '#b9ce8d', seed: 97, n: 3 });
  // 跑道：三条白线
  b.flat(crinkle(blob(5.3, 1.05, 98, 14, .05), .03, 3, 3), '#c97a58', .02, G, { x: 0, z: 1.95, core: .4 }); b.flat(crinkle(blob(5.05, .9, 98, 14, .05), .03, 3, 3), '#dc9672', .02, G + .016, { x: 0, z: 1.95, core: .4 }); [-.34, .02, .38].forEach((z) => b.flat(rrect(-4.3, -.018, 8.6, .036, .01), '#fff3e2', .012, G + .034, { x: 0, z: 1.95 + z, core: 0 }));
  // 门后面的坡，比门前高一截，蹲在门后也看得见头
  b.at({ x: -.6, z: -1.35 }, () => plateau(b, blob(2.7, .95, 99, 13, .1), G, .8, { top: '#8fb06f', top2: '#a3c07f', seed: 100 }));
  const X = S.X = -.6, Z = S.Z = -.12; fence(b, X - 3.9, Z, X - .98, Z, G, { h: .62 }); fence(b, X + .98, Z, X + 3.6, Z, G, { h: .62 });
  [-1, 1].forEach((s) => { b.box(.2, 2.5, .2, C.wood[1], { x: X + s * .92, y: G, z: Z }); b.box(.3, .1, .3, C.wood[2], { x: X + s * .92, y: G + 2.5, z: Z }); b.sheet(star(.15, .5), C.gold[0], .05, { x: X + s * .92, y: G + 2.78, z: Z }); }); b.sheet(smooth([[-1.05, 0], [-1.05, .34], [0, .62], [1.05, .34], [1.05, 0], [0, .24]], 5), C.terra[0], .1, { x: X, y: G + 2.0, z: Z + .02 }); b.sheet(smooth([[-.92, .07], [-.92, .27], [0, .53], [.92, .27], [.92, .07], [0, .31]], 5), '#f6e3bd', .02, { x: X, y: G + 2.0, z: Z + .12 }); [-.5, 0, .5].forEach((x) => b.sheet(star(.09, .5), C.terra[0], .012, { x: X + x, y: G + 2.38 + (x ? -.05 : .03), z: Z + .14, core: 0 }));
  tree(b, 4.35, G, -.55, 3.0, { seed: 6, pal: ['#5f8f5c', '#7ba765', '#94bd74', '#b3d089'] }); S.tree = V3(4.35, G, -.55);
  mountain(b, -5.6, .4, -3.7, 2.8, 2.3, { seed: 101, pal: ['#a9bcae', '#98aea1', '#bccabd'] }); mountain(b, 1.5, .3, -4.1, 3.4, 2.5, { seed: 102, pal: ['#b7c7ba', '#a7baae', '#c8d4c8'] }); mountain(b, 5.7, .5, -3.9, 2.6, 2.4, { seed: 103, pal: ['#a9bcae', '#98aea1', '#bccabd'] });
  [[-5.0, -2.2, 2.3], [-3.9, -2.9, 2.6], [3.0, -2.6, 2.2], [5.3, -2.2, 1.9]].forEach(([x, z, h], i) => pine(b, x, G, z, h, i % 2 ? { c: '#7f9f68', c2: '#6f8f5a' } : {})); [[-5.6, .5, .5], [5.7, .3, .45]].forEach(([x, z, s]) => bush(b, x, G - .03, z, s)); fern(b, -5.3, G, 2.0, .45, C.leaf[3]); fern(b, 5.4, G, 1.6, .45, C.leaf[1]); rope(b, X - 1.0, G + 2.45, -5.3, 3.2, Z - .05, .5, 8); rope(b, X + 1.0, G + 2.45, 4.0, 3.2, Z - .05, .5, 9); b.tube(.05, .04, 2.85, 7, C.wood[2], { x: -5.3, y: G, z: Z - .05 });
  g.add(b.mesh());
  // 两扇矮矮的门板，能推开
  S.leaf = [-1, 1].map((s) => { const m = make((q) => { q.sheet(rrect(s > 0 ? -.8 : 0, 0, .8, .92, .03), C.wood[0], .06, { z: -.03 }); [.14, .4, .66].forEach((x) => q.sheet(rrect(x * -s - .09, .06, .18, .8, .02), '#b98a58', .02, { z: .03 })); q.sheet(rrect(s > 0 ? -.78 : .02, .62, .76, .1, .02), C.wood[2], .02, { z: .05 }); q.sheet(disc(.05, 1, 1, -s * .68, .46, 12), C.gold[0], .03, { z: .05 }); }), o = group(m); o.position.set(X + s * .82, G + .06, Z); g.add(o); return { o, s }; }); S.open = (v) => S.leaf.forEach(({ o, s }) => { o.rotation.y = -s * v * 1.75; }); S.open(0);
  const sky = S.sky = make((k) => { const half = (R, h, seed) => { const p = [[-R, 0], [R, 0]]; for (let i = 1; i < 14; i++) { const q = Math.PI * i / 14; p.push([Math.cos(q) * R, h + Math.sin(q) * R * .54]); } return crinkle(p, .06, 3.2, seed); }; k.sheet(half(6.6, 2.3, 104), '#a9d4e6', .05, { z: -.42 }); k.sheet(half(6.2, 2.15, 105), '#c6e4ee', .05, { z: -.32 }); k.sheet(half(5.8, 2.0, 106), '#e3f3f5', .05, { z: -.22 }); [0, 1, 2, 3, 4].forEach((i) => { const a = i / 5 * TAU; k.sheet(disc(.12, 1, 1, 3.4 + Math.cos(a) * .52, 4.7 + Math.sin(a) * .52, 14), C.gold[2], .02, { z: .05 }); }); k.sheet(disc(.42, 1, 1, 3.4, 4.7, 30), C.gold[0], .05, { z: .05 }); cloud(k, -3.2, 4.5, .02, 1.9); cloud(k, .9, 5.0, .02, 1.6); cloud(k, 4.6, 3.7, .02, 1.4); [[-1.4, 5.5, .5, .13], [2.0, 5.5, .5, .13]].forEach(([x, y, l, s]) => hang(k, x, y, .1, l, s)); }); sky.position.set(0, .02, -4.3); g.add(sky);
  S.spots = { child: V3(-4.15, G, 1.75), sprite: V3(3.1, G, 1.55) }; S.front = [V3(X - .75, G + .04, .85), V3(X + .75, G + .04, .85)]; S.back = [V3(X - .5, .86, -1.0), V3(X + .55, .86, -1.0)]; S.under = [V3(3.55, G, .35), V3(4.75, G, .45)]; S.step = S.front;
  S.area = { tree: { at: V3(4.35, G + 2.15, -.3), w: 1.9, h: 1.15, form: 'room' }, ground: { at: V3(.2, G + .05, 1.95), w: 2.6, d: .9, form: 'lawn' } };
  S.box = { full: [-4.9, 5.0, 0, 5.1, -1.8, 3.2], near: [-4.7, 4.9, .1, 3.9, -1.6, 2.8], tall: [-4.7, 4.9, 0, 4.4, -1.6, 3.0] };
  S.mood = { key: '#fff8e6', ki: 2.55, sky: '#f6fbff', gnd: '#cfd0a4', hi: 1.55, table: '#f2f5f1', page: '#fffcf2', gobo: .08, fill: 1.5, bg: '#d6e4e6', win: .3 };
  return S;
}
