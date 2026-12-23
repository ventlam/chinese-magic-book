// 用方案自带的示范日历和 100 组排课样本，核对复习排期
import fs from 'fs'; import { fresh, introduce, attempt, isDue } from '../site/js/schedule.js';
const d = JSON.parse(fs.readFileSync(new URL('../plan/curriculum.json', import.meta.url))), O = [...d.order], U = d.units;
function sim(week, mistake, items, log) {
  let seed = 417; const st = O.slice(0, items).map((_, i) => fresh(i)), rounds = []; const units = items === 1000 ? U : U.filter((u) => u.id <= 80 || (u.id - 81) < (items - 800) / 10); units.forEach((u) => { let i = 0; for (const n of [3, 3, 4, 0]) { rounds.push([...u.chars].slice(i, i + n)); i += n; } });
  let r = 0, day = 0, through = 0, extra = 0, attempts = 0, peak = 0, endDay = 0; const idx = new Map(O.map((c, i) => [c, i]));
  while (true) { day++; if ((day - 1) % 7 >= week) continue; const due = st.map((s, i) => [s, i]).filter(([s]) => isDue(s, day)).sort((a, b) => a[0].due - b[0].due || a[1] - b[1]); const todo = due.slice(0, 10); peak = Math.max(peak, todo.length);
    for (const [s, i] of todo) { seed = (1664525 * seed + 1013904223) % 4294967296; const ok = !(seed / 4294967296 < mistake); attempts++; attempt(s, day, ok); log && log[i].push(day); endDay = day; }
    if (r < rounds.length) { if (due.length < 20) { for (const c of rounds[r]) { const i = idx.get(c); introduce(st[i], day); log && log[i].push(day); } r++; if (r === rounds.length) through = day; } else extra++; }
    if (r >= rounds.length && st.every((s) => s.due == null)) break; if (day > 5000) break; }
  return { through, extraSessions: extra, endDay, attempts, peak };
}
const log = O.map(() => []); sim(5, 0, 1000, log); let bad = 0; O.forEach((c, i) => { if (JSON.stringify(log[i]) !== JSON.stringify(d.characters[c].review.sampleDays)) { if (bad++ < 5) console.log('日历不同', c, log[i], d.characters[c].review.sampleDays); } }); console.log('示范日历一致', 1000 - bad, '/ 1000');
let ok = 0; const diff = []; for (const s of d.simulations) { const q = sim(s.week, s.mistake, s.items); const same = ['through', 'extraSessions', 'endDay', 'attempts', 'peak'].every((k) => q[k] === s[k]); if (same) ok++; else diff.push([s, q]); } console.log('排课样本一致', ok, '/', d.simulations.length); diff.slice(0, 3).forEach((x) => console.log(JSON.stringify(x))); if (bad || diff.length) process.exitCode = 1;
