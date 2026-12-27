// 第十三到第十五组的舞台怎么演：给蛋种花园、池塘边孵出小龙、云上送小龙回家
import { V3, make, disc, smooth, rrect, crinkle, blob, star, poly } from './kit.js';
import { C, tree } from './props.js';
import { E } from './stage.js';
import { grown } from './actors.js';
import { Out } from './theatre4.js';
import { heart } from './theatre2.js';
import { bloom, PAINT } from './theatre3.js';
import { food } from './foods.js';
import { thing } from './things.js';
import { chick, duck, rabbit, frog, bug, dragon, MAXTAIL } from './zoo.js';
import * as yard from './scenes/yard.js'; import * as pond from './scenes/pond.js'; import * as cloud from './scenes/cloud.js';
import { G, boulder } from './scenes/land.js';

const bare = (k) => k.replace(/\d+$/, ''), ZOO = { chick, duck, rabbit, frog, bug: () => bug(0), dragon: () => dragon('green', 2) }, SIZE = { chick: 1.14, duck: 1.14, rabbit: 1.12, frog: 1.12, bug: 1.0, dragon: 1.0, dad: 1.14, mum: 1.08, man: 1.0 }, MEN = ['dad', 'mum', 'gran'];
export class Wild extends Out {
  ent(k) { const n = bare(k); if (this.ents[k]) return this.ents[k]; const a = ZOO[n] ? ZOO[n]() : /^dragon-/.test(n) ? dragon(n.slice(7), 3) : n === 'man' ? grown(MEN[(+k.slice(3) - 1) % 3]) : null; return a ? (this.ents[k] = this.reg(a)) : super.ent(k); }
  size(k) { return SIZE[bare(k)] || (/^dragon-/.test(k) ? 1.1 : super.size(k)); }
  call(a) { ({ chick: this.snd.tweet, duck: this.snd.quack, frog: this.snd.croak, rabbit: this.snd.jump, bug: this.snd.tick, dragon: this.snd.roar }[a.kind] || (() => super.call(a)))(); }
  async love(a, up = 1.55) { const h = this.add(heart(.55)), p = a.g.position; h.position.set(p.x + .5, p.y + up, p.z + .4); this.snd.pop(); await this.st.tw(.7, (e) => { h.position.y = p.y + up - .05 + e * .5; h.scale.setScalar(Math.max(.01, Math.sin(Math.min(1, e * 1.15) * Math.PI * .86))); }, E.out); h.visible = false; }
  async toss(m, to, h = .9, d = .6) { const p = m.position.clone(); this.snd.whoosh(); await this.st.tw(d, (e, k) => { m.position.lerpVectors(p, to, e); m.position.y += Math.sin(k * Math.PI) * h; }, E.io); m.position.copy(to); this.snd.put(); }
  async glad(a) { a.face?.set('joy'); this.call(a); await this.hop(a, .18, 1); }
  drop3(m, to, s = 1) { m.scale.setScalar(s); return this.fall(this.add(m), to); }
  // 蛋自己晃一晃：知道里面有东西
  async wobble(n = 2, v = .16) { const g = this.S.egg.g; for (let i = 0; i < n; i++) { this.snd.knock(1); await this.st.tw(.5, (e, k) => { g.rotation.z = Math.sin(k * Math.PI * 3) * v * (1 - k); }, E.lin); } g.rotation.z = 0; }
  async crackTo(n) { const g = this.S.egg.g, s0 = g.scale.x; await this.wobble(1, .2); this.snd.crack(); this.S.egg.crack(n); this.scraps(g.position.clone().add(V3(0, 1.1, .4)), 8, ['#fdf3dc', '#ffffff', '#7cc9b5']); await this.st.tw(.3, (e, k) => { const s = Math.sin(k * Math.PI) * .1; g.scale.set(s0 * (1 + s), s0 * (1 - s), s0); }, E.lin); g.scale.setScalar(s0); }
  // 几样东西一起数的时候，一排一排地长出来
  puts(kinds) { this.flock = {}; kinds.forEach((k) => { this.flock[k] = []; }); }
  grown1(key, i) { return null; }
  tally(key, n) { const l = this.flock?.[key]; if (!l) return; while (l.length < n) { const o = this.grown1(key, l.length); l.push(o); const s = o.s; o.run = 1; this.st.tw(.36, (e) => { if (!o.off) o.g.scale.setScalar(Math.max(.01, s * e)); }, E.back); } while (l.length > n) { const o = l.pop(); o.off = true; const s = o.g.scale.x; this.st.tw(.2, (e) => { o.g.scale.setScalar(Math.max(.01, s * (1 - e))); if (e >= 1) this.w.remove(o.g); }, E.in); } }
  async sway(o) { await this.st.tw(.7, (e, k) => { o.g.rotation.z = Math.sin(k * Math.PI * 5) * .2 * (1 - k * .6); }, E.lin); o.g.rotation.z = 0; }
  async judge(ans, pr) { const want = pr.expect, ks = Object.keys(want), bad = ks.filter((k) => (ans[k] || 0) !== want[k]); if (bad.length) { this.snd.hmm(); await Promise.all(bad.flatMap((k) => (this.flock[k] || []).map((o) => this.sway(o)))); return this.st.wait(.3); } for (const k of ks) for (const o of this.flock[k] || []) { this.snd.tick(); await this.bounce(o, .14); } return this.st.wait(.2); }
  async bounce(o, h = .2) { const y = o.g.position.y; await this.st.tw(.2, (e, k) => { o.g.position.y = y + Math.sin(k * Math.PI) * h; }, E.lin); o.g.position.y = y; }
  async counts(ans, pr) { const ks = Object.keys(pr.expect); this.puts(ks); for (const k of ks) for (let i = 1; i <= (ans[k] || 0); i++) { this.tally(k, i); this.snd.note(i - 1); await this.st.wait(.14); } return this.judge(ans, pr); }
}

// ==================== 第十三组 ====================
const GREEN = [['#6f9d63', '#88b271', '#a4c684', '#c0d99c'], ['#7f9f68', '#9bb67c', '#b5cc92', '#cfdfae']];
const SLOT = { lawn: (i) => V3(-2.0 + (i % 3) * 1.75, G + .02 + i * .004, .52), tree: (i) => V3(-2.35 + i * 1.02, G, -.72), flower: (i) => V3(-2.4 + i * .86, G, 1.95), rock: (i) => V3(-2.0 + i * 1.0, G, 3.0) };
const lawnM = () => make((b) => { b.flat(crinkle(blob(.84, .42, 5, 14, .08), .05, 5), '#7fae55', .03, 0, { core: .3 }); b.flat(crinkle(blob(.74, .35, 7, 14, .08), .04, 5), '#98c46c', .012, .03, { core: 0 }); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .24 + (i % 3) * .17, x = Math.cos(a) * r * 1.2, z = Math.sin(a) * r * .55; b.sheet(poly([[-.05, 0], [-.02, .17], [0, 0], [.02, .22], [.06, 0]]), C.leaf[i % 4], .014, { x, y: .03, z, core: 0 }); } });
const treeS = (i) => make((q) => tree(q, 0, 0, 0, 1.55, { seed: 5 + i, pal: GREEN[i % 2] }));
export class YardPlay extends Wild {
  constructor(st, snd, av) { super(st, snd, av, yard); this.prog = 0; }
  home() { const p = this.S.spots; this.put(this.child, p.child, .92); this.put(this.sprite, p.sprite, .8); this.S.egg.crack(Math.min(3, this.prog)); this.S.egg.g.rotation.z = 0; }
  clear() { super.clear(); this.flock = null; this.S.marks.visible = false; }
  async prepare(ui) { this.clear(); this.home(); const q = ui?.on || {}; if (q.kind === 'order') this.puts(['lawn', 'tree', 'flower', 'rock']); if (q.kind === 'give') for (const k of ['dad', 'mum', 'cat', 'dog']) this.put(this.ent(k), this.S.stand[k], this.size(k)); if (q.kind === 'where') this.S.marks.visible = true; if (q.kind === 'pick') this.put(this.child, V3(.35, G, .9), 1.05); await this.st.wait(.05); }
  grown1(key, i) { const g = key === 'lawn' ? lawnM() : key === 'tree' ? treeS(i) : key === 'flower' ? bloom(['red', 'yellow', 'white', 'blue'][i % 4], .78) : boulder(.52); g.position.copy(SLOT[key](i)); g.scale.setScalar(.01); this.add(g); return { g, s: 1 }; }
  async perform(ans, parsed) {
    const st = this.st, S = this.S, want = parsed?.expect, K = parsed?.kind || ('lawn' in ans ? 'order' : 'big' in ans ? 'where' : 'dad' in ans ? 'give' : 'pick');
    if (K === 'order') return this.counts(ans, parsed || { expect: ans });
    if (K === 'pick') { const c = this.child, on = Object.keys(ans).filter((k) => ans[k] === 'in'), ms = []; for (const [i, k] of on.entries()) { const [t, h] = k.split('-'), m = this.add(thing(t, 1.15, h)); m.position.set(4.4, 1.0, -.9); await this.toss(m, V3(.35 + (i - (on.length - 1) / 2) * 1.0, G + .02, 1.85)); ms.push([k, m]); } const bad = ms.filter(([k]) => want && want[k] !== 'in'); if (!bad.length && (!want || on.length === 2)) { await this.glad(c); return this.love(c); } await this.nope(c); await Promise.all(bad.map(([, m]) => this.toss(m, V3(4.4, 1.0, -.9), .7, .5))); bad.forEach(([, m]) => { m.visible = false; }); return st.wait(.3); }
    if (K === 'give') { for (const k of ['dad', 'mum', 'cat', 'dog']) if (!this.ents[k]?.g.parent) this.put(this.ent(k), S.stand[k], this.size(k)); for (const k of ['dad', 'mum', 'cat', 'dog'].filter((x) => ans[x] && ans[x] !== 'none')) { const a = this.ent(k), m = this.add(ans[k] === 'melon' ? food('melon', 1) : thing(ans[k], 1)), from = V3(4.2, 1.3, 1.5); m.position.copy(from); const p = S.stand[k].clone().add(V3(.05, k === 'cat' || k === 'dog' ? .02 : .32, .62)); await this.toss(m, p); if (!want || want[k] === ans[k]) { await this.glad(a); await this.love(a, k === 'cat' || k === 'dog' ? 1.4 : 1.95); } else { await this.nope(a); await this.toss(m, from, .7, .5); m.visible = false; } } if (want) for (const k of Object.keys(want)) if (want[k] !== 'none' && (!ans[k] || ans[k] === 'none')) await this.nope(this.ent(k)); return st.wait(.3); }
    S.marks.visible = true; for (const k of ['big', 'small', 'tree'].filter((x) => ans[x] && ans[x] !== 'none')) { const a = this.ent(ans[k]), p = S.at[k].clone(), s = this.size(ans[k]) * (k === 'small' ? .8 : .95); if (ans[k] === 'bird') { p.y += .24; a.g.scale.setScalar(s); this.w.add(a.g); a.g.visible = true; await this.flyIn(a, p); } else { this.put(a, p, s); await this.popIn(a, p, s); } if (!want || want[k] === ans[k]) await this.glad(a); else await this.nope(a); } if (want) for (const k of Object.keys(want)) if (want[k] !== 'none' && (!ans[k] || ans[k] === 'none')) await st.wait(.2); return st.wait(.4);
  }
  // 出场
  async showTwo() { for (const [i, x] of [-.7, .7].entries()) { this.snd.note(i * 2); await this.drop3(thing('apple', 1.8), V3(x, G, 1.6)); } }
  async showItem(k, at = V3(.1, G, 1.7), s = 1.7, h) { await this.drop3(thing(k, s, h), at); await this.st.wait(.2); }
  async showPair() { const m = this.add(thing('shoes', 1.7)); m.position.set(-4.5, G, 1.8); let n = 0; await this.st.tw(1.5, (e) => { m.position.x = -4.5 + 4.6 * e; m.position.y = G + Math.abs(Math.sin(e * Math.PI * 5)) * .3; const k = Math.floor(e * 5); if (k > n) { n = k; this.snd.step(); } }, E.lin); }
  async showStrip() { await this.showItem('fish', V3(-.8, G, 1.7), 1.6); await this.showItem('scarf', V3(.9, G, 1.7), 1.5); }
  async showTree() { const m = this.add(treeS(0)); m.position.set(.1, G, .6); this.snd.pop(); await this.grow(m, 1.35, .9); }
  async showBloom() { const m = this.add(bloom('red', 1.5)); m.position.set(.1, G, 1.4); this.snd.pop(); await this.grow(m, 1, .9); }
  async showLawn() { const m = this.add(lawnM()); m.position.set(.1, G + .02, 1.2); this.snd.whoosh(); await this.grow(m, 1.8, .8); }
  async found() { // 开场：小羊在河边捡到一颗大蛋
    const S = this.S, a = this.ent('sheep'); this.S.egg.g.visible = false; this.put(a, V3(5.9, G, 1.0), 1.1); const m = S.egg.g, p0 = m.position.clone(); m.visible = true; m.position.set(4.9, G, 1.1); let l = 0; await this.st.tw(2.4, (e) => { const x = 4.9 - 6.2 * e; m.position.set(x, G + .02 + Math.abs(Math.sin(e * 14)) * .06, 1.1); m.rotation.z = Math.sin(e * 16) * .16; a.g.position.set(x + 1.15, G, 1.05); a.step?.((e - l) * 24); l = e; if (Math.floor(e * 9) > Math.floor((e - .02) * 9)) this.snd.step(); }, E.lin); a.rest?.(); m.rotation.z = 0; this.call(a); return async () => { this.snd.whoosh(); const q = m.position.clone(); await this.st.tw(.8, (e, k) => { m.position.lerpVectors(q, p0, e); m.position.y += Math.sin(k * Math.PI) * 1.1; }, E.io); m.position.copy(p0); this.snd.put(); this.scraps(p0.clone().add(V3(0, .4, .5)), 10, ['#d9b570', '#b98f4e', '#e6c98a']); await this.wobble(1); };
  }
  async party() { this.puts(['lawn', 'tree', 'flower', 'rock']); const N = { lawn: 3, tree: 6, flower: 7, rock: 0 }; for (const k of Object.keys(N)) for (let i = 1; i <= N[k]; i++) { this.tally(k, i); this.snd.note(i % 8); await this.st.wait(.07); } for (const [i, k] of ['book', 'scarf', 'picture', 'cake', 'pen'].entries()) { this.snd.put(); this.drop3(thing(k, 1.15), V3(-1.9 + i * 1.0, G, 3.0)); await this.st.wait(.12); } }
}

// ==================== 第十四组 ====================
export class PondPlay extends Wild {
  constructor(st, snd, av) { super(st, snd, av, pond); this.prog = 0; this.tk.add((dt, t) => this.S.pads.forEach((m, i) => { m.position.y = .425 + Math.sin(t * 1.1 + i * 2) * .008; m.rotation.y = Math.sin(t * .4 + i) * .12; })); }
  get out() { return this.prog > 2 || this.born; }
  baby(n) { const a = this.ents.dragon || this.ent('dragon'); if (n) a.setTail(n); return a; }
  home() { const p = this.S.spots, S = this.S; this.put(this.child, p.child, .92); this.put(this.sprite, p.sprite, .8); S.egg.g.visible = true; if (this.out) { S.egg.open(); const a = this.baby(this.prog > 2 ? MAXTAIL : this.long || 2); this.put(a, S.nest.clone().add(V3(.02, .16, -.02)), .82); S.egg.g.visible = false; } else { S.egg.close(); S.egg.crack(3); } S.egg.g.rotation.z = 0; }
  clear() { super.clear(); }
  async prepare(ui) { this.clear(); this.home(); const q = ui?.on || {}; if (q.kind === 'tail') q.who.forEach((c, i) => { const a = this.ent('dragon-' + c); a.setTail(1); this.put(a, this.S.pose[i], 1.2); }); if (q.kind === 'eat') this.sit(q.guests); if (q.kind === 'go') ['chick', 'duck', 'rabbit', 'frog'].forEach((k, i) => this.put(this.ent(k), this.S.wait[i], this.size(k) * .9)); await this.st.wait(.05); }
  sit(l) { this.seats = {}; l.forEach((k, i) => { this.seats[k] = i; const a = this.ent(k); this.put(a, this.S.dine[i], this.size(k) * 1.08); }); }
  area(id) { const i = this.seats?.[id]; return i === undefined ? this.S.area[id] : { at: this.S.dine[i].clone().add(V3(0, .7, .1)), w: 1.6, h: 1.6, form: 'room' }; }
  pin(id) { return this.area(id).at.clone(); }
  dish(k) { return k === 'bug' ? bug(0, true).g : food(k === 'fish' ? 'fish' : k, .9); }
  async perform(ans, parsed) {
    const st = this.st, S = this.S, want = parsed?.expect, K = parsed?.kind || ('chick' in ans && /stay|river|bridge|hill|home/.test(Object.values(ans).join()) ? 'go' : 'chick' in ans ? 'eat' : 'tail');
    if (K === 'tail') { const who = parsed?.who || Object.keys(ans); for (const [i, c] of who.entries()) { const a = this.ent('dragon-' + c); if (!a.g.parent) this.put(a, S.pose[i], 1.2); const n = ans[c] === 'long' ? 8 : 2; this.snd.whoosh(); await st.tw(n > 4 ? 1.0 : .4, (e) => a.setTail(1 + (n - 1) * e), E.out); if (!want || want[c] === ans[c]) await this.glad(a); else { await this.nope(a); } } return st.wait(.4); }
    if (K === 'eat') { this.sit(parsed?.guests || Object.keys(ans).filter((k) => ans[k] !== 'none')); const on = Object.keys(this.seats).filter((k) => ans[k] && ans[k] !== 'none'); for (const k of on) { const a = this.ent(k), to = S.dine[this.seats[k]].clone().add(V3(.05, .02, .75)), m = this.add(this.dish(ans[k])), from = V3(5.6, 1.6, 1.2); m.position.copy(from); await this.toss(m, to); if (!want || want[k] === ans[k]) { a.face?.set('joy'); this.snd.munch(); await st.tw(.5, (e, q) => { m.scale.setScalar(Math.max(.01, 1 - e)); if (a.head) a.head.rotation.x = Math.sin(q * Math.PI * 2) * .25; }, E.lin); if (a.head) a.head.rotation.x = 0; await this.love(a, 1.4); } else { await this.nope(a); await this.toss(m, from, .7, .5); m.visible = false; } } if (want) for (const k of Object.keys(this.seats)) if (want[k] !== 'none' && (!ans[k] || ans[k] === 'none')) await this.nope(this.ent(k)); return st.wait(.3); }
    const L = ['chick', 'duck', 'rabbit', 'frog']; L.forEach((k, i) => { const a = this.ent(k); if (!a.g.parent) this.put(a, S.wait[i], this.size(k) * .9); }); const go = [...(parsed?.order || []), ...L].filter((k, i, l) => l.indexOf(k) === i && ans[k] && ans[k] !== 'stay'); for (const k of go) { await this.goTo(k, ans[k]); const a = this.ent(k); if (!want || want[k] === ans[k]) await this.glad(a); else await this.nope(a); } if (want) for (const k of L) if (want[k] !== 'stay' && (!ans[k] || ans[k] === 'stay')) await this.nope(this.ent(k)); return st.wait(.3);
  }
  async goTo(k, w) { const S = this.S, a = this.ent(k), to = S.at[w].clone(); if (w === 'river') { const p = V3(to.x, G, 2.25); await this.walk(a, p, 4); const q = a.g.position.clone(); this.snd.jump(); await this.st.tw(.45, (e, u) => { a.g.position.lerpVectors(q, to, u); a.g.position.y += Math.sin(u * Math.PI) * .6; }, E.lin); this.snd.splash(); this.scraps(to.clone().add(V3(0, .3, .4)), 10, ['#8cc6d4', '#dff3fa', '#5fa6bb']); a.g.position.y = to.y - .12; return; } if (w === 'bridge') { const side = a.g.position.x < 0 ? pondEnd(-1) : pondEnd(1); await this.walk(a, V3(side * 3.1, G, .9), 4.4); await this.walk(a, V3(side < 0 ? -1.6 : 2.0, G, -1.05), 4.4); await this.walk(a, to, 3); return; } if (w === 'hill') { await this.walk(a, V3(-3.2, G, .7), 4.4); await this.walk(a, V3(-4.4, G + .5, -.75), 3); await this.walk(a, to, 3); return; } await this.walk(a, V3(a.g.position.x < 0 ? -3.0 : 3.3, G, a.g.position.x < 0 ? 2.45 : 1.3), 4.4); if (a.g.position.x < 0) await this.walk(a, V3(3.4, G, 1.7), 5.5); await this.walk(a, to, 4); }
  // 出场
  async showOne(k, s = 1.5) { const a = this.ent(k), p = V3(.2, G, 2.4); this.put(a, p.clone().add(V3(k === 'frog' ? 0 : -4.5, 0, 0)), this.size(k) * s); if (k === 'frog') { a.g.position.copy(this.S.at.river); await this.st.wait(.2); const q = a.g.position.clone(); this.snd.jump(); await this.st.tw(.6, (e, u) => { a.g.position.lerpVectors(q, p, u); a.g.position.y += Math.sin(u * Math.PI) * 1.1; }, E.lin); this.snd.splash(); } else await this.walk(a, p, 3.6); await this.glad(a); }
  async showGrass() { const l = [-1.1, .1, 1.3].map((x, i) => { const m = this.add(food('grass', 1.3 + i * .15)); m.position.set(x, G, 2.4); m.scale.setScalar(.01); return m; }); for (const m of l) { this.snd.pop(); await this.grow(m, 1, .35); } }
  async showTail(n = 6) { const a = this.baby(2); this.put(a, V3(-.9, G, 2.4), 1.55); await this.st.tw(.9, (e, k) => { a.tail.rotation.z = Math.sin(k * Math.PI * 4) * .4; }, E.lin); this.snd.whoosh(); await this.st.tw(.8, (e) => a.setTail(2 + (n - 2) * e), E.out); this.call(a); await this.st.wait(.25); this.lastTail = n; }
  async showLong() { const a = this.baby(3); this.put(a, V3(-2.7, G, 3.0), 1.45); this.snd.whoosh(); await this.st.tw(1.5, (e) => { a.setTail(2 + 7 * e); }, E.io); await this.glad(a); }
  async flockIn() { const L = ['chick', 'duck', 'rabbit'], T = [V3(-3.1, G, 1.3), V3(-2.4, G, 2.6), V3(-3.7, G, 2.95)]; await Promise.all(L.map(async (k, i) => { const a = this.ent(k); this.put(a, V3(4.6, G, 1.6), this.size(k)); await this.st.wait(i * .5); await this.walk(a, V3(1.5, G, 2.6), 5); await this.walk(a, T[i], 5); await this.glad(a); })); await this.wobble(1); }
  // 蛋壳裂开，小龙探出头来
  async hatch() { const S = this.S, a = this.baby(2); await this.wobble(3, .24); this.snd.crack(); S.egg.open(); this.scraps(S.egg.g.position.clone().add(V3(0, .8, .5)), 22, ['#fdf3dc', '#ffffff', '#7cc9b5', '#5bb8a3']); const p = S.nest.clone().add(V3(.02, .22, .0)); this.put(a, p, .82); a.face.set('sleep'); a.g.position.y = p.y - .2; this.snd.pop(); await this.st.tw(.7, (e) => { a.g.position.y = p.y - .5 + .7 * e; }, E.spring); await this.st.wait(.4); a.face.set('oh'); await this.st.wait(.3); a.face.set('joy'); this.call(a); const q = a.g.position.clone(), to = V3(-1.6, G, 2.4); await this.st.tw(.8, (e, k) => { a.g.position.lerpVectors(q, to, e); a.g.position.y += Math.sin(k * Math.PI) * 1.1; a.g.scale.setScalar(.82 + .7 * e); }, E.io); this.snd.step(); await this.hop(a, .3, 2); this.born = true; S.egg.g.visible = false; }
  async friends() { const L = ['chick', 'duck', 'rabbit', 'frog'], b = this.baby(MAXTAIL); this.put(b, V3(-1.3, G, 2.35), 1.3); await Promise.all(L.map(async (k, i) => { const a = this.ent(k); this.put(a, V3(-6 + (i > 1) * 12, G, 1.9), this.size(k)); await this.st.wait(i * .15); await this.walk(a, V3([-3.9, -2.75, 1.5, 2.8][i], G, [2.4, 2.8, 2.7, 2.35][i]), 4.4); await this.glad(a); })); await this.glad(b); }
}
const pondEnd = (s) => s;

// ==================== 第十五组 ====================
const NEARS = { 'tree-front': 1.0, 'tree-back': .92, 'stone-top': .9, 'stone-side': .95 };
export class CloudPlay extends Wild {
  constructor(st, snd, av) { super(st, snd, av, cloud); this.prog = 0; this.got = 0; }
  gate(n) { this.got = n; cloud.PIECES.forEach((k, i) => { const m = this.S.pieces[k]; m.visible = i < n; m.position.copy(this.S.gate); m.rotation.set(0, 0, 0); m.scale.setScalar(1); }); }
  set(k) { const S = this.S; S.sides.visible = k === 'go'; S.tri.visible = k === 'path'; S.mids.visible = k === 'around'; S.stumps.visible = k === 'row'; const p = k === 'go' || k === 'path' ? S.spots : S.side; this.put(this.child, p.child, .88); this.put(this.sprite, p.sprite, .78); }
  home() { this.set('go'); this.gate(this.prog > 3 ? 5 : this.got); const a = this.ent('dragon'); a.setTail(6); this.put(a, this.S.start, .95); }
  clear() { super.clear(); this.flock = null; }
  drake() { return this.ent('dragon'); }
  async prepare(ui) { this.clear(); this.home(); const q = ui?.on || {}; if (!q.kind || q.kind === 'go') return this.st.wait(.05); this.set(q.kind); if (q.kind === 'path') this.put(this.drake(), this.S.start, .95); else this.w.remove(this.drake().g); if (q.kind === 'crowd') { this.S.sides.visible = false; this.puts(['left', 'right']); } await this.st.wait(.05); }
  grown1(key, i) { const side = key === 'right' ? 1 : 0, a = this.ent('man' + (side * 6 + i + 1)), s = i > 2 ? .84 : .9; this.put(a, this.S.crowd(side, i), .01); a.face?.set('smile'); return { g: a.g, s, a }; }
  async fly(a, to, h = 1.1) { const p = a.g.position.clone(); this.snd.whoosh(); await this.st.tw(Math.max(.7, p.distanceTo(to) / 4.6), (e, k) => { a.g.position.lerpVectors(p, to, e); a.g.position.y += Math.sin(k * Math.PI) * h; a.g.rotation.z = Math.sin(k * Math.PI * 2) * .12; }, E.io); a.g.rotation.z = 0; a.g.position.copy(to); this.snd.step(); }
  async perform(ans, parsed) {
    const st = this.st, S = this.S, want = parsed?.expect, K = parsed?.kind || ('way' in ans ? 'go' : 'path' in ans ? 'path' : 'mid' in ans ? 'row' : 'tree-front' in ans ? 'around' : 'crowd'), ok = this.right(ans, parsed);
    if (K === 'go' || K === 'path') { this.set(K); const a = this.drake(); this.put(a, S.start, .95); const k = K === 'go' ? `${ans.way}-${ans.at}` : 'way-' + ans.path; if (K === 'go') await this.walk(a, V3(ans.way === 'left' ? -1.7 : 1.7, G, .95), 3.4); await this.walk(a, S.at[k], 3.4); if (ok) { await this.glad(a); this.scraps(a.g.position.clone().add(V3(0, 1.3, .4)), 10); } else await this.nope(a); return st.wait(.4); }
    if (K === 'crowd') { this.S.sides.visible = false; return this.counts(ans, parsed || { expect: ans }); }
    this.set(K); const ks = Object.keys(want || ans).filter((k) => ans[k] && ans[k] !== 'none'); for (const k of ks) { const a = this.ent(ans[k]), p = S.at[k].clone(), s = this.size(ans[k]) * (NEARS[k] || 1.0); if (ans[k] === 'dragon') a.setTail(4); if (ans[k] === 'bird') { p.y += .25; a.g.scale.setScalar(s); this.w.add(a.g); a.g.visible = true; await this.flyIn(a, p); } else { this.put(a, p, s); await this.popIn(a, p, s); } if (!want || want[k] === ans[k]) await this.glad(a); else await this.nope(a); } if (want) for (const k of Object.keys(want)) if (want[k] !== 'none' && (!ans[k] || ans[k] === 'none')) await st.wait(.15); return st.wait(.4);
  }
  // 出场
  arrow(s, p) { const m = this.add(make((b) => { b.sheet(poly([[.75, 0], [.1, .52], [.1, .22], [-.7, .22], [-.7, -.22], [.1, -.22], [.1, -.52]]), '#f4bd3c', .12); b.sheet(poly([[.6, 0], [.18, .34], [.18, .13], [-.6, .13], [-.6, -.13], [.18, -.13], [.18, -.34]]), '#fff3d2', .012, { z: .12, core: 0 }); }, null, { cast: false })); m.position.copy(p); m.rotation.z = s < 0 ? Math.PI : 0; return m; }
  alone() { this.w.remove(this.child.g, this.sprite.g); } // 小朋友先让开，别挡着
  async showSide(s) { this.alone(); const a = this.drake(), m = this.arrow(s, V3(-s * .5, 1.7, 1.6)); await this.grow(m, 1, .4); this.snd.tick(); await this.fly(a, V3(s * 3.3, G, 1.5), .9); await this.glad(a); }
  async showEdge() { const a = this.drake(), S = this.S; this.put(a, V3(-1.6, G, 2.3), 1.0); await this.walk(a, V3(-4.6, G, 1.15), 3); await this.walk(a, V3(-3.2, G, 1.15), 3); await this.glad(a); }
  async showFace(k) { const S = this.S; this.set('around'); const a = this.ent('rabbit'); for (const q of ['tree-back', 'tree-front']) { this.put(a, S.at[q], this.size('rabbit')); await this.popIn(a, S.at[q], this.size('rabbit')); await this.st.wait(.2); } await this.glad(a); }
  async showMid(alt) { const S = this.S; this.set('row'); const L = alt ? ['chick', 'dragon', 'frog'] : ['duck', 'rabbit', 'chick']; for (const [i, k] of [['left', 0], ['right', 2]]) this.put(this.ent(L[k]), S.at[i], this.size(L[k])); await this.st.wait(.2); const a = this.ent(L[1]); if (L[1] === 'dragon') a.setTail(3); this.put(a, V3(0, 3.6, 1.85), this.size(L[1])); await this.st.tw(.5, (e) => { a.g.position.y = 3.6 + (S.at.mid.y - 3.6) * e; }, E.in); this.snd.put(); await this.glad(a); }
  async showNext() { const S = this.S, a = this.ent('duck'); this.put(a, V3(-6, G, 1.9), 1.1); await this.walk(a, S.at['left-stone'], 3.4); await this.glad(a); }
  async showAhead() { const S = this.S, a = this.drake(); this.set('path'); this.put(a, S.start, .95); const m = this.arrow(1, V3(0, 1.5, .1)); m.rotation.z = Math.PI / 2; await this.grow(m, .9, .4); await this.walk(a, V3(0, G, -1.0), 2.6); }
  async showMen() { this.alone(); this.S.sides.visible = false; this.w.remove(this.drake().g); this.puts(['left', 'right']); for (let i = 1; i < 4; i++) { const a = this.ent('man' + i), p = V3(-1.6 + (i - 1) * 1.6, G, 1.7); this.put(a, p, .98); await this.popIn(a, p, .98); this.snd.note(i); } }
  async arrive() { const a = this.drake(); this.put(a, V3(-6.4, 4.4, 1.5), .95); this.flying = true; await this.fly(a, this.S.start, .4); await this.glad(a); }
  async piece(n) { const k = cloud.PIECES[n - 1], m = this.S.pieces[k]; m.visible = true; const g = this.S.gate; await this.st.tw(.7, (e) => { m.position.set(g.x, g.y + 3.2 * (1 - e), g.z); }, E.in); m.position.copy(g); this.snd.stamp(); this.scraps(g.clone().add(V3(0, 1, .5)), 6, ['#ffffff', '#d5e4ea', '#f4bd3c']); this.got = n; }
  // 大门打开，龙爸爸和龙妈妈出来接它
  async reunion() { const S = this.S, a = this.drake(), knob = S.pieces.knob; this.gate(5); this.set('go'); this.put(a, S.start, 1.0); this.snd.creak(); await this.st.tw(.8, (e) => { knob.scale.x = Math.max(.02, 1 - e); }, E.io); knob.visible = false; this.scraps(S.gate.clone().add(V3(0, 1, .6)), 20, ['#ffffff', '#ffe7a8', '#f4bd3c']); const big = [this.ent('dragon-red'), this.ent('dragon-yellow')]; big.forEach((b) => b.setTail(MAXTAIL)); await Promise.all(big.map(async (b, i) => { this.put(b, S.gate.clone().add(V3(0, 0, .1)), .6); await this.st.wait(i * .3); const p = b.g.position.clone(), to = V3(i ? 1.9 : -2.3, G, .35); this.snd.whoosh(); await this.st.tw(1.0, (e, k) => { b.g.position.lerpVectors(p, to, e); b.g.position.y += Math.sin(k * Math.PI) * .8; b.g.scale.setScalar(.6 + 1.05 * e); }, E.io); b.face.set('joy'); this.snd.roar(1); })); await Promise.all([this.love(a, 1.6), ...big.map((b) => this.love(b, 2.2))]); await Promise.all([this.hop(a, .4, 2), ...big.map((b) => this.hop(b, .2, 2))]); this.st.tw(.1, () => {}); }
}
export const PLAYS5 = { 13: YardPlay, 14: PondPlay, 15: CloudPlay };
export { PAINT, disc, rrect, smooth, star };
