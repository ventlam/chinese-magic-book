// 第十三到第十五组的舞台共用的底子：一块草地、一圈天空、一条小路
import { V3, make, poly, disc, crinkle, blob } from '../kit.js';
import { C, cloud, hang } from '../props.js';
export const G = .4;
export const flip = (l) => l.map(([x, z]) => [x, -z]);
export const EDGE = flip([[-6.2, -.4], [-5.8, 1.7], [-4.1, 2.85], [-1.4, 3.25], [1.5, 3.2], [4.1, 2.95], [5.8, 1.75], [6.2, 0], [5.7, -2.3], [3.4, -3.4], [.1, -3.6], [-3.5, -3.5], [-5.8, -2.5]]);
const big = (p, k, q = k) => p.map(([x, y]) => [x * k, y * q]);
// 一层层泥土，上面两层草
export function ground(b, s = 1, top = ['#a3bf78', '#b7cc88'], side = C.earth) { for (let i = 0; i < 3; i++) b.flat(crinkle(big(EDGE, 1 + (2 - i) * .008), .04, 3.4 + i, s + i), side[(i + s) % side.length], .115, .03 + i * .11, { g: 0, core: .28 }); b.flat(crinkle(EDGE, .06, 4.4, s + 20), top[0], .035, .345, { core: .45 }); b.flat(crinkle(big(EDGE, .9, .92), .05, 4, s + 30), top[1], .025, .378, { core: .45 }); }
export const road = (b, pts, s, c = '#e9dab0', y = .403) => b.flat(crinkle(flip(pts), .03, 3, s), c, .012, y, { core: .3 });
export function skyOf(cols, seed, more) { const m = make((k) => { const half = (R, h, q) => { const p = [[-R, 0], [R, 0]]; for (let i = 1; i < 14; i++) { const a = Math.PI * i / 14; p.push([Math.cos(a) * R, h + Math.sin(a) * R * .54]); } return crinkle(p, .06, 3.2, q); }; k.sheet(half(6.6, 2.3, seed), cols[0], .05, { z: -.42 }); k.sheet(half(6.2, 2.15, seed + 1), cols[1], .05, { z: -.32 }); k.sheet(half(5.8, 2.0, seed + 2), cols[2], .05, { z: -.22 }); more(k); }); m.position.set(0, .02, -4.3); return m; }
export const sun = (k, x, y) => { k.sheet(disc(.42, 1, 1, x, y, 30), C.gold[0], .05, { z: .0 }); k.sheet(disc(.29, 1, 1, x, y, 26), '#ffe7a8', .012, { z: .05, core: 0 }); };
export { cloud, hang };
export const MOOD = { key: '#fff6e0', ki: 2.5, sky: '#f7fbf8', gnd: '#cbd1ac', hi: 1.55, table: '#eff4ef', page: '#fffcf2', gobo: .09, fill: 1.5, bg: '#d8e6de', win: .35 };
export const BOX = { full: [-4.9, 5.0, 0, 5.1, -1.8, 3.2], near: [-4.9, 4.9, .05, 3.7, -1.6, 2.7], tall: [-4.9, 4.9, 0, 4.4, -1.6, 3.0] };
export const room = (p, w = 1.7, h = 1.6, dy = .7) => ({ at: p.clone().add(V3(0, dy, .1)), w, h, form: 'room' });
// 大石头、一棵树：要单独藏起来、晃一晃的，各做一个
export const boulder = (s = 1) => make((b) => b.at({ s }, () => { b.rock(.62, '#b9b2a2', { y: .34, seed: 5, g: .3 }); b.rock(.3, '#cbc3b2', { x: .52, y: .14, z: .24, seed: 9, g: .3 }); b.flat(crinkle(blob(.86, .5, 4, 12, .1), .04, 5), '#93b768', .02, .0, { core: .2 }); }));
export { poly, disc, crinkle, blob };
