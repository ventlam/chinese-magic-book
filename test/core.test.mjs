import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { TPL, slotsOf, textOf, encode, decode } from '../site/js/share.js';
import { GAP, fresh, introduce, attempt, slipBack } from '../site/js/schedule.js';
import { LANG, LEVELS, LAST, settle, spread, cn } from '../site/js/levels/index.js';
import { deciders } from '../site/js/lang.js';
import { CHARS, ORDER, UNITS } from '../site/js/course.js';
import { ALLWORDS } from '../site/js/words.js';
import * as store from '../site/js/store.js';

const root = new URL('../site/', import.meta.url);

test('每一张能写出来的纸条，编码再解码都得到原句', () => {
  let count = 0;
  for (const id of Object.keys(TPL)) {
    let combos = [[]];
    for (const slot of slotsOf(id)) combos = combos.flatMap((c) => slot.map((_, i) => [...c, i]));
    for (const v of combos) {
      if (TPL[id].ok && !TPL[id].ok(v)) continue;
      const got = decode(encode(id, v));
      assert.equal(got.text, textOf(id, v));
      assert.equal(got.unit, TPL[id].unit);
      count++;
    }
  }
  assert.ok(count > 0);
});

test('短码错一位会被拒绝', () => {
  const code = encode('A', [0, 0, 0]);
  const wrong = code.slice(0, 5) + (code[5] === '2' ? '3' : '2');
  assert.ok(decode(wrong).err);
  assert.ok(decode('').err);
});

test('复习间隔按 1、3、7 天推进，答错改到第二天', () => {
  const s = introduce(fresh(0), 100);
  assert.equal(s.due, 100 + GAP[0]);
  assert.equal(attempt(s, 100, true), false, '没到期不推进');
  attempt(s, 101, true);
  assert.equal(s.due, 101 + GAP[1]);
  attempt(s, 104, false);
  assert.equal(s.due, 105);
  attempt(s, 105, true);
  assert.equal(s.due, 105 + GAP[2]);
  slipBack(s, 106);
  assert.equal(s.due, 107);
});

test('每一组关卡里的句子都能解析，而且只用到学过的字', () => {
  for (const level of Object.values(LEVELS)) {
    const known = new Set(ORDER.slice(0, level.unit * 10));
    for (const text of level.pool()) {
      assert.ok(LANG[level.lang](text), `解析不了：${text}`);
      for (const ch of text.match(/[\u4e00-\u9fff]/g)) assert.ok(known.has(ch), `${text} 里的“${ch}”还没学`);
    }
  }
});

test('课程表里 1000 个字都有例词和读音', () => {
  assert.equal(ORDER.length, 1000);
  for (const ch of ORDER) assert.ok(CHARS[ch].examples.every((e) => e.text && e.reading), ch);
});

test('关卡用到的字和词都有录音', async () => {
  const voice = {};
  for (let i = 0; i <= LAST; i++) Object.assign(voice, (await import(`../site/data/voice${i}.js`)).default);
  assert.deepEqual(
    [...ALLWORDS()].filter((w) => !voice[w]),
    [],
  );
});

test('十八组关卡接着课程表往下排，每组四关，十个新字各教一次', () => {
  assert.equal(LAST, 18);
  for (const level of Object.values(LEVELS)) {
    assert.equal(level.acts.length, 4, level.title);
    const taught = level.beats.map((b) => b.new || '').join('');
    assert.deepEqual([...taught].sort(), [...UNITS[level.unit - 1].chars].sort());
  }
});

test('第几站的数字，一百组都写得出来，封面和目录用的是同一处', () => {
  assert.deepEqual([1, 9, 10, 11, 15, 16, 18, 20, 21, 99, 100].map(cn), ['一', '九', '十', '十一', '十五', '十六', '十八', '二十', '二十一', '九十九', '一百']);
  assert.equal(new Set(UNITS.map((_, i) => cn(i + 1)).filter((t) => /^[一二三四五六七八九十百]+$/.test(t))).size, UNITS.length);
  for (const f of ['games.js', 'app.js']) { const s = readFileSync(new URL('../site/js/' + f, import.meta.url), 'utf8'); assert.match(s, /第\$\{cn\(/, f); assert.doesNotMatch(s, /'十四', '十五'/, f); }
});

test('教到的每个字都有立体字的轮廓', async () => {
  const { default: outline } = await import('../site/data/outline.js');
  assert.deepEqual(UNITS.slice(0, LAST).flatMap((u) => [...u.chars]).filter((c) => !outline[c]), []);
});

test('同一种小游戏不在两组里重复出现', () => {
  const plain = new Set(['script', 'meet', 'note', 'pair', 'gap', 'swap', 'guess', 'make', 'send', 'inside', 'aloud', 'listen', 'count', 'find']);
  const home = {};
  for (const level of Object.values(LEVELS))
    for (const b of level.beats) if (!plain.has(b.t)) (home[b.t] ||= new Set()).add(level.unit);
  assert.deepEqual(Object.entries(home).filter(([, u]) => u.size > 1), []);
});

test('以前演完三组的进度，打开后从第四组开始；没演完的留在原处', () => {
  const end = LEVELS[3].beats.length;
  assert.deepEqual(settle({ unit: 3, beat: end, v: 3 }), { unit: 4, beat: 0, v: 3 });
  assert.deepEqual(settle({ unit: 3, beat: end - 1, v: 3 }), { unit: 3, beat: end - 1, v: 3 });
  assert.deepEqual(settle({ unit: 1, beat: 0 }), { unit: 1, beat: 0, v: 3 });
  const last = { unit: LAST, beat: LEVELS[LAST].beats.length, v: 3 };
  assert.deepEqual(settle(last), last);
});

test('旁白里每一句关卡台词都有录音', async () => {
  for (const level of Object.values(LEVELS)) {
    const told = {};
    for (const i of [0, level.unit]) Object.assign(told, (await import(`../site/data/narr${i}.js`)).default);
    const lines = [level.guide, level.free?.say, ...level.acts.map((a) => a.goal), ...Object.values(level.meet).map((m) => m.say), ...level.beats.flatMap((b) => [b.say, b.end, b.after])];
    assert.deepEqual(lines.filter((t) => t && t.length > 1 && !told[t]), [], level.title);
  }
});

test('敲鼓的题每次都排得出来，挨着的两个不一样', () => {
  for (let i = 0; i < 5000; i++) {
    const seq = spread(['一', '二', '三'], 8);
    assert.equal(seq.length, 8);
    assert.ok(seq.every((c, k) => c !== seq[k - 1]), seq.join(''));
    assert.equal(new Set(seq).size, 3);
  }
});

test('纸条上写了“飞”，读懂“飞”才摆得对', () => {
  const L = LEVELS[3], known = new Set(ORDER.slice(0, 30)), notes = L.pool().filter((t) => /飞。$/.test(t) && /只/.test(t));
  assert.ok(notes.length >= 12);
  for (const t of notes) {
    const ui = L.ui(t, known), want = LANG.lake(t).expect, put = (act) => { const item = ui.put.items.find((i) => i.act === act && (!want.size || i.size === want.size)); return ui.put.read(Array.from({ length: want.count }, () => ({ item, at: want.place })), want); };
    assert.ok(deciders('lake', t, ui.slots).includes('飞'), t);
    assert.deepEqual(put('fly'), want, t);
    assert.equal(put('rest').act, 'rest', t);
  }
});

test('摆一摆的做法和提醒也都有录音', async () => {
  const src = readFileSync(new URL('js/game.js', root), 'utf8');
  const told = (await import('../site/data/narr0.js')).default;
  const lines = [...src.matchAll(/const (?:HOW|SAY) = \{([^}]*)\}/g)].flatMap((m) => [...m[1].matchAll(/'([^']+)'/g)].map((q) => q[1]));
  assert.ok(lines.length >= 12);
  assert.deepEqual(lines.filter((t) => !told[t]), []);
});

// 错选项填进去也能读成话，孩子选了会被判错。查出来过的读法都记在这里，下面的测试不让它们再出现
const READABLE = [
  /爸妈|妈爸|家妈妈|妈妈有|妈妈在了|我[有的]回/, // 家里人
  /[猫狗灯](来|去|大|小|关)门/, /狗有猫/, /看小狗/, /里大灯|来大灯/, /门外下小猫|门里下猫/, // 小屋
  /一[看有]/, /三大鸟/, /来在门/, /有在门/, // 湖边
  /有[我你]的/, /是你[了不]/, /的[不来]在/, /大口[的在]/, /下的手/, // 小镇
  /口了：/, /你[在家了]！/, // 长街
  /有.{0,2}了[，。]/, /有了月/, /日子/, /星日/, /有[来去]/, // 高山
];

test('补字题至少有两个错选项，填进去都不能读成话', () => {
  for (const level of Object.values(LEVELS)) {
    const own = Object.entries(level.gaps || {}).flatMap(([c, list]) => list.map(([t, wrong]) => [t, c, wrong]));
    const inPlay = level.beats.filter((b) => b.t === 'gap').flatMap((b) => b.list || []);
    for (const [text, right, wrong] of [...own, ...inPlay]) {
      assert.ok(new Set(wrong).size >= 2 && !wrong.includes(right), text);
      const reads = wrong.map((c) => text.replace('□', c)).filter((t) => READABLE.some((r) => r.test(t)));
      assert.deepEqual(reads, [], level.title);
    }
  }
});

test('补字题补好以后都能演，复习时才会出；只给补字用的句子不拿来出读纸条的题', () => {
  for (const level of Object.values(LEVELS)) {
    const known = new Set(ORDER.slice(0, level.unit * 10));
    for (const [c, list] of Object.entries(level.gaps || {}))
      for (const [t] of list) {
        const text = t.replace('□', c), got = LANG[level.lang](text);
        assert.ok(got, `演不出来：${text}`);
        if (got.plain) assert.equal(level.ui(text, known), null, text);
      }
  }
});

test('备份导出后能读回，重复合并不会多出记录', () => {
  store.reset();
  const p = store.addProfile(0);
  store.log(p, { itemId: '开', taskId: 't', evidence: 'recognition', result: 'ok' });
  const backup = store.exportText();
  assert.deepEqual(store.merge(store.readBackup(backup)), { add: 0, fresh: 0 });
  store.reset();
  assert.deepEqual(store.merge(store.readBackup(backup)), { add: 1, fresh: 1 });
  assert.ok(store.readBackup('{').err);
});

test('点不到的样式（示范的小手这一类）没有用在按钮上', () => {
  const css = readFileSync(new URL('style.css', root), 'utf8'), off = new Set([...css.matchAll(/(?:^|[}\n])\.([\w-]+)\{[^}]*pointer-events:none/g)].map((m) => m[1]));
  assert.ok(off.has('guide'));
  const used = readdirSync(new URL('js/', root)).filter((f) => f.endsWith('.js') && f !== 'three.js').flatMap((f) => [...readFileSync(new URL('js/' + f, root), 'utf8').matchAll(/el\('button', \{ class: '([^']*)'/g)].flatMap((m) => m[1].trim().split(/\s+/).filter((c) => off.has(c)).map((c) => f + ' ' + c)));
  assert.deepEqual(used, []);
});

test('index.html 引用的本地文件都存在', () => {
  const html = readFileSync(new URL('index.html', root), 'utf8');
  for (const [, path] of html.matchAll(/(?:href|src)="([^"#:]+)"/g))
    assert.ok(existsSync(new URL(path, root)), path);
});

test('目录按章翻：做好的每一组都在，只出现一次，一章最多十组，章名和课程里的一样', async () => {
  const { PARTS, LEVELS } = await import('../site/js/levels/index.js'), { CHAPTERS } = await import('../site/js/course.js');
  assert.deepEqual(PARTS.flatMap((c) => c.units.map((L) => L.unit)), Object.keys(LEVELS).map(Number)); assert.ok(PARTS.every((c) => c.units.length <= 10 && c.units.every((L) => L.unit >= c.first && L.unit <= c.last)));
  assert.deepEqual(PARTS.map((c) => c.title), CHAPTERS.slice(0, PARTS.length).map((c) => c.title));
});
