// 小屏幕上一句话要排两三行：换行只落在词和词之间，不把一个词拆到两行
import test from 'node:test';
import assert from 'node:assert/strict';
import { pieces } from '../site/js/lines.js';
import { LEVELS } from '../site/js/levels/index.js';

// 这个词在这句话里，有没有被切开
const kept = (t, w) => { const at = t.indexOf(w); let i = 0; assert.ok(at >= 0, `“${t}”里没有“${w}”`); return pieces(t).every((p) => { const cut = i; i += p.length; return cut <= at || cut >= at + w.length; }); };

test('一个词、读一读、两个人、小动物，都不拆到两行', () => {
  for (const [t, ...ws] of [
    ['月亮从缝隙里塞进来一张纸条。两个人要一起动手。', '月亮', '缝隙', '纸条', '两个人', '动手'],
    ['门上是一把字锁。听暗号，把三个字转出来。', '暗号', '三个', '出来'],
    ['搭个跷跷板，把钥匙顶下来。读一读纸条，谁该坐到低的那一头，就点谁。', '跷跷板', '钥匙', '读一读', '那一头'],
    ['大门摇摇头。看看牌子，再看看它，可以进来吗？', '摇摇', '看看', '牌子', '进来吗'],
    ['看见小旗子，就按“不动”。', '小旗子', '不动'],
    ['找出两张一样的，一张一张点。中间没有东西挡着，它们就连上了。', '两张', '一张一张', '挡着', '它们'],
  ]) for (const w of ws) assert.ok(kept(t, w), `“${w}”被拆开了：${pieces(t).join('|')}`);
});

test('切开再连起来，一个字不多一个字不少；每段都不长，最窄的手机也放得下', () => {
  const all = Object.values(LEVELS).flatMap((L) => [...L.acts.map((a) => a.goal), ...[...L.beats, L.free].flatMap((b) => b ? [b.say, b.end] : [])]).filter((t) => typeof t === 'string' && t);
  assert.ok(all.length > 200);
  for (const t of all) { const p = pieces(t); assert.equal(p.join(''), t); assert.ok(Math.max(...p.map((s) => s.length)) <= 8, p.join('|')); }
  assert.deepEqual(pieces(''), []);
});

test('浏览器太老，没有分词，就照原来的样子排', () => {
  const S = Intl.Segmenter; try { Intl.Segmenter = undefined; assert.deepEqual(pieces('读一读纸条。'), ['读一读纸条。']); } finally { Intl.Segmenter = S; }
});
