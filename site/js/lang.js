// 把一句话读成舞台上的动作；再算出哪几个字真正决定了答案
export const NUM = { 一: 1, 二: 2, 三: 3 }, N2 = ['', '一', '二', '三'];
export const han = (s) => [...s].filter((c) => /[\u4e00-\u9fff]/.test(c));
const split = (t) => t.replace(/[。！？.!?]+$/, '').split(/[，,；;。！]/).map((s) => s.trim()).filter(Boolean);

// 第一组：谁、开还是关、哪一件
const D1 = /^([我你])?([来去])?(?:([开关])([大小])?([门灯]))?$/;
export function door(t) {
  const out = {}, list = split(t).map((c) => { const m = c.match(D1); if (!m || (!m[3] && !m[2])) return null; const [, w, dir, v, z, o] = m; return { who: w === '我' ? 'child' : w === '你' ? 'sprite' : null, dir: dir === '来' ? 'come' : dir === '去' ? 'go' : null, act: v ? `${v === '开' ? 'open' : 'close'}-${z === '小' ? 'small' : 'big'}-${o === '门' ? 'door' : 'lamp'}` : null, sized: !!z }; });
  if (!list.length || list.some((x) => !x)) return null;
  if (list.length === 1) { const c = list[0]; if (c.who) out.who = c.who; if (c.act) out.act = c.act; else out.dir = c.dir; } else { for (const c of list) { if (!c.who || !c.act || out[c.who]) return null; out[c.who] = c.act; } }
  return { expect: out, list, sized: list.some((c) => c.sized) };
}
// 第二组：谁在哪里
const X = '(我|你|(?:大|小)?(?:猫|狗|灯))', PL = { 门里: 'in', 门外: 'out', 门口: 'step', 门上: 'above', 灯下: 'under', 上: 'up', 下: 'down' }, P2 = '(门里|门外|门口|门上|灯下|上|下)';
const ent = (x) => x === '我' ? 'child' : x === '你' ? 'sprite' : ({ 猫: 'cat', 狗: 'dog', 灯: 'lamp' })[x.at(-1)] + (x[0] === '大' ? '-big' : x[0] === '小' ? '-small' : '');
export function rooms(t) {
  const out = {}; let look = false;
  for (let c of split(t)) { let m; if (c === '你看') continue; if ((m = c.match(new RegExp(`^${X}在${P2}$`)))) { const k = ent(m[1]); if (out[k]) return null; out[k] = PL[m[2]]; } else if ((m = c.match(new RegExp(`^(门里|门外|门口|门上|灯下)有${X}$`)))) { const k = ent(m[2]); if (out[k] || k === 'child' || k === 'sprite') return null; out[k] = PL[m[1]]; } else if ((m = c.match(/^([我你])([上下])[来去]$/))) { const k = ent(m[1]); if (out[k]) return null; out[k] = PL[m[2]]; } else if ((m = c.match(/^(猫|狗|我|你)看(猫|狗|我|你|灯)$/)) && m[1] !== m[2]) { out.look = ent(m[1]) + '>' + ent(m[2]); look = true; } else return null; }
  const k = Object.keys(out); if (!k.length || (look && k.length > 1)) return null; if (k.length === 1 && !look && (/^(cat|dog)/.test(k[0]) || /^lamp-/.test(k[0]))) return { expect: { who: k[0], place: out[k[0]] }, one: true }; if (new Set(k.map((x) => x.split('-')[0])).size < k.length && k.some((x) => !x.includes('-'))) return null; return { expect: out, look };
}
// 第三组：几只、在哪里、飞没飞
const CR = { 鱼: 'fish', 鸟: 'bird', 猫: 'cat', 狗: 'dog' }, LP = { 门里: 'in', 门外: 'out', 水上: 'water', 水里: 'under' }, SZ = { 大: 'big', 小: 'small' };
export function lake(t) {
  const cs = split(t); let m; const s = cs.join('，');
  if ((m = s.match(/^([一二三])$/))) return { expect: { n: NUM[m[1]] }, kind: 'n' };
  if ((m = s.match(/^([一二三])大([一二三])小$/))) return { expect: { big: NUM[m[1]], small: NUM[m[2]] }, kind: 'boats' };
  if ((m = s.match(/^([一二三])只(大|小)?鸟在(门里|门外|水上)([飞停])?$/))) { const e = { count: NUM[m[1]], place: LP[m[3]] }; if (m[4]) e.act = m[4] === '飞' ? 'fly' : 'rest'; if (m[2]) e.size = SZ[m[2]]; return { expect: e, kind: 'birds' }; }
  if ((m = s.match(/^(?:一、二、三，)?(大|小)(鱼|鸟|猫|狗)来了$/))) return { expect: { guest: CR[m[2]] + '-' + SZ[m[1]] }, kind: 'guest' };
  if ((m = s.match(/^(小|大)鸟(不)?在(门外|门里|水上)了?$/)) && (!m[2] || /了$/.test(s))) return { expect: { now: (m[2] ? 'no-' : '') + LP[m[3]] }, kind: 'now' };
  if ((m = s.match(/^(大|小)鱼在水里，(大|小)鸟在(水上|门里|门外)$/))) return { expect: { fish: SZ[m[1]], bird: SZ[m[2]], place: LP[m[3]] }, kind: 'where' }; if ((m = s.match(/^(大|小)鸟在(水上|门里|门外)，(大|小)鱼在水里$/))) return { expect: { fish: SZ[m[3]], bird: SZ[m[1]], place: LP[m[2]] }, kind: 'where' };
  if ((m = s.match(/^(大|小)鸟在(水上|门里|门外)，(大|小)鸟在(水上|门里|门外)$/)) && m[1] !== m[3]) return { expect: { ['bird-' + SZ[m[1]]]: LP[m[2]], ['bird-' + SZ[m[3]]]: LP[m[4]] }, kind: 'two' };
  if ((m = s.match(/^(大|小)鸟飞(来|去)了?$/))) return { expect: { dir: m[2] === '来' ? 'come' : 'go' }, kind: 'dir' };
  return null;
}
export const LANG = { door, rooms, lake };

// 只要换掉这个字，答案就会变，而且变出来的答案也在可选项里：这个字才算“决定了答案”
const FAM = [['开', '关'], ['我', '你'], ['门', '灯'], ['大', '小'], ['来', '去'], ['上', '下'], ['里', '外', '口'], ['口', '上'], ['上', '里'], ['上', '外'], ['猫', '狗', '灯'], ['鸟', '鱼', '猫', '狗'], ['一', '二', '三'], ['不', ''], ['飞', '停']], WORDS = [['水上', '门里', '水'], ['水上', '门外', '水'], ['灯下', '门里', '下'], ['灯下', '门外', '下']];
export const swaps = (c) => [...new Set(FAM.filter((f) => f.includes(c)).flat())].filter((x) => x !== c && x !== '');
const same = (a, b) => { const k = Object.keys(a), q = Object.keys(b); return k.length === q.length && k.every((x) => a[x] === b[x]); };
const inUI = (e, slots) => Object.keys(e).length === slots.length && slots.every((s) => s.key in e && s.opts.includes(e[s.key]));
export function variants(scene, text, slots) { // 每个字能换成什么，换完的答案是什么
  const base = LANG[scene](text); if (!base) return []; const cs = [...text], out = [], put = (t, ch, alt, i) => { const r = LANG[scene](t); if (r && !same(r.expect, base.expect) && inUI(r.expect, slots)) out.push({ i, ch, alt, expect: r.expect, text: t }); };
  cs.forEach((c, i) => { for (const a of [...swaps(c), ...(c === '不' ? [''] : [])]) put([...cs.slice(0, i), a, ...cs.slice(i + 1)].join(''), c, a, i); });
  for (const [w, x, c] of WORDS) if (text.includes(w)) put(text.replace(w, x), c, x[0], text.indexOf(w));
  for (const f of FAM) for (let i = 0; i < f.length; i++) for (let j = i + 1; j < f.length; j++) { const [a, b] = [f[i], f[j]]; if (!a || !b || !text.includes(a) || !text.includes(b)) continue; const t = cs.map((c) => c === a ? b : c === b ? a : c).join(''); put(t, a, b, text.indexOf(a)); put(t, b, a, text.indexOf(b)); } // 两个字对调
  return out;
}
export function deciders(scene, text, slots) { return [...new Set(variants(scene, text, slots).map((v) => v.ch))]; }
// 答错时，找出是哪个字被看成了哪个字；最多允许两处，说不清就不扣任何一个字
export function diagnose(scene, text, slots, given) {
  const V = variants(scene, text, slots), one = V.filter((v) => same(v.expect, given)); if (one.length) { const u = [], k = new Set(); for (const v of one) if (!k.has(v.ch) && (one[0].text === v.text)) { k.add(v.ch); u.push({ ch: v.ch, alt: v.alt }); } return u; }
  const cs = [...text], W = V.filter((v) => [...v.text].length === cs.length); for (const a of W) for (const b of W) { if (b.i <= a.i) continue; const t = cs.slice(); [a, b].forEach((v) => [...v.text].forEach((c, i) => { if (c !== cs[i]) t[i] = c; })); const r = LANG[scene](t.join('')); if (r && same(r.expect, given)) return [{ ch: a.ch, alt: a.alt }, { ch: b.ch, alt: b.alt }]; }
  const base = LANG[scene](text).expect, bad = slots.filter((s) => base[s.key] !== given[s.key]); if (bad.length === 1) { const v = V.filter((q) => q.expect[bad[0].key] === given[bad[0].key]); if (v.length) return [{ ch: v[0].ch, alt: v[0].alt }]; } return [];
}
