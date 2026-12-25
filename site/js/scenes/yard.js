// 第十三组的舞台：河边的一块空地。左边一只草窝，窝里一颗大蛋；中间空着，等着种花种树
import * as T from '../three.js';
import { V3, Bag, make, group, rrect, disc } from '../kit.js';
import { C, pine, tree, bush, fern, flower, rock, mountain, house } from '../props.js';
import { G, flip, ground, road, skyOf, sun, cloud, hang, MOOD, BOX, room, boulder, crinkle, blob } from './land.js';
import { egg } from '../zoo.js';

export const nestM = (s = 1) => make((b) => b.at({ s }, () => { b.tube(.62, .78, .26, 22, '#c39a5c', { g: .2 }); b.tube(.56, .6, .03, 22, '#a87f43', { y: .235, g: 0 }); for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2, r = .72; b.sheet(rrect(-.24, -.018, .48, .036, .008), ['#d9b570', '#b98f4e', '#e6c98a', '#a87f43'][i % 4], .02, { x: Math.cos(a) * r, y: .1 + (i % 3) * .07, z: Math.sin(a) * r, ry: -a + Math.PI / 2, rz: ((i * 7) % 5 - 2) * .13, core: .2 }); } }));
export function build() {
  const g = new T.Group(), b = new Bag(), w = new Bag(), S = { g, G };
  ground(b, 2, ['#a8c47c', '#bdd38f']);
  // 后面流过的小河
  b.flat(crinkle(flip([[-1.6, -3.45], [-.9, -2.7], [1.6, -2.45], [4.2, -2.5], [5.9, -1.7], [5.75, -2.5], [3.6, -3.3], [.4, -3.55]]), .05, 3, 8), '#5fa6bb', .014, .404, { core: .1 }); [[1.6, -2.85, 1.5, .09], [3.6, -2.75, 1.1, .08], [-.3, -3.1, .8, .07]].forEach(([x, z, L, h], i) => b.flat(crinkle(blob(L, h, i + 5, 12, .1), .02, 4, i), '#c3e4ea', .008, .42, { x, z, core: 0 }));
  road(b, [[-5.9, 1.9], [-4.6, 1.7], [-3.7, 1.2], [-3.5, .35], [-3.9, .2], [-4.3, .75], [-5.0, 1.05], [-6.0, 1.1]], 3); road(b, [[4.0, 2.9], [3.9, 1.6], [4.6, .4], [5.3, .5], [4.8, 1.6], [5.0, 2.7]], 5);
  // 中间那块翻松的地
  b.flat(crinkle(flip([[-2.9, -.95], [-2.95, .9], [-2.5, 2.35], [0, 2.55], [2.9, 2.4], [3.45, 1.0], [3.3, -.95], [.2, -1.2]]), .06, 3.2, 9), '#c9dba0', .012, .404, { core: .4 });
  for (let i = 0; i < 9; i++) { const x = -2.7 + i * .78; b.box(.05, .4, .05, C.wood[1], { x, y: G, z: -1.55 }); if (i < 8) [.14, .28].forEach((y) => b.box(.78, .04, .03, C.wood[0], { x: x + .39, y: G + y, z: -1.55 })); }
  tree(b, -5.35, G, -1.75, 2.7, { seed: 12, pal: ['#6f9d63', '#88b271', '#a4c684', '#c0d99c'] }); house(b, w, 4.75, G, -1.55, 1.35, .95, .85, { wall: '#f6e4c1', roof: ['#5d9390', '#74a5a0', '#4d7f80'], win: [[-.4, .36, .28, .4], [.4, .36, .28, .4]], door: [0, .38, .7, '#c8644c'], chimney: 1 });
  [[-3.0, -2.5, 1.8], [5.75, -.4, 1.4], [-5.95, -.2, 1.3]].forEach(([x, z, h], i) => pine(b, x, G, z, h, i % 2 ? { c: '#7f9f68', c2: '#6f8f5a' } : {})); [[-5.5, .75, .42], [5.6, 1.5, .42], [-2.1, -2.0, .36]].forEach(([x, z, s]) => bush(b, x, G - .02, z, s)); [[-5.0, 2.3, .42, C.leaf[3]], [4.4, 2.4, .42, C.leaf[1]]].forEach(([x, z, s, c]) => fern(b, x, G - .01, z, s, c)); [[-3.3, 2.4, .24, '#d8493a'], [-5.6, 1.6, .22, '#f2b92f'], [5.45, .6, .22, '#5a8fce'], [3.6, 2.45, .2, '#f1e0b4']].forEach((a) => flower(b, a[0], G - .01, a[1], a[2], a[3])); [[-1.4, -2.45, .16], [5.2, -2.2, .18]].forEach(([x, z, s]) => rock(b, x, G, z, s));
  mountain(b, -5.0, .3, -3.7, 3.0, 2.4, { seed: 121, pal: ['#a9bcae', '#98aea1', '#bccabd'] }); mountain(b, .6, .1, -4.0, 3.8, 2.9, { seed: 122, pal: ['#b7c7ba', '#a7baae', '#c8d4c8'] }); mountain(b, 5.4, .4, -3.9, 2.8, 2.4, { seed: 123, pal: ['#a9bcae', '#98aea1', '#bccabd'] });
  g.add(b.mesh(), S.win = w.mesh(undefined, { cast: false }));
  // 草窝和蛋
  S.nest = V3(-4.35, G, -.45); const n = nestM(1.05); n.position.copy(S.nest); g.add(n); S.egg = egg(); S.egg.g.position.copy(S.nest).add(V3(0, .2, .02)); S.egg.g.scale.setScalar(1.12); g.add(S.egg.g);
  // 认地方用的：大石头、小石头、一棵大树，平时藏着
  S.big = V3(-2.2, G, .1); S.small = V3(.15, G, 1.75); S.tree = V3(2.5, G, -.35); const st1 = boulder(1.35), st2 = boulder(.62), tr = make((q) => tree(q, 0, 0, 0, 3.0, { seed: 5, pal: ['#6f9d63', '#88b271', '#a4c684', '#c0d99c'] })); st1.position.copy(S.big); st2.position.copy(S.small); tr.position.copy(S.tree); S.marks = group(st1, st2, tr); S.marks.visible = false; g.add(S.marks); S.at = { big: V3(-2.2, G + .98, .1), small: V3(.15, G + .44, 1.75), tree: V3(2.35, G, .55), lawn: V3(-1.05, G, 2.3) };
  const sky = S.sky = skyOf(['#b5dbe2', '#cfeae8', '#eef8f0'], 124, (k) => { sun(k, -2.2, 4.75); cloud(k, -4.0, 4.0, .02, 1.6); cloud(k, .8, 5.0, .02, 1.8); cloud(k, 4.3, 4.1, .02, 1.4); [[-3.0, 5.2, .5, .13], [3.0, 5.2, .5, .13]].forEach(([x, y, l, s]) => hang(k, x, y, .1, l, s)); }); g.add(sky);
  S.spots = { child: V3(4.6, G, 1.55), sprite: V3(-5.35, G, 1.35) }; S.stand = { dad: V3(-2.3, G, .85), mum: V3(-.75, G, .85), cat: V3(.85, G, 1.1), dog: V3(2.45, G, 1.1) };
  S.area = { ...Object.fromEntries(Object.entries(S.stand).map(([k, p]) => [k, room(p, 1.45, k === 'cat' || k === 'dog' ? 1.5 : 2.2, k === 'cat' || k === 'dog' ? .7 : 1.05)])), big: room(S.at.big, 1.7, 1.25, .5), small: room(S.at.small, 1.5, 1.2, .5), tree: room(S.at.tree, 1.6, 1.35, .6) };
  S.glyph = V3(.6, G, 2.45); S.box = BOX; S.mood = MOOD; return S;
}
export { disc };
