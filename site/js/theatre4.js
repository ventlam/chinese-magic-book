// 第十到第十二组的舞台怎么演：过河、点心铺、河边看灯
import { V3, make, disc, smooth, rrect, crinkle } from './kit.js';
import { C } from './props.js';
import { E } from './stage.js';
import { folk, grown, pet, bird, beast } from './actors.js';
import { Open } from './theatre3.js';
import { heart } from './theatre2.js';
import { foodOn, food } from './foods.js';
import * as river from './scenes/river.js'; import * as shop from './scenes/shop.js'; import * as feast from './scenes/feast.js';

export const isHerd = (k) => k === 'cow' || k === 'horse' || k === 'sheep';
const SIZE = { cow: 1.12, horse: 1.08, sheep: 1.12, cat: 1.12, dog: 1.12, bird: 1.25 };
export class Out extends Open {
  ent(k) { const n = k.replace(/\d+$/, ''); return this.ents[k] ||= this.reg(isHerd(n) ? beast(n) : n === 'dad' || n === 'mum' ? grown(n) : n === 'bird' ? bird(1, true) : pet(n, true)); }
  size(k) { return SIZE[k.replace(/\d+$/, '')] || 1; }
  call(a) { ({ cow: this.snd.moo, horse: this.snd.neigh, sheep: this.snd.baa }[a.kind] || (() => super.call(a)))(); }
  // 不对的那一位摇摇头，一眼看得出是谁
  async nope(a) { a.face?.set('oh'); this.snd.hmm(); await this.st.tw(.75, (e, k) => { const v = Math.sin(k * Math.PI * 5) * .34 * (1 - k * .5); if (a.head) a.head.rotation.y = v * 1.6; a.g.rotation.z = v * .22; }, E.lin); if (a.head) a.head.rotation.y = 0; a.g.rotation.z = 0; }
}

// ==================== 第十组 ====================
export class RiverPlay extends Out {
  constructor(st, snd, av) { super(st, snd, av, river); this.boat0 = this.S.boat.position.clone(); this.cart0 = this.S.cart.position.clone(); this.tk.add((dt, t) => { const b = this.S.boat; b.position.y = this.boat0.y + Math.sin(t * 1.6) * .025; b.rotation.z = Math.sin(t * 1.1) * .02; b.userData.oar.rotation.z = -.5 + Math.sin(t * (this.rowing ? 7 : 1)) * (this.rowing ? .35 : .04); }); }
  home() { const p = this.S.spots; this.put(this.child, p.child, .92); this.put(this.sprite, p.sprite, .84); }
  reset() { const S = this.S; S.boat.position.copy(this.boat0); S.cart.position.copy(this.cart0); S.cart.visible = false; S.boat.visible = S.stone.visible = true; S.wood.visible = false; this.rowing = false; }
  clear() { super.clear(); this.reset(); }
  async prepare(ui) { this.clear(); this.home(); const q = ui?.on || {}; if (q.kind === 'cross') { this.S.cart.visible = true; ['cow', 'horse', 'sheep'].forEach((k, i) => { const a = this.ent(k); this.put(a, this.S.wait[i], this.size(k)); }); } if (q.kind === 'watch') this.S.boat.visible = false; if (q.kind === 'view') { this.S.stone.visible = this.S.boat.visible = false; } await this.st.wait(.05); }
  // 从桥头走到桥尾，脚一直踩着桥面
  async over(a, x1, sp = 2.6) { const x0 = a.g.position.x, L = Math.abs(x1 - x0), z = this.S.head.z; let l = 0, n = 0; await this.st.tw(L / sp, (e) => { const x = x0 + (x1 - x0) * e; a.g.position.set(x, river.deckY(x) + .02, z); a.step?.((e - l) * L * 5.6); l = e; if (Math.floor(e * L * 2) > n) { n++; this.snd.step(); } }, E.lin); a.rest?.(); }
  async byBridge(a, to) { await this.walk(a, this.S.head, 4.2); await this.over(a, this.S.foot.x); if (to) await this.walk(a, to, 4.2); }
  async byBoat(a, to) { const S = this.S, b = S.boat, on = () => { a.g.position.set(b.position.x + S.seat.x, b.position.y + S.seat.y, b.position.z + S.seat.z); a.g.rotation.z = b.rotation.z; }; await this.walk(a, S.dock, 4.2); const p = a.g.position.clone(), q = b.position.clone().add(S.seat); this.snd.jump(); await this.st.tw(.45, (e, k) => { a.g.position.lerpVectors(p, q, k); a.g.position.y += Math.sin(k * Math.PI) * .5; }, E.lin); this.snd.splash(); this.rowing = true; const x0 = b.position.x; await this.st.tw(1.7, (e) => { b.position.x = x0 + 2.0 * e; on(); }, E.io); this.rowing = false; a.g.rotation.z = 0; const u = a.g.position.clone(); this.snd.jump(); await this.st.tw(.45, (e, k) => { a.g.position.lerpVectors(u, S.land, k); a.g.position.y += Math.sin(k * Math.PI) * .5; }, E.lin); if (to) await this.walk(a, to, 4.2); }
  async byCart(a) { const S = this.S, m = S.cart, up = V3(-.05, .62, .0); const p = a.g.position.clone(); await this.walk(a, S.cart.position.clone().add(V3(-.2, 0, .75)), 4.2); p.copy(a.g.position); const ride = () => { a.g.position.copy(m.position).add(up); a.g.position.z += .02; }; const q = m.position.clone().add(up); this.snd.jump(); await this.st.tw(.45, (e, k) => { a.g.position.lerpVectors(p, q, k); a.g.position.y += Math.sin(k * Math.PI) * .5; }, E.lin); const x0 = m.position.x; let l = 0; await this.st.tw(2.4, (e) => { const x = x0 + (3.35 - x0) * e, y = river.deckY(x), y2 = river.deckY(x + .05); m.position.set(x, y + .02, m.position.z); m.rotation.z = Math.atan2(y2 - y, .05); m.userData.roll((e - l) * (3.35 - x0)); l = e; ride(); a.g.rotation.z = m.rotation.z; }, E.io); m.rotation.z = a.g.rotation.z = 0; ride(); this.snd.step(); }
  async perform(ans, parsed) {
    const st = this.st, S = this.S, K = parsed?.kind || ('river' in ans ? 'view' : 'near' in ans ? 'bank' : 'small' in ans ? 'watch' : 'cross'), want = parsed?.expect, ok = this.right(ans, parsed);
    if (K === 'cross') {
      const go = (parsed?.order || ['cow', 'horse', 'sheep']).filter((k) => ans[k] && ans[k] !== 'stay'); ['cow', 'horse', 'sheep'].forEach((k) => { if (ans[k] && ans[k] !== 'stay' && !go.includes(k)) go.push(k); }); S.cart.visible = true; ['cow', 'horse', 'sheep'].forEach((k, i) => { if (!this.ents[k]?.g.parent) this.put(this.ent(k), S.wait[i], this.size(k)); });
      for (const k of go) { const a = this.ent(k), w = ans[k]; if (w === 'bridge') await this.byBridge(a, V3(4.2, S.G, .3)); else if (w === 'boat') await this.byBoat(a, V3(3.3, S.G, 1.95)); else await this.byCart(a); if (!want || want[k] === w) { a.face.set('joy'); this.call(a); await this.hop(a, .16, 1); } else await this.nope(a); }
      if (!ok && want) for (const k of ['cow', 'horse', 'sheep']) if (want[k] !== 'stay' && ans[k] === 'stay') await this.nope(this.ent(k)); return st.wait(.35);
    }
    if (K === 'bank') { for (const w of ['near', 'far']) { const a = this.ent(ans[w]), p = S[w]; this.put(a, p, this.size(ans[w]) * (w === 'near' ? 1.12 : .92)); await this.popIn(a, p); if (!want || want[w] === ans[w]) { a.face.set('joy'); this.call(a); } else await this.nope(a); await st.wait(.15); } return st.wait(.35); }
    if (K === 'watch') { const k = parsed?.pet || this.pet || 'cow', big = this.ent(k + '1'), sm = this.ent(k + '2'); S.boat.visible = false; const spot = (w, z) => w === 'ford' ? V3(.1, .02, 1.45) : w === 'bridge' ? V3(.1, river.deckY(.1) + .02, S.head.z) : V3(-4.0, S.G, 1.05); for (const [a, w, s, q] of [[big, ans.big, 1.18, 'big'], [sm, ans.small, .72, 'small']]) { const p = spot(w); if (ans.big === ans.small) p.x += q === 'big' ? -.75 : .7; this.put(a, p, s); await this.popIn(a, p); if (w === 'ford') { this.snd.splash(); this.scraps(p.clone().add(V3(0, .2, .3)), 8, ['#8cc6d4', '#dff3fa']); } if (!want || want[q] === w) { a.face.set('joy'); this.call(a); } else await this.nope(a); } return st.wait(.5); }
    // 河上有什么，路上有什么
    S.stone.visible = S.wood.visible = S.boat.visible = false; const r = ans.river, m = r === 'stone' ? S.stone : r === 'wood' ? S.wood : S.boat; m.visible = true; const y0 = m.position.y; this.snd.whoosh(); await st.tw(.6, (e) => { m.position.y = y0 + 3.4 * (1 - e); }, E.in); m.position.y = y0; this.snd.put(); if (r === 'boat') this.snd.splash(); this.scraps(V3(0, .5, .2), 7, ['#d9c49a', '#c9b186']);
    const q = ans.road, a = this.ent(q === 'oxcart' ? 'cow' : q === 'sheep' ? 'sheep' : 'horse'), end = V3(-3.6, S.G, 1.0); a.g.rotation.y = 0; if (q === 'sheep') { this.put(a, V3(-5.6, S.G, 1.0), 1.1); await this.walk(a, end, 2.4); } else { S.cart.visible = true; S.cart.rotation.z = 0; S.cart.position.set(-6.2, S.G, 1.0); this.put(a, V3(-4.9, S.G, 1.05), .98); let l = 0; await st.tw(1.5, (e) => { S.cart.position.x = -6.2 + 1.55 * e; a.g.position.x = -4.95 + 1.55 * e; S.cart.userData.roll((e - l) * 1.55); a.step((e - l) * 9); l = e; }, E.lin); a.rest(); } if (!want || want.road === q) { a.face.set('joy'); this.call(a); } else await this.nope(a); if (want && want.river !== r) await this.shake(m); return st.wait(.5);
  }
  // 出场
  async showBeast(k) { const a = this.ent(k), p = V3(-3.9, this.S.G, 1.9); this.put(a, p.clone().add(V3(-2, 0, 0)), 1.3); await this.walk(a, p, 2.4); a.face.set('joy'); this.call(a); await this.hop(a, .2, 1); }
  async showCart() { const S = this.S, a = this.ent('horse'); S.cart.visible = true; S.cart.position.set(-6.4, S.G, 1.55); this.put(a, V3(-5.1, S.G, 1.6), 1.0); let l = 0; await this.st.tw(1.6, (e) => { S.cart.position.x = -6.4 + 1.9 * e; a.g.position.x = -5.1 + 1.9 * e; S.cart.userData.roll((e - l) * 1.9); a.step((e - l) * 10); l = e; }, E.lin); a.rest(); this.call(a); }
  async showBoat() { const b = this.S.boat, x0 = b.position.x; this.rowing = true; this.snd.splash(); await this.st.tw(1.6, (e, k) => { b.position.x = x0 + Math.sin(k * Math.PI) * 1.6; }, E.lin); this.rowing = false; b.position.x = x0; }
  async showRiver() { this.snd.splash(); await this.walk(this.child, V3(3.0, this.S.G, 1.6), 4); this.scraps(V3(1.2, .3, 1.8), 12, ['#8cc6d4', '#dff3fa', '#5fa6bb']); await this.st.wait(.5); }
  async showOver() { const a = this.ent('sheep'); this.put(a, this.S.head, 1.0); await this.over(a, this.S.foot.x, 2.6); this.call(a); }
  async showBridge() { const m = this.S.stone; this.snd.step(); await this.st.tw(.9, (e, k) => { m.scale.y = 1 + Math.sin(k * Math.PI * 2) * .07 * (1 - k); }, E.lin); m.scale.y = 1; const a = this.ent('cow'); this.put(a, V3(.1, river.deckY(.1) + .02, this.S.head.z), .95); await this.popIn(a, a.g.position.clone()); this.call(a); }
  async showStone() { const r = this.add(make((b) => { b.rock(.55, '#b9b2a2', { y: .3, seed: 5, g: .3 }); b.rock(.3, '#cbc3b2', { x: .62, y: .16, z: .2, seed: 9, g: .3 }); b.rock(.22, '#9c9586', { x: -.6, y: .1, z: .25, seed: 3, g: .3 }); })); await this.fall(r, V3(3.3, this.S.G, 1.9)); await this.st.wait(.3); }
  async showRoad() { const a = this.ent('sheep'); this.put(a, V3(-5.6, this.S.G, 1.0), 1.05); await this.walk(a, V3(-3.9, this.S.G, .75), 2.4); await this.walk(a, V3(-3.4, this.S.G, -.7), 2.4); }
  // 三位都过了河，在铺子门口站成一排
  // 开场：三位新朋友排着队走到河边
  async herdIn() { const S = this.S; await Promise.all(['cow', 'horse', 'sheep'].map(async (k, i) => { const a = this.ent(k), to = S.wait[i]; a.g.visible = false; await this.st.wait(.15 + (2 - i) * .55); this.put(a, V3(Math.max(-5.95, to.x - 2.2), to.y, to.z), this.size(k)); a.g.visible = true; await this.walk(a, to, 2.6); a.face?.set('joy'); this.call(a); await this.hop?.(a, .14, 1); })); }
  async arrive() { const S = this.S, L = ['cow', 'horse', 'sheep'].map((k) => this.ent(k)); await Promise.all(L.map(async (a, i) => { this.put(a, S.head.clone().add(V3(-1.2 * i - .1, 0, 0)), .96); await this.st.wait(i * .7); await this.byBridge(a, V3(3.1 + i * .95, S.G, .1 + i * .28)); a.face.set('joy'); this.call(a); })); }
}

// ==================== 第十一组 ====================
const EATER = ['me', 'dad', 'mum', 'cat', 'dog', 'cow', 'horse', 'sheep'], bare = (x) => x.replace(/\d+$/, '');
export class ShopPlay extends Out {
  constructor(st, snd, av) { super(st, snd, av, shop); this.seats = {}; this.steam = [0, 1, 2].map((i) => { const m = make((b) => b.sheet(smooth([[-.03, 0], [.05, .16], [-.03, .34], [.03, .5], [.07, .5], [.02, .34], [.1, .16], [.03, 0]], 5), '#ffffff', .01, { core: 0 }), null, { cast: false }); this.w.add(m); return m; }); this.tk.add((dt, t) => this.steam.forEach((m, i) => { const k = (t * .3 + i / 3) % 1; m.position.set(-4.7 + i * .17, this.S.G + 1.25 + k * .75, -.72); m.scale.setScalar(Math.max(.01, Math.sin(k * Math.PI)) * .9); m.rotation.z = Math.sin(t + i) * .12; })); }
  who(k) { return k === 'me' ? this.child : this.ent(k); }
  size(k) { return k === 'me' ? .98 : k === 'dad' ? 1.2 : k === 'mum' ? 1.13 : super.size(k) * .98; }
  clear() { super.clear(); const S = this.S; S.desks.forEach((m) => { m.visible = true; }); S.long.visible = false; S.fruit.visible = true; this.seats = {}; }
  // 客人按次序坐到三张小桌后面
  sit(list) { this.seats = {}; list.forEach((k, i) => { this.seats[k] = i; const a = this.who(k); this.put(a, this.S.seat[i], this.size(k)); a.face?.set('smile'); }); }
  area(id) { const i = this.seats[id]; return i === undefined ? null : this.S.room[i]; }
  pin(id) { return this.S.room[this.seats[id] ?? 1].at.clone(); }
  long(on) { this.S.desks.forEach((m) => { m.visible = !on; }); this.S.long.visible = on; }
  async prepare(ui) { this.clear(); this.home(); const q = ui?.on || {}; if (q.kind === 'eat') this.sit(q.guests); if (q.kind === 'like') { this.long(true); this.put(this.child, this.S.seat[1], 1.02); } if (q.kind === 'tree') { this.S.fruit.visible = false; this.put(this.child, V3(-2.9, this.S.G, 1.45), .98); } await this.st.wait(.05); }
  // 一盘点心从柜台上端过来
  async serve(k, to, s = .92) { const m = this.add(foodOn(bare(k), s)), a = this.S.bar(to.x * .8); m.position.copy(a); m.scale.setScalar(.01); this.snd.pop(); await this.st.tw(.25, (e) => m.scale.setScalar(Math.max(.01, e)), E.back); this.snd.whoosh(); await this.st.tw(.6, (e, q) => { m.position.lerpVectors(a, to, e); m.position.y += Math.sin(q * Math.PI) * .75; }, E.io); m.position.copy(to); this.snd.put(); return m; }
  async bite(a, m) { a.face?.set('joy'); for (let i = 0; i < 2; i++) { this.snd.tick(); await this.st.tw(.24, (e, k) => { const v = Math.sin(k * Math.PI); a.g.position.y = this.S.G + v * .06; if (a.head) a.head.rotation.x = v * .22; }, E.lin); if (m) m.scale.setScalar(1 - (i + 1) * .14); } if (a.head) a.head.rotation.x = 0; a.g.position.y = this.S.G; }
  async love(a) { const h = this.add(heart(.55)); const p = a.g.position; h.position.set(p.x + .5, p.y + 1.55, p.z + .4); this.snd.pop(); await this.st.tw(.7, (e) => { h.position.y = p.y + 1.5 + e * .5; h.scale.setScalar(Math.max(.01, Math.sin(Math.min(1, e * 1.15) * Math.PI * .86))); }, E.out); h.visible = false; }
  async perform(ans, parsed) {
    const st = this.st, S = this.S, K = parsed?.kind || ('up' in ans ? 'tree' : 'rice' in ans ? 'like' : 'eat'), want = parsed?.expect, ok = this.right(ans, parsed);
    if (K === 'eat') {
      const on = EATER.filter((k) => ans[k] && ans[k] !== 'none'), go = [...(parsed?.order || []).filter((k) => on.includes(k)), ...on.filter((k) => !parsed?.order?.includes(k))]; if (!Object.keys(this.seats).length) this.sit(parsed?.guests || go);
      for (const k of go) { const a = this.who(k), to = S.table[this.seats[k]], m = await this.serve(ans[k], to); if (!want || want[k] === ans[k]) { await this.bite(a, m); if (a !== this.child) this.call(a); await this.love(a); } else { await this.nope(a); const p = m.position.clone(), b = S.bar(p.x * .8); this.snd.whoosh(); await st.tw(.5, (e, q) => { m.position.lerpVectors(p, b, e); m.position.y += Math.sin(q * Math.PI) * .5; }, E.io); } }
      if (want) for (const k of parsed.order) if (want[k] !== 'none' && (!ans[k] || ans[k] === 'none')) await this.nope(this.who(k)); return st.wait(.35);
    }
    if (K === 'like') { const c = this.child, on = Object.keys(ans).filter((k) => ans[k] === 'in'); this.long(true); this.put(c, S.seat[1], 1.02); const X = on.map((_, i) => (i - (on.length - 1) / 2) * Math.min(1.25, 3.6 / Math.max(1, on.length))), ms = []; for (const [i, k] of on.entries()) ms.push(await this.serve(k, V3(-.1 + X[i], S.G + .45, 2.15), .95)); for (const [i, k] of on.entries()) if (want && want[k] !== 'in') { await this.nope(c); const m = ms[i], p = m.position.clone(), b = S.bar(p.x); await st.tw(.45, (e, q) => { m.position.lerpVectors(p, b, e); m.position.y += Math.sin(q * Math.PI) * .5; }, E.io); } if (ok) { await this.bite(c); await this.love(c); } else if (!on.some((k) => want && want[k] !== 'in')) await this.nope(c); return st.wait(.4); }
    // 树上有什么，树下有什么
    S.fruit.visible = false; this.put(this.child, V3(1.35, S.G, 1.3), .98); if (ans.up === 'bird') { const a = this.ent('bird'); a.g.scale.setScalar(1.3); this.w.add(a.g); a.g.visible = true; await this.flyIn(a, S.crown.clone().add(V3(0, -.1, .1))); if (!want || want.up === 'bird') { a.face?.set('joy'); this.call(a); } else await this.nope(a); } else { const ms = [[-.75, .1], [.05, .5], [.7, -.05], [-.2, -.4]].map(([x, y]) => { const m = this.add(food(ans.up, .95)); m.position.copy(S.crown).add(V3(x, y - .2, .1)); m.scale.setScalar(.01); return m; }); for (const m of ms) { this.snd.pop(); await this.grow(m, 1, .28); } if (want && want.up !== ans.up) await Promise.all(ms.map((m) => this.shake(m))); }
    const a = this.ent(ans.down); this.put(a, S.under.clone().add(V3(-3.4, 0, .3)), this.size(ans.down)); await this.walk(a, S.under, 3.6); if (!want || want.down === ans.down) { a.face?.set('joy'); this.call(a); } else await this.nope(a); return st.wait(.5);
  }
  // 出场
  async showEat(k, who, love = true) { this.seats = { [who]: 1 }; const a = this.who(who); this.put(a, this.S.seat[1], this.size(who) * 1.08); const m = await this.serve(k, this.S.table[1], 1.15); await this.bite(a, m); if (love) await this.love(a); }
  async showMilk() { const a = this.ent('cow'); this.put(a, V3(-6, this.S.G, 1.25), 1.1); await this.walk(a, this.S.seat[1], 3); this.call(a); const m = await this.serve('milk', this.S.table[1], 1.25); await this.st.wait(.3); return m; }
  async showSack() { const m = this.add(make((b) => { b.sheet(smooth([[-.55, 0], [-.68, .5], [-.4, 1.02], [.4, 1.02], [.68, .5], [.55, 0]], 5), '#f1e3c2', .34, { z: -.17, g: .14 }); b.sheet(rrect(-.42, .98, .84, .1, .04), '#c8503c', .36, { z: -.18 }); b.sheet(crinkle([[-.38, 1.06], [-.2, 1.24], [.05, 1.28], [.25, 1.2], [.38, 1.06]], .03, 18, 3), '#ffffff', .2, { z: -.1 }); b.sheet(disc(.24, 1, 1, 0, .5, 24), '#fff9ec', .02, { z: .17 }); [[-.08, .55], [.06, .58], [0, .47], [.1, .45], [-.11, .43]].forEach(([x, y], i) => b.sheet(disc(.035, 1.6, .7, 0, 0, 10), '#e2d3ac', .01, { x, y, rz: i * 1.2, z: .19, core: 0 })); })); this.long(true); await this.fall(m, V3(-.1, this.S.G + .45, 2.15)); this.scraps(V3(-.1, 1.9, 2.4), 16, ['#ffffff', '#fbf3e0', '#f1e3c2']); await this.st.wait(.4); }
  async showFood(list, s = 1.35) { this.long(true); this.put(this.child, this.S.seat[1], 1.02); const l = [].concat(list); for (const [i, k] of l.entries()) await this.serve(k, V3(-.1 + (i - (l.length - 1) / 2) * 1.35, this.S.G + .45, 2.15), l.length > 1 ? 1.1 : s); this.child.face.set('joy'); await this.hop(this.child, .16, 1); }
  // 开张和收摊
  async open() { const G = this.S.G, L = ['cat', 'dog', 'sheep']; this.sit(L); L.forEach((k) => { this.ent(k).g.position.x -= 8; }); await Promise.all(L.map(async (k, i) => { const a = this.ent(k); await this.st.wait((2 - i) * .3); await this.walk(a, this.S.seat[i], 5); a.face?.set('joy'); this.call(a); })); }
  async sold() { const L = ['cow', 'horse', 'sheep']; this.sit(L); await Promise.all(L.map((k, i) => this.popIn(this.ent(k), this.S.seat[i], this.size(k)))); for (const k of L) { const a = this.ent(k); a.face?.set('joy'); this.call(a); await this.hop(a, .2, 1); } await Promise.all(L.map((k) => this.love(this.ent(k)))); }
}

// ==================== 第十二组 ====================
const NOTE = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16];
export class FeastPlay extends Out {
  constructor(st, snd, av) { super(st, snd, av, feast); this.flock = {}; this.tk.add((dt, t) => this.S.lamps.forEach((m, i) => { m.position.x = m.userData.x + Math.sin(t * .22 + i * 1.7) * .3; m.position.y = this.S.G + .05 + Math.sin(t * 1.3 + i) * .015; m.rotation.y = Math.sin(t * .3 + i) * .4; })); }
  ent(k) { const n = bare(k); if (n === 'white' || n === 'yellow') return this.ents[k] ||= this.reg(bird(n, true)); return super.ent(k); }
  size(k) { const n = bare(k); return ({ cat: .74, dog: .74, bird: .88, white: .88, yellow: .88, sheep: .66, cow: .68, horse: .64 })[n] || .7; }
  home() { const p = this.S.spots; this.put(this.child, p.child, .8); this.put(this.sprite, p.sprite, .74); }
  clear() { super.clear(); this.flock = {}; this.S.boat.visible = false; }
  spot(side, i, k) { const p = this.S.slot(side, i); if (['bird', 'white', 'yellow'].includes(k)) p.y += .16; return p; }
  groups(list) { this.flock = {}; list.forEach((g, side) => { this.flock[g.key] = { side, kind: g.kind, l: [] }; }); }
  async prepare(ui) { this.clear(); this.home(); if (ui?.on?.groups) this.groups(ui.on.groups); await this.st.wait(.05); }
  // 这一边要有 n 只：不够就来，多了就走
  tally(key, n) {
    const f = this.flock[key], st = this.st; if (!f) return; if (this.lined) this.unline();
    while (f.l.length < n) { const i = f.l.length, k = f.kind + (f.side * 10 + i + 1), a = this.ent(k), s = this.size(k), p = this.spot(f.side, i, f.kind); f.l.push(a); a.run = (a.run || 0) + 1; const run = a.run; this.put(a, p, .01); a.face?.set('smile'); st.tw(.34, (e) => { if (a.run === run) a.g.scale.setScalar(Math.max(.01, s * e)); }, E.back); }
    while (f.l.length > n) { const a = f.l.pop(), s = a.g.scale.x; a.run = (a.run || 0) + 1; const run = a.run; st.tw(.2, (e) => { if (a.run === run) { a.g.scale.setScalar(Math.max(.01, s * (1 - e))); if (e >= 1) this.w.remove(a.g); } }, E.in); }
  }
  // 一只对一只排成两行，多出来的一眼就看见
  async lineUp(sum) { this.lined = true; const fs = Object.values(this.flock).sort((a, b) => a.side - b.side), all = []; let at = 0; const X = (i, n) => (i - (n - 1) / 2) * (sum ? .94 : .92); const N = sum ? fs.reduce((q, f) => q + f.l.length, 0) : Math.max(...fs.map((f) => f.l.length)); fs.forEach((f, r) => f.l.forEach((a, i) => { const k = sum ? at++ : i, y = this.S.G + .04 + (['bird', 'white', 'yellow'].includes(f.kind) ? .16 : 0); all.push([a, V3(X(k, N) + .05, y, sum ? 1.75 : r ? 2.5 : 1.1)]); })); this.snd.whoosh(); await Promise.all(all.map(async ([a, p], i) => { const q = a.g.position.clone(); await this.st.wait(i * .025); let l = 0; await this.st.tw(.7, (e, k) => { a.g.position.lerpVectors(q, p, e); a.g.position.y += Math.sin(k * Math.PI) * .22; a.step?.((e - l) * 8); l = e; }, E.io); a.rest?.(); })); return all.map(([a]) => a); }
  unline() { this.lined = false; Object.values(this.flock).forEach((f) => f.l.forEach((a, i) => { a.g.position.copy(this.spot(f.side, i, f.kind)); a.g.rotation.set(0, 0, 0); })); }
  async bounce(a, h = .2) { const y = a.g.position.y; await this.st.tw(.3, (e, k) => { a.g.position.y = y + Math.sin(k * Math.PI) * h; }, E.lin); a.g.position.y = y; }
  async cheerFor(f) { f.l.forEach((a) => a.face?.set('joy')); if (f.l[0]) this.call(f.l[0]); await Promise.all(f.l.map((a, i) => this.st.wait(i * .05).then(() => this.bounce(a)))); }
  // 数目对不对、最后一问对不对，都在台上演出来
  async judge(ans, pr) {
    const st = this.st, want = pr.expect, bad = pr.groups.filter((g) => ans[g.key] !== want[g.key]); if (bad.length) { await Promise.all(pr.groups.map((g) => { const f = this.flock[g.key]; if (!bad.includes(g)) return this.cheerFor(f); return Promise.all(f.l.map((a, i) => i ? st.wait(.03 * i).then(() => this.sway(a)) : this.nope(a))); })); return st.wait(.3); }
    if (!pr.ask) { for (const g of pr.groups) await this.cheerFor(this.flock[g.key]); return st.wait(.3); }
    if (pr.ask.how === 'sum') { const l = await this.lineUp(true); for (const [i, a] of l.entries()) { this.snd.note(NOTE[i]); await this.bounce(a, .18); } return st.wait(.3); }
    await this.lineUp(false); if (ans.ask === want.ask) { await this.cheerFor(this.flock[ans.ask]); return st.wait(.4); }
    const f = this.flock[ans.ask]; await Promise.all(f.l.map((a, i) => i ? this.sway(a) : this.nope(a))); const [p, q] = Object.values(this.flock).sort((a, b) => b.l.length - a.l.length); for (const a of p.l.slice(q.l.length)) { this.snd.note(7); await this.bounce(a, .3); } return st.wait(.3);
  }
  async sway(a) { a.face?.set('oh'); await this.st.tw(.75, (e, k) => { const v = Math.sin(k * Math.PI * 5) * .34 * (1 - k * .5); if (a.head) a.head.rotation.y = v * 1.4; a.g.rotation.z = v * .2; }, E.lin); if (a.head) a.head.rotation.y = 0; a.g.rotation.z = 0; }
  async perform(ans, parsed) { const gs = parsed?.groups || Object.keys(ans).filter((k) => k !== 'ask').map((k) => ({ key: k, kind: k === 'out' ? 'cat' : k === 'in' ? 'dog' : k })); if (gs.some((g) => !this.flock[g.key])) this.groups(gs); for (const g of gs) { const n = ans[g.key] || 0; for (let i = 1; i <= n; i++) { this.tally(g.key, i); this.snd.note(i - 1); await this.st.wait(n > 6 ? .1 : .16); } await this.st.wait(.2); } return this.judge(ans, { expect: ans, ask: null, ...(parsed || {}), groups: gs }); }
  // 出场
  async showMany() { this.groups([{ key: 'l', kind: 'cat' }, { key: 'r', kind: 'bird' }]); for (let i = 1; i < 11; i++) { this.tally('l', i); this.tally('r', i); this.snd.note(i - 1); await this.st.wait(.1); } await this.cheerFor(this.flock.l); }
  async showFew() { this.groups([{ key: 'l', kind: 'dog' }]); this.tally('l', 8); await this.st.wait(.5); for (let i = 7; i > 1; i--) { this.tally('l', i); this.snd.note(i); await this.st.wait(.14); } await this.st.wait(.3); await this.cheerFor(this.flock.l); }
  async showHow() { this.groups([{ key: 'l', kind: 'sheep' }]); this.tally('l', 3); await this.st.wait(.5); for (const [i, a] of this.flock.l.l.entries()) { this.snd.note(NOTE[i]); await this.bounce(a, .28); await this.st.wait(.15); } }
  async showCount(n, kind) { this.groups([{ key: 'l', kind }]); for (let i = 1; i <= n; i++) { this.tally('l', i); this.snd.note(NOTE[i - 1]); await this.st.wait(.3); } await this.cheerFor(this.flock.l); }
  async guestsIn() { const L = ['cow', 'horse', 'sheep'], S = this.S; await Promise.all(L.map(async (k, i) => { const a = this.ent(k); this.put(a, V3(-6.2, S.G, 1.5), 1.02); await this.st.wait(i * .55); await this.walk(a, V3(-1.3 - i * 1.35, S.G, 1.75 - (i % 2) * .4), 3.4); a.face.set('joy'); this.call(a); })); }
  // 都到齐了：小羊从船上醒过来，和大家站到一起
  async allHome() { const S = this.S, L = ['cow', 'horse', 'cat', 'dog'], b = S.boat, a = this.ent('sheep'); L.forEach((k, i) => this.put(this.ent(k), V3(-4.1 + i * 1.15, S.G, 1.6 + (i % 2) * .3), .95)); b.visible = true; b.position.x = 5.2; a.face.set('sleep'); this.put(a, b.position.clone().add(V3(-.05, .2, .02)), .82); const x0 = 5.2; await this.st.tw(3, (e) => { b.position.x = x0 - 7.5 * e; a.g.position.x = b.position.x - .05; }, E.io); await this.st.wait(.3); a.face.set('oh'); this.call(a); await this.st.wait(.35); a.face.set('joy'); this.snd.jump(); const p = a.g.position.clone(), q = V3(.62, S.G, 1.75); await this.st.tw(.7, (e, k) => { a.g.position.lerpVectors(p, q, k); a.g.position.y += Math.sin(k * Math.PI) * 1.1; a.g.scale.setScalar(.82 + .15 * k); }, E.lin); this.snd.step(); L.forEach((k) => { this.ent(k).face?.set('joy'); }); this.call(this.ent('dog')); await Promise.all(L.map((k, i) => this.st.wait(i * .08).then(() => this.bounce(this.ent(k), .25)))); }
}
export const PLAYS4 = { 10: RiverPlay, 11: ShopPlay, 12: FeastPlay };
