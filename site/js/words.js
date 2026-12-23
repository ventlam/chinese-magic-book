// 每个字常放在哪个词里念
import { CHARS, ORDER } from './course.js';
import { LEVELS } from './levels/index.js';
export function wordFor(c, known) { // 这个字放在哪个学过的词里念
  const W = { 开: ['开门', '开灯'], 门: ['开门', '大门'], 灯: ['开灯', '小灯'], 关: ['关门'], 我: ['我来', '我开门'], 你: ['你去', '你开灯'], 来: ['你来'], 去: ['你去'], 大: ['大门', '大灯'], 小: ['小门', '小灯'], 在: ['你在上', '在门外'], 上: ['上来'], 下: ['下来'], 里: ['门里'], 外: ['门外'], 有: ['门里有灯', '有大有小'], 猫: ['小猫'], 狗: ['小狗'], 看: ['你看'], 口: ['门口'], 一: ['一只鸟', '一二三'], 二: ['一二三'], 三: ['三只鸟', '一二三'], 只: ['一只鸟'], 鸟: ['小鸟'], 飞: ['飞来'], 水: ['水里'], 鱼: ['小鱼'], 了: ['飞了', '来了'], 不: ['不去'] }[c] || (CHARS[c]?.examples || []).map((e) => e.text);
  return W.find((w) => [...w].every((x) => x === c || known.has(x))) || c;
}
export const ALLWORDS = () => { const o = new Set(); for (const L of Object.values(LEVELS)) for (const c of L.u.chars) { o.add(c); o.add(L.meet[c].word); } const all = new Set(ORDER.slice(0, 30)); for (const c of all) for (let i = 0; i < 3; i++) o.add(wordFor(c, i ? all : new Set())); return o; };
