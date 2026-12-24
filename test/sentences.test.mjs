// 孩子会读到的每一句都要像平常说的话：把说不通的句式列在这里，句库、关卡、补字、自由创作和留给别人的纸条都查一遍
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { LEVELS, LAST } from '../site/js/levels/index.js';
import { TPL, slotsOf, textOf, encode, decode } from '../site/js/share.js';
import { LANG, deciders } from '../site/js/lang.js';
import { ORDER } from '../site/js/course.js';

const ODD = [
  /天上有[日月](?!月)/, /[有和][日月](?!月)(?![日月])/, // 天上有日、也有月：日和月连着说“日月”
  /有[大小]灯/, // 门口有大灯
  /云飞/, /花飞[上下]了山/, // 云飞上了天、花飞下了山
  /飞去了?(?![\u4e00-\u9fff])/, // 小鸟飞去了
  /^[一二三]只.{0,2}[猫狗鸟]在..(。|$)/, // 三只鸟在门外：要说“门外有三只鸟”
  /二大|大二/, // 要说“两”
  /大家在家|在门里说/, /我和你回家了|你和我回家了|小狗和(我|你|爸爸|妈妈)/, // 长街
  /眼[大小]|耳[大小]/, /[猫狗]的手在/, // 小镇
  /天是[^蓝]/, /云是[^白]/, /草是[^绿]/, /绿花|绿鸟/, // 树林和草地上的颜色
  /[他她它]们.{0,2}一个|[他她它]是[他她它]/, /把.{1,3}给[红白黄蓝]/, // 邮局
  /小鸟[走跑坐]|[猫狗]飞/, /[走跑跳]在/, /[坐站][来去]|[坐站][进出]/, // 运动场
  /[过上].*[过上].*小[牛马羊]在/, /只小?[牛马](?!车)/, /石船|木船/, // 过河：牛论头、马论匹
  /吃[水奶]|喝(?![水奶]|牛奶)|苹(?!果)|桃(?!子)|米(?!饭)/, /小[猫狗].?吃草|小[牛马羊].?吃鱼/, /吃奶/, // 点心铺
  /[一二三四五六七八九十]只[白黄]鸟和/, /二只/, // 数一数
];
const combos = (slots) => slots.reduce((o, s) => o.flatMap((v) => (Array.isArray(s) ? s : [s]).map((x) => [...v, x])), [[]]);
const same = (t) => { // 两半说的是同一件事，平常会说“也”或者“都”
  let m = t.match(/^(.+)在([门树].)，(.+)在([门树].)。$/); if (m) return m[2] === m[4];
  m = t.match(/^山[上下]有(.)，山[上下]有(.)。$/); if (m) return m[1] === m[2];
  m = t.match(/^[这那]只.是(.)的。[这那]只.是(.)的。$/); if (m) return m[1] === m[2];
  m = t.match(/^.门上有(.)口子，.门上有(.)口子。$/); if (m) return m[1] === m[2];
  m = t.match(/^(树下|草地上|树林里)有(.+)，(树下|草地上|树林里)有(.+)。$/); if (m) return m[1] === m[3] || m[2] === m[4];
  m = t.match(/^把(.+)给(.)，把(.+)给(.)。$/); if (m) return m[1] === m[3] || m[2] === m[4];
  m = t.match(/^(?:小[猫狗鸟牛马羊]|.花|[这那]个|我|爸爸|妈妈)([叫是坐站走跑跳过上吃喝].+)，(?:小[猫狗鸟牛马羊]|.花|[这那]个|我|爸爸|妈妈)([叫是坐站走跑跳过上吃喝].+)。$/); if (m) return m[1] === m[2];
  m = t.match(/^[我你][来去](.{2,3})，[我你][来去](.{2,3})。$/); return !!m && (m[1] === m[2] || m[1].slice(1) === m[2].slice(1));
};
const shown = (L) => {
  const o = [...L.pool()], add = (...a) => o.push(...a.filter((x) => typeof x === 'string'));
  for (const [c, l] of Object.entries(L.gaps || {})) l.forEach(([t]) => add(t.replace('□', c)));
  for (const b of [...L.beats, L.free]) {
    add(b.text, b.fall, ...(b.any || []), ...(b.texts || []), ...(b.spare || []), ...(b.words || []), ...(b.says || []), ...(b.asks || []).map((q) => q.w));
    if (b.t === 'gap') b.list.forEach(([t, c]) => add(t.replace('□', c)));
    if (b.t === 'make') combos(b.slots).filter((v) => !b.differ || new Set(b.differ.map((i) => v[i])).size === b.differ.length).forEach((v) => add(v.join('') + b.end));
    if (b.t === 'send') b.tpl.forEach((x) => combos(slotsOf(x).map((s) => s.map((_, i) => i))).filter((v) => !TPL[x].ok || TPL[x].ok(v)).forEach((v) => add(textOf(x, v))));
  }
  return [...new Set(o)];
};

test('十二组里没有说不通的句子', () => {
  for (const L of Object.values(LEVELS)) assert.deepEqual(shown(L).filter((t) => same(t) || ODD.some((r) => r.test(t))), [], L.title);
});

test('换过的纸条能留给别人，以前写的短码也还打得开', () => {
  for (const [t, v] of [['U', [0, 1]], ['Q', [0, 1, 1, 0]], ['R', [0, 1, 0]], ['S', [1, 1]], ['T', [0, 2]], ['D', [0, 0]], ['H', [0, 0, 0, 0]], ['J', [0, 0]], ['M', [1, 1]], ['N', [0, 1]], ['V', [0, 1]], ['W', [0, 1]], ['X', [0, 1]], ['Y', [0, 1]], ['2', [0, 0, 1, 1]], ['3', [0, 0, 1, 1]], ['4', [0, 0, 1, 1]], ['5', [0, 0]], ['6', [0, 1]], ['7', [0, 1]], ['8', [0, 0, 0]], ['9', [0, 1]]]) {
    const got = decode(encode(t, v)); assert.equal(got.text, textOf(t, v)); assert.ok(LANG[LEVELS[TPL[t].unit].lang](got.text), got.text);
  }
  assert.ok(decode(encode('Q', [0, 0, 0, 0])).err);
});

test('“三月一日”读得出月和日，读反了答案就不一样', () => {
  const L = LEVELS[6], known = new Set(ORDER.slice(0, 60)), ui = L.ui('三月一日。', known);
  assert.deepEqual(LANG.hill('三月一日。').expect, { month: 3, day: 1 });
  for (const c of '日月') assert.ok(deciders('hill', '三月一日。', ui.slots).includes(c));
});

const load = async (kind, groups) => Object.assign({}, ...(await Promise.all(groups.map((i) => import(`../site/data/${kind}${i}.js`)))).map((m) => m.default));
const upTo = (u) => Array.from({ length: u + 1 }, (_, i) => i);

test('会读到的句子、能点的词，每一段都有录音', async () => {
  for (const L of Object.values(LEVELS)) {
    const voice = await load('voice', upTo(L.unit)), picks = [...L.beats, L.free].flatMap((b) => (b.t === 'send' ? b.tpl.flatMap((x) => slotsOf(x).flat()) : b.t === 'make' ? b.slots.filter(Array.isArray).flat() : b.t === 'phone' ? b.lines.flat() : []));
    const parts = [...shown(L), ...picks].flatMap((t) => t.match(/[\u4e00-\u9fff]+/g));
    assert.deepEqual([...new Set(parts)].filter((t) => !voice[t]), [], L.title);
  }
  const all = await load('voice', upTo(LAST)); // 别人寄来的旧纸条也要念得出来
  const orders = readFileSync(new URL('../site/js/games11.js', import.meta.url), 'utf8').match(/ORDERS = (.*?)\]\]/)[1].match(/'[\u4e00-\u9fff]{2,}'/g).map((w) => w.slice(1, -1)); // 点心铺客人条子上的词，点对了要整个念出来
  assert.ok(orders.length >= 4); assert.deepEqual(orders.filter((w) => !all[w]), []);
  for (const t in TPL) for (const s of slotsOf(t).flat()) assert.ok(all[s], `${t} ${s}`);
});

test('写在代码里的旁白和提醒，每一句都有录音', async () => {
  const dir = new URL('../site/js/', import.meta.url), told = {}; const said = (f) => told[f.match(/^games(1\d)\.js$/)?.[1] || 0]; // 第十组以后，玩法里的句子放在那一组自己的包里
  for (const i of [0, ...Object.keys(LEVELS).filter((u) => u > 9)]) told[i] = await load('narr', i > 0 ? [0, +i] : [0]);
  const lines = readdirSync(dir).filter((f) => /\.js$/.test(f) && f !== 'three.js').flatMap((f) => [...readFileSync(new URL(f, dir), 'utf8').matchAll(/(?:tell|remind|narrate)\(([^;]*?)\)/g)].flatMap((m) => [...m[1].matchAll(/'([^'\n]*[\u4e00-\u9fff][^'\n]*)'/g)].map((q) => [f, q[1]]))).filter(([, t]) => t.length > 1);
  assert.ok(lines.some(([f]) => f === 'flight.js') && lines.length > 40);
  assert.deepEqual(lines.filter(([f, t]) => !said(f)[t]), []);
  // 玩法代码里每一个完整的句子，不管怎么写进去的
  const full = readdirSync(dir).filter((f) => /^(games?\d*|flight|start)\.js$/.test(f)).flatMap((f) => [...readFileSync(new URL(f, dir), 'utf8').replace(/(^|[;}\s])\/\/ .*$/gm, '$1').matchAll(/'([^'\n]*[\u4e00-\u9fff][^'\n]*[。？！”])'/g)].map((m) => [f, m[1]])).filter(([, t]) => !t.includes('□'));
  assert.ok(full.length > 60);
  assert.deepEqual(full.filter(([f, t]) => !said(f)[t]), []);
  // 关卡里每一步写着的整句，不管叫 say、then 还是别的名字，都会念出来；text 是纸条，照字词念
  for (const L of Object.values(LEVELS)) {
    const own = await load('narr', [0, L.unit]);
    assert.deepEqual(L.beats.flatMap((b) => Object.entries(b).filter(([k, t]) => k !== 'text' && typeof t === 'string' && /[。？！”]$/.test(t) && !own[t]).map(([k, t]) => [b.id, k, t])), [], L.title);
  }
  for (const L of Object.values(LEVELS)) {
    const own = await load('narr', [0, L.unit]), src = readFileSync(new URL(`levels/u${String(L.unit).padStart(2, '0')}.js`, dir), 'utf8');
    assert.deepEqual([...[...src.matchAll(/tell\('([^']+)'/g)].map((m) => m[1]), ...L.beats.map((b) => b.say2).filter(Boolean)].filter((t) => !own[t]), [], L.title);
  }
});
