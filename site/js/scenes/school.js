// 第十七组的舞台：一间亮堂堂的教室。后面是大黑板和两扇窗，前面一张矮桌子，右边一只大书包
import * as T from '../three.js';
import { V3, Bag, make, group, rrect, poly, smooth, disc, star, hole, arch } from '../kit.js';
import { C, fern } from '../props.js';
import { G, flip, EDGE, skyOf, sun, cloud, hang, MOOD, BOX, crinkle, blob } from './land.js';

export const bagM = (s = 1) => make((b) => b.at({ s }, () => { b.sheet(smooth([[-.62, .02], [-.7, .7], [-.5, 1.12], [.5, 1.12], [.7, .7], [.62, .02]], 5), '#d8493a', .42, { z: -.21, g: .18 }); b.sheet(smooth([[-.6, .72], [-.52, 1.16], [.52, 1.16], [.6, .72], [.0, .56]], 5), '#ef8a74', .05, { z: .215 }); b.sheet(rrect(-.44, .08, .88, .44, .08), '#ef8a74', .06, { z: .215 }); b.sheet(rrect(-.44, .42, .88, .05, .01), '#a83428', .012, { z: .276, core: 0 }); b.sheet(rrect(-.08, .52, .16, .2, .03), '#f4bd3c', .05, { z: .27 }); b.sheet(smooth([[-.2, 1.1], [-.16, 1.34], [.16, 1.34], [.2, 1.1], [.12, 1.1], [.09, 1.25], [-.09, 1.25], [-.12, 1.1]], 4), '#a83428', .06, { z: -.03 }); b.sheet(star(.12, .5), '#fff3d2', .012, { y: .26, z: .276, core: 0 }); }));
export const bookM = (s = 1) => make((b) => b.at({ s }, () => { b.flat(rrect(-.8, -.52, 1.6, 1.04, .05), '#366ca8', .05, 0, { g: 0 }); b.flat(rrect(-.75, -.48, 1.5, .96, .02), '#fffaf0', .12, .05, { g: 0 }); b.flat(rrect(-.8, -.52, 1.6, 1.04, .05), '#4d8bd0', .05, .17, { g: 0 }); b.flat(star(.24, .5), '#fff3d2', .01, .22, { core: 0 }); }));
export const deskM = (s = 1, c = '#d9b27a') => make((b) => b.at({ s }, () => { b.box(1.3, .1, .72, c, { y: .5, g: 0 }); [[-.56, -.28], [.56, -.28], [-.56, .28], [.56, .28]].forEach(([x, z]) => b.box(.08, .5, .08, C.wood[0], { x, z })); }));
export function build() {
  const g = new T.Group(), b = new Bag(), S = { g, G };
  // 木地板，一条一条
  for (let i = 0; i < 3; i++) b.flat(crinkle(EDGE.map(([x, y]) => [x * (1 + (2 - i) * .008), y * (1 + (2 - i) * .008)]), .04, 3.4 + i, i + 3), C.earth[i % C.earth.length], .115, .03 + i * .11, { g: 0, core: .28 }); b.flat(crinkle(EDGE, .03, 4, 23), '#e9c891', .035, .345, { core: .45 }); for (let i = 0; i < 9; i++) b.flat(rrect(-5.6 + (i % 2) * .15, -.012, 11.1 - (i % 3) * .3, .024, .006), '#d3ab6d', .004, .381, { z: -2.7 + i * .66, core: 0 });
  b.flat(crinkle(blob(3.6, 1.25, 7, 22, .05), .04, 4), '#8fbfae', .012, .384, { z: 1.7, core: .3 }); b.flat(crinkle(blob(3.3, 1.05, 7, 22, .05), .04, 4), '#a9d2c1', .008, .398, { z: 1.7, core: 0 });
  // 后墙：黑板在中间，两边是窗子
  b.at({ z: -2.5, y: G }, () => {
    b.sheet(hole(poly([[-5.3, 0], [5.3, 0], [5.3, 3.35], [-5.3, 3.35]]), arch(1.35, 1.75, -4.0, .95), arch(1.35, 1.75, 4.0, .95)), '#fdf0d5', .12, { g: .08 }); b.sheet(rrect(-5.35, -.02, 10.7, .3, .02), '#e2a27a', .05, { z: .12 }); b.sheet(rrect(-5.45, 3.3, 10.9, .2, .04), '#e2a27a', .22, { z: -.03 });
    b.sheet(rrect(-2.5, .82, 5.0, 2.1, .08), C.wood[1], .08, { z: .12 }); b.sheet(rrect(-2.36, .95, 4.72, 1.84, .04), '#3f7a66', .02, { z: .2, core: 0 }); b.sheet(rrect(-2.4, .7, 4.8, .1, .03), C.wood[0], .2, { z: .12 }); [[-1.7, '#ffffff'], [-1.4, '#f4bd3c'], [1.5, '#ef9fb4']].forEach(([x, c]) => b.sheet(rrect(x, .8, .2, .06, .02), c, .06, { z: .24 }));
    [-4.0, 4.0].forEach((x) => { b.sheet(rrect(x - .035, .95, .07, 1.72, .01), '#ffffff', .05, { z: .02 }); b.sheet(rrect(x - .66, 1.7, 1.32, .07, .01), '#ffffff', .05, { z: .032 }); b.sheet(rrect(x - .82, .83, 1.64, .15, .02), '#e2a27a', .24, { z: .06 }); });
  });
  // 窗台上的小花盆、地上一盆绿草
  [[-4.35, '#d8493a'], [-3.7, '#f4bd3c'], [3.75, '#ef9fb4']].forEach(([x, c]) => { b.sheet(poly([[-.14, 0], [.14, 0], [.18, .24], [-.18, .24]]), '#c8644c', .16, { x, y: G + .95, z: -2.32 }); b.sheet(star(.16, .6, 6), c, .04, { x, y: G + 1.36, z: -2.24 }); }); fern(b, -5.0, G, -1.4, .62, C.leaf[3]); fern(b, 5.1, G, -1.5, .6, C.leaf[1]);
  g.add(b.mesh()); S.win = null;
  // 黑板前面三张小课桌，同学们坐在后头
  S.seat = [-1.5, .45, 2.4].map((x) => V3(x, G, -1.35)); S.desks = group(...S.seat.map((p, i) => { const m = deskM(1, ['#d9b27a', '#e0bf8c', '#d9b27a'][i]); m.position.set(p.x, G, p.z + .62); return m; })); g.add(S.desks);
  S.table = V3(-3.1, G, 1.25); const tb = deskM(1.25, '#e8c795'); tb.position.copy(S.table); g.add(tb); S.tb = tb; S.bag = V3(1.05, G, 1.45); S.bagM = bagM(1.0); S.bagM.position.copy(S.bag); S.book = V3(-.55, G, 2.25); S.bookM = bookM(.95); S.bookM.position.copy(S.book); g.add(S.bagM, S.bookM); S.top = V3(-3.1, G + .74, 1.32);
  const sky = S.sky = skyOf(['#b9e0ee', '#d3eef4', '#f0f9f4'], 164, (k) => { sun(k, 4.1, 3.0); cloud(k, -4.2, 2.6, .02, 1.3); cloud(k, 0, 5.1, .02, 1.7); [[-1.6, 5.5, .5, .13], [1.8, 5.5, .5, .13]].forEach(([x, y, l, s]) => hang(k, x, y, .1, l, s)); }); g.add(sky);
  S.spots = { child: V3(-4.5, G, 1.7), sprite: V3(4.75, G, 1.9) }; S.stand = { mum: V3(2.75, G, 1.25), dad: V3(3.85, G, .75) }; S.board = V3(0, G + 1.95, -2.2);
  S.glyph = V3(.0, G, 2.5); S.box = BOX; S.mood = { ...MOOD, bg: '#e9e2cf', gnd: '#e0cfa8' }; return S;
}
export { flip, disc };
