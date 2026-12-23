import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { TPL, slotsOf, textOf, encode, decode } from '../site/js/share.js';
import { GAP, fresh, introduce, attempt, slipBack } from '../site/js/schedule.js';
import { LANG, LEVELS, LAST, settle } from '../site/js/levels/index.js';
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

test('六组关卡接着课程表往下排，每组四关，十个新字各教一次', () => {
  assert.equal(LAST, 6);
  for (const level of Object.values(LEVELS)) {
    assert.equal(level.acts.length, 4, level.title);
    const taught = level.beats.map((b) => b.new || '').join('');
    assert.deepEqual([...taught].sort(), [...UNITS[level.unit - 1].chars].sort());
  }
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

test('index.html 引用的本地文件都存在', () => {
  const html = readFileSync(new URL('index.html', root), 'utf8');
  for (const [, path] of html.matchAll(/(?:href|src)="([^"#:]+)"/g))
    assert.ok(existsSync(new URL(path, root)), path);
});
