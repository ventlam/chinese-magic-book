// 每一组的关卡配置。句子一律从课程数据里取，或由句库按“学过的字”现挑；第 7 组以后照这个样子加一份配置就行
import { UNITS, CHAPTERS, PILOT, unknown } from '../course.js';
import { LANG, deciders, han } from '../lang.js';
import u01 from './u01.js'; import u02 from './u02.js'; import u03 from './u03.js'; import u04 from './u04.js'; import u05 from './u05.js'; import u06 from './u06.js'; import u07 from './u07.js'; import u08 from './u08.js'; import u09 from './u09.js'; import u10 from './u10.js'; import u11 from './u11.js'; import u12 from './u12.js'; import u13 from './u13.js'; import u14 from './u14.js'; import u15 from './u15.js'; import u16 from './u16.js'; import u17 from './u17.js'; import u18 from './u18.js';
export const LEVELS = { 1: u01, 2: u02, 3: u03, 4: u04, 5: u05, 6: u06, 7: u07, 8: u08, 9: u09, 10: u10, 11: u11, 12: u12, 13: u13, 14: u14, 15: u15, 16: u16, 17: u17, 18: u18 }; export const LAST = Math.max(...Object.keys(LEVELS));
for (const [id, L] of Object.entries(LEVELS)) { L.unit = +id; L.u = UNITS[id - 1]; L.pilot = PILOT.find((p) => p.unit === +id); L.beats = L.make(L.u, L.pilot); L.beats.forEach((b, i) => { b.i = i; b.id = `u${id}-${b.id || b.t + i}`; }); }
// 目录按章分：只算已经做好的组，一章最多十组
export const PARTS = CHAPTERS.map((c) => ({ ...c, units: Object.values(LEVELS).filter((L) => L.unit >= c.first && L.unit <= c.last) })).filter((c) => c.units.length);
export const newOf = (b) => b.new || '';
export const roundsOf = (L) => { const r = []; L.beats.forEach((b) => { (r[b.r] ||= []).push(b); }); return r; };
// 句库里挑一句：字都学过，(尽量)没见过，并且目标字确实决定答案
export function candidates(L, known, { decide = '', unseen, only, texts } = {}) { return (texts || L.pool()).filter((t) => !unknown(t, known).length && (!only || only(t))).map((t) => { const ui = L.ui(t, known); return ui && { t, ui, d: deciders(L.lang, t, ui.slots) }; }).filter((x) => x && x.d.length && [...decide].every((c) => x.d.includes(c)) && (!unseen || unseen(x.t))); }
export const pickOne = (a, r = Math.random) => a[Math.floor(r() * a.length)];
export function shuffle(a, r = Math.random) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
// 排一串题：挨着的两个不一样，每个字出现的次数差不多。排到最后只剩刚出过的那个字，就整串重排，不会一直等下去
export function spread(set, n) { const max = Math.ceil(n / set.length); for (let t = 0; t < 200; t++) { const o = []; while (o.length < n) { const can = set.filter((c) => c !== o[o.length - 1] && o.filter((x) => x === c).length < max); if (!can.length) break; o.push(pickOne(can)); } if (o.length === n) return o; } return Array.from({ length: n }, (_, i) => set[i % set.length]); }
export { LANG, han };
// 旧进度放到哪里：关卡重做过的，落到同一回合的开头；以前演完最后一组停在那里、后来又加了新的一组，就从新的那组开始
export function settle(pos) {
  const o = { ...pos }; if (o.v !== 3) { const cut = { 1: o.v === 2 ? null : [10, 21, 33, 39], 2: [11, 24, 38, 44], 3: [10, 21, 33, 38] }[o.unit]; if (cut && o.beat) { const r = cut.findIndex((n) => o.beat < n), B = LEVELS[o.unit].beats; o.beat = r < 0 ? B.length : B.findIndex((b) => b.r === r); } o.v = 3; }
  return o.unit < LAST && o.beat >= LEVELS[o.unit].beats.length ? { unit: o.unit + 1, beat: 0, v: 3 } : o;
}
// 第几站、第几章用的数字，一到一百
export const cn = (n) => { if (n === 100) return '一百'; const D = '一二三四五六七八九', t = Math.floor(n / 10), u = n % 10; return (t > 1 ? D[t - 1] : '') + (t ? '十' : '') + (u ? D[u - 1] : ''); };
