// 课程：按字序、单元和读音取数据；给孩子看的每句话都先过一遍“学过没有”
import D from '../data/curriculum.js';
import { han } from './lang.js';
export const ORDER = [...D.order], UNITS = D.units, CHARS = D.characters, CHAPTERS = D.chapters, POLICY = D.policy, PILOT = D.pilot, SCHOOL = D.school, SOURCES = D.sourceNames;
export const INDEX = Object.fromEntries(ORDER.map((c, i) => [c, i]));
// 起始例词的读音和本组读句不一样的字，以读句为准（看门 kān，你看 kàn；爱好 hào，你好 hǎo）
const MAIN = { 看: 'kàn', 好: 'hǎo' };
export const mainReading = (c) => MAIN[c] || CHARS[c]?.examples[CHARS[c].review.anchorIndex].reading;
export const readings = (c) => { const m = mainReading(c); return [m, ...new Set(CHARS[c].examples.map((e) => e.reading).filter((r) => r !== m))]; };
export const keyOf = (c, r = mainReading(c)) => c + '|' + r;
export const unknown = (text, known) => [...new Set(han(text))].filter((c) => !known.has(c));
export const unitOf = (c) => CHARS[c].unit;
export const chapterOf = (u) => CHAPTERS.find((b) => u >= b.first && u <= b.last);
export function lessonOf(c) { const out = []; SCHOOL.forEach((b, i) => b.rows.forEach((r) => { if (r.chars.includes(c)) out.push({ book: i, name: SOURCES[i + 1], unit: r.unit, lesson: r.lesson, write: r.write.includes(c) }); })); return out; }
