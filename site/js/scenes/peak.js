// 第六组的舞台：一座高山。山顶一块平台，山脚一片草地，天空留得很大
import * as T from '../three.js';
import { V3, TAU, rng, Bag, make, glowing, poly, smooth, disc, rrect, ring, blob, crinkle, star } from '../kit.js';
import { C, plateau, pine, tree, bush, fern, flower, rock, cloud, house, mountain, fence, hang, water, pleat } from '../props.js';

export function build() {
  const g = new T.Group(), b = new Bag(), w = new Bag(), S = { g }; const G = S.G = .4;
  const base = [[-6.3, -.4], [-5.9, 1.7], [-4.1, 2.9], [-1.4, 3.3], [1.4, 3.15], [3.9, 3.1], [5.6, 1.9], [6.2, .1], [5.8, -2.2], [3.4, -3.4], [.2, -3.6], [-3.4, -3.5], [-5.8, -2.4]].map(([x, z]) => [x, -z]); plateau(b, base, .02, .32, { top: '#9fbd78', top2: '#b2cc88', seed: 91, n: 3 });
  // 山：一层一层往上收，山顶是平的
  const PX = 1.75, PZ = -1.45, side = ['#a98f68', '#977d56', '#b9a07a', '#8b734f'], lv = [[2.95, 1.75, G, 1.0, '#8fb06f'], [2.3, 1.4, 1.0, 1.62, '#9dbb78'], [1.75, 1.1, 1.62, 2.24, '#a7c37f'], [1.3, .86, 2.24, 2.86, '#b4cd8b']]; lv.forEach(([rx, rz, y0, y1, c], i) => b.at({ x: PX + [0, .1, .0, .05][i], z: PZ - i * .1 }, () => plateau(b, blob(rx, rz, 92 + i * 3, 13, .13), y0, y1, { top: c, top2: i === 3 ? '#c4d99a' : null, seed: 93 + i * 4, side }))); S.top = 2.97;
  // 上山的小路，一段一段拐上去
  const step = (x0, z0, y0, x1, z1, y1, n) => { for (let i = 0; i < n; i++) { const t = (i + .5) / n; b.box(.42, .09, .3 - i % 2 * .008, i % 2 ? '#e7d6ae' : '#d9c598', { x: x0 + (x1 - x0) * t, y: y0 + (y1 - y0) * t - .03, z: z0 + (z1 - z0) * t, ry: -Math.atan2(z1 - z0, x1 - x0), g: 0 }); } }; step(-1.3, .55, G + .05, .1, .3, 1.02, 6); step(.6, -.05, 1.05, 2.3, -.02, 1.6, 7); step(2.75, -.4, 1.68, 1.5, -.5, 2.2, 6); step(1.0, -.72, 2.3, 2.0, -.78, 2.84, 6);
  // 小瀑布，流到山脚的池子
  [[1, '#7fb3b8'], [.72, '#a3cbca'], [.4, '#e2f0ec']].forEach(([k, c], i) => { const q = .5 * k; b.sheet(poly([[-q / 2, 0], [q / 2, 0], [q * .42, 1.28], [-q * .42, 1.28]]), c, .02, { x: 4.25, y: G + .02, z: -.05 + i * .035, rx: -.12, g: .06 }); }); b.at({ x: 4.35, z: .75 }, () => water(b, blob(1.25, .62, 95, 11, .12), G - .04, { n: 4, step: .16, from: 1, seed: 21 })); cloud(b, 4.25, G + .02, .2, .8);
  // 山脚：花圃、小屋、篱笆
  b.flat(crinkle(blob(1.75, .72, 97, 12, .12), .04, 5, 3), '#8f7350', .03, G, { x: -2.1, z: 1.9, core: .3 }); b.flat(crinkle(blob(1.55, .58, 97, 12, .12), .04, 5, 3), '#a5865e', .03, G + .025, { x: -2.1, z: 1.9, core: .3 }); [-1, 0, 1].forEach((i) => b.flat(smooth([[-1.25, -.05], [0, .03], [1.25, -.05], [1.25, .05], [0, .12], [-1.25, .05]], 4), '#8f7350', .02, G + .05, { x: -2.1, z: 1.9 + i * .3, core: .2 }));
  house(b, w, -4.75, G, -1.35, 1.5, 1.05, 1.1, { wall: '#f3dfbd', roof: [C.terra[0], C.terra[2], C.terra[1]], win: [[-.42, .42, .28, .42], [.42, .42, .28, .42]], door: [0, .32, .62, C.teal[0]], chimney: 1, ry: .3 }); fence(b, -5.7, .5, -4.2, .95, G, { h: .34 });
  mountain(b, -4.4, .4, -3.7, 3.0, 2.5, { seed: 101, pal: ['#a7c0c4', '#96b1b7', '#bad0d2'] }); mountain(b, -1.6, .3, -4.0, 2.8, 3.1, { seed: 104, pal: ['#b9ced1', '#a8c0c5', '#cadbdc'] }); mountain(b, 5.4, .4, -3.9, 2.7, 3.2, { seed: 107, pal: ['#a7c0c4', '#96b1b7', '#bad0d2'] });
  [[-5.8, .42, -.4, 1.5], [-3.3, .42, -2.3, 1.7], [-2.5, .42, -2.7, 1.3], [-.95, .42, -2.2, 1.4], [5.5, .42, -1.2, 1.5], [3.75, 1.08, -1.0, .8], [.35, 1.74, -1.9, .75]].forEach(([x, y, z, h], i) => pine(b, x, y, z, h, i % 2 ? { c: C.teal[0], c2: C.teal[2] } : {})); tree(b, 5.3, .42, 2.0, 1.25, { pal: ['#c98d86', '#dba59b', '#ebc0b4', '#f7dccf'] }); tree(b, -5.6, .42, 1.6, 1.3, { pal: ['#c98d86', '#dba59b', '#ebc0b4', '#f7dccf'] });
  [[-3.95, 2.75, .5], [3.2, 2.7, .5], [-1.6, -.3, .42], [.9, .75, .4]].forEach(([x, z, s]) => bush(b, x, G - .03, z, s)); [[-4.7, 2.5, .5, C.leaf[3]], [2.4, 2.95, .5, C.leaf[1]], [5.8, .7, .45, C.leaf[3]]].forEach(([x, z, s, c]) => fern(b, x, G, z, s, c)); [[2.9, 1.5, .2], [3.3, .1, .16], [-3.9, .8, .18]].forEach(([x, z, s]) => rock(b, x, G, z, s));
  g.add(b.mesh(), S.win = w.mesh(glowing(), { cast: false }));
  const sky = S.sky = make((k) => { const half = (R, h, seed) => { const p = [[-R, 0], [R, 0]]; for (let i = 1; i < 14; i++) { const q = Math.PI * i / 14; p.push([Math.cos(q) * R, h + Math.sin(q) * R * .56]); } return crinkle(p, .06, 3.2, seed); }; k.sheet(half(6.7, 2.5, 93), '#9fcbe2', .05, { z: -.42 }); k.sheet(half(6.3, 2.35, 95), '#bfdeed', .05, { z: -.32 }); k.sheet(half(5.9, 2.2, 98), '#dceff4', .05, { z: -.22 }); k.sheet(half(5.0, 1.5, 99), '#f3f7ee', .05, { z: -.14 }); [[5.15, 5.32]].forEach(([a, c]) => k.sheet(ring(a, c, .3, Math.PI - .3, 60), '#f1e6c6', .05, { y: .45, core: .3 })); [[-3.4, 4.9, .5, .15], [3.3, 5.0, .5, .15], [4.7, 3.9, .45, .13], [-4.7, 3.8, .45, .13]].forEach(([x, y, l, s]) => hang(k, x, y, .08, l, s)); cloud(k, -4.0, 3.2, .05, 1.5); cloud(k, 4.6, 3.0, .05, 1.4); }); sky.position.set(0, .02, -4.3); g.add(sky);
  S.peak = V3(1.8, S.top, -1.6); S.foot = V3(-2.1, G + .05, 1.9); S.skyAt = [V3(-3.35, 3.75, -3.2), V3(-1.75, 4.25, -3.2), V3(-.1, 4.35, -3.2), V3(3.5, 4.1, -3.2)];
  S.spots = { child: V3(-4.3, G, 2.0), sprite: V3(.35, G, 2.15) };
  S.box = { full: [-4.9, 4.9, 0, 5.4, -1.8, 3.2], near: [-4.7, 4.6, .1, 5.1, -1.8, 2.7], tall: [-4.6, 4.6, 0, 5.3, -1.8, 3.0] };
  S.mood = { key: '#fff6e2', ki: 2.4, sky: '#f6fafb', gnd: '#c6cba6', hi: 1.5, table: '#eff3f2', page: '#fffaf0', gobo: .1, fill: 1.5, bg: '#dbe2dc', win: .3 };
  return S;
}
