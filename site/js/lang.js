// 把一句话读成舞台上的动作；再算出哪几个字真正决定了答案
export const NUM = { 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9, 十: 10 }, TEN = '一二三四五六七八九十', N2 = ['', '一', '二', '三'];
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
  for (let c of split(t)) { let m; if (c === '你看') continue; if ((m = c.match(new RegExp(`^${X}在${P2}$`)))) { const k = ent(m[1]); if (out[k]) return null; out[k] = PL[m[2]]; } else if ((m = c.match(new RegExp(`^(门里|门外|门口|门上|灯下)有${X}$`)))) { const k = ent(m[2]); if (out[k] || k === 'child' || k === 'sprite') return null; out[k] = PL[m[1]]; } else if ((m = c.match(/^(我|你|[大小]?[猫狗])([上下])[来去]$/))) { const k = ent(m[1]); if (out[k]) return null; out[k] = PL[m[2]]; } else if ((m = c.match(/^(猫|狗|我|你)在?看(猫|狗|我|你|灯)$/)) && m[1] !== m[2]) { out.look = ent(m[1]) + '>' + ent(m[2]); look = true; } else return null; }
  const k = Object.keys(out); if (!k.length || (look && k.length > 1)) return null; if (k.length === 1 && !look && (/^(cat|dog)/.test(k[0]) || /^lamp-/.test(k[0]))) return { expect: { who: k[0], place: out[k[0]] }, one: true }; if (new Set(k.map((x) => x.split('-')[0])).size < k.length && k.some((x) => !x.includes('-'))) return null; return { expect: out, look };
}
// 第三组：几只、在哪里、飞没飞
const CR = { 鱼: 'fish', 鸟: 'bird', 猫: 'cat', 狗: 'dog' }, LP = { 门里: 'in', 门外: 'out', 水上: 'water', 水里: 'under' }, SZ = { 大: 'big', 小: 'small' };
export function lake(t) {
  const cs = split(t); let m; const s = cs.join('，');
  if ((m = s.match(/^([一二三])$/))) return { expect: { n: NUM[m[1]] }, kind: 'n' };
  if ((m = s.match(/^([一二三])大([一二三])小$/))) return { expect: { big: NUM[m[1]], small: NUM[m[2]] }, kind: 'boats' };
  if ((m = s.match(/^([一二三])只(大|小)?鸟在(门里|门外|水上)([飞停])?$/))) { const e = { count: NUM[m[1]], place: LP[m[3]] }; if (m[4]) e.act = m[4] === '飞' ? 'fly' : 'rest'; if (m[2]) e.size = SZ[m[2]]; return { expect: e, kind: 'birds' }; }
  if ((m = s.match(/^(门里|门外|水上)有([一二三])只(大|小)?鸟$/))) { const e = { count: NUM[m[2]], place: LP[m[1]] }; if (m[3]) e.size = SZ[m[3]]; return { expect: e, kind: 'birds' }; }
  if ((m = s.match(/^(?:一、二、三，)?(大|小)(鱼|鸟|猫|狗)来了$/))) return { expect: { guest: CR[m[2]] + '-' + SZ[m[1]] }, kind: 'guest' };
  if ((m = s.match(/^(小|大)鸟(不)?在(门外|门里|水上)了?$/)) && (!m[2] || /了$/.test(s))) return { expect: { now: (m[2] ? 'no-' : '') + LP[m[3]] }, kind: 'now', big: m[1] === '大' };
  if ((m = s.match(/^(大|小)鱼在水里，(大|小)鸟在(水上|门里|门外)$/))) return { expect: { fish: SZ[m[1]], bird: SZ[m[2]], place: LP[m[3]] }, kind: 'where' }; if ((m = s.match(/^(大|小)鸟在(水上|门里|门外)，(大|小)鱼在水里$/))) return { expect: { fish: SZ[m[3]], bird: SZ[m[1]], place: LP[m[2]] }, kind: 'where' };
  if ((m = s.match(/^(大|小)鸟在(水上|门里|门外)，(大|小)鸟在(水上|门里|门外)$/)) && m[1] !== m[3]) return { expect: { ['bird-' + SZ[m[1]]]: LP[m[2]], ['bird-' + SZ[m[3]]]: LP[m[4]] }, kind: 'two' };
  if ((m = s.match(/^(大|小)鸟飞[上下]?(来|去)了?$/))) return { expect: { dir: m[2] === '来' ? 'come' : 'go' }, kind: 'dir' };
  // 这几句只给补字题用：台上能演，但没有配“照着安排”的选项（plain）
  if ((m = s.match(/^([一二三])只鸟$/))) return { expect: { count: NUM[m[1]] }, kind: 'birds', plain: true };
  if ((m = s.match(/^([一二三])只(猫|狗)在(门里|门外|门口)$/))) return { expect: { count: NUM[m[1]], pet: CR[m[2]], place: LP[m[3]] || 'step' }, kind: 'pets', plain: true };
  if ((m = s.match(/^(门里|门外|门口)有([一二三])只(猫|狗)$/))) return { expect: { count: NUM[m[2]], pet: CR[m[3]], place: LP[m[1]] || 'step' }, kind: 'pets', plain: true };
  if (s === '小鸟飞了') return { expect: { now: 'no-out' }, kind: 'now', plain: true };
  if ((m = s.match(/^(大|小)(猫|狗)不在(门里|门外)了$/))) return { expect: { pet: CR[m[2]], size: SZ[m[1]], from: LP[m[3]] }, kind: 'left', plain: true };
  return null;
}
// 第四组：近处还是远处、谁的、眼睛和耳朵多大
const OWN = { 我: 'child', 你: 'sprite' }, FAR = { 这: 'near', 那: 'far' }, PET = { 猫: 'cat', 狗: 'dog' };
export function town(t) {
  const cs = split(t); let m;
  const own = cs.map((c) => c.match(/^(这|那)只(猫|狗)是(我|你)的$/)); if (own.every(Boolean)) { if (own.length === 1) { m = own[0]; return { expect: { pet: FAR[m[1]] + '-' + PET[m[2]], owner: OWN[m[3]] }, kind: 'own1' }; } if (own.length !== 2 || own[0][1] === own[1][1]) return null; const e = {}, pets = {}; own.forEach((q) => { e[FAR[q[1]]] = OWN[q[3]]; pets[FAR[q[1]]] = PET[q[2]]; }); return { expect: { near: e.near, far: e.far }, kind: 'own', pets, order: own.map((q) => FAR[q[1]]) }; }
  if (cs.length === 1 && (m = cs[0].match(/^(谁|我|你|小猫|小狗)的手在(我|你)的(头|手)上$/))) { const e = { at: OWN[m[2]] + '-' + (m[3] === '头' ? 'head' : 'hand') }; if (m[1] !== '谁') e.hand = OWN[m[1]] || PET[m[1][1]]; return { expect: e.hand ? { hand: e.hand, at: e.at } : e, kind: 'hand' }; }
  if (cs.length === 3 && (m = cs.join('，').match(/^(?:门口的|这只)(小|大)(猫|狗)，(大大|小小)的(眼|耳)，(大大|小小)的(眼|耳)$/)) && m[4] !== m[6]) { const e = { [m[4]]: SZ[m[3][0]], [m[6]]: SZ[m[5][0]] }; return { expect: { eye: e.眼, ear: e.耳 }, kind: 'face', pet: PET[m[2]], big: m[1] === '大' }; }
  if (cs.length === 2) { const d = cs.map((c) => c.match(/^(大|小)门上有(大|小)口子$/)); if (d.every(Boolean) && d[0][1] !== d[1][1]) { const e = {}; d.forEach((q) => { e[SZ[q[1]]] = SZ[q[2]]; }); return { expect: { 'gate-big': e.big, 'gate-small': e.small }, kind: 'holes' }; } }
  return null;
}
// 第五组：谁在家、谁爱谁、谁在门口说话
export const FAMILY = ['dad', 'mum', 'child', 'sprite', 'dog']; const WHO = { 爸爸: 'dad', 妈妈: 'mum', 我: 'child', 你: 'sprite', 小狗: 'dog', 狗: 'dog' }, PX = '(爸爸|妈妈|我|你|小狗|狗)';
export function home(t) {
  const s = t.replace(/[“”]/g, '').replace(/：/g, ''), cs = split(s); let m; if (!cs.length) return null;
  if (cs.length === 1 && (m = cs[0].match(new RegExp(`^${PX}爱${PX}(?:和${PX})?$`)))) { const [f, a, b] = [m[1], m[2], m[3]].map((x) => WHO[x]); if (f === a || f === b || a === b) return null; const to = b ? FAMILY.filter((k) => k === a || k === b).join('+') : a; return { expect: { from: f, to }, kind: 'love' }; }
  if (cs.length === 1 && (m = cs[0].match(/^(有人|爸爸|妈妈|小狗)在门(口|里|外)说你好$/))) return { expect: { who: m[1] === '有人' ? 'some' : WHO[m[1]], place: PL['门' + m[2]] }, kind: 'greet' };
  const e = Object.fromEntries(FAMILY.map((k) => [k, 'out'])), seen = new Set(), order = [], put = (k, v) => { if (seen.has(k)) return false; seen.add(k); e[k] = v; if (v === 'in') order.push(k); return true; };
  for (const c of cs) { if ((m = c.match(/^(大人|大家)(?:也)?(?:回家了|在家)$/))) { if (!(m[1] === '大人' ? ['dad', 'mum'] : FAMILY).every((k) => put(k, 'in'))) return null; } else if ((m = c.match(new RegExp(`^${PX}(?:和${PX})?也?(不)?(?:回家了?|在家)$`)))) { if (m[3] && /了$/.test(c)) return null; if (!m[3] && /回家$/.test(c)) return null; for (const x of [m[1], m[2]].filter(Boolean)) if (!put(WHO[x], m[3] ? 'out' : 'in')) return null; } else return null; }
  return order.length ? { expect: e, kind: 'home', order } : null;
}
// 第六组：几月几日、山上山下、天上有什么、风把什么吹到哪儿
export const SKY = ['sun', 'moon', 'star', 'cloud']; const W6 = { 云: 'cloud', 雨: 'rain', 花: 'flower' }, SK = { 日: 'sun', 月: 'moon', 星星: 'star', 云: 'cloud' };
export function hill(t) {
  const cs = split(t); let m;
  if (cs.length === 1 && (m = cs[0].match(/^([一二三])(月|日)([一二三])(月|日)$/)) && m[2] !== m[4]) { const e = { [m[2]]: NUM[m[1]], [m[4]]: NUM[m[3]] }; return { expect: { month: e.月, day: e.日 }, kind: 'date' }; }
  if (cs.length === 2) { const q = cs.map((c) => c.match(/^山(上|下)有(云|雨|花)$/)); if (q.every(Boolean) && q[0][1] !== q[1][1]) { const e = {}; q.forEach((x) => { e[x[1] === '上' ? 'peak' : 'foot'] = W6[x[2]]; }); return { expect: { peak: e.peak, foot: e.foot }, kind: 'hill', order: q.map((x) => x[1] === '上' ? 'peak' : 'foot') }; } }
  if (cs.length === 2 && cs[0] === '风一来' && (m = cs[1].match(/^(火花|花|云|小鸟)飞(上|下)了(天|山)$/))) { if (m[2] === '下' && m[3] === '天') return null; return { expect: { what: { 火花: 'spark', 花: 'petal', 云: 'cloud', 小鸟: 'bird' }[m[1]], to: m[3] === '天' ? 'sky' : m[2] === '上' ? 'peak' : 'foot' }, kind: 'wind' }; }
  const e = Object.fromEntries(SKY.map((k) => [k, 'out'])), order = []; for (const [i, c] of cs.entries()) { if (!(m = c.match(/^(天上|也)有(日月(?:和(?:云|星星))?|(?:日|月|云|星星)(?:和(?:日|月|云|星星))?)$/)) || (m[1] === '天上') !== (i === 0)) return null; for (const x of m[2].replace('日月', '日和月').split('和')) { if (e[SK[x]] === 'in') return null; e[SK[x]] = 'in'; order.push(SK[x]); } } return order.length ? { expect: e, kind: 'sky', order } : null;
}
// 第七组：树下和草地上开什么花、大花小花是什么颜色、谁在树林里
const HUE = { 红: 'red', 白: 'white', 黄: 'yellow', 蓝: 'blue' }, GP = { 树下: 'shade', 树上: 'crown', 草地上: 'lawn', 树林里: 'woods' }, GW = { 小猫: 'cat', 小狗: 'dog', 小鸟: 'bird' };
export function grove(t) {
  const cs = split(t); let m;
  if (cs.length === 2) {
    let q = cs.map((c) => c.match(/^(树下|草地上)(?:有|开了)([红白黄蓝])花$/)); if (q.every(Boolean) && q[0][1] !== q[1][1]) { const e = {}; q.forEach((x) => { e[GP[x[1]]] = HUE[x[2]]; }); return { expect: { shade: e.shade, lawn: e.lawn }, kind: 'plant', order: q.map((x) => GP[x[1]]) }; }
    q = cs.map((c) => c.match(/^(大|小)花是([红白黄蓝])的$/)); if (q.every(Boolean) && q[0][1] !== q[1][1]) { const e = {}; q.forEach((x) => { e[SZ[x[1]]] = HUE[x[2]]; }); return { expect: { big: e.big, small: e.small }, kind: 'size' }; }
  }
  if (cs.length === 2 && (m = cs.join('，').match(/^(天|草)是[蓝绿]的，(云|花)是([白红])的$/)) && (m[1] === '天') === (m[2] === '云')) return { expect: { sky: m[1] === '天', hue: HUE[m[3]] }, kind: 'hue', plain: true }; // 只给补字题用
  if (cs.length === 1 && (m = cs[0].match(/^(树下|树上|草地上|树林里)有(?:一只(小猫|小狗|小鸟)|(木头))$/))) return { expect: { who: m[3] ? 'log' : GW[m[2]], place: GP[m[1]] }, kind: 'where' };
  return null;
}
// 第八组：把什么给谁、什么是谁的、看见了谁、这个和那个叫什么
export const TO = { 他: 'he', 她: 'she', 它: 'it', 我: 'me' }; const GIFT = { 红花: 'red', 白花: 'white', 黄花: 'yellow', 蓝花: 'blue', 小鱼: 'fish' }, NM = { 小白: 'bai', 小花: 'hua', 小黄: 'huang' }, SEE = { 小猫: 'cat', 小狗: 'dog', 小鸟: 'bird' };
export function post(t) {
  const cs = split(t); let m;
  const q = cs.map((c) => { let x; if ((x = c.match(/^把(红花|白花|黄花|蓝花|小鱼)给([他她它我])$/))) return [x[2], x[1]]; if ((x = c.match(/^(红花|白花|黄花|蓝花|小鱼)是([他她它我])的$/))) return [x[2], x[1]]; return null; });
  if (cs.length && cs.length < 3 && q.every(Boolean)) { const e = { he: 'none', she: 'none', it: 'none', me: 'none' }; for (const [w, g] of q) { if (e[TO[w]] !== 'none' || Object.values(e).includes(GIFT[g])) return null; e[TO[w]] = GIFT[g]; } return { expect: e, kind: 'gift', order: q.map(([w]) => TO[w]) }; }
  if (cs.length === 1 && (m = cs[0].match(/^你看见(?:([他她它])(们)?|(小猫|小狗|小鸟))了吗$/))) return { expect: { who: m[3] ? SEE[m[3]] : TO[m[1]] + (m[2] ? 's' : '') }, kind: 'see', set: m[3] ? 'pet' : m[2] ? 'many' : 'one' };
  if (cs.length === 2) { const n = cs.map((c) => c.match(/^(这|那)(?:个|只)叫(小白|小花|小黄)$/)); if (n.every(Boolean) && n[0][1] !== n[1][1] && n[0][2] !== n[1][2]) { const e = {}; n.forEach((x) => { e[FAR[x[1]]] = NM[x[2]]; }); return { expect: { near: e.near, far: e.far }, kind: 'name' }; } }
  return null;
}
// 第九组：谁跑来了、谁跑进来谁走出去、坐着还是站着、跳到了哪里
const MV = { 走: 'walk', 跑: 'run', 跳: 'jump' }, PS = { 坐: 'sit', 站: 'stand' }, FP = { 门前: 'front', 门后: 'back', 门口: 'step', 树下: 'under' }, FT = { 树上: 'tree', 地上: 'ground', 我手上: 'hand', 我头上: 'head' };
export function field(t) {
  const cs = split(t); let m;
  if (cs.length === 1 && (m = cs[0].match(/^(小猫|小狗|小鸟)[跳飞]到了(树上|地上|我手上|我头上)$/))) return { expect: { who: SEE[m[1]], to: FT[m[2]] }, kind: 'to', fly: /飞/.test(cs[0]) };
  if (cs.length !== 2) return null; const two = (re, f, kind) => { const q = cs.map((c) => c.match(re)); if (!q.every(Boolean) || q[0][1] === q[1][1]) return null; const e = {}; q.forEach((x) => { e[SEE[x[1]]] = f(x); }); return { expect: { dog: e.dog, cat: e.cat }, kind, order: q.map((x) => SEE[x[1]]) }; };
  let r = two(/^(小狗|小猫)([走跑跳])来了$/, (x) => MV[x[2]], 'come') || two(/^(小狗|小猫)([走跑跳])(进来|出去|进门|出门)$/, (x) => MV[x[2]] + '-' + (x[3][0] === '进' ? 'in' : 'out'), 'move'); if (r) return r;
  r = two(/^(小狗|小猫)([坐站])在(门前|门后|门口|树下)$/, (x) => PS[x[2]] + '-' + FP[x[3]], 'place'); if (r) { const p = new Set(Object.values(r.expect).map((x) => x.split('-')[1])), a = [...p].every((x) => x === 'front' || x === 'back'), b = [...p].every((x) => x === 'step' || x === 'under'); if (!a && !b) return null; r.where = a ? ['front', 'back'] : ['step', 'under']; }
  return r;
}
// 第十组：谁过桥谁上船、近处远处是谁、河上和路上有什么、小的过河大的在哪儿看
export const HERDS = { 牛: 'cow', 马: 'horse', 羊: 'sheep' }; const WAY = { 过桥: 'bridge', 上船: 'boat', 上车: 'cart' }, OVER = { 石桥: 'stone', 木桥: 'wood', 小船: 'boat' }, ROAD = { 马车: 'horsecart', 牛车: 'oxcart', 小羊: 'sheep' }, WATCH = { 桥上: 'bridge', 路上: 'road' };
export function river(t) {
  const cs = split(t); let m; if (cs.length !== 2) return null;
  let q = cs.map((c) => c.match(/^小([牛马羊])(过桥|上船|上车)$/)); if (q.every(Boolean) && q[0][1] !== q[1][1] && q[0][2] !== q[1][2]) { const e = { cow: 'stay', horse: 'stay', sheep: 'stay' }; q.forEach((x) => { e[HERDS[x[1]]] = WAY[x[2]]; }); return { expect: e, kind: 'cross', order: q.map((x) => HERDS[x[1]]) }; }
  q = cs.map((c) => c.match(/^([这那])是小([牛马羊])$/)); if (q.every(Boolean) && q[0][1] !== q[1][1] && q[0][2] !== q[1][2]) { const e = {}; q.forEach((x) => { e[FAR[x[1]]] = HERDS[x[2]]; }); return { expect: { near: e.near, far: e.far }, kind: 'bank' }; }
  if ((m = cs.join('，').match(/^小河上有(石桥|木桥|小船)，路上有(马车|牛车|小羊)$/))) return { expect: { river: OVER[m[1]], road: ROAD[m[2]] }, kind: 'view' };
  if ((m = cs.join('，').match(/^小([牛马羊])过河，大([牛马羊])在(桥上|路上)看$/)) && m[1] === m[2]) return { expect: { small: 'ford', big: WATCH[m[3]] }, kind: 'watch', pet: HERDS[m[1]] };
  return null;
}
// 第十一组：谁吃什么谁喝什么、我爱吃哪两样、树上树下有什么
export const EATERS = ['me', 'dad', 'mum', 'cat', 'dog', 'cow', 'horse', 'sheep']; const GUEST = { 我: 'me', 爸爸: 'dad', 妈妈: 'mum', 小猫: 'cat', 小狗: 'dog', 小牛: 'cow', 小马: 'horse', 小羊: 'sheep' }, MEAL = { 喝牛奶: 'milk', 喝奶: 'milk', 喝水: 'water', 吃苹果: 'apple', 吃桃子: 'peach', 吃米饭: 'rice', 吃瓜: 'melon', 吃鱼: 'fish', 吃草: 'grass', 吃蛋: 'egg' }, EATS = { 米饭: 'rice', 苹果: 'apple', 桃子: 'peach', 瓜: 'melon', 蛋: 'egg' }, UP = { 桃子: 'peach', 苹果: 'apple', 小鸟: 'bird' }, DOWN = { 小猫: 'cat', 小狗: 'dog', 小羊: 'sheep' };
const alt = (o) => Object.keys(o).join('|'), MATE = { cow: 'horse', horse: 'cow', sheep: 'horse', cat: 'dog', dog: 'cat', dad: 'mum', mum: 'dad' }, TWIN = { milk: 'water', water: 'milk', apple: 'peach', peach: 'apple', rice: 'melon', melon: 'rice', fish: 'grass', grass: 'fish', egg: 'rice' };
export function shop(t) {
  const cs = split(t); let m; if (cs.length !== 2) return null;
  if ((m = cs.join('，').match(new RegExp(`^我爱吃(${alt(EATS)})，也爱吃(${alt(EATS)})$`)))) { if (m[1] === m[2]) return null; const e = Object.fromEntries(Object.values(EATS).map((k) => [k, 'out'])); e[EATS[m[1]]] = e[EATS[m[2]]] = 'in'; return { expect: e, kind: 'like' }; }
  if ((m = cs.join('，').match(new RegExp(`^树上有(${alt(UP)})，树下有(${alt(DOWN)})$`)))) return { expect: { up: UP[m[1]], down: DOWN[m[2]] }, kind: 'tree' };
  const q = cs.map((c) => c.match(new RegExp(`^(${alt(GUEST)})(也)?(${alt(MEAL)})$`))); if (!q.every(Boolean) || q[0][2] || q[0][1] === q[1][1] || !!q[1][2] !== (MEAL[q[0][3]] === MEAL[q[1][3]])) return null;
  const order = q.map((x) => GUEST[x[1]]), e = Object.fromEntries(EATERS.map((k) => [k, 'none'])); q.forEach((x) => { e[GUEST[x[1]]] = MEAL[x[3]]; }); const extra = [...order].reverse().map((k) => MATE[k]).find((k) => k && !order.includes(k)) || 'cat', guests = EATERS.filter((k) => order.includes(k) || k === extra), food = [...new Set(order.map((k) => e[k]))], both = food.length === 1;
  return { expect: e, kind: 'eat', order, guests, both, dishes: [...new Set([...food, ...food.map((k) => TWIN[k]), 'apple', 'rice'])].slice(0, both ? 3 : 4) };
}
// 第十二组：几只和几只，谁多谁少；白的黄的合起来有几只；门前门后各有几只
const CROWD = { 猫: 'cat', 狗: 'dog', 鸟: 'bird', 羊: 'sheep' }, NN = '([' + TEN.replace('二', '') + '])';
export function feast(t) {
  const s = t.replace(/[^\u4e00-\u9fff，。？！]/g, '').replace(/[。？！]+$/, ''); let m;
  const pack = (groups, ask) => ({ expect: { ...Object.fromEntries(groups.map((g) => [g.key, g.n])), ...(ask ? { ask: ask.to } : {}) }, kind: 'tally', groups, ask });
  if ((m = s.match(new RegExp(`^${NN}只([猫狗鸟羊])，${NN}只([猫狗鸟羊])。谁([多少])$`)))) { const a = NUM[m[1]], b = NUM[m[3]]; if (m[2] === m[4] || a === b) return null; const g = [{ key: CROWD[m[2]], kind: CROWD[m[2]], n: a }, { key: CROWD[m[4]], kind: CROWD[m[4]], n: b }]; return pack(g, { how: m[5] === '多' ? 'more' : 'less', to: g[(a > b) === (m[5] === '多') ? 0 : 1].key }); }
  if ((m = s.match(new RegExp(`^${NN}只小([猫狗鸟羊])，${NN}只小([猫狗鸟羊])，小([猫狗鸟羊])([多少])$`)))) { const a = NUM[m[1]], b = NUM[m[3]]; if (m[2] === m[4] || a === b || m[5] !== ((a > b) === (m[6] === '多') ? m[2] : m[4])) return null; return pack([{ key: CROWD[m[2]], kind: CROWD[m[2]], n: a }, { key: CROWD[m[4]], kind: CROWD[m[4]], n: b }]); }
  if ((m = s.match(new RegExp(`^${NN}只([白黄])鸟，${NN}只([白黄])鸟。有几只鸟$`)))) { const a = NUM[m[1]], b = NUM[m[3]]; if (m[2] === m[4] || a + b > 10) return null; const h = (c) => c === '白' ? 'white' : 'yellow'; return pack([{ key: h(m[2]), kind: h(m[2]), n: a }, { key: h(m[4]), kind: h(m[4]), n: b }], { how: 'sum', to: a + b }); }
  if ((m = s.match(new RegExp(`^门([里外前后])有${NN}只([猫狗鸟羊])，门([里外前后])有${NN}只([猫狗鸟羊])$`)))) { if (!/^(外里|里外|前后|后前)$/.test(m[1] + m[4]) || m[3] === m[6]) return null; const g = [[m[1], m[3], m[2]], [m[4], m[6], m[5]]].map(([w, k, n]) => ({ key: '外前'.includes(w) ? 'out' : 'in', kind: CROWD[k], n: NUM[n] })).sort((x, y) => (x.key === 'in') - (y.key === 'in')); return { ...pack(g), kind: 'place' }; }
  return null;
}
// 第十三组：照订单种花园、按量词和颜色挑东西、这一样给谁那一样给谁、大石头上和大树下是谁
const CNT = { 一: 1, 两: 2, 三: 3, 四: 4, 五: 5 }, CROP = { 片草地: 'lawn', 棵树: 'tree', 朵花: 'flower', 块石头: 'rock' }, UNITS4 = { 本: 'book', 支: 'pen', 张: 'paper', 块: 'brick' }, UHUE = { 红: 'red', 白: 'white' }, GIVEN = { 本: 'book', 支: 'pen', 张: 'picture', 双: 'shoes', 条鱼: 'fish', 块瓜: 'melon', 朵花: 'bloom' }, TAKES = { 爸爸: 'dad', 妈妈: 'mum', 小猫: 'cat', 小狗: 'dog' }, MARKS = { 块大石头上: 'big', 块小石头上: 'small', 棵大树下: 'tree' }, LIVES = { 小鸟: 'bird', 小猫: 'cat', 小狗: 'dog' };
export function yard(t) {
  const cs = split(t); let m;
  const o = cs.map((c) => c.match(new RegExp(`^([${Object.keys(CNT).join('')}])(${alt(CROP)})$`))); if (cs.length > 1 && o.every(Boolean)) { const e = { lawn: 0, tree: 0, flower: 0, rock: 0 }; for (const x of o) { if (e[CROP[x[2]]]) return null; e[CROP[x[2]]] = CNT[x[1]]; } return { expect: e, kind: 'order' }; }
  if ((m = cs.join('，').match(/^给我一([本支张块])([红白])的，一([本支张块])([红白])的$/))) { const a = UNITS4[m[1]], b = UNITS4[m[3]]; if (a === b) return null; const all = Object.values(UNITS4), show = [a, b, all.filter((x) => x !== a && x !== b)[(all.indexOf(a) + all.indexOf(b)) % 2]].sort(), e = Object.fromEntries(show.flatMap((k) => [[k + '-red', 'out'], [k + '-white', 'out']])); e[`${a}-${UHUE[m[2]]}`] = e[`${b}-${UHUE[m[4]]}`] = 'in'; return { expect: e, kind: 'pick' }; }
  if (cs.length === 2) { const q = cs.map((c, i) => c.match(new RegExp(`^${i ? '那' : '这'}(${alt(GIVEN)})给(${alt(TAKES)})$`))); if (q.every(Boolean)) { if (q[0][1] === q[1][1] || q[0][2] === q[1][2]) return null; const e = { dad: 'none', mum: 'none', cat: 'none', dog: 'none' }; q.forEach((x) => { e[TAKES[x[2]]] = GIVEN[x[1]]; }); return { expect: e, kind: 'give', order: q.map((x) => TAKES[x[2]]) }; } }
  const w = cs.map((c) => c.match(new RegExp(`^那(${alt(MARKS)})有一只(${alt(LIVES)})$`))); if (cs.length < 3 && w.every(Boolean)) { const e = { big: 'none', small: 'none', tree: 'none' }; for (const x of w) { if (e[MARKS[x[1]]] !== 'none' || Object.values(e).includes(LIVES[x[2]])) return null; e[MARKS[x[1]]] = LIVES[x[2]]; } return { expect: e, kind: 'where', n: cs.length }; }
  return null;
}
// 第十四组：谁的尾巴长、谁吃什么、谁到哪里去
const SCALES = { 白: 'white', 青: 'green', 红: 'red', 黄: 'yellow' }, WILD = { 小鸡: 'chick', 小鸭: 'duck', 小兔: 'rabbit', 青蛙: 'frog' }, MEALS14 = { 虫: 'bug', 草: 'grass', 鱼: 'fish' }, GOES = { 下河: 'river', 上桥: 'bridge', 上山: 'hill', 回家: 'home' }; export const WILDS = Object.values(WILD);
export function pond(t) {
  const cs = split(t); let m; if (cs.length !== 2) return null;
  const d = cs.map((c) => c.match(/^([白青红黄])龙的尾巴(也?)(不?)长$/)); if (d.every(Boolean)) { if (d[0][1] === d[1][1] || d[0][2] || !!d[1][2] !== (d[0][3] === d[1][3])) return null; const who = d.map((x) => SCALES[x[1]]); return { expect: Object.fromEntries(d.map((x) => [SCALES[x[1]], x[3] ? 'short' : 'long'])), kind: 'tail', who }; }
  const f = cs.map((c) => c.match(new RegExp(`^(${alt(WILD)})(也?)吃([虫草鱼])$`))); if (f.every(Boolean)) { if (f[0][1] === f[1][1] || f[0][2] || !!f[1][2] !== (f[0][3] === f[1][3])) return null; const e = Object.fromEntries(WILDS.map((k) => [k, 'none'])); f.forEach((x) => { e[WILD[x[1]]] = MEALS14[x[3]]; }); const order = f.map((x) => WILD[x[1]]), extra = { chick: 'rabbit', rabbit: 'duck', duck: 'chick', frog: 'rabbit' }, g = extra[order[0]] !== order[1] ? extra[order[0]] : WILDS.find((k) => !order.includes(k)); return { expect: e, kind: 'eat', order, guests: WILDS.filter((k) => order.includes(k) || k === g), both: f[0][3] === f[1][3] }; }
  const g = cs.map((c) => c.match(new RegExp(`^(${alt(WILD)})(${alt(GOES)})$`))); if (g.every(Boolean)) { if (g[0][1] === g[1][1] || g[0][2] === g[1][2]) return null; const e = Object.fromEntries(WILDS.map((k) => [k, 'stay'])); g.forEach((x) => { e[WILD[x[1]]] = GOES[x[2]]; }); return { expect: e, kind: 'go', order: g.map((x) => WILD[x[1]]) }; }
  return null;
}
// 第十五组：往哪边走、站在哪儿、谁在中间、大树前面和大石头旁边、左右各几位、三条路走哪一条
const WAYS = { 左: 'left', 右: 'right' }, STANDS = { 两棵树中间: 'mid', 大石头旁边: 'stone' }, SEATS = { 左边: 'left', 中间: 'mid', 右边: 'right' }, ROWER = { 小兔: 'rabbit', 小鸭: 'duck', 小鸡: 'chick', 小龙: 'dragon' }, ROUNDS = { 大树前面: 'tree-front', 大树后面: 'tree-back', 大石头上面: 'stone-top', 大石头旁边: 'stone-side' }, HIDER = { 小猫: 'cat', 小狗: 'dog', 小鸟: 'bird', 小兔: 'rabbit' };
export function way(t) {
  const cs = split(t), s = cs.join('，'); let m;
  if ((m = s.match(new RegExp(`^往([左右])走，站在(${alt(STANDS)})$`)))) return { expect: { way: WAYS[m[1]], at: STANDS[m[2]] }, kind: 'go' };
  if ((m = s.match(new RegExp(`^前方有三条路，走(${alt(SEATS)})那条$`)))) return { expect: { path: SEATS[m[1]] }, kind: 'path' };
  if ((m = s.match(/^左边有([一两三四五])位大人，右边有([一两三四五])位大人$/))) return m[1] === m[2] ? null : { expect: { left: CNT[m[1]], right: CNT[m[2]] }, kind: 'crowd' };
  const r = cs.map((c) => c.match(new RegExp(`^(${alt(ROWER)})在(${alt(SEATS)})$`))); if (cs.length > 1 && cs.length < 4 && r.every(Boolean)) { const e = { left: 'none', mid: 'none', right: 'none' }; for (const x of r) { if (e[SEATS[x[2]]] !== 'none' || Object.values(e).includes(ROWER[x[1]])) return null; e[SEATS[x[2]]] = ROWER[x[1]]; } return { expect: e, kind: 'row', n: cs.length }; }
  const a = cs.map((c) => c.match(new RegExp(`^(${alt(HIDER)})在(${alt(ROUNDS)})$`))); if (cs.length === 2 && a.every(Boolean)) { const e = Object.fromEntries(Object.values(ROUNDS).map((k) => [k, 'none'])); for (const x of a) { if (e[ROUNDS[x[2]]] !== 'none' || Object.values(e).includes(HIDER[x[1]])) return null; e[ROUNDS[x[2]]] = HIDER[x[1]]; } return { expect: e, kind: 'around' }; }
  return null;
}
// 第十六组：拿起什么放在哪里、再把什么拿走、站起来再跳一下、谁拉车谁推车、谁又找到了谁
const LOADS = { 木头: 'wood', 石头: 'stone', 苹果: 'apple', 桃子: 'peach' }, DROPS = { 桥上: 'on', 桥下: 'under', 树下: 'tree' }, MATES = { 小猫: 'cat', 小狗: 'dog', 小兔: 'rabbit', 小鸭: 'duck' }, MOVES3 = { 站起来: 'stand', 跳一下: 'jump', 坐下来: 'sit' }, HAULERS = { 小羊: 'sheep', 小马: 'horse', 小牛: 'cow', 小龙: 'dragon' }, SEEKERS = { ...MATES, 我: 'me' };
export function mend(t) {
  const x = t.replace(/[^\u4e00-\u9fff，。]/g, ''), cs = split(t), s = cs.join('，'); let m;
  if (/^拿起/.test(x)) { const e = { on: 'none', under: 'none', tree: 'none' }, start = []; for (const c of cs) { if ((m = c.match(new RegExp(`^(再?)拿起(${alt(LOADS)})$`)))) { if (e.hand || !!m[1] !== (c !== cs[0])) return null; e.hand = LOADS[m[2]]; } else if ((m = c.match(new RegExp(`^放在(${alt(DROPS)})$`)))) { const k = DROPS[m[1]]; if (!e.hand || e[k] !== 'none' || Object.values(e).filter((v) => v === e.hand).length > 1) return null; e[k] = e.hand; delete e.hand; } else if ((m = c.match(new RegExp(`^再把(${alt(LOADS)})拿走$`)))) { const k = LOADS[m[1]]; if (e.hand || c !== cs.at(-1) || e.on !== 'none' || Object.values(e).includes(k)) return null; start.push({ id: k, at: 'on' }); } else return null; } if (e.hand) return null; return { expect: e, kind: 'lay', start }; }
  const two = cs.map((c) => c.match(new RegExp(`^把(${alt(LOADS)})放在(${alt(DROPS)})$`))); if (cs.length === 2 && two.every(Boolean)) { if (two[0][1] === two[1][1] || two[0][2] === two[1][2]) return null; const e = { on: 'none', under: 'none', tree: 'none' }; two.forEach((x) => { e[DROPS[x[2]]] = LOADS[x[1]]; }); return { expect: e, kind: 'lay', start: [] }; }
  if ((m = s.match(new RegExp(`^(${alt(MATES)})(${alt(MOVES3)})，再(${alt(MOVES3)})$`)))) return m[2] === m[3] ? null : { expect: { who: MATES[m[1]], first: MOVES3[m[2]], then: MOVES3[m[3]] }, kind: 'steps' };
  if ((m = s.match(new RegExp(`^(我|${alt(HAULERS)})拉住小车，(${alt(HAULERS)})推不动了$`)))) return m[1] === m[2] ? null : { expect: { pull: { ...HAULERS, 我: 'me' }[m[1]], push: HAULERS[m[2]], go: 'no' }, kind: 'haul' };
  if ((m = s.match(new RegExp(`^(${alt(HAULERS)})在[前后]面([推拉])，(${alt(HAULERS)})在[前后]面([推拉])，小车(又?动|不动)了$`)))) return m[1] === m[3] || m[2] === m[4] ? null : { expect: { pull: HAULERS[m[2] === '拉' ? m[1] : m[3]], push: HAULERS[m[2] === '推' ? m[1] : m[3]], go: m[5] === '不动' ? 'no' : 'yes' }, kind: 'haul' };
  if ((m = s.match(new RegExp(`^(${alt(MATES)})又?找到(${alt(SEEKERS)})了$`)))) return m[1] === m[2] ? null : { expect: { who: MATES[m[1]], whom: SEEKERS[m[2]] }, kind: 'found' };
  return null;
}
// 第十七组：在纸上画还是写、画好了放到哪里；同学们在做什么、我在做什么；书包里有几本书几支笔
const DRAWN = { 一条鱼: 'fish', 一朵花: 'flower', 一只鸟: 'bird', 一棵树: 'tree' }, WROTE = { 鱼: 'fish', 花: 'flower', 鸟: 'bird', 山: 'hill' }, PUTS = { 放进书包: 'bag', 放在书下面: 'under', 给妈妈: 'mum', 给爸爸: 'dad' }, WORKS = { 读书: 'read', 写字: 'write', 画画: 'paint' };
export function desk(t) {
  const s = split(t).join('，').replace(/[“”]/g, ''); let m;
  if ((m = s.match(new RegExp(`^在纸上画(${alt(DRAWN)})，把画(${alt(PUTS)})$`)))) return { expect: { make: 'draw-' + DRAWN[m[1]], to: PUTS[m[2]] }, kind: 'draw' };
  if ((m = s.match(new RegExp(`^在纸上写一个(${alt(WROTE)})字，把纸(${alt(PUTS)})$`)))) return { expect: { make: 'write-' + WROTE[m[1]], to: PUTS[m[2]] }, kind: 'draw' };
  if ((m = s.match(new RegExp(`^同学们在(${alt(WORKS)})，我(在|拿起笔)(${alt(WORKS)})$`)))) return m[1] === m[3] || m[2] === '拿起笔' && m[3] === '读书' ? null : { expect: { class: WORKS[m[1]], me: WORKS[m[3]] }, kind: 'class' };
  if ((m = s.match(/^书包里有([一两三四五])本书，([一两三四五])支笔$/))) return m[1] === m[2] ? null : { expect: { book: CNT[m[1]], pen: CNT[m[2]] }, kind: 'bag' };
  return null;
}
// 第十八组：哪一只可以进来、哪一本可以拿走；谁怎么去；谁问谁答谁在听
const TINT = { 白: 'white', 蓝: 'blue', 黄: 'yellow', 红: 'red' }, GOERS = { 小兔: 'rabbit', 小鸡: 'chick', 小鸭: 'duck', 小龙: 'dragon' }, RIDES = { 坐船去: 'boat', 坐车去: 'car', 飞过去: 'fly', 走路去: 'walk' }, TALKS = { 问: 'ask', 答: 'answer', 听: 'hear' }, TALKER = { 小猫: 'cat', 小狗: 'dog', 小鸟: 'bird', 小兔: 'rabbit' };
export const TINTS = Object.values(TINT);
export function gate(t) {
  const s = t.replace(/[^\u4e00-\u9fff]/g, ''); let m;
  if ((m = s.match(/^门问哪(只鸟|本书)(不?)可以(进来|拿走)我说([白蓝黄红])的$/))) { const kind = m[1] === '只鸟' ? 'bird' : 'book'; if ((m[3] === '进来') !== (kind === 'bird')) return null; const c = TINT[m[4]], show = [...TINTS.filter((k) => k !== c).slice(0, 2), c].sort(), e = Object.fromEntries(show.map((k) => [k, (k === c) !== !!m[2] ? 'in' : 'out'])); return { expect: e, kind: 'let', of: kind, not: !!m[2] }; }
  if ((m = s.match(new RegExp(`^(${alt(GOERS)})怎么去(${alt(RIDES)})$`)))) return { expect: { who: GOERS[m[1]], by: RIDES[m[2]] }, kind: 'how' };
  const q = split(t).map((c) => c.match(new RegExp(`^(${alt(TALKER)})([问答听])$`))); if (q.length > 1 && q.length < 4 && q.every(Boolean)) { const e = { ask: 'none', answer: 'none', hear: 'none' }; for (const x of q) { if (e[TALKS[x[2]]] !== 'none' || Object.values(e).includes(TALKER[x[1]])) return null; e[TALKS[x[2]]] = TALKER[x[1]]; } return { expect: e, kind: 'talk', n: q.length }; }
  return null;
}
export const LANG = { door, rooms, lake, town, home, hill, grove, post, field, river, shop, feast, yard, pond, way, mend, desk, gate };

// 只要换掉这个字，答案就会变，而且变出来的答案也在可选项里：这个字才算“决定了答案”
const FAM = [['开', '关'], ['我', '你'], ['门', '灯'], ['大', '小'], ['来', '去'], ['上', '下'], ['里', '外', '口'], ['口', '上'], ['上', '里'], ['上', '外'], ['猫', '狗', '灯'], ['鸟', '鱼', '猫', '狗'], ['一', '二', '三'], ['不', ''], ['飞', '停'], ['这', '那'], ['头', '手'], ['眼', '耳'], ['爸', '妈'], ['人', '家'], ['日', '月', '云'], ['云', '雨', '花'], ['天', '山'], ['红', '白', '黄', '蓝'], ['他', '她', '它', '我'], ['走', '跑', '跳'], ['坐', '站'], ['进', '出'], ['前', '后'], ['口', '下'], ['林', '下'], ['牛', '马', '羊'], ['石', '木'], ['桥', '路'], ['多', '少'], ['四', '五', '六', '七'], ['三', '五', '七'], ['七', '八', '九', '十'], ['一', '两', '三', '四', '五'], ['本', '支', '张', '块', '双'], ['左', '右', '中'], ['虫', '草', '鱼'], ['白', '青', '红', '黄'], ['鸡', '鸭', '兔'], ['画', '写'], ['书', '笔'], ['问', '答', '听'], ['推', '拉'], ['猫', '狗', '兔', '鸭'], ['羊', '马', '牛', '龙'], ['鱼', '花', '鸟', '山']], WORDS = [['树林里', '树下', '林'], ['草地上', '树下', '草'], ['草地上', '树上', '地'], ['树下', '草地上', '树'], ['树上', '草地上', '树'], ['一只小猫', '木头', '猫'], ['木头', '一只小猫', '木'], ...['他', '她', '它'].flatMap((x) => [[x + '们', x, '们']]), ['小白', '小花', '白'], ['小花', '小白', '花'], ['小黄', '小白', '黄'], ['小白', '小黄', '白'], ['小花', '小黄', '花'], ['小黄', '小花', '黄'], ['小鱼', '红花', '鱼'], ['进来', '出去', '进'], ['出去', '进来', '出'], ['进门', '出门', '进'], ['出门', '进门', '出'], ['我手上', '树上', '手'], ['我头上', '树上', '头'], ['树上', '地上', '树'], ['树上', '我手上', '树'], ['地上', '树上', '地'], ['门口', '树下', '门'], ['树下', '门口', '树'], ['大大', '小小', '大'], ['小小', '大大', '小'], ['水上', '门里', '水'], ['水上', '门外', '水'], ['灯下', '门里', '下'], ['灯下', '门外', '下'], ['火花', '花', '火'], ['小猫', '小狗', '猫'], ['小狗', '小猫', '狗'], ['爸爸', '妈妈', '爸'], ['妈妈', '爸爸', '妈'], ['我', '爸爸', '我'], ['我', '妈妈', '我'], ['爸爸', '我', '爸'], ['妈妈', '我', '妈'], ['星星', '云', '星'], ['星星', '月', '星'], ['云', '星星', '云'], ['飞上了天', '飞上了山', '天'], ['有人', '爸爸', '人'], ['有人', '妈妈', '人'], ['大人', '爸爸', '人'], ['大家', '大人', '家'], ['小狗', '爸爸', '狗'], ['小狗', '妈妈', '狗'], ['喝牛奶', '喝水', '奶'], ['喝水', '喝牛奶', '水'], ['喝水', '吃草', '喝'], ['吃草', '喝水', '吃'], ['吃鱼', '喝奶', '吃'], ['喝奶', '吃鱼', '喝'], ['喝牛奶', '吃桃子', '喝'], ['吃桃子', '喝牛奶', '吃'], ['吃苹果', '喝水', '吃'], ['喝牛奶', '吃苹果', '喝'], ['苹果', '桃子', '苹'], ['桃子', '苹果', '桃'], ['米饭', '瓜', '饭'], ['米饭', '蛋', '饭'], ['瓜', '米饭', '瓜'], ['蛋', '米饭', '蛋'], ['蛋', '瓜', '蛋'], ['瓜', '蛋', '瓜'], ['过桥', '上船', '过'], ['上船', '过桥', '船'], ['上船', '上车', '船'], ['上车', '上船', '车'], ['过桥', '上船', '桥'], ['石桥', '小船', '桥'], ['木桥', '小船', '桥'], ['小船', '石桥', '船'], ['马车', '小羊', '车'], ['牛车', '小羊', '车'], ['小羊', '马车', '羊'], ...['妈妈', '爸爸', '你', '我', '月', '日', '云', '星星'].map((x) => ['和' + x, '', '和']),
  ...[['棵树', '块石头', '棵树'], ['朵花', '块石头', '朵花'], ['块石头', '朵花', '块石'], ['块石头', '棵树', '块石'], ['片草地', '块石头', '片草'], ['条鱼', '块瓜', '条鱼'], ['块瓜', '条鱼', '块瓜'], ['朵花', '本', '朵花'], ['块大石头上', '棵大树下', '块石'], ['棵大树下', '块大石头上', '棵树'], ['块小石头上', '棵大树下', '块石'], ['青蛙', '小兔', '青蛙'], ['青蛙', '小鸡', '青蛙'], ['下河', '回家', '河'], ['上桥', '上山', '桥'], ['上山', '上桥', '山'], ['回家', '上桥', '家'], ['回家', '上山', '家'], ['左边', '中间', '左边'], ['右边', '中间', '右边'], ['中间', '左边', '中间'], ['中间', '右边', '中间'], ['大石头旁边', '两棵树中间', '旁边石'], ['两棵树中间', '大石头旁边', '中间'], ['上面', '旁边', '面'], ['旁边', '上面', '旁边'], ['大树前面', '大石头旁边', '树'], ['大树后面', '大石头上面', '树'], ['大石头上面', '大树前面', '石'], ['大石头旁边', '大树后面', '石']].flatMap(([w, x, cs]) => [...cs].map((c) => [w, x, c])),
  // 第十六到第十八组：字认错了，会错成哪一样
  ...[['放在', '拿在', '放'], ['桥上', '树下', '桥上'], ['桥下', '桥上', '下'], ['桥下', '树下', '桥'], ['树下', '桥下', '树'], ['木头', '石头', '木'], ['石头', '木头', '石'], ['苹果', '桃子', '苹果'], ['桃子', '苹果', '桃'], ['苹果', '石头', '苹'], ['桃子', '木头', '桃'], ['站起来', '坐下来', '站起'], ['坐下来', '站起来', '坐下'], ['跳一下', '坐下来', '跳'], ['跳一下', '站起来', '跳'], ['站起来', '跳一下', '起'], ['坐下来', '跳一下', '坐'], ['小车动了', '小车不动了', '动'], ['小车又动了', '小车不动了', '动'], ['我拉住', '小羊拉住', '我'], ['到我', '到小猫', '我'], ['到我', '到小狗', '我'], ['放进书包', '放在书下面', '进包'], ['放在书下面', '放进书包', '书下'], ['给妈妈', '给爸爸', '妈'], ['给爸爸', '给妈妈', '爸'], ['给妈妈', '放进书包', '给'], ['给爸爸', '放在书下面', '给'], ['放进书包', '给妈妈', '放书'], ['放在书下面', '给爸爸', '放'], ['一条鱼', '一朵花', '鱼'], ['一朵花', '一只鸟', '花'], ['一只鸟', '一条鱼', '鸟'], ['一棵树', '一朵花', '树'], ['读书', '写字', '读书'], ['读书', '画画', '读'], ['写字', '画画', '写字'], ['写字', '读书', '写'], ['画画', '写字', '画'], ['画画', '读书', '画'], ['不可以', '可以', '不可'], ['可以', '不可以', '可以'], ['坐船去', '坐车去', '船'], ['坐车去', '坐船去', '车'], ['飞过去', '走路去', '飞'], ['走路去', '飞过去', '走路'], ['坐船去', '飞过去', '坐'], ['坐车去', '走路去', '坐']].flatMap(([w, x, cs]) => [...cs].map((c) => [w, x, c]))];
export const swaps = (c) => [...new Set(FAM.filter((f) => f.includes(c)).flat())].filter((x) => x !== c && x !== '');
const same = (a, b) => { const k = Object.keys(a), q = Object.keys(b); return k.length === q.length && k.every((x) => a[x] === b[x]); };
const inUI = (e, slots) => Object.keys(e).length === slots.length && slots.every((s) => s.key in e && s.opts.includes(e[s.key]));
export function variants(scene, text, slots) { // 每个字能换成什么，换完的答案是什么
  const base = LANG[scene](text); if (!base) return []; const cs = [...text], out = [], put = (t, ch, alt, i) => { const r = LANG[scene](t); if (r && !same(r.expect, base.expect) && inUI(r.expect, slots)) out.push({ i, ch, alt, expect: r.expect, text: t }); };
  cs.forEach((c, i) => { for (const a of [...swaps(c), ...(c === '不' ? [''] : [])]) put([...cs.slice(0, i), a, ...cs.slice(i + 1)].join(''), c, a, i); });
  for (const [w, x, c] of WORDS) for (let i = text.indexOf(w); i >= 0; i = text.indexOf(w, i + 1)) put(text.slice(0, i) + x + text.slice(i + w.length), c, x[0], i);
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
