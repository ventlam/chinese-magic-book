// 穿云圈：带着小鸟一直往前飞。听到哪个，就钻哪个云圈。钻对了会猛冲一段，后面多跟上来一只小鸟
import * as T from './three.js';
import { V3, TAU, make, star, disc, rrect, crinkle, blob, smooth, ring } from './kit.js';
import { C, cloud, tree, pine } from './props.js';
import { E } from './stage.js';
import { ghost } from './put.js';
import * as S from './store.js';
import { pickOne, shuffle } from './levels/index.js';
import { easy, quick, later } from './pace.js';

const L = 18, CAST = { cast: false, receive: false }; // 一段山坡的长度，头尾接得上，可以一直滚
const puff = (a, b, s) => smooth(blob(a, b, s, 8, .1), 4);
// 会滚的山坡：波浪的周期都是 L 的整数分之一
const slope = (base, amp, seed, col, deco) => make((q) => {
  const p = [[-L * 1.5, -9]]; for (let i = 0; i <= 108; i++) { const x = -L * 1.5 + i * L * 3 / 108, u = x / L * TAU; p.push([x, base + amp * (Math.sin(u * 2 + seed) * .6 + Math.sin(u * 5 + seed * 2.3) * .28 + Math.sin(u * 11 + seed) * .08)]); } p.push([L * 1.5, -9]);
  q.sheet(new T.Shape(p.map((v) => new T.Vector2(...v))), col, .04, { core: .3, g: .1 });
  const y = (x) => { const u = x / L * TAU; return base + amp * (Math.sin(u * 2 + seed) * .6 + Math.sin(u * 5 + seed * 2.3) * .28 + Math.sin(u * 11 + seed) * .08); };
  if (deco) for (let k = -1; k < 2; k++) for (const [x, f] of deco) f(q, x + k * L, y(x) - .06);
}, null, CAST);

export const FLIGHT = {
  async flight(b) {
    const hard = b.hard || 0, P = this.play, st = this.st, w = P.w, Z = 5.75, tall = innerWidth / innerHeight < .8, X0 = tall ? -1.2 : -1.75, HI = tall ? 4.35 : 3.88, LO = tall ? 1.5 : 1.92, YT = tall ? 4.95 : 4.45, YB = tall ? .95 : 1.4, calm = document.documentElement.classList.contains('calm');
    P.clear(); P.home(); this.ui.clear(); this.ui.tray.classList.add('nook');
    const sky = await this.curtain((q) => { q.sheet(rrect(-22, 0, 44, 14, .1), '#aedbe6', .05, { core: 0 }); q.sheet(rrect(-22, 0, 44, 4.6, .1), '#c9e8ea', .02, { z: .05, core: 0 }); q.sheet(rrect(-22, 0, 44, 3.0, .1), '#e2f3ec', .02, { z: .07, core: 0 }); q.at({ x: 2.7, y: 5.35, z: .1 }, () => { for (let i = 0; i < 16; i++) q.sheet(smooth([[-.06, .62], [.06, .62], [0, .98 + (i % 2) * .16]], 3), i % 2 ? C.gold[0] : C.gold[2], .02, { rz: i / 16 * TAU }); q.sheet(disc(.55, 1, 1, 0, 0, 34), C.gold[0], .04, { z: .02 }); q.sheet(disc(.43, 1, 1, 0, 0, 30), '#f3dda2', .02, { z: .06 }); }); });
    sky.receiveShadow = false;
    // 四层山坡，近的跑得快，远的跑得慢
    const rolls = [[3.0, .5, 1, '#bcdccb', .16, .1], [2.15, .42, 3, '#a4cda0', .3, .16, [[-6, (q, x, y) => pine(q, x, y, 0, .8, { c: C.teal[0], c2: C.teal[2] })], [-1.5, (q, x, y) => tree(q, x, y, 0, .8)], [3.2, (q, x, y) => pine(q, x, y, 0, .95)], [7.4, (q, x, y) => tree(q, x, y, 0, .7)]]], [1.35, .3, 5, '#84b878', .62, .3, [[-7.5, (q, x, y) => tree(q, x, y, 0, 1.15)], [-2.6, (q, x, y) => pine(q, x, y, 0, 1.2)], [1.1, (q, x, y) => pine(q, x, y, 0, 1.0, { c: C.teal[0], c2: C.teal[2] })], [5.6, (q, x, y) => tree(q, x, y, 0, 1.25)]]], [.82, .2, 8, '#6aa564', 1.15, 1.05, [[-8.2, (q, x, y) => tree(q, x, y - .1, 0, 1.5)], [-4.4, (q, x, y) => pine(q, x, y - .2, 0, 1.25, { c: C.teal[0], c2: C.teal[2] })], [.6, (q, x, y) => tree(q, x, y - .25, 0, 1.2)], [4.6, (q, x, y) => pine(q, x, y - .15, 0, 1.45)]]]].map(([y, a, s, c, k, z, d]) => { const m = slope(y, a, s, c, d); m.position.z = z; m.k = k; sky.add(m); return m; });
    const puffs = [0, 1, 2, 3, 4].map((i) => { const m = make((q) => cloud(q, 0, 0, 0, 1.1 + (i % 3) * .5, { seed: i + 21 }), null, CAST); m.position.set(-7 + i * 3.7, 1.75 + (i * 1.37 % 3.1), Z - .4 + i * .017); m.k = .45 + (i % 3) * .14; w.add(m); return m; });
    // 冲起来的时候，一条条风从身边过去
    const windM = new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false }), wind = Array.from({ length: 14 }, (_, i) => { const m = new T.Mesh(new T.PlaneGeometry(1.7 + (i % 4) * .6, .035 + (i % 3) * .022), windM); m.position.set(-8 + i * 1.25, 1.1 + (i * .77 % 3.8), Z + (i % 2 ? .5 : -.2)); m.k = 2.2 + (i % 3) * .5; w.add(m); return m; });
    const bd = P.newBird(0, true); P.put(bd, V3(-5.4, 2.9, Z)); bd.g.scale.setScalar(1.3); bd.flying = true; bd.g.traverse((o) => { o.castShadow = false; });
    const full = tall ? [-2.4, 2.4, .6, 5.3, Z - .1, Z + .1] : [-3.3, 3.3, 1.05, 4.75, Z - .1, Z + .1], close = tall ? [-2.25, 2.1, .7, 5.1, Z - .1, Z + .1] : [-3.05, 2.9, 1.2, 4.6, Z - .1, Z + .1]; st.look(full, .03); this.snd.flap();

    // ---- 每一帧：世界往左跑，小鸟跟着手指上下，后面的小鸟踩着它的脚印飞 ----
    let lag = 0, chose = false; // 来不及飞过去几回，下一对云圈就来得慢一点
    let X = X0, ty = 2.9, vy = 0, v = 2.4, vt = 2.4, push = 0, roll = 0, dizzy = 0, time = 0, puffT = 0; const past = [], flock = [], rings = [], stars = [], bits = [];
    const lvl = (py) => { const a = st.screen(V3(X, 1, Z)).y, z = st.screen(V3(X, 5, Z)).y; return Math.max(YB, Math.min(YT, 1 + (py - a) / (z - a) * 4)); };
    this.listenOn(window, 'pointermove', (e) => { if (e.target.closest?.('#tray,#bar')) return; ty = lvl(e.clientY); moved = chose = true; }); this.listenOn(window, 'pointerdown', (e) => { if (e.target.closest?.('button')) return; ty = lvl(e.clientY); moved = chose = true; }); this.listenOn(window, 'keydown', (e) => { if (e.key === 'ArrowUp') ty = Math.min(YT, ty + .7); if (e.key === 'ArrowDown') ty = Math.max(YB, ty - .7); }); let moved = false;
    const drop = (n, x, y, cols, big = 1) => { for (let i = 0; i < n; i++) { let m = bits.find((q) => !q.visible); if (!m) { if (bits.length > 60) return; m = make((q) => (bits.length % 3 ? q.sheet(rrect(-.05, -.035, .1, .07, .01), cols[bits.length % cols.length], .01) : q.sheet(star(.085, .45), cols[bits.length % cols.length], .01)), null, CAST); w.add(m); bits.push(m); } m.visible = true; m.life = 0; m.s = big; m.position.set(x, y, Z - .1 + Math.random() * .3); m.vx = -v * .55 - Math.random() * 1.2 * big; m.vy = (Math.random() - .5) * 2.4 * big; m.vr = Math.random() * 9 - 4.5; } };
    const off = this.tickOn((dt) => {
      time += dt; X += (X0 + Math.min(8, flock.length) * (tall ? .05 : .11) - X) * Math.min(1, dt * 2); push *= Math.exp(-dt * 2.6); v += (vt + push - v) * Math.min(1, dt * 7); const go = v * dt, p = bd.g.position;
      rolls.forEach((m) => { m.position.x -= go * m.k; if (m.position.x < -L / 2) m.position.x += L; }); puffs.forEach((m) => { m.position.x -= go * m.k; if (m.position.x < -9) m.position.x += 18.5; });
      windM.opacity = calm ? 0 : Math.max(0, Math.min(.9, (v - 3.6) / 3.2)); wind.forEach((m) => { m.position.x -= go * m.k; m.scale.x = Math.max(.6, v / 4); if (m.position.x < -9) { m.position.x = 9; m.position.y = 1.1 + Math.random() * 3.6; } });
      // 弹簧一样追着手指：先冲过去一点，再收住
      for (let k = Math.max(1, Math.ceil(dt * 60)), h = dt / k; k--;) { vy += ((ty - p.y) * 95 - vy * 13.5) * h * (dizzy > 0 ? .45 : 1); p.y += vy * h; } p.x += (X + Math.min(.55, push * .09) - p.x) * Math.min(1, dt * 4); dizzy = Math.max(0, dizzy - dt);
      bd.g.rotation.z = Math.max(-.6, Math.min(.6, vy * .13)) + (dizzy > 0 ? Math.sin(time * 26) * .3 * dizzy : 0); bd.beat = vy > .6 || v > 4.5 ? 1.9 : vy < -1 ? .35 : 1; if (roll > 0) { roll = Math.max(0, roll - dt / .62); bd.body.rotation.x = calm ? 0 : (1 - roll) * TAU; if (!roll) bd.body.rotation.x = 0; }
      past.unshift([time, p.y, bd.g.rotation.z]); while (past.length > 2 && past[past.length - 1][0] < time - 2.2) past.pop();
      flock.forEach((f, i) => { const row = 1 + (i >> 1), t0 = time - .15 * row, h = past.find((q) => q[0] <= t0) || past[past.length - 1], y = h[1] + (i % 2 ? -1 : 1) * (.2 + row * .13), q = f.g.position; q.x += (p.x - .58 - row * .4 - q.x) * Math.min(1, dt * 5); q.y += (Math.max(YB - .1, Math.min(YT + .2, y)) - q.y) * Math.min(1, dt * 9); f.g.rotation.z = h[2] * .8; f.beat = bd.beat; if (f.roll > 0) { f.roll = Math.max(0, f.roll - dt / .62); f.body.rotation.x = calm || !f.roll ? 0 : (1 - f.roll) * TAU; } });
      if ((puffT += dt * (v > 4.5 ? 34 : flock.length ? 7 : 0)) > 1) { puffT = 0; drop(1, p.x - .5, p.y - .02, [C.gold[0], '#fffdf6', C.terra[0], C.teal[1]], .5); }
      bits.forEach((m) => { if (!m.visible) return; m.life += dt; m.vy -= dt * 1.6; m.position.x += m.vx * dt; m.position.y += m.vy * dt; m.rotation.z += m.vr * dt; m.rotation.y += m.vr * dt * 1.3; m.scale.setScalar(Math.max(.01, Math.min(1, (1 - m.life / .95) * 1.6)) * (m.s > .8 ? 1.25 : 1)); if (m.life > .95) m.visible = false; });
      rings.forEach((o) => { if (o.gone) return; o.x -= go; const by = o.y + Math.sin(time * 1.7 + o.ph) * (o.sway || .05); o.at.set(o.x, by, Z + .1); o.g.position.set(o.x, by, Z); const near = Math.abs(p.y - by) < .8 && !o.done; o.k += ((near ? 1.1 : 1) - o.k) * Math.min(1, dt * 10); if (!o.pop) o.g.scale.setScalar(o.k); if (o.t) o.t.b.style.opacity = o.done ? 0 : Math.max(0, Math.min(1, (o.x - p.x - .35) / .7)); });
      for (const s of stars) { if (!s.m.visible) continue; s.m.position.x -= go; s.m.rotation.y += dt * 4; const q = s.m.position; if (Math.abs(q.x - p.x) < .32 && Math.abs(q.y - p.y) < .5) { s.m.visible = false; this.snd.note(got++); drop(2, q.x, q.y, [C.gold[0], C.gold[2]], .7); } else if (q.x < -6.5) s.m.visible = false; }
    });
    let got = 0;
    // 一串小星星排成弧线，铺在两个云圈中间，顺着飞就能一路吃过去
    const trailOf = (x0, n, y0, y1) => { got = 0; for (let i = 0; i < n; i++) { let s = stars.find((q) => !q.m.visible); if (!s) { s = { m: make((q) => { q.sheet(star(.15, .5), C.gold[0], .04, { z: -.02 }); q.sheet(star(.085, .5), '#fff0bf', .052, { z: -.026 }); }, null, CAST) }; w.add(s.m); stars.push(s); } s.m.visible = true; const k = i / (n - 1); s.m.position.set(x0 + i * .52, y0 + (y1 - y0) * k + Math.sin(k * Math.PI) * .35, Z - .02); } };
    const edge = () => { let x = 4; while (x < 9 && st.screen(V3(x, 2.9, Z)).x < innerWidth + 90) x += .3; return x; };
    // 云圈侧着立在空中：远的半边在小鸟后面，近的半边在小鸟前面，看得出是钻过去
    const TH = .78, hoop = (y, seed) => { const g = make((q) => { for (let k = 0; k < 13; k++) { const a = k / 13 * TAU, c = Math.cos(a), s = Math.sin(a); q.sheet(puff(.23 + (k % 3) * .025, .19 + (k % 2) * .03, k + seed), ['#ffffff', '#eaf5f6', '#fff7e6'][k % 3], .05, { x: c * .78 * Math.cos(TH), y: s * .72, z: -c * .78 * Math.sin(TH), core: .15 }); } for (let k = 0; k < 26; k++) { const a = k / 26 * TAU, c = Math.cos(a), s = Math.sin(a); q.sheet(disc(.028, 1, 1, 0, 0, 8), C.gold[k % 2 ? 0 : 1], .02, { x: c * .58 * Math.cos(TH), y: s * .55, z: -c * .58 * Math.sin(TH) + .04, core: 0 }); } }, null, CAST); g.position.set(20, y, Z); w.add(g); return g; };

    const said = hard ? this.ui.caption('') : this.tell(b.say); const hx = () => st.screen(V3(X + 1.25, 2.4, Z)).x, hand = ghost(() => this.dead ? null : { from: { x: hx(), y: st.screen(V3(X, 1.9, Z)).y }, to: { x: hx(), y: st.screen(V3(X, 4.0, Z)).y } }, { sway: true, ms: 2600, rest: 0 }); trailOf(1.4, 6, 2.6, 3.2); await said; if (this.dead) return hand();
    const ks = hard ? shuffle(this.weak(b.set, 99)) : this.weak(b.set, 99), seq = []; let ci = 0, hot = hard ? 2 : 0; for (let i = 0; i < b.n; i++) { const q = b.asks?.find((z) => z.i === i); seq.push(q || { c: ks[ci++ % ks.length] }); }
    for (const [i, q] of seq.entries()) {
      const ans = q.c || q.w, run = S.runId(), wrong = q.w ? null : this.others(ans, b.set, 3), say = () => this.snd.say(ans); let att = 1; this.cue = say; this.ui.fill(this.earBtn(say));
      for (;;) {
        if (this.dead) return; const other = q.w ? pickOne(q.opts.filter((x) => x !== ans)) : wrong[(att - 1) % wrong.length], top = Math.random() < .5, x0 = edge();
        const G = [ans, other].map((x, j) => { const y = ((j === 0) === top ? HI : LO) + (Math.random() - .5) * .16, o = { x0, ch: x, y, x: x0, ph: Math.random() * 6, k: 1, sway: hard ? .2 + hard * .06 : i > 4 ? .16 : .06, at: V3(x0, y, Z), g: hoop(y, i * 3 + j * 7) }; rings.push(o); o.t = this.ui.tag({ c: x, cls: 'hoop' + (x.length > 1 ? ' two' : ''), html: `<b>${x}</b>`, label: '云圈里的字', at: o.at, on: () => { ty = o.y; moved = chose = true; this.snd.flap(); } }); return o; });
        say(); this.now = { t: 'tag', want: [ans] }; if (att > 3) G[0].t.b.classList.add('tip'); const T0 = Math.max(att > 1 ? 3.7 : 0, Math.max(2.45 - hard * .2, 3.25 - hard * .3 - hot * .1) / easy(lag)) + (q.w ? .35 : 0); chose = false; vt = (x0 - X) / T0 / (this.app.fast ? 5 : 1);
        await new Promise((r) => { const f = this.tickOn(() => { if (G[0].x <= bd.g.position.x + .1) { f(); r(); } }); }); if (this.dead) return;
        const y = bd.g.position.y, near = G.reduce((a, o) => Math.abs(o.at.y - y) < Math.abs(a.at.y - y) ? o : a), inside = Math.abs(near.at.y - y) < .86 ? near : null, ok = inside?.ch === ans || att > 5, aim = G.reduce((a, o) => Math.abs(o.y - ty) < Math.abs(a.y - ty) ? o : a), late = !ok && (!chose && (T0 < 3.4 || lag > 0) || aim.ch === ans); if (!ok) lag = later(lag);
        if ((inside || att > 5) && !late) { /* 没来得及动，或者正往对的那个飞，都不记成认错 */ const o = { id: b.id, ctx: 'hoop:' + ans, kind: 'recognition', att, hint: att > 3 ? 3 : att > 1 ? 1 : 0, run }; if (ok || !q.w) this[ok && q.w ? 'noteW' : 'note1'](ans, ok, ok ? o : { ...o, conf: inside.ch }); else [...ans].forEach((c, j) => { if ([...inside.ch][j] !== c) this.note1(c, false, { ...o, conf: [...inside.ch][j] }); }); }
        G.forEach((o) => { this.ui.untag(o.t); o.done = true; }); const gone = (o) => { o.gone = true; w.remove(o.g); o.g.geometry.dispose(); rings.splice(rings.indexOf(o), 1); };
        if (ok) { // 钻过去：云圈炸开，猛冲一段，翻个身，后面多一只小鸟
          lag = quick(lag, att); hand(); hot++; push = calm ? 1.5 : 5.2 + Math.min(2.4, hot * .35); roll = 1; flock.forEach((f, k) => { st.wait(.1 + (k >> 1) * .09).then(() => { f.roll = 1; }); }); this.snd.zoom(hot); if (att <= 5) this.score(G[0].at.clone()); drop(16, bd.g.position.x + .2, y, ['#ffffff', C.gold[0], C.terra[0], '#c4e0e2'], 1); st.look(close, .03); st.wait(.42).then(() => { if (!this.dead) st.look(full, .03); });
          const a = G[0], z = G[1]; a.pop = z.pop = true; st.tw(.42, (e) => { a.g.scale.setScalar(1 + e * .95); a.g.rotation.z = e * .7; }, E.out).then(() => gone(a)); st.tw(.4, (e) => z.g.scale.setScalar(Math.max(.01, 1 - e))).then(() => gone(z)); if (i === 0) this.ui.caption('');
          if (flock.length < 8) { const f = P.newBird(flock.length + 1, false); f.g.scale.setScalar(.56); f.flying = true; f.g.traverse((o) => { o.castShadow = false; }); P.put(f, V3(-6.2, y + .4, Z - .12), .56); flock.push(f); st.wait(.25).then(() => this.snd.tweet()); }
          if (i < seq.length - 1) trailOf(X + 4.2, 6, 2.9 + (Math.random() - .5) * 1.5, 2.9 + (Math.random() - .5) * 1.4); await st.wait(.95); break;
        }
        // 钻错：扑进软软的云里，慢下来，头上顶着一朵；没钻进去：两个云圈都过去了，再来一对
        hot = 0; if (inside) { this.miss(); this.snd.bump(); dizzy = 1; v = .7; vt = 1.5; const cap = make((c) => cloud(c, 0, 0, 0, .62, { seed: 4 }), null, CAST); cap.position.set(.2, .16, .08); bd.body.add(cap); drop(9, bd.g.position.x + .2, y, ['#ffffff', '#eaf5f6'], .8); st.wait(1.1).then(() => { bd.body.remove(cap); cap.geometry.dispose(); drop(5, bd.g.position.x, bd.g.position.y + .3, ['#ffffff', '#eaf5f6'], .7); }); } else this.snd.whoosh();
        G.forEach((o) => { o.pop = true; st.tw(.5, (e) => o.g.scale.setScalar(Math.max(.01, o === inside ? 1 + e * .5 : 1 - e))).then(() => gone(o)); }); att++; if (att === 2) await this.remind(inside ? '钻错云圈了。再听一遍。' : '从两个云圈中间飞过去了。带它钻进去。', true); await st.wait(.75);
      }
      this.cue = null;
    }
    // 结尾：一长串星星带着大家绕一个大圈，再一起冲出去
    hand(); this.now = null; this.ui.clear(); this.ui.caption(''); vt = 4.6; trailOf(X + 3, 9, 2.4, 3.6); await st.wait(1.15); if (this.dead) return; this.snd.chime(); const y0 = Math.max(1.9, Math.min(3, bd.g.position.y)); await st.tw(calm ? .4 : 1.35, (e) => { const a = e * TAU; ty = y0 + (1 - Math.cos(a)) * .82; bd.g.position.x = X + Math.sin(a) * .95; if (!calm) bd.g.rotation.z = a; }, E.io); if (this.dead) return; this.snd.zoom(8); push = 7; drop(20, bd.g.position.x, bd.g.position.y, [C.gold[0], C.terra[0], C.teal[1], '#ffffff'], 1.1);
    off(); [bd, ...flock].forEach((f, k) => { const p = f.g.position.clone(); st.wait(k * .05).then(() => st.tw(.85, (e) => { f.g.position.set(p.x + e * 11, p.y + e * 1.5, p.z); f.g.rotation.z = .15; }, E.in)); }); await st.wait(1.25); if (this.dead) return;
    [...puffs, ...wind, ...bits, ...rings.map((o) => o.g), ...stars.map((s) => s.m)].forEach((m) => { w.remove(m); m.geometry.dispose(); }); windM.dispose(); await this.curtainOff(sky); rolls.forEach((m) => m.geometry.dispose()); P.clear(); P.home(); if (b.end) await this.tell(b.end);
  },
  noteW(w, ok, o) { [...w].forEach((c) => this.note1(c, ok, o)); },
};
