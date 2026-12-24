// 第一组的舞台：夜里的城门、两扇门、两盏灯
import * as T from '../three.js';
import { V3, TAU, rng, Bag, make, group, paper, glowing, poly, smooth, disc, rrect, arch, star, ring, band, hole, blob, crinkle, scaleP } from '../kit.js';
import { C, plateau, pine, tree, bush, fern, coral, flower, rock, cloud, win, winFrame, tower, house, mountain, stairs, fence, hang, water, wave, bridge, roofCone } from '../props.js';
import { lampPost, moon } from '../actors.js';

export function build() {
  const g = new T.Group(), b = new Bag(), w = new Bag(), S = { g, flaps: [], tick: [] };
  // 地
  const base = [[-6.2, -.6], [-5.6, 1.5], [-3.9, 2.7], [-1.4, 3.1], [1.3, 3.0], [3.6, 2.75], [5.2, 1.7], [6.1, .1], [5.7, -2.2], [3.4, -3.5], [-.2, -3.8], [-3.6, -3.5], [-5.7, -2.4]].map(([x, z]) => [x, -z]);
  plateau(b, base, .02, .3, { top: '#9aa673', top2: '#a9b37f', seed: 3, n: 3 });
  const G = .38; S.G = G;
  b.at({ x: -.4, z: -2.35 }, () => plateau(b, blob(4.1, 1.35, 6, 12, .12), G, 1.2, { top: '#7f9862', top2: '#8fa56c', seed: 9 }));
  b.at({ x: 4.55, z: -1.7 }, () => plateau(b, blob(1.45, 1.35, 4, 10, .14), G, .95, { top: '#7f9862', top2: '#8fa56c', seed: 12 }));
  b.at({ x: -4.9, z: -1.7 }, () => plateau(b, blob(1.15, 1.1, 8, 10, .14), G, .8, { top: '#7f9862', seed: 15 }));
  // 门前的石子路
  const pth = [[-2.7, .15], [-1.15, .15], [-.7, 1.1], [.5, 1.7], [2.2, 1.35], [3.1, 1.7], [2.2, 2.4], [.2, 2.55], [-1.9, 2.4], [-3.0, 1.5]]; b.flat(crinkle(pth.map(([x, z]) => [x, -z]), .05, 4, 5), '#dccba0', .02, G, { core: .6 }); const r = rng(33); for (let i = 0; i < 26; i++) { const x = r(-2.4, 2.6), z = r(1.0, 2.35); b.flat(smooth(blob(r(.07, .15), r(.05, .1), i + 2, 7, .3), 3), r() < .5 ? '#c9b487' : '#eadcb8', .014, G + .02, { x, z, core: .5 }); }
  // 城堡
  const top = 1.29; tower(b, w, -.1, top - .4, -2.7, .62, 3.0, { roof: [C.teal[1], C.teal[0]], flag: C.terra[0], win: [[-.25, .62], [.2, .3, .8]] }); tower(b, w, 1.35, top - .3, -2.45, .44, 2.35, { roof: [C.rose[0], C.rose[1]], win: [[0, .62]] }); tower(b, w, -1.75, top - .3, -2.55, .46, 2.5, { roof: [C.slate[0], C.slate[1]], win: [[0, .6]] }); tower(b, w, 2.45, top - .3, -2.15, .32, 1.55, { roof: [C.teal[1], C.teal[2]], flag: C.gold[0], win: [[0, .55]] }); tower(b, w, -3.1, top - .3, -2.2, .34, 1.7, { roof: [C.rose[2], C.rose[1]], flag: C.teal[1], win: [[0, .55]] });
  house(b, w, .75, top, -1.62, 1.15, .85, .8, { wall: C.wall[0], roof: C.slate, win: [[-.24, .3, .2, .36], [.24, .3, .2, .36], [0, .95, .16, .26]], chimney: 1 }); house(b, w, -.55, top, -1.55, .95, 1.05, .7, { wall: C.rose[2], roof: C.teal, win: [[0, .42, .22, .42], [0, 1.05, .15, .24]] }); house(b, w, 1.85, top, -1.5, .8, .5, .7, { wall: C.wall[1], roof: C.terra, win: [[0, .16, .2, .3]] }); house(b, w, -2.35, top, -1.55, .85, .55, .7, { wall: C.wall[1], roof: C.terra, win: [[0, .18, .2, .3]], chimney: 1 });
  // 城门楼
  const GX = -1.05, GZ = -.62, gw = 2.35, gh = 2.55; S.gate = V3(GX, G, GZ);
  b.at({ x: GX, y: G, z: GZ }, () => {
    b.sheet(hole(poly([[-gw / 2, 0], [gw / 2, 0], [gw / 2, gh], [-gw / 2, gh]]), arch(1.36, 1.92, 0, 0)), C.wall[1], .14, { y: -.004, z: -.07, g: .24 });
    const q = rng(17); for (let i = 0; i < 9; i++) for (let k = 0; k < 8; k++) { const x = -gw / 2 + .16 + k * .29 + (i % 2) * .14, y = .16 + i * .27; if (x > gw / 2 - .1 || (Math.abs(x) < .92 && y < 2.12) || q() < .35) continue; b.sheet(rrect(-.11, -.07, .22, .14, .02), q() < .5 ? C.wall[0] : '#eed9b4', .012, { x, y, z: .07, g: 0 }); }
    b.sheet(ring(.7, .9, 0, Math.PI, 26), C.cream, .05, { y: 1.24, z: .06 }); [-1, 1].forEach((s) => b.sheet(rrect(-.1, 0, .2, 1.24, .01), C.cream, .05, { x: s * .8, z: .06 })); for (let i = 1; i < 8; i++) { const a = i / 8 * Math.PI; b.sheet(rrect(-.006, .7, .012, .2, .002), '#c9b48a', .006, { y: 1.24, z: .112, rz: a - Math.PI / 2, core: 0 }); }
    b.sheet(rrect(-gw / 2 - .08, gh - .02, gw + .16, .15, .02), C.cream, .24, { z: -.12 }); for (let i = 0; i < 6; i++) b.box(.25, .27, .2, C.wall[1], { x: -gw / 2 + .16 + i * (gw - .32) / 5, y: gh + .13, g: .06 });
    b.box(gw, gh * .96, .1, '#4a5a5c', { z: -1.0 }); [-1, 1].forEach((s) => b.box(.1, gh * .96, .95, C.wall[2], { x: s * (gw / 2 - .05), z: -.54 }));
    winFrame(b, 0, 2.08, .075, .2, .34, C.cream); w.at({ x: GX, y: G, z: GZ }, () => win(w, 0, 2.08, .074, .2, .34));
  }); w.at({ x: GX, y: G, z: GZ }, () => w.sheet(rrect(-1.0, .02, 2.0, 2.1, .02), '#ffe6ae', .01, { z: -.94 }));
  [[-1, .4], [1, .4]].forEach(([s, rr]) => tower(b, w, GX + s * (gw / 2 + .22), G - .02, GZ - .1, rr, 2.75, { roof: s < 0 ? [C.teal[1], C.teal[0]] : [C.slate[2], C.slate[0]], rh: 1.45, win: [[.1 * -s, .66]], flag: s < 0 ? C.gold[0] : null }));
  // 山、树、花
  mountain(b, -5.6, .7, -3.3, 3.0, 2.7, { seed: 4 }); mountain(b, 4.9, .7, -3.5, 3.4, 3.1, { seed: 6 }); mountain(b, -3.7, .5, -3.9, 2.6, 2.1, { seed: 9, pal: ['#8fa8a0', '#7d978f'] }); mountain(b, 3.1, .5, -4.0, 2.4, 2.0, { seed: 11, pal: ['#8fa8a0', '#7d978f'] });
  tree(b, -5.2, .82, -1.5, 1.7); tree(b, 5.35, .97, -1.35, 1.55); pine(b, 4.5, .97, -2.35, 1.6); pine(b, 5.6, .5, -.1, 1.15); pine(b, 3.75, 1.0, -1.55, 1.05, { c: C.teal[0], c2: C.teal[2] }); pine(b, -5.75, .5, .2, 1.35); pine(b, -4.6, .85, -2.3, 1.5, { c: C.teal[0], c2: C.teal[2] }); house(b, w, 4.55, .98, -.95, .75, .42, .6, { wall: C.wall[1], roof: C.rose, win: [[0, .12, .18, .27]] });
  [[-4.7, 2.2, .75], [-5.5, 1.0, .7], [4.7, 2.0, .8], [5.4, .9, .6], [3.6, 2.75, .5], [-3.3, 2.75, .45]].forEach(([x, z, s]) => bush(b, x, G - .03, z, s)); [[-4.2, 2.55, .6, C.leaf[3]], [4.2, 2.55, .62, C.teal[3]], [-5.1, 1.75, .6, C.leaf[1]], [5.2, 1.55, .55, C.leaf[3]]].forEach(([x, z, s, c]) => fern(b, x, G, z, s, c)); [[-3.75, 2.75, .5, '#c67359'], [3.1, 2.9, .4, '#c98a86'], [4.95, 2.3, .45, '#c67359']].forEach((a) => coral(b, a[0], G, a[1], a[2], a[3])); [[-2.95, 2.75, .3, '#f1e0b4'], [-2.65, 2.85, .24, '#e3a48c'], [2.65, 2.75, .28, '#f1e0b4'], [-4.4, 1.6, .32, '#8fb0b0']].forEach((a) => flower(b, a[0], G, a[1], a[2], a[3])); [[-2.55, -.25, .2], [.65, -.45, .22], [1.0, -.3, .15], [5.0, .35, .22], [-5.0, .6, .2]].forEach(([x, z, s]) => rock(b, x, G, z, s)); stairs(b, 1.45, G, -1.15, 5, .75, .18, .17);
  // 前面的小溪
  b.at({ x: 0, z: 3.72 }, () => water(b, [[-5.9, .1], [-4.2, .55], [-1.8, .34], [.6, .5], [3.0, .36], [5.6, .55], [6.3, 0], [4.8, -.5], [2.2, -.38], [-.6, -.55], [-3.2, -.4], [-5.4, -.5]], .02, { n: 5, step: .1, from: 1 })); [[-3.0, 3.75, .17], [-2.6, 3.95, .1], [3.9, 3.6, .19], [1.2, 3.95, .11]].forEach(([x, z, s]) => rock(b, x, .08, z, s));
  g.add(b.mesh(), S.win = w.mesh(glowing(), { cast: false }));
  // 背后的夜空：几层撕边的纸
  const sky = S.sky = make((k) => { const half = (R, h, seed) => { const p = [[-R, 0], [R, 0]]; for (let i = 1; i < 14; i++) { const a = Math.PI * i / 14; p.push([Math.cos(a) * R, h + Math.sin(a) * R * .52]); } return crinkle(p, .06, 3.2, seed); }; k.sheet(half(6.6, 2.5, 3), '#b4cbd0', .05, { z: -.12 }); k.sheet(half(6.25, 2.35, 5), '#8fb0bf', .05, { z: -.02 }); k.sheet(half(5.85, 2.2, 8), '#6b93a9', .05, { z: .08 });
    [[4.6, 4.72], [3.6, 3.7]].forEach(([a, c]) => k.sheet(ring(a, c, .16, Math.PI - .16, 50), C.gold[1], .04, { y: .75, z: .24, core: .3 })); const q = rng(12); for (let i = 0; i < 30; i++) { const a = q(.25, 2.9), R = q(2.6, 5.4); k.sheet(star(q(.04, .085), .4, 4 + (i % 2)), q() < .3 ? '#f7edcf' : C.gold[2], .015, { x: Math.cos(a) * R, y: 1.5 + Math.sin(a) * R * .72, z: .14, core: .2, rz: q(1) }); }
    [[-3.6, 4.05, .9, .2], [-2.35, 4.7, .6, .15], [2.55, 4.75, .8, .17], [3.75, 4.0, 1.1, .21], [-4.5, 3.2, .5, .14], [4.55, 3.1, .5, .15]].forEach(([x, y, l, s]) => hang(k, x, y, .34, l, s)); cloud(k, -4.4, 3.3, .3, 1.9, { c: ['#cfe0e4', '#e6efee', '#fffaf0'] }); cloud(k, 4.55, 3.55, .3, 1.7, { c: ['#cfe0e4', '#e6efee', '#fffaf0'] }); }); sky.position.set(0, .02, -4.35); g.add(sky);
  // 门：两扇能推开的门板
  S.door = { big: door(1.36, 1.92, C.teal, true), small: null }; S.door.big.g.position.set(GX, G, GZ + .02); g.add(S.door.big.g); S.door.big.at = V3(GX, G, GZ + 1.05);
  const cot = new T.Group(), cb = new Bag(), cw = new Bag(); house(cb, cw, 0, 0, 0, 1.45, 1.22, 1.1, { wall: C.wall[1], roof: C.rose, rh: .85, cut: [arch(.66, .98, -.1, 0)], win: [[.48, .5, .2, .32], [0, 1.4, .18, .28]], chimney: 1 }); cb.sheet(hole(arch(.84, 1.1, -.1, 0), arch(.66, .98, -.1, 0)), C.cream, .04, { z: .55 }); bush(cb, -.72, 0, .62, .42); flower(cb, .66, 0, .7, .26, '#e3a48c'); cw.sheet(rrect(-.5, .02, .8, 1.0, .02), '#ffe6ae', .01, { z: -.1 }); cot.add(cb.mesh(), cw.mesh(glowing(), { cast: false })); cot.position.set(-3.75, G - .004, .35); g.add(cot); S.cot = cot;
  const sd = S.door.small = door(.66, .98, C.rose, false); sd.g.position.set(-.1, 0, .54); cot.add(sd.g); sd.at = V3(-3.85, G, 1.6); S.door.big.home = V3(GX, G, GZ);
  S.lamp = { big: lampPost(2.45, 1.25, 10, -1), small: lampPost(1.15, .72, 5, -1) }; S.lamp.big.post.position.set(2.55, G, .55); S.lamp.small.post.position.set(4.1, G, 1.35); g.add(S.lamp.big.post, S.lamp.small.post); S.lamp.big.at = V3(1.35, G, 1.25); S.lamp.small.at = V3(3.35, G, 1.95);
  S.moon = moon(.56); S.moon.g.position.set(GX, G + .98, GZ - .55); g.add(S.moon.g);
  S.box = { full: [-4.9, 4.9, 0, 5.1, -1.8, 3.1], near: [-3.6, 3.6, 0, 3.9, -1, 2.9], tall: [-4.3, 4.3, 0, 5.3, -1.6, 3.0] };
  S.mood = { key: '#fff4e4', ki: 2.3, sky: '#f4f7f8', gnd: '#c9bfab', hi: 1.55, table: '#f1f2f1', page: '#fffaf0', gobo: .1, fill: 1.5, bg: '#dfddd2', win: .8 };
  return S;
}
function door(w, h, pal, two) {
  const g = new T.Group(), L = []; (two ? [-1, 1] : [-1]).forEach((s) => { const p = new T.Group(), W = two ? w / 2 : w; p.position.x = s * w / 2; const m = make((b) => { const sh = new T.Shape(), n = 14, X = (x) => -s * x; const pts = [[0, 0], [W, 0]]; if (two) { for (let i = 0; i <= n; i++) { const a = Math.PI / 2 * i / n; pts.push([W - Math.sin(a) * W, h - W + Math.cos(a) * W]); } } else { for (let i = 0; i <= n; i++) { const a = Math.PI * i / n; pts.push([W / 2 + Math.cos(a) * W / 2, h - W / 2 + Math.sin(a) * W / 2]); } } const q = pts.map(([x, y]) => [X(x), y]); b.sheet(poly(q), pal[1], .06, { z: -.03, g: .18 }); const k = two ? 4 : 5; for (let i = 1; i < k; i++) { const x = W * i / k, top = two ? h - W + Math.sqrt(Math.max(0, W * W - (W - x) ** 2)) : h - W / 2 + Math.sqrt(Math.max(0, W * W / 4 - (x - W / 2) ** 2)); b.sheet(rrect(-.008, .02, .016, top - .06, .003), pal[2] || pal[0], .008, { x: X(x), z: .03, core: 0 }); } [.22, .62].forEach((y) => { b.sheet(poly([[X(0), h * y - .04], [X(W * .82), h * y - .02], [X(W * .9), h * y], [X(W * .82), h * y + .02], [X(0), h * y + .04]]), C.gold[1], .016, { z: .032 }); [.15, .4, .65].forEach((t) => b.sheet(disc(.018, 1, 1, X(W * t), h * y, 8), '#f1d9a0', .014, { z: .046, core: 0 })); }); b.sheet(ring(.045, .068, 0, TAU, 16), C.gold[0], .025, { x: X(W * .84), y: h * .42, z: .035 }); }); p.add(m); g.add(p); L.push({ p, s }); });
  const o = { g, open: 0, set(v) { o.open = v; L.forEach(({ p, s }) => { p.rotation.y = s * -v * 1.95 * (two ? 1 : 1) * -1 * -1; }); }, w, h }; o.set(0); return o;
}
