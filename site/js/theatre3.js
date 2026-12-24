// 第七到第九组的舞台怎么演：种花的草地、送信的邮局、运动场
import { V3, TAU, make, group, disc, poly, smooth, rrect, star } from './kit.js';
import { C } from './props.js';
import { E } from './stage.js';
import { folk, pet, bird, fish } from './actors.js';
import { Play } from './theatre.js';
import { heart } from './theatre2.js';
import * as grove from './scenes/grove.js'; import * as post from './scenes/post.js'; import * as field from './scenes/field.js';

// 花的颜色：花瓣、深一点的花瓣、花心
export const PAINT = { red: ['#dc4a38', '#b8362a', '#ffd46a'], white: ['#ffffff', '#f3ecdb', '#f2b430'], yellow: ['#f7bf2f', '#dd9a1c', '#a8632a'], blue: ['#4d8bd0', '#366ca8', '#ffe28a'], green: ['#5da05a', '#45804a', '#dcebb0'], plain: ['#dcd6c6', '#cbc4b2', '#efe9da'] };
// 一朵花：s 是大小。白花描一圈浅灰，放在白纸上也看得清
export const bloom = (k = 'red', s = 1) => make((b) => b.at({ s }, () => { const [a, d, h] = PAINT[k]; b.sheet(rrect(-.03, 0, .06, .74, .02), C.leaf[2], .04); b.sheet(smooth([[0, .1], [-.3, .34], [-.12, .4]], 4), C.leaf[1], .03, { z: .01 }); b.sheet(smooth([[0, .18], [.3, .44], [.12, .48]], 4), C.leaf[0], .03, { z: .01 }); for (let i = 0; i < 6; i++) { const q = i / 6 * TAU + .26; b.sheet(disc(.185, 1, 1, 0, 0, 16), i % 2 ? d : a, .035, { x: Math.cos(q) * .22, y: .92 + Math.sin(q) * .22, z: i % 2 ? .03 : .055 }); } b.sheet(disc(.2, 1, 1, 0, .92, 18), a, .02, { z: .09 }); b.sheet(disc(.12, 1, 1, 0, .92, 16), h, .03, { z: .11 }); }));
export const log = (s = 1) => make((b) => b.at({ s }, () => { [[-.02, .17, 0], [.1, .17, .36], [.04, .48, .18]].forEach(([x, y, z], i) => { b.tube(.17, .17, 1.3, 14, ['#8a5f3c', '#7a5234', '#96683f'][i], { x: x + .65, y, z, rz: Math.PI / 2, g: .1 }); [-.665, .665].forEach((q) => b.sheet(disc(.16, 1, 1, 0, 0, 16), '#e2bf8a', .02, { x: x + q, y, z, ry: Math.PI / 2 })); }); }));
export const letter = (s = 1, seal = C.terra[0]) => make((b) => b.at({ s }, () => { b.sheet(rrect(-.42, -.28, .84, .56, .04), '#fffdf6', .05); b.sheet(poly([[-.42, .28], [.42, .28], [0, -.04]]), '#ecd9b0', .014, { z: .05, core: 0 }); b.sheet(disc(.085, 1, 1, 0, .0, 16), seal, .02, { z: .064, core: 0 }); }), null, { cast: false });
// 站起来：小动物本来是坐着画的，站着就在身子下面加四条腿；坐着就给一个垫子
const LEGC = { cat: '#d99152', dog: '#8d6b4c' };
export const legs4 = (k) => make((b) => [[-.17, .0], [.17, .0], [-.09, .09], [.11, .09]].forEach(([x, z]) => { b.sheet(rrect(x - .055, -.3, .11, .42, .04), LEGC[k], .04, { z }); b.sheet(disc(.08, 1.15, .6, x + .01, -.28, 12), '#f4e3c6', .04, { z: z + .012 }); }));
export const cushion = () => make((b) => { b.tube(.44, .44, .12, 22, '#c8503c', { g: .1 }); b.tube(.4, .4, .03, 22, '#e07a5f', { y: .12 }); });
export function pose(a, k) { if (a.legs4) { a.body.remove(a.legs4); a.legs4.geometry.dispose(); a.legs4 = null; } if (a.pad) { a.g.remove(a.pad); a.pad.geometry.dispose(); a.pad = null; } a.lift = 0; if (k === 'stand') { a.legs4 = legs4(a.kind); a.body.add(a.legs4); a.lift = .3; } if (k === 'sit') { a.pad = cushion(); a.g.add(a.pad); a.lift = .13; } a.body.position.y = a.lift; }

// 三座舞台都有的本事
export class Open extends Play {
  constructor(st, snd, av, mod) { super(st, snd, av, mod); this.av = av; this.extra = []; this.ents = {}; }
  home() { const p = this.S.spots; this.put(this.child, p.child, .92); this.put(this.sprite, p.sprite, .92); }
  async meetActors() { const p = this.S.spots; await this.popIn(this.child, p.child, .92); await this.popIn(this.sprite, p.sprite, .92); }
  add(m) { this.extra.push(m); this.w.add(m); return m; }
  ent(k) { return this.ents[k] ||= this.reg(k === 'bird' ? bird(1, true) : pet(k, true)); }
  clear() { Object.values(this.ents).forEach((a) => { this.w.remove(a.g); if (a.body && a.head) pose(a); a.rest?.(); a.flying = false; a.g.rotation.set(0, 0, 0); a.face?.set('smile'); }); this.extra.forEach((m) => { this.w.remove(m); m.traverse?.((o) => o.geometry?.dispose()); }); this.extra = []; [this.child, this.sprite].forEach((a) => { a.rest(); a.face.set('smile'); }); }
  area(id) { return this.S.area[id]; }
  pin(id) { return this.S.area[id].at.clone(); }
  async prepare() { this.clear(); this.home(); await this.st.wait(.05); }
  // 答对了才高兴地叫，答错了只是照着做
  right(ans, p) { return !p?.expect || Object.keys(ans).every((k) => ans[k] === p.expect[k]); }
  call(a) { ({ cat: this.snd.mew, dog: this.snd.woof, bird: this.snd.tweet }[a.kind] || this.snd.jump)(); }
  async grow(m, s = 1, d = .5) { m.scale.setScalar(.01); await this.st.tw(d, (e) => m.scale.setScalar(Math.max(.01, s * e)), E.spring); m.scale.setScalar(s); }
  async fall(m, to, h = 3.4) { this.snd.whoosh(); await this.st.tw(.5, (e) => m.position.set(to.x, to.y + h * (1 - e), to.z), E.in); this.snd.step(); this.scraps(to.clone().add(V3(0, .2, .3)), 6, ['#d9c49a', '#c9b186']); }
  async flyIn(a, to) { a.flying = true; const from = V3(to.x < 0 ? -6 : 6, to.y + 2, 1); a.g.rotation.y = to.x < 0 ? 0 : Math.PI; this.snd.flap(); await this.st.tw(1.0, (e, k) => { a.g.position.lerpVectors(from, to, e); a.g.position.y += Math.sin(k * Math.PI) * .4; }, E.io); a.flying = false; a.g.rotation.y = 0; }
  async gather(list, spots) { await Promise.all(list.map(async (k, i) => { await this.st.wait(i * .22); const a = this.ent(k); this.put(a, spots[i], k === 'bird' ? 1.2 : 1); a.g.scale.setScalar(k === 'bird' ? 1.3 : 1.12); await this.popIn(a, spots[i]); a.face?.set('joy'); this.call(a); })); }
}

// ==================== 第七组 ====================
export class GrovePlay extends Open {
  constructor(st, snd, av) { super(st, snd, av, grove); }
  // 一块地方开出一小丛同样颜色的花
  async bed(place, k) { const p = this.S.at[place], off = place === 'shade' ? [[-.75, 0, .95], [.05, .16, 1.15], [.8, -.02, .9]] : [[-1.1, 0, .95], [-.15, .14, 1.2], [.85, .02, 1.0], [.4, -.35, .8]]; await Promise.all(off.map(async ([x, z, s], i) => { await this.st.wait(i * .12); const m = this.add(bloom(k, 1)); m.position.set(p.x + x, p.y, p.z + z); this.snd.pop(); await this.grow(m, s, .6); })); }
  async dig(p) { const c = this.child; await this.walk(c, V3(p.x - 1.35, this.S.G, p.z + .25), 5); await this.st.tw(.5, (e, k) => { c.body.rotation.z = -Math.sin(k * Math.PI) * .35; }, E.lin); c.body.rotation.z = 0; this.scraps(p.clone().add(V3(0, .15, .3)), 5, ['#9c7a4c', '#b8965a']); this.snd.put(); }
  async perform(ans, parsed) {
    const st = this.st, S = this.S, K = parsed?.kind || ('hue' in ans ? 'hue' : 'shade' in ans ? 'plant' : 'big' in ans ? 'size' : 'where');
    if (K === 'plant') { for (const w of parsed?.order || ['shade', 'lawn']) { await this.dig(S.at[w]); await this.bed(w, ans[w]); } await this.walk(this.child, S.spots.child, 5); return st.wait(.4); }
    if (K === 'hue') { if (ans.sky) await this.showSky(); else { await this.showGrass(); await this.bed('lawn', ans.hue); } return st.wait(.4); }
    if (K === 'size') { const big = this.add(bloom(ans.big, 1)), sm = this.add(bloom(ans.small, 1)); big.position.copy(S.at.lawn).add(V3(-.75, 0, .1)); sm.position.copy(S.at.lawn).add(V3(1.0, 0, .25)); this.snd.pop(); await this.grow(big, 2.15, .8); this.snd.pop(); await this.grow(sm, .85, .5); return st.wait(.6); }
    const at = S.at[ans.place]; if (ans.who === 'log') { const m = this.add(log(ans.place === 'woods' ? 1.05 : .95)); await this.fall(m, at.clone().add(V3(0, 0, -.1))); return st.wait(.5); }
    const a = this.ent(ans.who); a.g.scale.setScalar(ans.who === 'bird' ? 1.35 : ans.place === 'woods' ? 1.25 : 1.15); if (ans.who === 'bird') { this.w.add(a.g); a.g.visible = true; await this.flyIn(a, at.clone().add(V3(0, .34, .05))); } else if (ans.place === 'crown') { await this.popIn(a, at.clone().add(V3(0, -.35, .05))); } else { this.put(a, at.clone().add(V3(ans.place === 'woods' ? 3.4 : 2.6, 0, 0))); await this.walk(a, at, 4.6); }
    if (this.right(ans, parsed)) { a.face?.set('joy'); this.call(a); } await this.hop(a, .22, 2); await st.wait(.4);
  }
  // 出场时的几个小动作
  async showLog() { await this.fall(this.add(log(1.15)), V3(.4, this.S.G, 2.0)); await this.st.wait(.3); }
  async showTree() { this.snd.whoosh(); await this.st.tw(1.0, (e, k) => { this.child.head.rotation.x = -Math.sin(k * Math.PI) * .4; }, E.lin); await this.walk(this.child, V3(this.S.tree.x - .9, this.S.G, 1.45), 5); await this.hop(this.child, .4, 2); }
  async showWoods() { await this.walk(this.sprite, V3(.3, this.S.G + .5, -.55), 4); await this.walk(this.sprite, V3(3.6, this.S.G + .5, -.6), 3.4); }
  async showGrass() { const m = [-.9, -.3, .4, 1.0].map((x, i) => { const o = this.add(make((b) => { for (let k = -3; k < 4; k++) b.sheet(smooth([[k * .06 - .03, 0], [k * .06 + .03, 0], [k * .1 + k * .02, .7 + (k % 2) * .12]], 3), C.leaf[(k + 4) % 4], .03, { z: (k % 2) * .03 }); })); o.position.set(1.4 + x, this.S.G, 1.9 + (i % 2) * .2); return o; }); this.snd.pop(); await Promise.all(m.map((o, i) => this.st.wait(i * .1).then(() => this.grow(o, 1, .5)))); await this.st.tw(1.0, (e, k) => m.forEach((o, i) => { o.rotation.z = Math.sin(k * TAU * 2 + i) * .12 * (1 - k); }), E.lin); }
  async showGround() { await this.walk(this.child, this.S.at.lawn.clone().add(V3(-.4, -.05, .2)), 5); await this.hop(this.child, .25, 3); }
  async showBloom(k) { const m = this.add(bloom(k, 1)); m.position.set(.5, this.S.G, 2.1); this.snd.pop(); await this.grow(m, 1.75, .9); }
  async showLeaf() { const m = this.add(make((b) => { b.sheet(smooth([[0, 0], [-.42, .5], [0, 1.25], [.42, .5]], 7), PAINT.green[0], .05); b.sheet(rrect(-.02, -.25, .04, 1.35, .01), PAINT.green[1], .02, { z: .05 }); })); m.position.set(.5, this.S.G + .35, 2.1); this.snd.pop(); await this.grow(m, 1.1, .8); }
  async showSky() { const g = this.S.sky; this.snd.chime(); await this.st.tw(1.2, (e, k) => { this.child.head.rotation.x = -Math.sin(k * Math.PI) * .45; g.position.y = .02 + Math.sin(k * Math.PI) * .12; }, E.lin); }
  // 场地布置好了：彩旗挂起来，花也开了
  async dressUp() { const G = this.S.G, m = this.add(make((b) => field.rope(b, -2.2, G + 2.6, 4.6, G + 2.5, 0, .5, 15))); m.position.z = .75; this.snd.pop(); await this.grow(m, 1, .8); await Promise.all([this.bed('shade', 'white'), this.bed('lawn', 'yellow')]); }
}

// ==================== 第八组 ====================
const FACES = ['he', 'she', 'it', 'me'];
export class PostPlay extends Open {
  constructor(st, snd, av) { super(st, snd, av, post); this.he = this.reg(folk('he')); this.she = this.reg(folk('she')); this.SC = { he: 1.0, she: 1.0, it: 1.35, me: 1.0 }; }
  who(k) { return k === 'he' ? this.he : k === 'she' ? this.she : k === 'it' ? this.ent('cat') : this.child; }
  home() { const p = this.S.spots; this.put(this.child, p.child, .98); this.put(this.sprite, p.sprite, .86); }
  clear() { super.clear(); [this.he, this.she].forEach((a) => { this.w.remove(a.g); a.rest(); a.face.set('smile'); }); ['bai', 'hua', 'huang'].forEach((k) => { if (this.ents[k]) this.w.remove(this.ents[k].g); }); }
  line() { FACES.forEach((k) => this.put(this.who(k), this.S.row[k], this.SC[k])); }
  named(k) { return this.ents[k] ||= this.reg(pet('cat', true, k)); }
  pin(id) { return id in this.S.area ? this.S.area[id].at.clone() : V3(0, 1, 2); }
  async prepare(ui) { this.clear(); this.home(); const q = ui?.on || {}; if (q.kind === 'gift') this.line(); await this.st.wait(.05); }
  thing(k) { const m = k === 'fish' ? group((() => { const f = fish(undefined, 1.5); f.tick(.01); return f.g; })()) : bloom(k, .82); return m; }
  async hand(k, to) { const a = this.who(to), m = this.add(this.thing(k)), p = a.g.position, end = V3(p.x + (to === 'it' ? .55 : .52), p.y + (k === 'fish' ? .5 : .1), p.z + .28), S0 = this.sprite.g.position.clone(), from = this.S.mail.clone().add(V3(0, 1.4, .5)); m.position.copy(from); this.snd.whoosh(); await this.st.tw(.7, (e, q) => { m.position.lerpVectors(from, end, e); m.position.y += Math.sin(q * Math.PI) * .9; m.rotation.z = (1 - e) * 2; }, E.io); m.rotation.z = 0; this.snd.put(); a.face.set('joy'); await this.hop(a, .16, 1); return S0; }
  async perform(ans, parsed) {
    const st = this.st, S = this.S, K = parsed?.kind || ('he' in ans ? 'gift' : 'near' in ans ? 'name' : 'see'), ok = this.right(ans, parsed);
    if (K === 'gift') { if (!this.he.g.parent) this.line(); const go = [...(parsed?.order || []).filter((k) => ans[k] && ans[k] !== 'none'), ...FACES.filter((k) => ans[k] && ans[k] !== 'none' && !(parsed?.order || []).includes(k))]; for (const k of go) await this.hand(ans[k], k); if (ok) for (const k of go) { this.snd.pop(); const h = this.add(heart(.7)); h.position.copy(this.who(k).g.position).add(V3(0, 2.0 * (k === 'it' ? .85 : 1), .2)); this.grow(h, 1, .5); } return st.wait(.6); }
    if (K === 'name') { await Promise.all(['near', 'far'].map(async (w, i) => { await st.wait(i * .3); const a = this.named(ans[w]); this.put(a, S[w], 1); a.g.scale.setScalar(w === 'near' ? 1.7 : 1.05); await this.popIn(a, S[w]); this.snd.mew(); })); if (ok) for (const w of ['near', 'far']) { this.named(ans[w]).face.set('joy'); await this.hop(this.named(ans[w]), .2, 1); } return st.wait(.4); }
    const w = ans.who, many = /^(he|she|it)s$/.test(w), k = many ? w.slice(0, -1) : w, at = [V3(-1.0, S.G, 2.0), V3(.75, S.G, 2.0)], one = V3(-.1, S.G, 2.05); const mk = (i) => { if (k === 'he' || k === 'she') { if (!i) return this[k]; const a = this.ents[k + '2'] ||= this.reg(folk(k)); return a; } if (k === 'it') return i ? this.ent('dog') : this.ent('cat'); return this.ent(k); };
    for (let i = 0; i < (many ? 2 : 1); i++) { const a = mk(i); this.put(a, many ? at[i] : one); a.g.scale.setScalar(a.kind === 'bird' ? 1.5 : a.kind === 'cat' || a.kind === 'dog' ? 1.3 : 1); if (a.kind === 'bird') a.g.position.y += .4; await this.popIn(a, a.g.position.clone()); if (ok) a.face?.set('joy'); this.call(a); } if (ok) await Promise.all([this.hop(mk(0), .2, 1), many ? this.hop(mk(1), .2, 1) : null]); await st.wait(.4);
  }
  // 出场
  async showOne(k) { const p = V3(-.2, this.S.G, 2.0), a = this.who(k); this.put(a, p, k === 'it' ? 1.4 : 1.08); await this.popIn(a, p); if (k === 'it') this.snd.mew(); await this.hop(a, .2, 1); const b = a.arms ? await this.reach(a, 1) : null; await this.st.wait(.4); await b?.(); }
  async showMany() { this.line(); this.she.g.position.x = -1.85; this.who('it').g.position.x = 1.95; for (const k of FACES) { this.hop(this.who(k), .22, 1); await this.st.wait(.18); } await this.st.wait(.4); }
  async showCall() { const a = this.ent('dog'); this.put(a, V3(-.2, this.S.G, 2.0), 1.35); await this.popIn(a, a.g.position.clone()); for (let i = 0; i < 2; i++) { this.snd.woof(); a.face.set('oh'); await this.hop(a, .18, 1); } a.face.set('smile'); }
  async showLetter(n = 1) { const m = this.add(letter(1.5)); m.position.set(0, this.S.G + 4, 2.1); this.snd.whoosh(); await this.st.tw(.9, (e) => { m.position.y = this.S.G + 4 - 3.1 * e; m.rotation.z = (1 - e) * 1.5; }, E.back); for (let i = 1; i < n; i++) this.snd.pop(); }
  async showSee() { await this.showOne('she'); this.sprite.face.set('joy'); await this.walk(this.sprite, V3(-1.6, this.S.G, 1.9), 4); await this.hop(this.sprite, .25, 1); }
  async showAsk() { await this.walk(this.sprite, V3(2.4, this.S.G, 1.95), 4.5); await this.st.tw(.9, (e, k) => { this.sprite.head.rotation.z = Math.sin(k * TAU) * .3; }, E.lin); this.sprite.head.rotation.z = 0; }
  async showTake() { const m = this.add(bloom('red', 1)); m.position.set(1.4, this.S.G, 2.1); await this.grow(m, 1.2, .5); await this.walk(this.child, V3(2.3, this.S.G, 1.95), 4); const b = await this.reach(this.child, -1); this.snd.whoosh(); const a = m.position.clone(); await this.st.tw(.5, (e) => { m.position.y = a.y + e * .5; m.position.x = a.x + e * .35; }, E.back); await b(); }
  async showGive() { this.put(this.she, V3(-1.0, this.S.G, 2.0), 1.05); await this.popIn(this.she, this.she.g.position.clone()); await this.walk(this.child, V3(1.4, this.S.G, 2.0), 5); const m = this.add(bloom('red', .8)); m.position.set(.9, this.S.G + .1, 2.2); this.snd.whoosh(); await this.st.tw(.7, (e, k) => { m.position.x = .9 - 1.35 * e; m.position.y = this.S.G + .1 + Math.sin(k * Math.PI) * .3; }, E.io); this.she.face.set('joy'); await this.hop(this.she, .2, 1); }
  async rain() { for (let i = 0; i < 7; i++) { const m = this.add(letter(.8, [C.terra[0], C.gold[0], C.teal[1]][i % 3])), x = -3.4 + i * 1.1; this.st.wait(i * .12).then(() => this.st.tw(1.3, (e, k) => { m.position.set(x + Math.sin(k * 6 + i) * .2, 4.8 - 4.2 * e, 2.2); m.rotation.z = Math.sin(k * 7 + i) * .4; }, E.lin)); } this.snd.page(); await this.st.wait(2.2); }
}

// ==================== 第九组 ====================
export class FieldPlay extends Open {
  constructor(st, snd, av) { super(st, snd, av, field); this.gate = 0; }
  async doors(v, d = .35) { const a = this.gate; if (a === v) return; this.snd.door?.(v > a); await this.st.tw(d, (e) => this.S.open(a + (v - a) * e), E.out); this.gate = v; }
  clear() { super.clear(); this.S.open(0); this.gate = 0; }
  mine() { this.put(this.child, V3(-2.1, this.S.G, 2.1), 1.25); }
  pin(id) { const p = this.child.g.position, s = this.child.g.scale.x; return id === 'head' ? p.clone().add(V3(0, 1.95 * s, .15)) : id === 'hand' ? p.clone().add(V3(.62 * s, .95 * s, .2)) : this.S.area[id].at.clone(); }
  area(id) { return this.S.area[id]; }
  async prepare(ui) { this.clear(); this.home(); const q = ui?.on || {}; if (q.kind === 'to') this.mine(); await this.st.wait(.05); }
  // 走、跑、跳，一眼就能分出来
  async go(a, to, how) { if (how === 'jump') { const p = a.g.position.clone(), n = Math.max(2, Math.round(p.distanceTo(to) / 1.15)); for (let i = 0; i < n; i++) { const u = p.clone().lerp(to, i / n), v = p.clone().lerp(to, (i + 1) / n); this.snd.jump(); await this.st.tw(.36, (e, k) => { a.g.position.lerpVectors(u, v, k); a.g.position.y += Math.sin(k * Math.PI) * .75; }, E.lin); } return; } if (how === 'run') { const p = a.g.position.clone(); const f = this.st.tw(.6, (e, k) => { if (Math.floor(k * 4) > (a._d || 0)) { a._d = Math.floor(k * 4); this.scraps(a.g.position.clone().add(V3(0, .1, 0)), 2, ['#e9d8b4', '#d9c49a']); } }, E.lin); a.g.rotation.z = to.x < p.x ? .16 : -.16; await this.walk(a, to, 7.5); a.g.rotation.z = 0; a._d = 0; await f; return; } await this.walk(a, to, 1.9); }
  async perform(ans, parsed) {
    const st = this.st, S = this.S, G = S.G, K = parsed?.kind || ('who' in ans ? 'to' : /-(in|out)$/.test(ans.dog) ? 'move' : /-/.test(ans.dog) ? 'place' : 'come'), ok = this.right(ans, parsed), order = parsed?.order || ['dog', 'cat'];
    if (K === 'come') { await Promise.all(order.map(async (k, i) => { const a = this.ent(k); this.put(a, V3(6.2, G + .04, 1.65 + i * .62)); a.g.scale.setScalar(1.25); await this.go(a, V3(-1.4 + i * 1.5, G + .04, 1.65 + i * .62), ans[k]); if (ok) { a.face.set('joy'); this.call(a); } })); return st.wait(.4); }
    if (K === 'move') { for (const [i, k] of order.entries()) { const a = this.ent(k), [how, dir] = ans[k].split('-'), X = S.X + (i ? .3 : -.3), back = V3(X, .86, -1.35), door = V3(X, G + .1, S.Z), near = V3(S.X + (i ? 1.35 : -1.35), G + .04, 1.9), from = dir === 'in' ? back : near, to = dir === 'in' ? near : back; await this.popIn(a, from); a.g.scale.setScalar(1.2); await this.doors(1); await this.go(a, door, how); await this.go(a, to, how); if (ok) { a.face.set('joy'); this.call(a); } } await this.doors(0); return st.wait(.4); }
    if (K === 'place') { if (/step/.test(ans.dog + ans.cat)) await this.doors(1); for (const k of order) { const a = this.ent(k), [ps, w] = ans[k].split('-'), p = S[w][k === 'dog' ? 0 : 1]; pose(a, ps); this.put(a, p); a.g.scale.setScalar(w === 'back' ? 1.35 : 1.25); await this.popIn(a, p); a.body.position.y = a.lift; if (ok) { a.face.set('joy'); this.call(a); } await st.wait(.2); } return st.wait(.6); }
    const a = this.ent(ans.who), t = this.pin(ans.to); if (Math.abs(this.child.g.scale.x - 1.25) > .01) this.mine(); let arm = null; if (ans.to === 'hand') arm = await this.reach(this.child, 1); const s = { hand: .78, head: .8, tree: 1.05, ground: 1.3 }[ans.to], h = this.child.g.position, to = ans.to === 'hand' ? V3(h.x + .78, G + 1.62, h.z + .2) : ans.to === 'head' ? V3(h.x, G + 2.2, h.z + .12) : ans.to === 'tree' ? V3(4.3, G + 2.0, .1) : V3(.4, G + .05, 2.0);
    a.g.visible = true; this.w.add(a.g); if (ans.who === 'bird') { a.g.scale.setScalar(ans.to === 'ground' || ans.to === 'tree' ? 1.35 : 1.05); await this.flyIn(a, to.clone().add(V3(0, .3, 0))); } else { const from = V3(2.6, G + .04, 1.9); this.put(a, from); a.g.scale.setScalar(1.2); await this.popIn(a, from); this.snd.jump(); await st.tw(.75, (e, k) => { a.g.position.lerpVectors(from, to, k); a.g.position.y += Math.sin(k * Math.PI) * 1.0; a.g.scale.setScalar(1.2 + (s - 1.2) * k); }, E.lin); this.snd.step(); }
    if (ok) { a.face?.set('joy'); this.child.face.set('joy'); this.call(a); } await st.wait(.8); await arm?.();
  }
  // 出场
  async showGo(how) { const a = this.ent(how === 'jump' ? 'cat' : 'dog'); this.put(a, V3(4.6, this.S.G + .04, 2.0)); a.g.scale.setScalar(1.3); await this.go(a, V3(-1.6, this.S.G + .04, 2.0), how); }
  async showPose(ps) { const a = this.ent(ps === 'sit' ? 'cat' : 'dog'), p = V3(-.6, this.S.G + .04, 1.9); this.put(a, p); a.g.scale.setScalar(1.45); if (ps === 'sit') { pose(a, 'stand'); await this.popIn(a, p); await this.st.wait(.3); } else await this.popIn(a, p); pose(a, ps); this.snd.put(); await this.st.wait(.6); }
  async showGate(dir) { const a = this.ent('dog'), S = this.S, back = V3(S.X, .86, -1.3), door = V3(S.X, S.G + .1, S.Z), near = V3(S.X, S.G + .04, 1.9); this.put(a, dir === 'in' ? back : near); a.g.scale.setScalar(1.25); await this.doors(1); await this.walk(a, door, 3.2); await this.walk(a, dir === 'in' ? near : back, 3.2); await this.doors(0); }
  async showSide(w) { const a = this.ent('cat'), p = this.S[w][0]; this.put(a, p); a.g.scale.setScalar(1.35); await this.popIn(a, p); this.snd.mew(); await this.hop(a, .2, 2); }
  async showReach() { const a = this.ent('dog'), G = this.S.G; const m = this.add(make((b) => { b.box(.06, 1.5, .06, C.wood[1]); b.sheet(poly([[.03, 1.5], [.75, 1.28], [.03, 1.02]]), C.terra[0], .03); })); m.position.set(-2.6, G, 1.9); this.put(a, V3(3.6, G + .04, 2.0)); a.g.scale.setScalar(1.25); await this.go(a, V3(-2.0, G + .04, 2.0), 'run'); this.snd.chime(); a.face.set('joy'); }
  // 领奖台：一、二、三
  podium() { const G = this.S.G, m = this.add(make((b) => { [[0, 1.0, '#e9c45c', '一'], [-1.3, .7, '#cfd6d8', '二'], [1.3, .48, '#d99a66', '三']].forEach(([x, h, c]) => { b.box(1.2, h, .9, c, { x, g: .12 }); b.box(1.28, .07, .98, '#fff6df', { x, y: h, g: 0 }); }); [[0, .5, 1], [-1.3, .32, 2], [1.3, .2, 3]].forEach(([x, y, n]) => { for (let i = 0; i < n; i++) b.sheet(rrect(-.2, 0, .4, .055, .01), '#7a4a2c', .02, { x, y: y + (i - (n - 1) / 2) * .12, z: .46, core: 0 }); }); })); m.position.set(.4, G, 1.7); return m; }
  async awards(list) { const G = this.S.G, m = this.podium(); this.snd.pop(); await this.grow(m, 1, .8); const H = [[-1.3, .77], [1.3, .55], [0, 1.07]].reverse(); for (const i of [2, 1, 0]) { const a = this.ent(list[i]), [x, h] = [H[0], H[2], H[1]][i], p = V3(.4 + x, G + h + (list[i] === 'bird' ? .32 : 0), 1.75); this.put(a, p.clone().add(V3(0, 0, .8))); a.g.scale.setScalar(list[i] === 'bird' ? 1.3 : 1.15); const s = a.g.position.clone(); this.snd.jump(); await this.st.tw(.5, (e, k) => { a.g.position.lerpVectors(s, p, k); a.g.position.y += Math.sin(k * Math.PI) * .8; }, E.lin); a.face?.set('joy'); this.call(a); this.scraps(p.clone().add(V3(0, 1.2, .3)), 8); await this.st.wait(.25); } for (const i of [2, 1, 0]) { const a = this.ent(list[i]), b = list[i] === 'bird', o = this.add(medal(['#e0a83c', '#c3ccd0', '#b9743f'][i])), q = a.g.position.clone().add(b ? V3(.2, .2, .32) : V3(0, .4, .42)); this.snd.pop(); await this.st.tw(.4, (e) => { o.position.set(q.x, q.y + 1.1 * (1 - e), q.z); }, E.out); } this.snd.chime(); }
}
// 奖牌：一条红绸带，挂一块圆牌
const medal = (c) => make((q) => { [-1, 1].forEach((k) => q.sheet(poly([[k * .17, .2], [k * .1, .22], [k * -.02, .02], [k * .05, 0]]), '#c8503c', .015)); q.sheet(disc(.13, 1, 1, 0, -.05, 24), c, .035, { z: .02 }); q.sheet(star(.07, .5), '#fff6dc', .01, { y: -.05, z: .058, core: 0 }); }, null, { cast: false });
export const PLAYS3 = { 7: GrovePlay, 8: PostPlay, 9: FieldPlay };
