// 声音：词句用录音接成的整段，旁白用设备自带的普通话，纸声和音乐现做
import { mainReading } from './course.js';
let ac, master, fxG, muG, voG, noise; const bank = {}, buf = {}, st = { music: true, fx: true }; let mood = 1;
// 声音按组分开存：先装当前这一组和前面的，后面几组用到了才装
const got = {}, pack = (i) => got[i] ||= import(`../data/voice${i}.js`).then((m) => Object.assign(bank, m.default)).catch(() => {}), upTo = (u) => Promise.all(Array.from({ length: u + 1 }, (_, i) => i).filter((i) => i <= PACKS).map(pack)); const PACKS = 9;
export let bankReady = Promise.resolve(); export const need = (u, known = u) => { bankReady = upTo(Math.max(u, known)); narNeed = u; narLoad(); return bankReady; };
const bytes = (s) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u.buffer; };
export function unlock() {
  if (!ac) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; ac = new AC(); master = ac.createDynamicsCompressor(); master.threshold.value = -10; master.connect(ac.destination); [fxG, muG, voG] = [.5, 0, 1.5].map((v) => { const g = ac.createGain(); g.gain.value = v; g.connect(master); return g; }); fxG.gain.value = st.fx ? .5 : 0; noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; music(); }
  if (ac.state !== 'running') ac.resume().catch(() => {}); // 切出去再回来、来电话打断过，都要重新打开
}
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (document.hidden) { try { speechSynthesis.cancel(); } catch { /* 没有旁白 */ } } if (!ac) return; if (document.hidden) ac.suspend().catch(() => {}); else ac.resume().catch(() => {}); });
export function setMusic(v) { st.music = v; if (ac) muG.gain.linearRampToValueAtTime(v ? .13 : 0, ac.currentTime + .4); }
export function setFx(v) { st.fx = v; if (ac) fxG.gain.value = v ? .5 : 0; }
export const setMood = (m) => { mood = m; };
let duck; function quiet(s) { if (!ac || !st.music) return; clearTimeout(duck); muG.gain.cancelScheduledValues(ac.currentTime); muG.gain.linearRampToValueAtTime(.035, ac.currentTime + .1); duck = setTimeout(() => st.music && muG.gain.linearRampToValueAtTime(.13, ac.currentTime + .8), s * 1000 + 250); }
const load = (t) => buf[t] || (buf[t] = new Promise((r) => { if (!bank[t] || !ac) return r(null); try { ac.decodeAudioData(bytes(bank[t][0]), r, () => r(null)); } catch { r(null); } }));

let cur = [], turn = 0;
export function hush() { turn++; cur.forEach((s) => { try { s.stop(); } catch { /* 已经停了 */ } }); cur = []; try { speechSynthesis.cancel(); } catch { /* 没有旁白 */ } }
export const hasVoice = (t) => !!bank[t]; export const clausesOf = (t) => { const o = []; let s = '', at = 0; [...t].forEach((c, i) => { if (/[\u4e00-\u9fff]/.test(c)) { if (!s) at = i; s += c; } else if (s) { o.push([s, at]); s = ''; } }); if (s) o.push([s, at]); return o; };
export const missing = []; // 缺音的词句
export async function say(text, on) { // 一句一句接着念，念到哪个字就告诉纸条
  hush(); const me = turn; await bankReady; const cs = clausesOf(text); let t = .05, tot = 0; const plan = [];
  for (const [c, at] of cs) { const v = bank[c]; if (!v) { missing.push(c); [...c].forEach((x, i) => { const w = bank[x]; plan.push({ k: x, t, marks: [[at + i, 0]] }); t += w ? Math.min(.5, w[2]) : .4; }); t += .2; continue; } plan.push({ k: c, t, marks: v[1].map((m, i) => [at + i, m]) }); t += v[2] + .16; } tot = t;
  if (me !== turn) return; quiet(tot); const bs = await Promise.all(plan.map((p) => load(p.k))); if (me !== turn) return; const t0 = ac ? ac.currentTime : 0; plan.forEach((p, i) => { if (!bs[i] || !ac) return; const s = ac.createBufferSource(); s.buffer = bs[i]; s.connect(voG); s.start(t0 + p.t); cur.push(s); });
  return new Promise((r) => { plan.forEach((p) => p.marks.forEach(([i, m]) => setTimeout(() => me === turn && on?.(i), (p.t + m) * 1000 / rate))); setTimeout(() => { if (me === turn) on?.(-1); r(); }, (tot + .1) * 1000 / rate); });
}
let rate = 1; export const setRate = (v) => { rate = v; }; // 自动试跑时加快等待
export const readingIn = (w, c) => w === '看门' && c === '看' ? 'kān' : w === '只有' && c === '只' ? 'zhǐ' : mainReading(c);

// ---- 旁白 ----
const vs = () => { try { return speechSynthesis.getVoices().filter((v) => /^(zh|cmn)/i.test(v.lang) && !/HK|TW|yue|Hant/i.test(v.lang + v.name)); } catch { return []; } };
export const canNarrate = () => vs().length > 0; try { speechSynthesis.getVoices(); } catch { /* 没有旁白 */ }
const nar = {}, narGot = {}; let narNeed = 0; const narPack = (i) => narGot[i] ||= import(`../data/narr${i}.js`).then((m) => Object.assign(nar, m.default)).catch(() => {}), narLoad = () => Promise.all([narPack(0), narPack(narNeed)]);
export function narrate(t) { return narLoad().then(() => nar[t] && ac ? told(t) : speak(t)); }
async function told(t) { hush(); const me = turn, d = nar[t][1]; quiet(d); const b = await (buf['n:' + t] ||= new Promise((r) => { try { ac.decodeAudioData(bytes(nar[t][0]), r, () => r(null)); } catch { r(null); } })); if (me !== turn) return; if (b) { const s = ac.createBufferSource(); s.buffer = b; s.connect(voG); s.start(ac.currentTime + .03); cur.push(s); } await new Promise((r) => setTimeout(r, (d + .12) * 1000 / rate)); }
export const narrMissing = [];
function speak(t) { if (!nar[t]) narrMissing.push(t); const est = Math.min(6.5, .7 + t.length * .2); return new Promise((r) => { const v = vs(); let done = 0; const fin = () => { if (!done) { done = 1; r(); } }; if (!v.length || !st.fx && !st.music && st.mute) { setTimeout(fin, est * 720 / rate); return; } try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.voice = v.find((x) => /xiaoxiao|tingting|yu-?shu|lili|普通话|Natural/i.test(x.name)) || v[0]; u.lang = 'zh-CN'; u.rate = .9; u.pitch = 1.06; u.onend = fin; u.onerror = fin; quiet(est); speechSynthesis.speak(u); setTimeout(fin, (est + 3.5) * 1000 / rate); } catch { setTimeout(fin, est * 700 / rate); } }); }

// ---- 纸的声音 ----
let lv = 1; // 正在放的这一种小声音放大几倍，见下面的 LOUD
let heard = 0; export const sounded = () => heard; // 这一下有没有出过声
const on = () => { heard++; return ac && st.fx && ac.state === 'running'; };
function tone(f0, f1, d, type = 'sine', v = .3, at = 0, a = .005) { if (!on()) return; const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * lv, t + a); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g).connect(fxG); o.start(t); o.stop(t + d + .05); }
function hiss(d, f, q, v, at = 0, f1, a = .01) { if (!on()) return; const t = ac.currentTime + at, s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; s.loop = true; b.type = 'bandpass'; b.frequency.setValueAtTime(f, t); if (f1) b.frequency.exponentialRampToValueAtTime(f1, t + d); b.Q.value = q; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * lv, t + a); g.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(b).connect(g).connect(fxG); s.start(t, Math.random()); s.stop(t + d + .05); }
// 船笛：两个音叠在一起，慢慢响起来，拖住，再收。带很多泛音，手机小喇叭也放得出来
function blow(f, d, v, at = 0) { if (!on()) return; const t = ac.currentTime + at, g = ac.createGain(), l = ac.createBiquadFilter(), w = ac.createOscillator(), wg = ac.createGain(); l.type = 'lowpass'; l.frequency.setValueAtTime(500, t); l.frequency.linearRampToValueAtTime(2300, t + .16); l.frequency.linearRampToValueAtTime(1300, t + d); w.frequency.value = 5.2; wg.gain.value = f * .006; w.connect(wg); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * lv, t + .09); g.gain.setValueAtTime(v * lv, t + d * .72); g.gain.linearRampToValueAtTime(0, t + d); [[1, 'sawtooth', .5], [1.26, 'sawtooth', .42], [2, 'square', .12]].forEach(([k, type, q]) => { const o = ac.createOscillator(), og = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f * k * .94, t); o.frequency.linearRampToValueAtTime(f * k, t + .12); wg.connect(o.frequency); og.gain.value = q; o.connect(og).connect(l); o.start(t); o.stop(t + d + .05); }); w.start(t); w.stop(t + d + .05); l.connect(g).connect(fxG); hiss(d * .8, 1500, .6, v * .16, at, 900, .1); }
const D5 = [523, 587, 659];
const FX = {
  // 敲在鼓面上：低低的一声“咚”，加上鼓皮自己的几个音和鼓槌碰上去的一下
  boom(i = 0) { const k = [1, 1.12, 1.25][i % 3]; tone(178 * k, 84 * k, .34, 'sine', .55); tone(350 * k, 250 * k, .3, 'triangle', .72); tone(530 * k, 440 * k, .22, 'triangle', .5); tone(760 * k, 660 * k, .13, 'triangle', .32); hiss(.05, 2300, .8, .8, 0, 1100, .002); },
  // 穿云圈用的三样：吃到小星星、猛冲、扑进云里
  note(k = 0) { const f = 659 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16, 19][k % 9] / 12); tone(f, f, .22, 'triangle', .2); tone(f * 2, f * 2, .14, 'sine', .07); },
  zoom(k = 1) { hiss(.75, 520, .6, .85, 0, 4200, .07); tone(196, 784, .42, 'triangle', .16); const f = 523 * 2 ** ([0, 2, 4, 5, 7, 9, 11, 12][Math.min(7, k - 1)] / 12); [1, 1.25, 1.5, 2].forEach((q, i) => tone(f * q, f * q, .5, 'triangle', .13, .05 + i * .055)); },
  bump() { hiss(.3, 700, .6, .8, 0, 260); tone(320, 170, .24, 'triangle', .34); tone(210, 140, .2, 'sine', .3, .06); },
  horn(big = true) { blow(big ? 185 : 294, big ? 1.35 : .8, .62); },
  pop() { hiss(.16, 1900, .8, .5, 0, 3600); tone(190, 420, .13, 'triangle', .2, .03); hiss(.06, 5200, .7, .25, .12); }, page() { hiss(.6, 1300, .5, .42, 0, 4200, .18); hiss(.25, 3200, .6, .25, .5, 1500); }, step() { hiss(.05, 1200, 1.4, .3); }, tick() { tone(880, 990, .07, 'triangle', .13); }, tap() { hiss(.05, 2600, 1, .35); tone(520, 640, .07, 'triangle', .13); }, put() { hiss(.07, 1700, 1, .5); tone(330, 392, .09, 'triangle', .14); },
  hmm() { tone(330, 262, .2, 'triangle', .15); tone(262, 233, .26, 'triangle', .13, .2); }, jump() { tone(260, 520, .16, 'triangle', .1); }, whoosh() { hiss(.5, 500, .7, .42, 0, 2100, .12); }, creak() { tone(120, 86, .5, 'sawtooth', .05); hiss(.45, 420, 3, .26); }, creak2() { tone(92, 128, .4, 'sawtooth', .05); hiss(.35, 460, 3, .24); }, knock(n = 1) { for (let i = 0; i < n; i++) { tone(170, 92, .13, 'sine', .4, i * .34); tone(520, 380, .08, 'triangle', .42, i * .34); hiss(.05, 1100, 1, .6, i * .34); } }, light() { [784, 1175, 1568].forEach((f, i) => tone(f, f, .6, 'sine', .09, i * .06)); }, stamp() { tone(150, 70, .14, 'sine', .38); tone(430, 300, .09, 'triangle', .36); hiss(.08, 1300, .9, .6); }, rustle() { [0, .3, .55, .9].forEach((t) => hiss(.2, 2400, .8, .35, t, 1500)); },
  combo(n) { const f = [659, 784, 880, 1047, 1175, 1319, 1568][Math.min(6, n - 1)]; tone(f, f, .32, 'triangle', .15); tone(f * 1.5, f * 1.5, .4, 'triangle', .11, .09); if (n >= 3) tone(f * 2, f * 2, .35, 'sine', .08, .18); }, twinkle() { [1568, 2093].forEach((f, i) => tone(f, f * .98, .25, 'sine', .05, i * .08)); },
  good() { [659, 880].forEach((f, i) => tone(f, f, .4, 'triangle', .13, i * .1)); }, chime() { [784, 988, 1175, 1568].forEach((f, i) => { tone(f, f, .7, 'sine', .13, i * .08); tone(f * 2.01, f * 2, .3, 'sine', .035, i * .08); }); }, win() { [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, f, .5, 'triangle', .13, i * .11)); }, drum(i = 0) { tone(D5[i % 3], D5[i % 3], .32, 'triangle', .22); tone(120, 60, .1, 'sine', .3); }, splash() { hiss(.45, 1600, .5, .65, 0, 500); [0, .07, .16].forEach((t, i) => tone(500 + i * 190, 900 + i * 230, .09, 'sine', .12, t)); },
  flap() { [0, .12, .24, .36, .48].forEach((t) => hiss(.07, 900, .8, .32, t, 1700)); }, tweet() { [0, .16, .3].forEach((t, i) => { tone(2300 + i * 180, 3100 + i * 120, .08, 'sine', .07, t); tone(3000, 2400, .07, 'sine', .05, t + .08); }); }, mew() { tone(620, 860, .16, 'triangle', .12); tone(860, 520, .3, 'triangle', .1, .15); }, woof() { [0, .24].forEach((t) => { tone(260, 140, .12, 'sawtooth', .1, t); hiss(.09, 500, 1, .35, t); }); },
};
// 小声音原来比念字轻十几到二十几分贝，孩子点了像没响。这里按量出来的差距各自放大，单位是分贝
const LOUD = { boom: 1, horn: 3, note: 5, zoom: 3, bump: 5, splash: 4, chime: 3, drum: 7, light: 5, pop: 4, win: 6, good: 7, combo: 7, whoosh: 7, rustle: 5, knock: 2, stamp: 2, put: 6, mew: 13, tap: 6, hmm: 10, tick: 12, twinkle: 10, tweet: 15, flap: 16, woof: 16, jump: 12, step: 10, creak: 16, creak2: 16 };
export const fx = Object.fromEntries(Object.entries(FX).map(([k, f]) => [k, (...a) => { lv = 10 ** ((LOUD[k] || 0) / 20); try { return f(...a); } finally { lv = 1; } }]));
// ---- 八音盒：每页换一段调子 ----
function music() {
  const S = [0, 2, 4, 7, 9], KEYS3 = { 0: 261.63, 1: 220, 2: 246.94, 3: 293.66, 4: 261.63, 5: 233.08, 6: 293.66, 7: 261.63, 8: 293.66, 9: 329.63 }, hz = (n) => KEYS3[mood] * 2 ** ((S[((n % 5) + 5) % 5] + 12 * Math.floor(n / 5)) / 12);
  const TUNE = { 0: [[5, 0, 7, 8, 7, 0, 5, 4], [3, 0, 5, 7, 5, 0, 4, 0], [2, 4, 5, 0, 7, 5, 4, 2], [3, 0, 2, 0, 0, 0, 0, 0]], 1: [[7, 0, 0, 5, 4, 0, 0, 2], [5, 0, 0, 4, 2, 0, 0, 0], [4, 0, 5, 7, 0, 9, 7, 0], [5, 0, 4, 0, 2, 0, 0, 0], [9, 0, 0, 7, 5, 0, 7, 0], [4, 0, 0, 5, 2, 0, 0, 0], [2, 0, 4, 0, 5, 0, 4, 2], [5, 0, 0, 0, 0, 0, 0, 0]], 2: [[5, 7, 0, 5, 4, 5, 0, 2], [4, 5, 0, 7, 5, 0, 4, 0], [2, 4, 5, 4, 0, 2, 1, 0], [2, 0, 0, 4, 2, 0, 0, 0], [7, 9, 0, 7, 5, 7, 0, 4], [5, 0, 4, 2, 4, 0, 5, 0], [7, 5, 4, 0, 5, 4, 2, 0], [0, 0, 2, 0, 0, 0, 0, 0]], 3: [[5, 0, 7, 9, 10, 0, 9, 7], [9, 0, 7, 5, 7, 0, 0, 0], [4, 5, 7, 0, 9, 7, 5, 4], [5, 0, 0, 7, 5, 0, 0, 0], [10, 9, 7, 0, 9, 0, 7, 5], [7, 0, 5, 4, 5, 0, 2, 0], [4, 0, 5, 7, 5, 4, 2, 4], [5, 0, 0, 0, 0, 0, 0, 0]],
    4: [[5, 5, 0, 7, 5, 0, 4, 2], [4, 4, 0, 5, 4, 0, 2, 0], [5, 7, 9, 7, 5, 0, 7, 0], [5, 0, 4, 0, 5, 0, 0, 0], [9, 9, 0, 7, 9, 0, 10, 9], [7, 0, 5, 0, 4, 0, 0, 0], [2, 4, 5, 4, 5, 7, 5, 4], [5, 0, 0, 5, 0, 0, 0, 0]],
    5: [[4, 0, 5, 0, 7, 0, 5, 4], [5, 0, 0, 0, 2, 0, 4, 0], [4, 0, 2, 0, 1, 0, 2, 4], [2, 0, 0, 0, 0, 0, 0, 0], [7, 0, 9, 0, 7, 5, 4, 0], [5, 0, 0, 7, 5, 0, 0, 0], [4, 5, 4, 2, 0, 1, 2, 0], [0, 0, 0, 2, 0, 0, 0, 0]],
    6: [[5, 0, 7, 0, 9, 10, 0, 9], [12, 0, 10, 0, 9, 0, 7, 0], [9, 0, 7, 5, 7, 0, 9, 0], [10, 0, 0, 0, 9, 0, 0, 0], [12, 0, 10, 9, 10, 0, 7, 0], [9, 0, 7, 0, 5, 0, 4, 0], [5, 7, 9, 0, 10, 9, 7, 0], [10, 0, 0, 5, 10, 0, 0, 0]],
    7: [[5, 0, 4, 5, 7, 0, 5, 0], [4, 0, 2, 4, 5, 0, 0, 0], [7, 0, 5, 7, 9, 0, 7, 0], [5, 0, 7, 0, 4, 0, 0, 0], [9, 0, 10, 0, 9, 7, 5, 0], [7, 0, 9, 0, 7, 5, 4, 0], [5, 4, 2, 0, 4, 5, 7, 0], [5, 0, 0, 0, 5, 0, 0, 0]],
    8: [[5, 0, 5, 7, 5, 0, 5, 7], [9, 0, 7, 0, 5, 0, 0, 0], [4, 0, 4, 5, 4, 0, 4, 5], [7, 0, 5, 0, 4, 0, 0, 0], [10, 0, 9, 0, 7, 9, 10, 0], [9, 0, 7, 0, 5, 7, 9, 0], [7, 5, 4, 0, 5, 4, 2, 0], [5, 0, 7, 0, 5, 0, 0, 0]],
    9: [[5, 5, 7, 0, 5, 5, 7, 0], [9, 0, 10, 0, 9, 7, 5, 0], [4, 4, 5, 0, 4, 4, 5, 0], [7, 0, 9, 0, 7, 0, 0, 0], [10, 10, 12, 0, 10, 0, 9, 0], [7, 0, 9, 10, 9, 0, 7, 0], [5, 7, 9, 7, 5, 4, 2, 4], [5, 0, 5, 0, 5, 0, 0, 0]] }, B = [-5, -3, -4, -2, -5, -3, -4, -5]; let bar = 0, next = ac.currentTime + .4;
  const pl = (f, t, v, d) => { const o = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain(), g2 = ac.createGain(); o.frequency.value = f; o2.frequency.value = f * 4.01; g2.gain.setValueAtTime(.2, t); g2.gain.exponentialRampToValueAtTime(.001, t + .12); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .006); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g); o2.connect(g2).connect(g); g.connect(muG); o.start(t); o2.start(t); o.stop(t + d + .1); o2.stop(t + .2); };
  setInterval(() => { if (ac.state !== 'running') { next = ac.currentTime + .2; return; } if (next < ac.currentTime) next = ac.currentTime + .05; while (next < ac.currentTime + 1.2) { const T = TUNE[mood], r = T[bar % T.length], b = B[bar % 8], q = { 1: .36, 2: .3, 4: .24, 5: .34, 8: .25, 9: .22 }[mood] || .27; r.forEach((n, i) => { if (n) pl(hz(n), next + i * q, .28, 1.2); }); pl(hz(b), next, .38, 1.7); pl(hz(b + 2), next + 2 * q, .14, 1.0); pl(hz(b + 5), next + 4 * q, .17, 1.3); pl(hz(b + 2), next + 6 * q, .12, .9); next += 8 * q; bar++; } }, 350);
  muG.gain.linearRampToValueAtTime(st.music ? .13 : 0, ac.currentTime + 1.5);
}
export const snd = { ...fx, say: (...a) => { heard++; return say(...a); }, narrate: (...a) => { heard++; return narrate(...a); }, hush, readingIn, sounded };
