// 孩子会读到的每一句都要像平常说的话：把说不通的句式列在这里，句库、关卡、补字、自由创作和留给别人的纸条都查一遍
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { LEVELS, LAST } from '../site/js/levels/index.js';
import { TPL, slotsOf, textOf, encode, decode, picks, near, fits } from '../site/js/share.js';
import { LANG, deciders } from '../site/js/lang.js';
import { ORDER, CHARS } from '../site/js/course.js';
import { ALLWORDS } from '../site/js/words.js';
import { SPOKEN, THING, byUnit, notUnit } from '../site/js/measure.js';

const ODD = [
  /[有和][日月]|日月/, // 天上有日月：平常说太阳、月亮，日和月放在“三月一日”里读
  /在[上下](?![\u4e00-\u9fff])/, // 我在上，你在下：平常说上面、下面
  /[门墙窗桌路]里/, // 灯在门里、门里有猫：门是一片平的，装不下东西，“里”跟着水、家、树林这样的地方说
  /马上[船车]/, // 小马上船：会读成“马上”
  /有[大小]灯/, // 门口有大灯
  /云飞/, /飞[上下]了山/, // 云飞上了天、小鸟飞下了山
  /飞去了?(?![\u4e00-\u9fff])/, // 小鸟飞去了
  /^[一二三]只.{0,2}[猫狗鸟]在..(。|$)/, // 三只鸟在门外：要说“门外有三只鸟”
  /二大|大二/, // 要说“两”
  /大家在家/, /我和你回家了|你和我回家了|小狗和(我|你|爸爸|妈妈)/, // 长街
  /眼[大小]|耳[大小]/, /[猫狗]的手在/, // 小镇
  /天是[^蓝]/, /云是[^白]/, /草是[^绿]/, /绿花|绿鸟/, // 树林和草地上的颜色
  /[他她它]们.{0,2}一个|[他她它]是[他她它]/, /把.{1,3}给[红白黄蓝]/, // 邮局
  /小鸟[走跑坐]|[猫狗]飞/, /[走跑跳]在/, /[坐站][来去]|[坐站][进出]/, // 运动场
  /[过上].*[过上].*小[牛马羊]在/, /只小?[牛马](?!车)/, /石船|木船/, // 过河：牛论头、马论匹
  /吃[水奶]|喝(?![水奶]|牛奶)|苹(?!果)|桃(?!子)|米(?!饭)/, /小[猫狗].?吃草|小[牛马羊].?吃鱼/, /吃奶/, // 点心铺
  /[一二三四五六七八九十]只[白黄]鸟和/, /二只/, // 数一数
  /二[双条棵朵片块本张支位个]/, /[双条棵朵片块本张支位](?=[一二两三四五])/, // 订单：要说“两棵”
  /小[鸡兔]下河/, /小鸡(也?)吃[草鱼]|小兔(也?)吃[虫鱼]|小鸭(也?)吃草|青蛙(也?)吃[草鱼]/, /龙的尾巴(不?)长，.龙的尾巴\4长/, // 池塘边：只写真的会做的事；两条龙一样，要说“也”
  /位小/, /(左边|右边|中间).*\1/, // 带路
];
const combos = (slots) => slots.reduce((o, s) => o.flatMap((v) => (Array.isArray(s) ? s : [s]).map((x) => [...v, x])), [[]]);
const same = (t) => { // 两半说的是同一件事，平常会说“也”或者“都”
  let m = t.match(/^(.+)在([门树].)，(.+)在([门树].)。$/); if (m) return m[2] === m[4];
  m = t.match(/^山[上下]有(.)，山[上下]有(.)。$/); if (m) return m[1] === m[2];
  m = t.match(/^[这那]只.是(.)的。[这那]只.是(.)的。$/); if (m) return m[1] === m[2];
  m = t.match(/^.门上有(.)口子，.门上有(.)口子。$/); if (m) return m[1] === m[2];
  m = t.match(/^(树下|草地上|树林里)有(.+)，(树下|草地上|树林里)有(.+)。$/); if (m) return m[1] === m[3] || m[2] === m[4];
  m = t.match(/^把(.+)给(.)，把(.+)给(.)。$/); if (m) return m[1] === m[3] || m[2] === m[4];
  m = t.match(/^(?:小[猫狗鸟牛马羊鸡鸭兔龙]|青蛙|.花|[这那]个|我|爸爸|妈妈)([叫是坐站走跑跳过上下回吃喝].+)，(?:小[猫狗鸟牛马羊鸡鸭兔龙]|青蛙|.花|[这那]个|我|爸爸|妈妈)([叫是坐站走跑跳过上下回吃喝].+)。$/); if (m) return m[1] === m[2];
  m = t.match(/^[我你][来去](.{2,3})，[我你][来去](.{2,3})。$/); return !!m && (m[1] === m[2] || m[1].slice(1) === m[2].slice(1));
};
const shown = (L) => {
  const o = [...L.pool()], add = (...a) => o.push(...a.filter((x) => typeof x === 'string'));
  for (const [c, l] of Object.entries(L.gaps || {})) l.forEach(([t]) => add(t.replace('□', c)));
  for (const b of [...L.beats, L.free]) {
    add(b.text, b.fall, ...(b.any || []), ...(b.texts || []), ...(b.spare || []), ...(b.words || []), ...(b.says || []), ...(b.asks || []).map((q) => q.w));
    if (b.t === 'gap') b.list.forEach(([t, c]) => add(t.replace('□', c)));
    if (b.t === 'make') combos(b.slots).filter((v) => (!b.bar || !v.join('').includes(b.bar)) && (!b.differ || new Set(b.differ.map((i) => v[i])).size === b.differ.length)).forEach((v) => add(v.join('') + b.end));
    if (b.t === 'send') b.tpl.forEach((x) => picks(x).forEach((v) => add(textOf(x, v))));
  }
  return [...new Set(o)];
};

const load = async (kind, groups) => Object.assign({}, ...(await Promise.all(groups.map((i) => import(`../site/data/${kind}${i}.js`)))).map((m) => m.default));

test('十八组里没有说不通的句子', () => {
  for (const L of Object.values(LEVELS)) assert.deepEqual(shown(L).filter((t) => same(t) || ODD.some((r) => r.test(t))), [], L.title);
});

test('词卡、字盒里的词和课程里的例句，也要像平常说的话', () => {
  const words = [...ALLWORDS(), ...ORDER.slice(0, LAST * 10).flatMap((c) => [...CHARS[c].examples.map((e) => e.text), CHARS[c].context]), ...Object.values(LEVELS).flatMap((L) => [L.u.practice, ...L.u.extra])];
  assert.deepEqual([...new Set(words)].filter((t) => /日月|[门墙窗桌路]里|在[上下](?![\u4e00-\u9fff])|马上[船车]|眼[大小]|耳[大小]/.test(t) || /^(一只[眼耳]|吃蛋|叫我|跑来|到家|不来|里外)$/.test(t)), []);
});

test('“里”只跟着装得下东西的地方说；旁白也不说“在门里”', async () => {
  for (const L of Object.values(LEVELS)) assert.deepEqual(shown(L).filter((t) => /里/.test(t) && !/^(里|里外)$/.test(t) && [...t.matchAll(/(.)里/g)].some((m) => !'水家林云这那包哪'.includes(m[1]))), [], L.title);
  const told = Object.keys(await load('narr', [0, ...Object.keys(LEVELS).map(Number)])); assert.ok(told.length > 400); assert.deepEqual(told.filter((t) => /[门墙窗]里/.test(t)), []);
});

test('换过的纸条能留给别人，以前写的短码也还打得开', () => {
  for (const [t, v] of [['U', [0, 1]], ['Q', [0, 1, 1, 0]], ['R', [0, 1, 0]], ['S', [1, 1]], ['T', [0, 2]], ['D', [0, 0]], ['H', [0, 0, 0, 0]], ['J', [0, 0]], ['M', [1, 1]], ['N', [0, 1]], ['V', [0, 1]], ['W', [0, 1]], ['X', [0, 1]], ['Y', [0, 1]], ['2', [0, 0, 1, 1]], ['3', [0, 0, 1, 1]], ['4', [0, 0, 1, 1]], ['5', [0, 0]], ['6', [0, 1]], ['7', [0, 1]], ['8', [0, 0, 0]], ['9', [0, 1]], ['YA', [0, 1, 1, 0]], ['YB', [4, 5]], ['YC', [0, 1, 1]], ['YD', [0, 0, 1, 1]], ['YE', [0, 1]], ['YF', [0, 2]], ['YG', [0, 0]], ['YH', [0, 1, 2]], ['YI', [0, 0]], ['YJ', [0, 0]], ['YK', [0, 0]], ['YL', [0, 1]], ['YM', [0, 0]], ['YN', [0, 1]]]) {
    const got = decode(encode(t, v)); assert.equal(got.text, textOf(t, v)); assert.ok(LANG[LEVELS[TPL[t].unit].lang](got.text), got.text);
  }
  assert.ok(decode(encode('Q', [0, 0, 0, 0])).err);
});

test('每一个打得开的短码，正确的摆法都在选项里', () => {
  const known = new Set(ORDER.slice(0, LAST * 10)); let n = 0; const off = [];
  for (const [t, T] of Object.entries(TPL)) for (const v of combos(slotsOf(t).map((s) => s.map((_, k) => k)))) {
    const got = decode(encode(t, v)); if (got.err) continue; n++;
    const L = LEVELS[T.unit], e = LANG[L.lang](got.text)?.expect, ui = L.ui(got.text, known);
    if (!e || !ui || Object.keys(e).length !== ui.slots.length || ui.slots.some((s) => !s.opts.includes(e[s.key]))) off.push(got.text);
  }
  assert.ok(n > 400); assert.deepEqual(off, []);
});

test('“三月一日”读得出月和日，读反了答案就不一样', () => {
  const L = LEVELS[6], known = new Set(ORDER.slice(0, 60)), ui = L.ui('三月一日。', known);
  assert.deepEqual(LANG.hill('三月一日。').expect, { month: 3, day: 1 });
  for (const c of '日月') assert.ok(deciders('hill', '三月一日。', ui.slots).includes(c));
});

const upTo = (u) => Array.from({ length: u + 1 }, (_, i) => i);

test('写新纸条时，每个格子留下的字都配得出一句通顺的话', () => {
  for (const L of Object.values(LEVELS)) for (const b of L.beats.filter((x) => x.t === 'send')) for (const x of b.tpl) { const all = picks(x); assert.ok(all.length > 1, x); for (const v of all) { const got = decode(encode(x, v)); assert.equal(got.text, textOf(x, v)); assert.ok(LANG[L.lang](got.text), got.text); slotsOf(x).forEach((_, j) => all.forEach((w) => { const t = [...v]; t[j] = w[j]; const n = near(x, t, j); assert.ok(fits(x, n) && n[j] === w[j], textOf(x, t)); })); } }
});

test('会读到的句子、能点的词，每一段都有录音', async () => {
  for (const L of Object.values(LEVELS)) {
    const voice = await load('voice', upTo(L.unit)), picks = [...L.beats, L.free].flatMap((b) => (b.t === 'send' ? b.tpl.flatMap((x) => slotsOf(x).flat()) : b.t === 'make' ? b.slots.filter(Array.isArray).flat() : b.t === 'phone' ? b.lines.flat() : []));
    const parts = [...shown(L), ...picks].flatMap((t) => t.match(/[\u4e00-\u9fff]+/g));
    assert.deepEqual([...new Set(parts)].filter((t) => !voice[t]), [], L.title);
  }
  const all = await load('voice', upTo(LAST)); // 别人寄来的旧纸条也要念得出来
  const orders = readFileSync(new URL('../site/js/games11.js', import.meta.url), 'utf8').match(/ORDERS = (.*?)\]\]/)[1].match(/'[\u4e00-\u9fff]{2,}'/g).map((w) => w.slice(1, -1)); // 点心铺客人条子上的词，点对了要整个念出来
  assert.deepEqual(SPOKEN().filter((w) => !all[w]), []); // 抓抓机、指路卡、藏宝图里要念的
  assert.ok(orders.length >= 4); assert.deepEqual(orders.filter((w) => !all[w]), []);
  for (const t in TPL) for (const s of slotsOf(t).flat()) for (const w of s.match(/[\u4e00-\u9fff]+/g)) assert.ok(all[w], `${t} ${w}`);
});

test('写在代码里的旁白和提醒，每一句都有录音', async () => {
  const dir = new URL('../site/js/', import.meta.url), told = {}; const said = (f) => told[f === 'glide.js' ? 1 : f.match(/^games(1\d)\.js$/)?.[1] || 0]; // 第十组以后，玩法里的句子放在那一组自己的包里；放纸飞机的在第一组的包里
  for (const i of [0, 1, ...Object.keys(LEVELS).filter((u) => u > 9)]) told[i] = await load('narr', i > 0 ? [0, +i] : [0]);
  const lines = readdirSync(dir).filter((f) => /\.js$/.test(f) && f !== 'three.js').flatMap((f) => [...readFileSync(new URL(f, dir), 'utf8').matchAll(/(?:tell|remind|narrate)\(([^;]*?)\)/g)].flatMap((m) => [...m[1].matchAll(/'([^'\n]*[\u4e00-\u9fff][^'\n]*)'/g)].map((q) => [f, q[1]]))).filter(([, t]) => t.length > 1);
  assert.ok(lines.some(([f]) => f === 'flight.js') && lines.length > 40);
  assert.deepEqual(lines.filter(([f, t]) => !said(f)[t]), []);
  // 玩法代码里每一个完整的句子，不管怎么写进去的
  const full = readdirSync(dir).filter((f) => /^(games?\d*|flight|glide|start)\.js$/.test(f)).flatMap((f) => [...readFileSync(new URL(f, dir), 'utf8').replace(/(^|[;}\s])\/\/ .*$/gm, '$1').matchAll(/'([^'\n]*[\u4e00-\u9fff][^'\n]*[。？！”])'/g)].map((m) => [f, m[1]])).filter(([, t]) => !t.includes('□'));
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

test('每样东西用对量词；拿来捣乱的，换成那个量词也说不通', () => {
  for (const c of '双条棵朵片块本张支') { assert.ok(byUnit(c).length, c); for (const k of notUnit(c)) assert.ok(!THING[k].is.includes(c), k + c); }
  for (const [k, u] of [['fish', '条'], ['shoes', '双'], ['cabbage', '棵'], ['bloom', '朵'], ['leaf', '片'], ['stone', '块'], ['book', '本'], ['picture', '张'], ['pen', '支'], ['ball', '个']]) assert.equal(THING[k].is[0], u);
  for (const [k, u] of [['rope', '根'], ['bread', '块'], ['cloud', '片'], ['bloom', '支']]) assert.ok(THING[k].is.includes(u), k + u); // 两种说法都对的，不能拿来当错的
});
