// 快慢跟着孩子走：来不及的孩子，慢慢就来得及；捣乱的事再多，也一定玩得完
// 没赶上一回，记一档，最多三档；东西就走慢几档，最慢到原来的四成
export const later = (n) => Math.min(3, n + 1);
export const easy = (n) => Math.max(.4, 1 - n * .2);
// 一次就做对了，再慢慢快回来：连对三回，快回一档
export const quick = (n, att) => att === 1 ? Math.max(0, n - .34) : n;
// 踩脚印、刮风这类捣乱：隔够 gap 秒，孩子又做成了 need 下，才来一回，一共最多 max 回
export const tease = (gap, need, max) => { let t = 0, n = 0, k = 0; return { did() { n++; }, reset(at = 0) { t = at; n = k = 0; }, due(dt) { t += dt; return t >= gap && n >= need && k < max; }, go() { t = n = 0; k++; } }; };
// 想好了才点，点下去的时候刚好换了一个：换掉还不到 keep 秒，就算孩子点的是换掉的那一个
export const lately = (keep) => { let v, t = -99; return { was(x, now) { v = x; t = now; }, is(x, now) { return x !== undefined && x === v && now - t < keep; } }; };
