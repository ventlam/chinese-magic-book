// 第十五组的舞台：高高的云上。一条路往左，一条路往右，最里面是一座云做的大门，门后面就是小龙的家
import * as T from '../three.js';
import { V3, Bag, make, group, disc, smooth, rrect, arch, hole, ring, poly, star } from '../kit.js';
import { C, tree, fern, flower, mountain } from '../props.js';
import { G, flip, ground, road, skyOf, sun, cloud, hang, MOOD, BOX, room, boulder, crinkle, blob } from './land.js';

const PAL = [['#6f9d63', '#88b271', '#a4c684', '#c0d99c'], ['#d98a72', '#e7a78f', '#f2c3ad', '#f9ddcd']];
const puff = (b, x, y, z, s, c = '#ffffff', c2 = '#e6f0f4') => { [[-.5, 0, .42, c2], [.5, .02, .4, c2], [0, .16, .5, c2], [-.26, -.06, .38, c], [.28, -.05, .38, c], [0, .02, .4, c]].forEach(([dx, dy, r, q], i) => b.sheet(disc(r * s, 1.12, 1, 0, 0, 22), q, .06, { x: x + dx * s, y: y + dy * s, z: z + i * .03, core: .1 })); };
// 云门：五块拼起来。左柱、右柱、门楣、门牌、门环
export const PIECES = ['left', 'right', 'beam', 'sign', 'knob'];
export const gatePiece = (k) => make((b) => {
  if (k === 'left' || k === 'right') { const s = k === 'left' ? -1 : 1; b.sheet(rrect(s * .98 - .17, 0, .34, 1.75, .05), '#fffaf0', .3, { z: -.15, g: .16 }); b.sheet(rrect(s * .98 - .2, 0, .4, .16, .04), C.teal[1], .34, { z: -.17 }); [.5, .9, 1.3].forEach((y) => b.sheet(smooth([[-.11, 0], [-.05, .07], [.02, .02], [.1, .08], [.12, .02], [.03, -.05], [-.06, -.02]], 4), C.teal[3], .01, { x: s * .98, y, z: .15, core: 0 })); }
  if (k === 'beam') { b.sheet(smooth([[-1.5, 1.72], [-1.62, 2.02], [-1.05, 1.98], [0, 2.1], [1.05, 1.98], [1.62, 2.02], [1.5, 1.72], [0, 1.78]], 5), '#e08f6f', .42, { z: -.21 }); b.sheet(smooth([[-1.2, 1.98], [-.6, 2.28], [0, 2.4], [.6, 2.28], [1.2, 1.98], [0, 2.1]], 5), '#c8644c', .36, { z: -.18 }); }
  if (k === 'sign') { b.sheet(rrect(-.42, 1.36, .84, .36, .06), '#f4bd3c', .1, { z: .12 }); b.sheet(rrect(-.36, 1.41, .72, .26, .04), '#fff3d2', .012, { z: .22, core: 0 }); [-.18, 0, .18].forEach((x) => b.sheet(star(.075, .5), '#c8644c', .008, { x, y: 1.54, z: .232, core: 0 })); }
  if (k === 'knob') { b.sheet(rrect(-.8, 0, .79, 1.34, .02), '#5d9390', .08, { z: -.04 }); b.sheet(rrect(.01, 0, .79, 1.34, .02), '#5d9390', .08, { z: -.04 }); [-.16, .16].forEach((x) => { b.sheet(ring(.07, .11, 0, Math.PI * 2, 20), '#f4bd3c', .04, { x, y: .62, z: .05 }); b.sheet(disc(.045, 1, 1, x, .73, 14), '#e9b44c', .04, { z: .06 }); }); [[-.6, .3], [-.6, 1.05], [.6, .3], [.6, 1.05]].forEach(([x, y]) => b.sheet(disc(.035, 1, 1, x, y, 10), '#f4bd3c', .02, { z: .04, core: 0 })); }
});
const treeM = (h, seed, p = 0) => make((q) => tree(q, 0, 0, 0, h, { seed, pal: PAL[p] }));
export function build() {
  const g = new T.Group(), b = new Bag(), S = { g, G };
  ground(b, 6, ['#a9cfa4', '#c2dfb4'], ['#e4edf0', '#f2f7f8', '#d5e4ea', '#ffffff', '#e9f1f3', '#dbe8ec']);
  // 四边绕着云
  [[-5.6, .25, 2.5, .8], [-3.6, .2, 3.15, .7], [3.9, .2, 3.1, .75], [5.7, .25, 2.2, .8], [-6.1, .3, .2, .7], [6.15, .3, -.2, .7], [.2, .12, 3.5, .62]].forEach(([x, y, z, s]) => puff(b, x, y, z, s));
  // 岔路：一条往左，一条往右，一条去云门
  road(b, [[-.75, 3.1], [-.6, 1.6], [-1.6, 1.15], [-3.0, 1.35], [-4.9, 1.45], [-5.7, 1.0], [-5.6, .45], [-4.7, .65], [-3.0, .55], [-1.3, .35], [-.4, .15], [-.35, -1.5], [.45, -1.5], [.5, .15], [1.4, .35], [3.0, .55], [4.7, .65], [5.6, .45], [5.7, 1.0], [4.9, 1.45], [3.0, 1.35], [1.7, 1.15], [.7, 1.6], [.85, 3.1]], 3, '#f1e6c4');
  [[-5.3, 1.9, .24, '#d8493a'], [5.35, 1.75, .24, '#f2b92f'], [-1.6, 2.6, .2, '#5a8fce'], [1.7, 2.6, .2, '#d98a72']].forEach((a) => flower(b, a[0], G - .01, a[1], a[2], a[3])); [[-1.9, -1.5, .4, C.leaf[3]], [1.95, -1.5, .4, C.leaf[1]]].forEach(([x, z, s, c]) => fern(b, x, G - .01, z, s, c));
  mountain(b, -4.9, .3, -3.7, 3.0, 2.6, { seed: 141, pal: ['#c3d4de', '#b2c7d3', '#d5e2e9'] }); mountain(b, 4.9, .3, -3.7, 3.0, 2.6, { seed: 143, pal: ['#c3d4de', '#b2c7d3', '#d5e2e9'] }); [[-3.4, .55, -2.9, .95], [3.4, .55, -2.9, .95], [-1.75, .5, -2.95, .7], [1.75, .5, -2.95, .7]].forEach(([x, y, z, s]) => puff(b, x, y, z, s));
  g.add(b.mesh()); S.win = null;
  // 云门，一块一块找回来
  S.gate = V3(0, G, -2.35); S.pieces = Object.fromEntries(PIECES.map((k) => { const m = gatePiece(k); m.position.copy(S.gate); m.visible = false; g.add(m); return [k, m]; }));
  // 左右两边各有两棵树、一块大石头
  const put = (m, x, z) => { m.position.set(x, G, z); return m; }; S.stoneL = put(boulder(1.05), -4.35, 2.05); S.stoneR = put(boulder(1.05), 4.35, 2.05); S.treesL = [put(treeM(2.1, 21), -4.95, -.25), put(treeM(2.1, 22), -2.6, -.25)]; S.treesR = [put(treeM(2.1, 23), 2.6, -.25), put(treeM(2.1, 24), 4.95, -.25)]; S.sides = group(S.stoneL, S.stoneR, ...S.treesL, ...S.treesR); g.add(S.sides);
  // 三条路，只在说到“走哪一条”的时候出来
  S.tri = make((q) => { road(q, [[-.5, 1.0], [-1.3, .2], [-3.2, -1.2], [-3.9, -1.9], [-3.0, -2.2], [-2.2, -1.5], [-.7, -.1], [-.1, .7]], 3, '#f6ecd0', .418); road(q, [[-.32, 1.0], [-.34, -1.2], [-.3, -2.2], [.36, -2.2], [.38, -1.2], [.34, 1.0]], 4, '#f6ecd0', .431); road(q, [[.5, 1.0], [1.3, .2], [3.2, -1.2], [3.9, -1.9], [3.0, -2.2], [2.2, -1.5], [.7, -.1], [.1, .7]], 5, '#f6ecd0', .444); }, null, { cast: false }); S.tri.visible = false; g.add(S.tri);
  // 正中一棵大树、一块大石头：前面、后面、上面、旁边
  S.midTree = put(treeM(2.9, 31), -1.75, .15); S.midStone = put(boulder(1.35), 1.7, .55); S.mids = group(S.midTree, S.midStone); S.mids.visible = false; g.add(S.mids);
  // 三个树桩
  S.stumps = group(...[-1.9, 0, 1.9].map((x) => put(make((q) => { q.tube(.42, .46, .26, 18, C.wood[1], { g: .2 }); q.tube(.4, .4, .02, 18, '#f0d3a0', { y: .26, g: 0 }); q.tube(.22, .22, .008, 16, '#d9b27a', { y: .28, g: 0 }); }), x, 1.85))); S.stumps.visible = false; g.add(S.stumps);
  const sky = S.sky = skyOf(['#a9d3ea', '#c6e4f2', '#eaf6fa'], 144, (k) => { sun(k, -2.6, 4.7); cloud(k, -4.2, 3.7, .02, 1.9); cloud(k, 1.2, 5.0, .02, 1.9); cloud(k, 4.4, 3.9, .02, 1.7); cloud(k, -.6, 4.1, .02, 1.2); [[-3.4, 5.1, .5, .14], [-1.0, 5.5, .4, .11], [2.9, 5.2, .5, .14]].forEach(([x, y, l, s]) => hang(k, x, y, .1, l, s)); }); g.add(sky);
  S.spots = { child: V3(-1.15, G, 2.45), sprite: V3(1.15, G, 2.45) }; S.side = { child: V3(5.3, G, 1.2), sprite: V3(-5.3, G, 1.2) }; S.start = V3(0, G, 1.35);
  S.at = { 'left-mid': V3(-3.78, G, .05), 'left-stone': V3(-3.0, G, 2.15), 'right-mid': V3(3.78, G, .05), 'right-stone': V3(3.0, G, 2.15), left: V3(-1.9, G + .3, 1.85), mid: V3(0, G + .3, 1.85), right: V3(1.9, G + .3, 1.85), 'tree-front': V3(-1.95, G, 1.3), 'tree-back': V3(-1.05, G, -.8), 'stone-top': V3(1.65, G + 1.0, .6), 'stone-side': V3(3.05, G, .75), 'way-left': V3(-2.75, G, -1.15), 'way-mid': V3(0, G, -1.2), 'way-right': V3(2.75, G, -1.15) };
  S.area = Object.fromEntries(Object.entries(S.at).map(([k, p]) => [k, room(p, /^way|mid$/.test(k) ? 1.45 : 1.4, 1.5, .65)])); for (const [k, a] of Object.entries({ 'tree-front': [1.3, 1.0, .42], 'tree-back': [1.3, .95, .8], 'stone-top': [1.3, 1.0, .5], 'stone-side': [1.36, 1.1, .5] })) S.area[k] = room(S.at[k], ...a); S.crowd = (side, i) => V3((side ? 1 : -1) * (1.55 + (i % 3) * 1.12), G, i < 3 ? 1.0 : 2.0);
  S.box = BOX; S.mood = { ...MOOD, bg: '#d3e6ee', gnd: '#cfdcd2', sky: '#fafdff' }; return S;
}
export { arch, hole, poly };
