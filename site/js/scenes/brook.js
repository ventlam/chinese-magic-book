// 第十六组的舞台：上学路上的小河。中间一座木桥，桥下是水，右边一棵大树，过了桥就是学校
import * as T from '../three.js';
import { V3, Bag, make, group, rrect, poly, smooth } from '../kit.js';
import { C, tree, pine, bush, fern, flower, rock, mountain, house } from '../props.js';
import { G, flip, ground, road, skyOf, sun, cloud, hang, MOOD, BOX, room, crinkle, blob } from './land.js';

export const DECK = G + .98, HALF = 1.62, BZ = -.35;
const plankM = (x, w = .36, y = 0, rz = 0) => make((b) => { b.box(w, .1, 1.05, C.wood[1], { x, y, rz, g: .1 }); b.box(w * .82, .012, 1.0, C.wood[2] || '#d9b27a', { x, y: y + .1, rz, g: 0 }); });
export function build() {
  const g = new T.Group(), b = new Bag(), w = new Bag(), S = { g, G };
  ground(b, 5, ['#a9c87e', '#bfd694']);
  // 小河从后面流过来，在桥前面积成一个小水塘
  b.flat(crinkle(flip([[-1.05, -3.3], [-1.2, -1.6], [-1.42, -.4], [-1.55, .75], [-.9, 1.32], [.2, 1.45], [1.2, 1.25], [1.55, .7], [1.42, -.4], [1.15, -1.6], [1.0, -3.3]]), .05, 3, 8), '#5fa6bb', .014, .404, { core: .1 }); b.flat(crinkle(flip([[-.8, -3.2], [-.95, -1.4], [-1.15, .5], [-.6, 1.05], [.3, 1.18], [.95, .95], [1.2, .5], [.95, -1.4], [.75, -3.2]]), .05, 3, 9), '#7dbccd', .008, .42, { core: 0 });
  [[-.5, .75, .8, .07], [.55, .4, .7, .06], [.1, -1.7, .9, .07], [-.2, -2.5, .7, .06]].forEach(([x, z, L, h], i) => b.flat(crinkle(blob(L * .5, h, i + 5, 12, .1), .02, 4, i), '#d5eef3', .006, .43, { x, z, core: 0 }));
  road(b, [[-6.0, -.1], [-4.4, .0], [-3.2, -.05], [-3.1, -.7], [-4.4, -.75], [-6.0, -.9]], 3); road(b, [[3.1, -.05], [4.4, .0], [5.9, .1], [6.0, -.7], [4.4, -.75], [3.1, -.7]], 5); road(b, [[-5.6, 2.75], [-3, 2.95], [0, 3.05], [3, 2.95], [5.4, 2.6], [5.6, 1.9], [3, 2.2], [0, 2.3], [-3, 2.2], [-5.8, 2.0]], 7, '#efe0b8');
  // 桥：两头是坡，中间是平的，四根桩子站在水里
  [-1, 1].forEach((s) => { b.sheet(poly([[s * HALF, 0], [s * HALF, DECK - G + .02], [s * (HALF + 1.5), 0]]), C.wood[0], .95, { x: 0, y: G, z: BZ - .47, g: .2 }); for (let i = 0; i < 6; i++) { const t = (i + .5) / 6, x = s * (HALF + 1.5 * t), y = G + (DECK - G) * (1 - t); b.box(.235, .06, 1.05, i % 2 ? C.wood[1] : '#d9b27a', { x, y: y - .02, z: BZ, rz: s * -.575, g: 0 }); } [-.42, .42].forEach((z) => { b.box(.16, DECK - .12, .16, C.wood[0], { x: s * 1.42, y: .1, z: BZ + z }); }); });
  [-.36, .36].forEach((z) => b.box(HALF * 2, .1, .12, C.wood[0], { y: DECK - .13, z: BZ + z }));
  tree(b, 4.55, G, -1.05, 2.9, { seed: 12, pal: ['#6f9d63', '#88b271', '#a4c684', '#c0d99c'] });
  [[-5.4, -1.7, 2.2], [-4.3, -2.6, 1.8], [-2.6, -2.7, 1.5]].forEach(([x, z, h], i) => pine(b, x, G, z, h, i % 2 ? { c: '#7f9f68', c2: '#6f8f5a' } : {})); [[-3.4, -1.5, .42], [2.6, -1.9, .4], [5.7, .75, .36]].forEach(([x, z, s]) => bush(b, x, G - .02, z, s)); [[-1.95, 1.2, .34, C.leaf[3]], [1.95, 1.15, .34, C.leaf[1]], [-5.5, .9, .4, C.leaf[2]]].forEach(([x, z, s, c]) => fern(b, x, G - .01, z, s, c)); [[-2.35, .85, .22, '#d8493a'], [2.45, .75, .22, '#f2b92f'], [-3.6, 1.35, .2, '#ffffff'], [3.4, 1.55, .2, '#5a8fce']].forEach((a) => flower(b, a[0], G - .01, a[1], a[2], a[3])); [[-1.8, -1.6, .2], [1.75, -1.5, .18], [-1.75, .95, .14]].forEach(([x, z, s]) => rock(b, x, G, z, s));
  // 桥那头是学校：红房子，屋顶上有一面小旗
  house(b, w, 3.55, G, -2.75, 1.7, 1.1, .85, { wall: '#fbe6c4', roof: ['#d8674e', '#e98a6c', '#c2543e'], win: [[-.5, .4, .3, .44], [.5, .4, .3, .44]], door: [0, .42, .78, '#5d9390'] }); b.box(.05, 1.0, .05, C.wood[0], { x: 3.55, y: G + 1.75, z: -2.7 }); b.sheet(smooth([[0, 0], [.32, .06], [.6, -.02], [.6, .3], [.32, .38], [0, .32]], 4), '#d8493a', .03, { x: 3.58, y: G + 2.4, z: -2.7 });
  mountain(b, -4.6, .3, -3.8, 3.2, 2.5, { seed: 151, pal: ['#a9bcae', '#98aea1', '#bccabd'] }); mountain(b, .3, .1, -4.0, 3.6, 2.7, { seed: 152, pal: ['#b7c7ba', '#a7baae', '#c8d4c8'] });
  g.add(b.mesh(), S.win = w.mesh(undefined, { cast: false }));
  // 桥面：好的时候一块挨一块；刮坏的时候中间掉了三块，断板子翘着。栏杆修好了才有
  const at = (m) => { m.position.set(0, DECK - .06, BZ); return m; }; S.planks = Array.from({ length: 9 }, (_, i) => at(plankM(-HALF + .18 + i * .36))); S.gap = [3, 4, 5]; S.broke = group(at(plankM(-.62, .34, -.06, -.32)), at(plankM(.66, .34, -.08, .34))); S.rail = make((q) => { [-1, 1].forEach((k) => { for (let i = 0; i < 5; i++) q.box(.09, .52, .09, '#c8644c', { x: -HALF + .1 + i * .76, y: DECK, z: BZ + k * .47 }); q.box(HALF * 2 + .1, .08, .07, '#e08f6f', { y: DECK + .46, z: BZ + k * .47 }); }); for (let i = 0; i < 8; i++) q.sheet(poly([[-.1, 0], [.1, 0], [0, -.2]]), ['#f4bd3c', '#ffffff', '#5d9390', '#d8493a'][i % 4], .02, { x: -1.35 + i * .385, y: DECK + .46, z: BZ + .53 }); });
  S.planks.forEach((m) => g.add(m)); g.add(S.broke, S.rail); S.bridge = (k) => { S.planks.forEach((m, i) => { m.visible = k !== 'broken' || !S.gap.includes(i); m.position.y = DECK - .06; }); S.broke.visible = k === 'broken'; S.rail.visible = k === 'whole'; }; S.bridge('plain');
  const sky = S.sky = skyOf(['#b3dce8', '#cdebf0', '#eef8f2'], 154, (k) => { sun(k, -3.0, 4.6); cloud(k, -4.3, 3.8, .02, 1.6); cloud(k, .6, 5.0, .02, 1.8); cloud(k, 4.2, 4.3, .02, 1.5); [[-1.4, 5.4, .5, .13], [2.9, 5.2, .5, .13]].forEach(([x, y, l, s]) => hang(k, x, y, .1, l, s)); }); g.add(sky);
  S.spots = { child: V3(-4.75, G, 1.45), sprite: V3(5.15, G, 1.5) };
  S.at = { on: V3(0, DECK + .04, BZ + .12), under: V3(0, .43, .55), tree: V3(3.55, G, .45) }; S.area = { on: room(S.at.on, 1.7, 1.15, .5), under: room(S.at.under, 1.7, .82, .3), tree: room(S.at.tree, 1.6, 1.3, .55) };
  S.head = V3(-HALF - 1.55, G, BZ); S.foot = V3(HALF + 1.55, G, BZ); S.glyph = V3(0, G, 2.45); S.box = { ...BOX }; S.mood = MOOD; return S;
}
// 走在桥上的时候，脚踩在哪么高
export const deckY = (x) => { const a = Math.abs(x); return a <= HALF ? DECK + .05 : a >= HALF + 1.5 ? G : G + (DECK - G + .05) * (1 - (a - HALF) / 1.5); };
export { rrect };
