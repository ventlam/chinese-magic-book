// 第十四组的舞台：蛋被搬到池塘边晒太阳。左边一座小山坡，后面一座木桥，右边是大家的小木屋
import * as T from '../three.js';
import { V3, Bag, make, group, disc, smooth, rrect } from '../kit.js';
import { C, pine, tree, bush, fern, flower, rock, mountain, house, plateau } from '../props.js';
import { G, flip, ground, road, skyOf, sun, cloud, hang, MOOD, BOX, room, crinkle, blob } from './land.js';
import { egg } from '../zoo.js';
import { nestM } from './yard.js';

const X0 = -1.5, X1 = 1.9, Z = -1.15; export const deckY = (x) => G + Math.sin(Math.min(1, Math.max(0, (x - X0) / (X1 - X0))) * Math.PI) * .42;
export const TOP = 1.32;
export const lily = (s = 1, f) => make((b) => b.at({ s }, () => { b.flat(smooth(blob(.42, .3, 4, 12, .05), 4), '#6f9a55', .02, 0, { core: .2 }); b.flat(smooth(blob(.34, .23, 5, 12, .05), 4), '#8ab56a', .01, .02, { core: 0 }); if (f) { [-1.0, -.5, 0, .5, 1.0].forEach((a, i) => b.sheet(smooth([[0, 0], [-.06, .12], [0, .26], [.06, .12]], 5), i % 2 ? '#f0b3bc' : '#f8d0d2', .02, { x: .06, y: .03, rz: a, z: i === 2 ? .03 : 0 })); } }));
export function build() {
  const g = new T.Group(), b = new Bag(), w = new Bag(), S = { g, G };
  ground(b, 4, ['#a3bf78', '#b7cf8a']);
  // 池塘，水从后面的小溪流进来
  b.flat(crinkle(flip([[-.75, -3.4], [-.6, -1.9], [-1.0, -.6], [-2.3, .1], [-2.75, .95], [-2.2, 1.75], [-.6, 2.1], [1.3, 2.05], [2.7, 1.6], [2.95, .7], [2.2, -.05], [1.2, -.6], [1.1, -1.9], [1.35, -3.3]]), .05, 3, 8), '#5fa6bb', .014, .404, { core: .1 });
  b.flat(crinkle(flip([[-1.9, .55], [-1.6, 1.4], [0, 1.7], [1.9, 1.3], [2.2, .7], [1.2, .15], [-.8, .15]]), .04, 3, 5), '#79b9cc', .008, .42, { core: 0 }); [[-.6, .45, .8, .06], [1.1, .95, .8, .07], [-.4, 1.45, .9, .06], [.25, -2.4, .5, .05]].forEach(([x, z, L, h], i) => b.flat(crinkle(blob(L, h, i + 5, 12, .1), .02, 4, i), '#cbe8ee', .008, .43, { x, z, core: 0 }));
  road(b, [[-5.95, 1.5], [-4.4, 1.6], [-3.4, 1.15], [-3.0, .1], [-2.1, -.85], [-1.4, -.8], [-1.45, -1.5], [-2.4, -1.4], [-3.4, -.3], [-3.9, .75], [-6.0, .8]], 3); road(b, [[1.9, -.85], [2.7, -.75], [3.6, .1], [4.2, .3], [4.9, .1], [4.9, -.45], [4.0, -.4], [2.9, -1.3], [1.9, -1.5]], 5); road(b, [[3.7, .1], [3.9, 1.6], [4.6, 2.75], [5.3, 2.4], [4.6, 1.2], [4.4, .1]], 6);
  // 山坡：两层台地，顶上站得下一位
  b.at({ x: -4.45, z: -1.35 }, () => { plateau(b, blob(1.35, .85, 6, 12, .1), G - .02, G + .5, { seed: 7, top: C.leaf[3] }); plateau(b, blob(.95, .6, 8, 12, .1), G + .5, TOP - .05, { seed: 9, top: '#b7cf8a' }); });
  // 木桥
  [-.42, .42].forEach((dz) => { for (let i = 0; i < 10; i++) { const x0 = X0 + (X1 - X0) * i / 10, x1 = X0 + (X1 - X0) * (i + 1) / 10, y0 = deckY(x0), y1 = deckY(x1); b.box(Math.hypot(x1 - x0, y1 - y0) + .02, .1, .08, C.wood[0], { x: (x0 + x1) / 2, y: (y0 + y1) / 2 - .1, z: Z + dz + (i % 2) * .004, rz: Math.atan2(y1 - y0, x1 - x0) }); b.box(Math.hypot(x1 - x0, y1 - y0) + .02, .05, .05, C.wood[1], { x: (x0 + x1) / 2, y: (y0 + y1) / 2 + .38, z: Z + dz + (i % 2) * .004, rz: Math.atan2(y1 - y0, x1 - x0) }); } for (let i = 0; i <= 5; i++) { const x = X0 + (X1 - X0) * i / 5; b.box(.07, .46, .07, C.wood[0], { x, y: deckY(x) - .02, z: Z + dz + .014 }); } }); for (let i = 0; i < 15; i++) { const x = X0 + (X1 - X0) * (i + .5) / 15; b.box(.215, .05, .89, i % 2 ? '#c39a68' : '#b48852', { x, y: deckY(x) - .03, z: Z, g: 0, rz: Math.cos((x - X0) / (X1 - X0) * Math.PI) * .36 }); }
  house(b, w, 4.35, G, -1.55, 1.7, 1.1, 1.0, { wall: '#f3dfb9', roof: ['#d9824a', '#e79a63', '#c06c36'], win: [[-.55, .4, .32, .42], [.55, .4, .32, .42]], door: [0, .5, .78, '#7a5236'], chimney: 0 });
  tree(b, 5.6, G, -.15, 2.3, { seed: 14 }); [[-2.6, -2.6, 1.8], [2.75, -2.6, 1.7], [-5.95, .1, 1.3]].forEach(([x, z, h], i) => pine(b, x, G, z, h, i % 2 ? { c: '#7f9f68', c2: '#6f8f5a' } : {})); [[-5.7, 1.0, .38], [5.7, 1.2, .42], [2.2, -2.1, .34]].forEach(([x, z, s]) => bush(b, x, G - .02, z, s)); [[-2.95, 1.75, .42, C.leaf[3]], [3.2, 1.35, .4, C.leaf[1]], [-3.0, .45, .3, C.leaf[0]]].forEach(([x, z, s, c]) => fern(b, x, G - .01, z, s, c)); [[-5.4, 2.0, .24, '#d8493a'], [-1.9, 2.5, .22, '#f2b92f'], [3.35, .45, .22, '#d98a72'], [2.6, 2.35, .22, '#5a8fce']].forEach((a) => flower(b, a[0], G - .01, a[1], a[2], a[3])); [[-2.55, .35, .17], [2.75, .1, .16], [-1.2, 2.15, .15], [1.75, 2.1, .16]].forEach(([x, z, s]) => rock(b, x, G - .08, z, s));
  mountain(b, -5.0, .3, -3.7, 2.8, 2.4, { seed: 131, pal: ['#a9bcae', '#98aea1', '#bccabd'] }); mountain(b, .4, .1, -4.0, 3.6, 2.7, { seed: 132, pal: ['#b7c7ba', '#a7baae', '#c8d4c8'] }); mountain(b, 5.3, .4, -3.9, 2.8, 2.5, { seed: 133, pal: ['#a9bcae', '#98aea1', '#bccabd'] });
  g.add(b.mesh(), S.win = w.mesh(undefined, { cast: false }));
  S.pads = [[-1.35, .95, .9, 1], [1.75, .5, .8, 0], [.5, 1.6, .7, 0]].map(([x, z, s, f]) => { const m = lily(s, f); m.position.set(x, .425, z); g.add(m); return m; });
  S.nest = V3(-4.75, G, 1.95); const n = nestM(.9); n.position.copy(S.nest); g.add(n); S.egg = egg(); S.egg.g.position.copy(S.nest).add(V3(0, .17, .02)); S.egg.g.scale.setScalar(.96); g.add(S.egg.g); S.nestM = n;
  const sky = S.sky = skyOf(['#b9dcd8', '#d3ebe4', '#f2f8ea'], 134, (k) => { sun(k, 2.4, 4.75); cloud(k, -3.6, 4.3, .02, 1.7); cloud(k, -.4, 5.05, .02, 1.6); cloud(k, 4.6, 4.0, .02, 1.3); [[-2.2, 5.3, .5, .13], [3.4, 5.1, .5, .13]].forEach(([x, y, l, s]) => hang(k, x, y, .1, l, s)); }); g.add(sky);
  S.spots = { child: V3(5.15, G, 1.85), sprite: V3(-5.7, G, .75) }; S.wait = [V3(-3.35, G, 2.35), V3(-2.15, G, 2.6), V3(2.5, G, 2.6), V3(3.65, G, 2.4)];
  S.at = { river: V3(.1, .3, .95), bridge: V3(.2, deckY(.2) + .03, Z), hill: V3(-4.45, TOP, -1.35), home: V3(4.0, G, -.55) }; S.pose = [V3(-1.75, G, 2.35), V3(1.55, G, 2.35)]; S.dine = [V3(-1.5, G, 2.4), V3(.55, G, 2.45), V3(2.5, G, 2.4)];
  S.area = { river: room(S.at.river, 2.5, 1.2, .55), bridge: room(S.at.bridge, 2.6, 1.3, .55), hill: room(S.at.hill, 1.8, 1.35, .55), home: room(S.at.home, 1.8, 1.5, .65) };
  S.box = BOX; S.mood = MOOD; return S;
}
export { group, disc, rrect };
