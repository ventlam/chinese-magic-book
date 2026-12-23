// 复习排期：初见次日回访，成功后隔 3 天、7 天；每第四个字和出过错的字再隔 14、30 天抽查
export const GAP = [1, 3, 7, 14, 30];
export const fresh = (index) => ({ first: null, step: 0, due: null, flag: index % 4 === 3, last: null });
export function introduce(s, day) { if (s.first == null) { s.first = day; s.due = day + GAP[0]; } return s; }
export function attempt(s, day, ok) { // 每天每项最多前进一步；没到日子的练习不改排期
  if (s.first == null || s.due == null || day < s.due || s.last === day) return false; s.last = day;
  if (ok) { s.step++; s.due = s.step >= (s.flag ? 5 : 3) ? null : day + GAP[s.step]; } else { s.flag = true; s.due = day + 1; } return true;
}
export function slipBack(s, day) { // 平时独立读错了：不等到期，次日就重试
  if (s.first == null || s.last === day) return; s.flag = true; if (s.step > 4) s.step = 4; s.due = s.due == null ? day + 1 : Math.min(s.due, day + 1);
}
export const isDue = (s, day) => s.due != null && s.due <= day;
export function queue(list, day, want = '') { return list.filter((x) => isDue(x.s, day)).sort((a, b) => a.s.due - b.s.due || (want.includes(b.ch) - want.includes(a.ch)) || a.index - b.index); }
export function plan(list, day, want, P) { const q = queue(list, day, want); return { total: q.length, open: q.slice(0, P.openingCap), inside: q.slice(P.openingCap, P.openingCap + P.embeddedCap), hold: q.length >= P.reviewOnlyThreshold }; }
