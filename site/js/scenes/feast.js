// 第十二组的舞台：傍晚的河边，挂满了灯笼。左边一片草地在门前，右边一个小院子在门后，中间立着一扇圆圆的门
import * as T from '../three.js';
import { V3, TAU, rng, Bag, make, glowing, poly, smooth, disc, rrect, star, ring, blob, crinkle, hole } from '../kit.js';
import { C, plateau, pine, tree, bush, fern, flower, rock, cloud, mountain, hang } from '../props.js';
import { lantern, boat } from '../foods.js';

export function build() {
  const g = new T.Group(), b = new Bag(), w = new Bag(), S = { g }, G = S.G = .4;
  const base = [[-6.2, -.5], [-5.8, 1.7], [-4.0, 2.9], [-1.4, 3.3], [1.4, 3.2], [4.0, 3.0], [5.7, 1.8], [6.2, 0], [5.7, -2.3], [3.3, -3.4], [.1, -3.6], [-3.5, -3.5], [-5.8, -2.5]].map(([x, z]) => [x, -z]); plateau(b, base, .02, .32, { top: '#93b77e', top2: '#a7c78e', seed: 141, n: 3 });
  // 后面横着一条河，水上漂着河灯
  b.flat(crinkle(blob(5.5, .78, 142, 14, .06), .05, 4, 3), '#5d9fbe', .02, G + .005, { x: .1, z: -1.95, core: .4 }); b.flat(crinkle(blob(5.2, .6, 143, 14, .06), .05, 4, 4), '#76b5cf', .015, G + .022, { x: .1, z: -1.95, core: .4 }); [[-3.6, -2.2, .9], [-1.2, -1.7, .7], [1.5, -2.25, .8], [3.9, -1.8, .7]].forEach(([x, z, L], i) => b.flat(crinkle(blob(L, .06, i + 5, 12, .1), .02, 4, i), '#b4dcea', .008, G + .04, { x, z, core: 0 }));
  // 左边的草地
  b.flat(crinkle(blob(2.5, 1.28, 144, 13, .07), .05, 4, 5), '#b7d398', .02, G + .002, { x: -2.95, z: 1.3, core: .5 });
  // 右边的院子：铺着浅色的石板，后面和右边是矮矮的白墙，墙头盖着青瓦
  b.flat(rrect(-2.42, -1.42, 4.84, 2.84, .16), '#d8cdb8', .03, G, { x: 3.0, z: 1.2, core: .4 }); const r = rng(145); for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) b.flat(rrect(-.45, -.43, .9, .86, .05), ['#ece3d0', '#e6dcc6', '#f1e9d8'][(i + j * 2) % 3], .012, G + .03, { x: 1.08 + i * .96, z: .3 + j * .92, core: .3 });
  const wall = (x, z, L, ry) => b.at({ x, y: G, z, ry }, () => { b.box(L, 1.02, .16, '#f8f3e8', { g: .05 }); b.box(L + .06, .1, .34, '#5f7480', { y: 1.02, g: 0 }); for (let k = 0; k < Math.round(L / .2); k++) b.sheet(disc(.075, 1, .9, 0, 0, 10), k % 2 ? '#7a909c' : '#6c828e', .03, { x: -L / 2 + .1 + k * .2, y: 1.05, z: .17 }); [-.33, .33].forEach((q) => b.sheet(ring(.15, .19, 0, TAU, 20), '#8a9ba3', .02, { x: q * L, y: .56, z: .08, core: 0 })); }); wall(3.0, -.42, 4.9, 0);
  // 圆圆的门：立在院子的左边，斜着朝外
  b.at({ x: .1, y: G, z: .28, ry: .62 }, () => { const R = .74, H = 2.05, W = 2.1; b.sheet(hole(poly([[-W / 2, 0], [W / 2, 0], [W / 2, H], [-W / 2, H]]), disc(R, 1, 1, 0, .86, 36)), '#f8f3e8', .16, { z: -.08, g: .05 }); b.sheet(ring(R, R + .1, 0, TAU, 40), '#c8644c', .04, { y: .86, z: .08 }); b.box(W + .14, .12, .4, '#5f7480', { y: H, g: 0 }); for (let k = 0; k < 11; k++) b.sheet(disc(.08, 1, .9, 0, 0, 10), k % 2 ? '#7a909c' : '#6c828e', .03, { x: -W / 2 + .06 + k * .2, y: H + .04, z: .2 }); });
  tree(b, -5.15, G, -1.0, 3.1, { seed: 14, pal: ['#5f8f68', '#76a577', '#8fb98a', '#a9cc9c'] }); tree(b, 5.35, G, -1.0, 2.7, { seed: 15, pal: ['#5f8f68', '#76a577', '#8fb98a', '#a9cc9c'] });
  mountain(b, -4.9, .3, -3.8, 3.0, 2.4, { seed: 146, pal: ['#a3a9c6', '#9299ba', '#b8bcd6'] }); mountain(b, 4.9, .3, -3.9, 3.0, 2.6, { seed: 147, pal: ['#a3a9c6', '#9299ba', '#b8bcd6'] }); mountain(b, .3, .2, -4.1, 3.8, 2.4, { seed: 148, pal: ['#b3b7d2', '#a3a8c8', '#c6c9e0'] });
  [[-5.95, -.2, 1.5], [6.0, .0, 1.3]].forEach(([x, z, h], i) => pine(b, x, G, z, h, { c: '#6f9d7c', c2: '#5f8b6c' })); [[-5.6, 1.45, .42], [5.75, 1.6, .38], [-1.35, -.75, .32]].forEach(([x, z, s]) => bush(b, x, G - .03, z, s, { pal: ['#5f8f68', '#76a577', '#8fb98a'] })); [[-4.75, 2.65, .46, C.leaf[3]], [-.35, 2.85, .4, C.leaf[1]]].forEach(([x, z, s, c]) => fern(b, x, G, z, s, c)); [[-5.45, .75, .24, '#d8493a'], [-4.7, -.35, .22, '#f2b92f'], [-.75, -.5, .22, '#e59bb0'], [-3.3, -.85, .22, '#f1e0b4']].forEach((a) => flower(b, a[0], G, a[1], a[2], a[3]));
  // 两根竹竿挑起一串灯笼
  [[-4.35, -.95, 2.9], [-.6, -1.0, 2.85], [2.95, -1.0, 2.95], [5.0, -.8, 2.5]].forEach(([x, z, h], i, l) => { b.box(.09, h, .09, C.wood[0], { x, y: G, z }); const n = l[i + 1]; if (!n) return; for (let k = 0; k < 10; k++) { const u = k / 10, v = (k + 1) / 10, sag = (q) => G + h + (n[2] - h) * q - Math.sin(q * Math.PI) * .42, xa = x + (n[0] - x) * u, xb = x + (n[0] - x) * v, ya = sag(u), yb = sag(v), L = Math.hypot(xb - xa, yb - ya); b.box(L, .022, .022, '#8a6a4a', { x: (xa + xb) / 2, y: (ya + yb) / 2, z: z + (n[1] - z) * (u + v) / 2, rz: Math.atan2(yb - ya, xb - xa), g: 0 }); } [.2, .5, .8].forEach((q, k) => lantern(b, w, x + (n[0] - x) * q, G + h + (n[2] - h) * q - Math.sin(q * Math.PI) * .42 - .62, z + (n[1] - z) * q + .06, .95, ['#e2583f', '#f0a63c', '#e2583f'][(k + i) % 3])); });
  g.add(b.mesh(), S.win = w.mesh(glowing(), { cast: false }));
  // 河灯
  S.lamps = [[-4.1, -1.8], [-2.3, -2.15], [-.2, -1.75], [1.9, -2.2], [3.7, -1.75]].map(([x, z], i) => { const m = make((q) => { for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; q.sheet(smooth([[-.1, 0], [-.13, .14], [0, .26], [.13, .14], [.1, 0]], 4), k % 2 ? '#f2a7b4' : '#f7c1c6', .02, { x: Math.sin(a) * .15, z: Math.cos(a) * .15, ry: a, rx: .3 }); } q.tube(.15, .12, .06, 14, '#e98a9a'); }), f = make((q) => { q.sheet(smooth([[-.05, 0], [-.06, .09], [0, .2], [.06, .09], [.05, 0]], 4), '#ffcf5a', .03, { core: 0 }); }, glowing(), { cast: false }); f.position.y = .05; m.add(f); m.position.set(x, G + .05, z); m.userData.x = x; g.add(m); return m; });
  S.boat = boat(C.teal); S.boat.position.set(2.6, G - .02, -1.62); S.boat.scale.setScalar(.86); S.boat.userData.oar.visible = false; S.boat.visible = false; g.add(S.boat);
  const sky = S.sky = make((k) => { const half = (R, h, seed) => { const p = [[-R, 0], [R, 0]]; for (let i = 1; i < 14; i++) { const q = Math.PI * i / 14; p.push([Math.cos(q) * R, h + Math.sin(q) * R * .54]); } return crinkle(p, .06, 3.2, seed); }; k.sheet(half(6.6, 2.3, 149), '#8f9bd0', .05, { z: -.42 }); k.sheet(half(6.2, 2.15, 150), '#b3b4e0', .05, { z: -.32 }); k.sheet(half(5.8, 2.0, 151), '#d9cdea', .05, { z: -.22 }); k.sheet(half(5.6, .9, 152), '#f6d9d6', .03, { z: -.17 }); k.sheet(disc(.62, 1, 1, -2.5, 4.55, 40), '#fff3c4', .05, { z: -.1 }); k.sheet(disc(.5, 1, 1, -2.5, 4.55, 36), '#fffbe6', .012, { z: -.05, core: 0 }); [[-4.3, 3.6, .11], [-3.7, 4.9, .09], [-.9, 5.1, .1], [.7, 4.6, .13], [2.1, 5.0, .09], [3.4, 4.3, .12], [4.5, 3.5, .09], [1.5, 3.9, .08], [-1.0, 4.0, .08]].forEach(([x, y, s], i) => k.sheet(star(s, .5), '#ffe58f', .02, { x, y, z: -.1, rz: i })); cloud(k, 2.9, 3.6, .02, 1.5); cloud(k, -4.6, 4.2, .02, 1.2); }); sky.position.set(0, .02, -4.3); g.add(sky);
  S.spots = { child: V3(-5.15, G, .15), sprite: V3(5.35, G, .3) }; S.mid = V3(-2.95, G, 1.6);
  // 两边各能站十位：前后两排，一排五个
  S.slot = (side, i) => V3((side ? 3.0 : -2.95) + (i % 5 - 2) * .9 + (i > 4 ? .16 : 0), G + (side ? .045 : .02), i > 4 ? .62 : 1.72);
  S.half = [{ at: V3(-2.95, G + .02, 1.3) }, { at: V3(3.0, G + .04, 1.2) }];
  S.box = { full: [-4.9, 5.0, 0, 5.1, -1.8, 3.2], near: [-5.0, 5.1, .1, 3.9, -1.6, 2.7], tall: [-5.0, 5.1, 0, 4.4, -1.6, 3.0] };
  S.mood = { key: '#fff0dc', ki: 2.2, sky: '#ece9fb', gnd: '#c4c2b4', hi: 1.55, table: '#ecebf4', page: '#fbf7f4', gobo: .06, fill: 1.55, bg: '#d3d3e6', win: 1.0 };
  return S;
}
