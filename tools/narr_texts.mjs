// 旁白要念的每一句：关卡里的 say/goal/end，加上代码里 tell('…') 的字面句子
import { LEVELS } from '../site/js/levels/index.js'; import fs from 'fs'; import path from 'path';
const R = '/home/user/zw/site/js/', out = {}; const add = (t, g) => { if (typeof t === 'string' && /[\u4e00-\u9fff]/.test(t) ){ if (!(t in out)) out[t] = g; else if (out[t] !== g) out[t] = 0; } }; // 几组都用到的放进共用的 0
for (const [u, L] of Object.entries(LEVELS)) { const src = fs.readFileSync(R + `levels/u${String(u).padStart(2, '0')}.js`, 'utf8'); (L.acts || []).forEach((a) => add(a.goal, +u)); L.beats.forEach((b) => { add(b.say, +u); add(b.say2, +u); add(b.after, +u); add(b.end?.length > 1 ? b.end : null, +u); (b.list || []).forEach((q) => add(q?.say, +u)); (b.turns || []).forEach((q) => add(q.say, +u)); }); Object.values(L.meet).forEach((m) => add(m.say, +u)); add(L.guide, +u); add(L.pilot?.hint, +u); add(L.free?.say, +u); for (const m of src.matchAll(/tell\('([^']+)'/g)) add(m[1], +u); }
const TABLE = /const (?:HOW|SAY|TELL|FINDSAY) = \{([^}]*)\}/g; // 收在表里的旁白：怎么摆、哪儿不对、换了一个字
for (const f of fs.readdirSync(R).filter((x) => /\.js$/.test(x) && x !== 'three.js')) { // 每个文件都看，新加的不会漏
  const s = fs.readFileSync(R + f, 'utf8'), own = +(f.match(/^games(1\d)\.js$/)?.[1] || 0); // 第十组以后，玩法里的句子放进那一组自己的包
  for (const m of s.matchAll(/(?:tell|remind|narrate)\(([^;]*?)\)/g)) for (const q of m[1].matchAll(/'([^'\n]*[\u4e00-\u9fff][^'\n]*)'/g)) add(q[1], own); for (const m of s.matchAll(/(?:again|nope): '([^']+)'/g)) add(m[1], own); for (const m of s.matchAll(TABLE)) for (const q of m[1].matchAll(/'([^']+)'/g)) add(q[1], own); }
fs.writeFileSync('/home/user/zw/dl/narr.json', JSON.stringify(out)); const n = Object.keys(out); console.log(n.length, n.join('').length); console.log(n.join('\n'));
