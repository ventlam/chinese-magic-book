// 第七组的舞台：运动会的场地。左边一棵大树，右边一片草地，后面是一片树林
import * as T from '../three.js';
import { V3, TAU, rng, Bag, make, glowing, poly, smooth, disc, rrect, star, blob, crinkle } from '../kit.js';
import { C, plateau, pine, tree, bush, fern, rock, cloud, mountain, fence, hang } from '../props.js';

export function build() {
  const g = new T.Group(), b = new Bag(), S = { g }, G = S.G = .4;
  const base = [[-6.2, -.6], [-5.8, 1.6], [-4.1, 2.9], [-1.3, 3.3], [1.5, 3.2], [4.0, 3.0], [5.7, 1.8], [6.2, 0], [5.7, -2.3], [3.3, -3.4], [.1, -3.6], [-3.5, -3.5], [-5.8, -2.6]].map(([x, z]) => [x, -z]); plateau(b, base, .02, .32, { top: '#a4bf7c', top2: '#b7cd8e', seed: 71, n: 3 });
  // 右边的草地：浅一圈，边上一丛一丛的草
  const L = { x: 2.55, z: 1.45 }; b.flat(crinkle(blob(2.35, 1.2, 73, 13, .1), .06, 5, 3), '#cbdf9c', .02, G, { ...L, core: .4 }); b.flat(crinkle(blob(2.0, .95, 74, 12, .1), .05, 5, 4), '#dcebb0', .02, G + .018, { ...L, core: .4 });
  const r = rng(75); for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, s = r(.16, .28); b.sheet(poly([[-.07, 0], [-.02, 0], [-.09, 1]].map(([x, y]) => [x, y * s])), C.leaf[i % 3], .015, { x: L.x + Math.cos(a) * 2.25, y: G, z: L.z + Math.sin(a) * 1.12 }); b.sheet(poly([[0, 0], [.05, 0], [.1, 1]].map(([x, y]) => [x, y * s * .8])), C.leaf[3], .015, { x: L.x + Math.cos(a) * 2.25, y: G, z: L.z + Math.sin(a) * 1.12 + .01 }); }
  // 左边的大树，树荫是深一点的一块
  const X = -2.45, Z = .55; b.flat(crinkle(blob(1.6, .86, 76, 12, .1), .05, 5, 5), '#8fae6b', .02, G, { x: X, z: Z + .75, core: .4 }); tree(b, X, G, Z, 4.1, { seed: 5, pal: ['#5f8f5c', '#7ba765', '#94bd74', '#b3d089'] });
  // 后面的树林：一排排的松树，中间留一块空地
  [[-.6, -2.5, 2.5], [.55, -2.95, 2.9], [1.75, -2.45, 2.4], [3.0, -2.9, 2.9], [4.15, -2.35, 2.5], [5.1, -1.6, 1.9], [-5.2, -1.7, 2.1], [-4.4, -2.7, 2.6]].forEach(([x, z, h], i) => pine(b, x, G, z, h, i % 2 ? { c: '#6d9a63', c2: '#5c8757' } : {}));
  b.flat(crinkle(blob(1.75, .62, 77, 12, .1), .05, 5, 6), '#c9b98a', .02, G + .01, { x: 2.0, z: -1.15, core: .4 }); [[.35, -1.75, .5], [3.75, -1.45, .45]].forEach(([x, z, s]) => bush(b, x, G - .02, z, s)); fern(b, 1.1, G, -1.75, .4, C.leaf[3]); fern(b, 2.9, G, -1.8, .4, C.leaf[1]);
  mountain(b, -5.6, .4, -3.7, 2.8, 2.2, { seed: 78, pal: ['#a9bcae', '#98aea1', '#bccabd'] }); mountain(b, .6, .3, -4.1, 3.4, 2.5, { seed: 79, pal: ['#b7c7ba', '#a7baae', '#c8d4c8'] }); mountain(b, 5.5, .5, -3.9, 2.7, 2.4, { seed: 80, pal: ['#a9bcae', '#98aea1', '#bccabd'] });
  [[-5.5, .9, .55], [5.4, .55, .5], [-.35, -.5, .36]].forEach(([x, z, s]) => bush(b, x, G - .03, z, s)); [[-4.9, 2.4, .5, C.leaf[3]], [4.9, 2.4, .5, C.leaf[1]], [-.2, 3.0, .4, C.leaf[3]]].forEach(([x, z, s, c]) => fern(b, x, G, z, s, c)); [[5.0, -.35, .2], [-4.6, .1, .18], [.2, .25, .14]].forEach(([x, z, s]) => rock(b, x, G, z, s)); fence(b, -6.0, -.2, -4.4, -1.0, G, { h: .42 });
  g.add(b.mesh());
  const sky = S.sky = make((k) => { const half = (R, h, seed) => { const p = [[-R, 0], [R, 0]]; for (let i = 1; i < 14; i++) { const q = Math.PI * i / 14; p.push([Math.cos(q) * R, h + Math.sin(q) * R * .54]); } return crinkle(p, .06, 3.2, seed); }; k.sheet(half(6.6, 2.3, 81), '#c3e2ea', .05, { z: -.42 }); k.sheet(half(6.2, 2.15, 82), '#d8edf0', .05, { z: -.32 }); k.sheet(half(5.8, 2.0, 83), '#ecf6f3', .05, { z: -.22 }); cloud(k, -2.9, 4.6, .02, 1.9); cloud(k, 3.3, 4.8, .02, 1.7); cloud(k, .5, 4.2, .02, 1.3); [[-1.2, 5.4, .5, .13], [2.0, 5.3, .5, .13], [4.6, 4.3, .4, .12]].forEach(([x, y, l, s]) => hang(k, x, y, .1, l, s)); }); sky.position.set(0, .02, -4.3); g.add(sky);
  S.spots = { child: V3(-4.2, G, 1.75), sprite: V3(-.45, G, 1.95) }; S.tree = V3(X, G, Z);
  // 种花、放东西的地方。树上、树下、草地上、树林里，四块不挨着
  S.at = { shade: V3(X + .15, G + .02, Z + 1.0), lawn: V3(L.x, G + .05, L.z + .1), crown: V3(X + .1, G + 2.72, Z + .55), woods: V3(2.0, G + .03, -1.1) };
  S.area = { shade: { at: V3(X + .1, G + .04, Z + .92), w: 2.5, d: .95, form: 'lawn' }, lawn: { at: V3(L.x, G + .06, L.z + .1), w: 3.7, d: 1.5, form: 'lawn' }, crown: { at: V3(X, G + 3.0, Z + .3), w: 2.3, h: 1.35, form: 'room' }, woods: { at: V3(2.0, G + 1.0, -1.35), w: 3.0, h: 1.6, form: 'room' } };
  S.box = { full: [-4.9, 4.9, 0, 5.1, -1.8, 3.2], near: [-4.5, 4.45, .1, 4.3, -1.6, 2.8], tall: [-4.5, 4.45, 0, 4.7, -1.6, 3.0] };
  S.mood = { key: '#fff6e0', ki: 2.45, sky: '#f8fcf8', gnd: '#cbd0a8', hi: 1.5, table: '#f1f4ee', page: '#fffbf0', gobo: .1, fill: 1.5, bg: '#dce4d6', win: .3 };
  return S;
}
