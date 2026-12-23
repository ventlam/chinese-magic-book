// 学习记录：只存在这台设备上。每次作答记一条事件，字的状态全部由事件推出来
import { fresh, introduce, attempt, slipBack } from './schedule.js';
import { INDEX, mainReading, POLICY } from './course.js';
export const VERSION = 2, KEY = 'hanzi-zaowu';
let clock = () => new Date(); export const setClock = (f) => { clock = f; }; export const now = () => clock();
export const localDate = (d = now()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const dayNo = (s = localDate()) => { const [y, m, d] = s.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 864e5); };
export const dayStr = (n) => { const d = new Date(n * 864e5); return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`; };
const rid = () => Math.random().toString(36).slice(2, 8);

// ---- 旧版本搬到新版本 ----
const MIGRATE = { 1: (o) => { for (const p of Object.values(o.profiles)) { p.settings = { music: true, fx: true, calm: false, pace: 'std', ...(p.settings || {}) }; p.pos ||= { unit: 1, beat: 0 }; p.events.forEach((e) => { if (!e.reading) e.reading = mainReading(e.itemId); if (!e.run) e.run = e.id; e.attempt ||= 1; e.hint ||= 0; e.evidence ||= 'recognition'; }); p.notes ||= []; } o.v = 2; return o; } };
export function migrate(o) { if (!o || typeof o !== 'object' || !o.profiles) return null; let v = o.v || 1; while (v < VERSION) { if (!MIGRATE[v]) return null; o = MIGRATE[v](o); v = o.v; } return v > VERSION ? null : o; }
const blank = () => ({ v: VERSION, device: rid(), active: null, profiles: {} });
let mem = null, box = null; try { box = window.localStorage; box.setItem(KEY + '-t', '1'); box.removeItem(KEY + '-t'); } catch { box = null; } export const canSave = () => !!box;
export function load() { if (mem) return mem; let raw = null; try { raw = box?.getItem(KEY); } catch { /* 读不到就当没有 */ } if (raw) { try { const o = migrate(JSON.parse(raw)); if (o) return mem = o; box.setItem(KEY + '-old', raw); } catch { try { box.setItem(KEY + '-old', raw); } catch { /* 存不下就算了 */ } } } return mem = blank(); }
let failed = false; export const saveFailed = () => failed; let tm = 0;
export function save(soon) { if (soon) { clearTimeout(tm); tm = setTimeout(() => save(), 250); return; } clearTimeout(tm); try { box?.setItem(KEY, JSON.stringify(mem)); failed = !box; } catch { failed = true; } }
if (typeof addEventListener === 'function') addEventListener('pagehide', () => mem && save());
export const reset = () => { mem = blank(); };

// ---- 多个孩子 ----
export function addProfile(avatar) { const o = load(), id = 'p' + rid(); o.profiles[id] = { id, avatar, made: localDate(), mode: 'solo', settings: { music: true, fx: true, calm: false, pace: 'std' }, start: null, pos: { unit: 1, beat: 0 }, events: [], notes: [], seen: {}, flags: {} }; o.active = id; save(); return o.profiles[id]; }
export const profiles = () => Object.values(load().profiles); export const active = () => load().profiles[load().active] || null; export const choose = (id) => { load().active = id; save(); };
export function removeProfile(id) { const o = load(); delete o.profiles[id]; if (o.active === id) o.active = Object.keys(o.profiles)[0] || null; cache.delete(id); save(); }

// ---- 记一件事 ----
let seq = 0; const cache = new Map();
export function log(p, e) { // itemId 是字，reading 是这次的读音；整句的事 itemId 为空
  const o = load(), ev = { id: `${o.device}-${Date.now().toString(36)}-${(seq++).toString(36)}`, profileId: p.id, itemId: e.itemId || '', reading: e.itemId ? e.reading || mainReading(e.itemId) : '', taskId: e.taskId, contextId: e.contextId || '', localDate: localDate(), hint: e.hint || 0, attempt: e.attempt || 1, result: e.result, evidence: e.evidence, run: e.run || '' }; if (e.conf) ev.conf = e.conf; if (e.cold) ev.cold = 1;
  p.events.push(ev); const c = cache.get(p.id); if (c && c.n === p.events.length - 1) { step(c.st, ev); c.n++; } save(true); return ev;
}
export const runId = () => rid();
export function markSeen(p, text) { const k = plainText(text); p.seen[k] = (p.seen[k] || 0) + 1; save(true); } export const plainText = (t) => t.replace(/[^\u4e00-\u9fff]/g, ''); export const wasSeen = (p, text) => !!p.seen[plainText(text)];

// ---- 由事件推出每个字的状态 ----
const item = (st, ch, r) => st.items[ch + '|' + r] || (st.items[ch + '|' + r] = { ch, reading: r, index: INDEX[ch] ?? 9999, s: fresh(INDEX[ch] ?? 1), shown: null, oral: tally(), recog: tally(), mean: tally(), aloud: null, okDays: [], firstOk: null, late: false, newUse: false, ctx: {}, stable: false, stableOnce: null, conf: {}, lastBad: null });
const tally = () => ({ ok: 0, help: 0, tries: 0, runs: {} });
export const emptyState = () => ({ items: {}, cold: [], conf: {}, days: {}, sentences: { ok: 0, tries: 0 } });
export function step(st, e) {
  const day = dayNo(e.localDate); st.days[e.localDate] = (st.days[e.localDate] || 0) + 1;
  if (e.evidence === 'sentence') { if (e.attempt === 1) { st.sentences.tries++; if (e.result === 'ok' && !e.hint) st.sentences.ok++; if (e.cold) st.cold.push({ date: e.localDate, text: e.contextId, ok: e.result === 'ok' && !e.hint }); } return; }
  if (!e.itemId) return; const it = item(st, e.itemId, e.reading), kind = e.evidence;
  if (kind === 'exposed') { it.shown ||= e.localDate; introduce(it.s, day); return; }
  if (kind === 'oralConfirmed') { it.aloud = { date: e.localDate, by: e.result }; return; }
  if (e.result === 'practice' || e.result === 'slip') return;                                   // 看过答案的题只当练习
  const t = kind === 'oral' ? it.oral : kind === 'recognition' ? it.recog : it.mean, k = e.run || e.id, clean = e.attempt === 1 && !e.hint;
  if (!t.runs[k]) { t.runs[k] = { h: 0 }; t.tries++; if (clean && e.result === 'ok') t.ok++; } if ((e.hint || (e.attempt > 1 && e.result === 'ok')) && !t.runs[k].h) { t.runs[k].h = 1; t.help++; }
  if (kind === 'oral') return;                                                                  // 听懂了不等于认得字
  if (clean && e.result === 'ok') {
    it.shown ||= e.localDate; introduce(it.s, day); attempt(it.s, day, true); if (!it.okDays.includes(day)) it.okDays.push(day); if (it.firstOk == null) it.firstOk = day; if (day >= it.firstOk + POLICY.minDaysStable) it.late = true;
    if (kind === 'meaning') { if (Object.keys(it.ctx).length && !it.ctx[e.contextId]) it.newUse = true; it.ctx[e.contextId] = 1; }
    if (!it.stable && it.okDays.length >= POLICY.minDistinctDates && it.late && it.newUse) { it.stable = true; it.stableOnce ||= e.localDate; }
  } else if (e.attempt === 1 || e.hint) {
    if (!t.runs[k].f) { t.runs[k].f = 1; if (it.s.first == null) { introduce(it.s, day); it.s.flag = true; } else if (!attempt(it.s, day, false)) slipBack(it.s, day); it.lastBad = e.localDate; if (e.result === 'no' && it.stable) { it.stable = false; it.okDays = []; it.firstOk = null; it.late = false; it.newUse = false; } }
    if (e.conf) { it.conf[e.conf] = (it.conf[e.conf] || 0) + 1; const q = [e.itemId, e.conf].sort().join(''), c = st.conf[q] || (st.conf[q] = { n: 0, tasks: {} }); c.tasks[e.taskId] = 1; c.n++; }
  }
}
export function state(p) { const c = cache.get(p.id); if (c && c.n === p.events.length && c.ref === p.events) return c.st; const st = emptyState(); p.events.forEach((e) => step(st, e)); cache.set(p.id, { st, n: p.events.length, ref: p.events }); return st; }
export const itemsOf = (p) => Object.values(state(p).items); export const met = (p) => new Set(itemsOf(p).filter((i) => i.s.first != null).map((i) => i.ch));
export const today = () => dayNo();

// ---- 备份：导出、导入、合并 ----
export const exportText = (ids) => { const o = load(), ps = {}; (ids || Object.keys(o.profiles)).forEach((i) => { ps[i] = o.profiles[i]; }); return JSON.stringify({ app: KEY, v: VERSION, at: localDate(), profiles: ps }); };
const OKR = ['ok', 'no', 'seen', 'practice', 'slip', 'alone', 'together'], OKE = ['exposed', 'oral', 'recognition', 'meaning', 'oralConfirmed', 'sentence'];
const goodEv = (e, id) => e && typeof e.id === 'string' && e.profileId === id && /^\d{4}-\d\d-\d\d$/.test(e.localDate) && OKR.includes(e.result) && OKE.includes(e.evidence) && typeof e.taskId === 'string' && (!e.itemId || e.itemId in INDEX);
export function readBackup(text) { let o; try { o = JSON.parse(text); } catch { return { err: '这段文字不完整，请重新复制整段备份。' }; } if (o?.app !== KEY) return { err: '这不是《汉字造物书》的备份。' }; if (o.v > VERSION) return { err: '备份来自更新的版本，请先更新这里的游戏。' }; o = migrate(o); if (!o) return { err: '备份的格式读不出来。' }; const ps = Object.entries(o.profiles).filter(([id, p]) => /^p[a-z0-9]{3,12}$/.test(id) && p && Array.isArray(p.events) && Number.isInteger(p.avatar)); if (!ps.length) return { err: '备份里没有孩子的记录。' }; return { at: o.at, list: ps.map(([id, p]) => { const events = p.events.filter((e) => goodEv(e, id)); return { ...p, id, events, bad: p.events.length - events.length }; }) }; }
export function merge(b) { const o = load(); let add = 0, fresh2 = 0; for (const p of b.list) { const q = o.profiles[p.id]; delete p.bad; if (!q) { o.profiles[p.id] = { seen: {}, flags: {}, notes: [], ...p }; fresh2++; add += p.events.length; continue; } const have = new Set(q.events.map((e) => e.id)), more = p.events.filter((e) => !have.has(e.id)); add += more.length; if (more.length) { q.events = [...q.events, ...more].sort((a, c) => a.localDate < c.localDate ? -1 : a.localDate > c.localDate ? 1 : 0); } for (const k in p.seen || {}) q.seen[k] = Math.max(q.seen[k] || 0, p.seen[k]); for (const k in p.flags || {}) q.flags[k] ??= p.flags[k]; { const own = [...new Set([...(q.own || q.wear || []), ...(p.own || p.wear || [])])]; if (own.length) { q.own = own; if (!q.wear?.length) q.wear = p.wear || []; } } if (p.pos && (p.pos.unit > q.pos.unit || (p.pos.unit === q.pos.unit && p.pos.beat > q.pos.beat))) q.pos = p.pos; q.start ||= p.start; const hn = new Set(q.notes.map((n) => n.code)); (p.notes || []).forEach((n) => { if (!hn.has(n.code)) q.notes.push(n); }); cache.delete(p.id); } if (!o.active) o.active = b.list[0].id; save(); return { add, fresh: fresh2 }; }
