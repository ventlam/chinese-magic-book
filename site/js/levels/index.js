// 每一组的关卡配置。句子一律从课程数据里取，或由句库按“学过的字”现挑；第 4 组以后照这个样子加一份配置就行
import { UNITS, PILOT, unknown } from '../course.js';
import { LANG, deciders, han } from '../lang.js';
import u01 from './u01.js'; import u02 from './u02.js'; import u03 from './u03.js';
export const LEVELS = { 1: u01, 2: u02, 3: u03 }; export const LAST = Math.max(...Object.keys(LEVELS));
for (const [id, L] of Object.entries(LEVELS)) { L.unit = +id; L.u = UNITS[id - 1]; L.pilot = PILOT.find((p) => p.unit === +id); L.beats = L.make(L.u, L.pilot); L.beats.forEach((b, i) => { b.i = i; b.id = `u${id}-${b.id || b.t + i}`; }); }
export const newOf = (b) => b.new || '';
export const roundsOf = (L) => { const r = []; L.beats.forEach((b) => { (r[b.r] ||= []).push(b); }); return r; };
// 句库里挑一句：字都学过，(尽量)没见过，并且目标字确实决定答案
export function candidates(L, known, { decide = '', unseen, only, texts } = {}) { return (texts || L.pool()).filter((t) => !unknown(t, known).length && (!only || only(t))).map((t) => { const ui = L.ui(t, known); return ui && { t, ui, d: deciders(L.lang, t, ui.slots) }; }).filter((x) => x && x.d.length && [...decide].every((c) => x.d.includes(c)) && (!unseen || unseen(x.t))); }
export const pickOne = (a, r = Math.random) => a[Math.floor(r() * a.length)];
export function shuffle(a, r = Math.random) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
export { LANG, han };
