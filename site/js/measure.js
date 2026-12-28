// 每样东西论什么：is 是说得通的量词，头一个是课上教的；say 是点到它时念的那半句
export const THING = {
  fish: { is: '条', say: '鱼' }, scarf: { is: '条', say: '围巾', hue: 'red' }, rope: { is: '条根', say: '绳子' },
  socks: { is: '双', say: '袜子', hue: 'blue' }, shoes: { is: '双', say: '鞋', hue: 'red' }, gloves: { is: '双', say: '手套', hue: 'yellow' }, sticks: { is: '双', say: '筷子' },
  sapling: { is: '棵', say: '小树' }, cabbage: { is: '棵', say: '白菜' }, bloom: { is: '朵支', say: '花', hue: 'red' }, cloud: { is: '朵片', say: '云' },
  leaf: { is: '片', say: '叶子' }, bread: { is: '片块', say: '面包' }, stone: { is: '块', say: '石头' }, cake: { is: '块', say: '蛋糕' }, brick: { is: '块', say: '积木', hue: 'yellow' },
  book: { is: '本', say: '书', hue: 'green' }, paper: { is: '张', say: '纸', hue: 'white' }, picture: { is: '张', say: '画' }, pen: { is: '支', say: '笔', hue: 'yellow' }, candle: { is: '支根', say: '蜡烛' }, ball: { is: '个', say: '球' }, apple: { is: '个', say: '苹果' },
};
// 按量词挑：论 c 的有哪些；拿来捣乱的不能也说得通
export const byUnit = (c) => Object.keys(THING).filter((k) => THING[k].is[0] === c);
export const notUnit = (c) => Object.keys(THING).filter((k) => !THING[k].is.includes(c));
export const phrase = (k, n = '一') => n + THING[k].is[0] + THING[k].say;
// 单子上的数目。读单子、数件数都用这一份，单子里写到几，这里就要认得几
export const NUM = { 一: 1, 两: 2, 三: 3, 四: 4, 五: 5, 六: 6 };
export const needOf = (t) => Object.fromEntries([...t.matchAll(new RegExp(`([${Object.keys(NUM).join('')}])([本张支块])`, 'g'))].map(([, n, c]) => [c, NUM[n]]));
// 三张单子：抓抓机抓什么；箱子多大、装什么、摆在哪一格（in）、混在里面捣乱的（out）；小车接什么
export const CLAW = ['一条', '一双', '两条', '一双', '两双', '一条'], CATCH = ['一条', '两朵', '一双', '两块', '一本', '两支', '一棵', '两片', '两张'];
// 小车接东西：接到得越多掉得越快，到头就不再加。只看接到几件，不看过了多久，慢慢玩、中途走开一会儿都接得住
export const FALL = { speed: (won, hard = 0) => (1.4 + Math.min(won, 14) * .06) * (1 + hard * .25), gap: (won, hard = 0) => Math.max(.7, 1.2 - Math.min(won, 14) * .025 - hard * .1) };
// 再来一局的时候多两张
export const CLAW2 = [...CLAW, '两条'], CATCH2 = [...CATCH, '两双', '三条'], ORDERED = [...new Set([...CLAW2, ...CATCH2])];
// 箱子里每样东西占哪几格、论什么
export const SHAPE = { book: [[0, 0], [1, 0], [0, 1], [1, 1]], pen: [[0, 0], [0, 1], [0, 2]], picture: [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]], brick: [[0, 0], [1, 0]], brickL: [[0, 0], [0, 1], [1, 1]] }, UNIT = { book: '本', pen: '支', picture: '张', brick: '块', brickL: '块' };
export const PACK = [
  { w: 3, h: 3, t: '一本，一支，一块', in: [['book', 0, 0], ['pen', 2, 0], ['brick', 0, 2]], out: ['picture', 'pen'] },
  { w: 4, h: 3, t: '两本，两块', in: [['book', 0, 0], ['book', 2, 0], ['brick', 0, 2], ['brick', 2, 2]], out: ['pen', 'picture'] },
  { w: 4, h: 4, t: '一张，一本，一支，一块', in: [['picture', 0, 0], ['pen', 3, 0], ['book', 0, 2], ['brickL', 2, 2]], out: ['pen', 'book'] },
  { w: 5, h: 4, t: '两张，两本', in: [['picture', 0, 0], ['picture', 0, 2], ['book', 3, 0], ['book', 3, 2]], out: ['pen', 'brick'] },
  { w: 4, h: 4, t: '两本，四块', in: [['book', 0, 0], ['book', 2, 2], ['brick', 2, 0], ['brick', 2, 1], ['brick', 0, 2], ['brick', 0, 3]], out: ['pen', 'picture'] },
];
// 指路卡上的四句、罐子藏在哪儿、藏宝图上的线索：玩的时候要整句念出来
export const STEPS = { left: '往左走', right: '往右走', up: '往上走', down: '往下走' };
export const HIDES = { row: ['左边', '中间', '右边'], shelf: ['上面', '中间', '下面'] };
export const GOALS = { stone: '到大石头旁边去', trees: '到两棵树中间去', 'sheep-left': '到小羊左边去', 'sheep-right': '到小羊右边去', 'boat-left': '到小船左边去', 'boat-right': '到小船右边去', gap: '到大石头和小羊中间去' };
export const CLUES = { 'tree-mid': '在两棵树中间', 'stone-left': '在大石头左边', 'stone-right': '在大石头右边', 'flower-left': '在红花左边', 'flower-right': '在红花右边', 'boat-left': '在小船左边', 'boat-right': '在小船右边' };
// 挖宝挖得对不对。h 是挖开的那堆土，things 是地上的几样东西，都带着 x、y
// yes：说得通，就在这里，两样东西中间的土堆算左边那样的右边，也算右边那样的左边；far：方向没错，隔着别的东西，或者不在一排，没挖到，可也不能算认反；no：真的认反了
export const digAt = (key, h, things) => { if (key === 'tree-mid') return h.id === key ? 'yes' : 'no'; const [k, side] = key.split('-'), a = things.find((o) => o.k === k), s = side === 'left' ? -1 : 1, row = (o) => Math.abs(o.y - a.y) < 1; if ((h.x - a.x) * s <= 0) return 'no'; return row(h) && !things.some((o) => o !== a && row(o) && (o.x - a.x) * s > 0 && (h.x - o.x) * s > 0) ? 'yes' : 'far'; };
export const SPOKEN = () => [...Object.keys(THING).map((k) => phrase(k)), ...Object.values(STEPS), ...HIDES.row, ...HIDES.shelf, ...Object.values(GOALS), ...Object.values(CLUES), ...ORDERED, ...PACK.flatMap((q) => q.t.split('，')), '一棵树', '一朵花', '一片草地'];

// ==================== 第十六到第十八站 ====================
// 一堆圆滚滚的东西往下掉、互相挤。held 是手里拿着的那一个：只推别人，自己不动
export const pile = (L, [x0, x1, y0], dt, held) => { const h = Math.min(.034, dt) / 2, lim = (v, m) => Math.max(-m, Math.min(m, v)); for (let s = 0; s < 2; s++) { for (const o of L) { if (o === held) { o.px = o.x; o.py = o.y; continue; } const vx = lim((o.x - o.px) * .985, .09), vy = lim((o.y - o.py) * .985, .11); o.px = o.x; o.py = o.y; o.x += vx; o.y += vy - 8 * h * h; }
  for (let k = 0; k < 6; k++) { for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], b = L[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || .001, r = a.r + b.r; if (d >= r) continue; const p = (r - d) / d, wa = a === held ? 0 : b === held ? 1 : .5, wb = b === held ? 0 : a === held ? 1 : .5; a.x -= dx * p * wa; a.y -= dy * p * wa; b.x += dx * p * wb; b.y += dy * p * wb; } for (const o of L) { if (o === held) continue; if (o.x < x0 + o.r) o.x = x0 + o.r; if (o.x > x1 - o.r) o.x = x1 - o.r; if (o.y < y0 + o.r) { o.y = y0 + o.r; o.px += (o.x - o.px) * .12; } } }
  for (const o of L) o.a -= (o.x - o.px) / o.r * .8; } };
// 翻箱子：箱子里外的东西，纸条上怎么写
export const HEAP = { wood: '木头', stone: '石头', apple: '苹果', peach: '桃子', egg: '鸡蛋', boat: '小船', car: '小车', fish: '小鱼' };
export const heapSay = (v, k) => v === '找' ? `找一找${HEAP[k]}。` : v === '拿' ? `把${HEAP[k]}拿出来。` : `把${HEAP[k]}放进去。`;
// 书包想吃的
export const EAT = { book: '本书', pen: '支笔', paper: '张纸', picture: '张画' }, NUMS = ['', '一', '两', '三', '四'];
export const eatSay = (l) => '给我' + l.map(([k, n]) => NUMS[n] + EAT[k]).join('，') + '。';
// 一局五张条子。“纸”和“画”下一关才教，没学过就只要书和笔；ok(字) 说这个字学过没有
export const eatWaves = (hard, ok) => ok('纸') && ok('画') ? (hard ? [[['book', 2], ['pen', 1]], [['picture', 1], ['paper', 2]], [['pen', 3], ['picture', 2]], [['paper', 1], ['book', 3]], [['picture', 3], ['pen', 2]]] : [[['book', 1]], [['pen', 2]], [['book', 2], ['paper', 1]], [['picture', 2], ['pen', 1]], [['paper', 3], ['book', 1]]]) : (hard ? [[['book', 2], ['pen', 1]], [['pen', 3], ['book', 1]], [['book', 3], ['pen', 2]], [['pen', 1], ['book', 3]], [['book', 2], ['pen', 3]]] : [[['book', 1]], [['pen', 2]], [['book', 2], ['pen', 1]], [['pen', 3], ['book', 1]], [['book', 3], ['pen', 2]]]);
// 神笔：要画的、要写的
export const PEN = { moon: { write: '写“月”字。', c: '月' }, cloud: { draw: '画白云。', write: '写“云”字。', c: '云' }, hill: { draw: '画大山。', write: '写“山”字。', c: '山' }, tree: { draw: '画大树。', write: '写“木”字。', c: '木' }, sun: { draw: '画日出。', write: '写“日”字。', c: '日' }, star: { draw: '画星星。', c: '星' }, fish: { draw: '画小鱼。', c: '鱼' }, flower: { draw: '画红花。', c: '花' }, bird: { draw: '画小鸟。', c: '鸟' } };
// 条子上怎么写：“字”下一关才教，没学过就写成“写一写‘月’。”；念的时候“写月字”连着念，“写一写”和“月”分开念，都有录音
export const penSay = (v, k, ok) => v === 'write' && !ok('字') ? `写一写“${PEN[k].c}”。` : PEN[k][v], penRead = (t) => t.replace(/“(.)”字/, '$1字');
// 荡绳子：几根绳子挂在哪儿、多长、荡多开，手离牌子多近算够得着
export const ROPES = { top: 5.35, x: -1.75, amp: .62, sway: .34, far: 1.35, 2: [[.35, 2.0], [1.25, 3.5]], 3: [[.2, 1.55], [1.5, 2.45], [.75, 3.6]], mine: (l) => Math.max(2.1, Math.min(2.7, l)), gap: ([x, y], [u, v]) => Math.hypot((x - u) * .8, (y - v) * .35) };
// 连连看：两张牌中间能不能连上，最多拐两个弯。g[r][c] 有东西就是挡着，四周多出一圈空路
export const joinPath = (g, a, b) => { const R = g.length, C = g[0].length, free = (r, c) => r >= -1 && r <= R && c >= -1 && c <= C && (r < 0 || c < 0 || r === R || c === C || !g[r][c]), D = [[0, 1], [1, 0], [0, -1], [-1, 0]], seen = {}, q = [{ r: a[0], c: a[1], d: -1, t: 0, p: [a] }]; while (q.length) { const o = q.shift(); for (let d = 0; d < 4; d++) { if (o.d >= 0 && (d + 2) % 4 === o.d) continue; const t = o.t + (o.d >= 0 && d !== o.d ? 1 : 0); if (t > 2) continue; const r = o.r + D[d][0], c = o.c + D[d][1], p = d === o.d ? [...o.p.slice(0, -1), [r, c]] : [...o.p, [r, c]]; if (r === b[0] && c === b[1]) return p; if (!free(r, c)) continue; const k = [r, c, d].join(); if ((seen[k] ?? 9) <= t) continue; seen[k] = t; q.push({ r, c, d, t, p }); } } return null; };
// 传声筒：每块管子有几个口（上右下左 = 1 2 4 8），转一下就往右挪一位
export const turnPipe = (m) => ((m << 1) & 15) | (m >> 3);
export const flow = (g, from) => { const R = g.length, C = g[0].length, D = [[-1, 0, 1, 4], [0, 1, 2, 8], [1, 0, 4, 1], [0, -1, 8, 2]], seen = new Set(), q = []; if (g[from][0] & 8) { seen.add(from + ',0'); q.push([from, 0]); } while (q.length) { const [r, c] = q.shift(); for (const [dr, dc, a, z] of D) { const y = r + dr, x = c + dc; if (y < 0 || x < 0 || y >= R || x >= C || !(g[r][c] & a) || !(g[y][x] & z) || seen.has(y + ',' + x)) continue; seen.add(y + ',' + x); q.push([y, x]); } } return seen; };
// 学说话：大门每次多说一两个字，慢慢说成一整句
export const CHAIN = [['书', '看书', '我看书', '我可以看书', '我可以看书吗？'], ['话', '说话', '你说话', '我听你说话', '我可以听你说话吗？'], ['哪', '哪里', '去哪里', '你们去哪里', '你们去哪里呢？'], ['答', '回答', '回答我', '你怎么回答我', '你怎么不回答我呢？'], ['学', '学画画', '我学画画', '我们学画画', '我们可以学画画吗？'], ['车', '坐车', '我坐车', '我可以坐车', '我可以坐车回家吗？']];
// 每串话只说到学过的字为止，说不满三句的先不说。头一回说“听、话、答、怎、么”这几个新学的字，再来几局挑没说过的；key 记下说过哪一串、说到了哪儿
const chainsOf = (ok) => CHAIN.map((l, id) => { const t = l.filter((x) => [...x].every((c) => !/[\u4e00-\u9fff]/.test(c) || ok(c))); return { id, l: t, key: t.length < l.length ? id + '/' + t.length : id }; }).filter((o) => o.l.length > 2);
export const pickChains = (hard, ok, seen, mix) => { const can = chainsOf(ok), fresh = can.filter((o) => !seen.includes(o.key)), renew = fresh.length < 2, use = (hard ? mix(renew ? can : fresh) : [1, 3, 4, 0, 5, 2].map((i) => can.find((o) => o.id === i)).filter(Boolean)).slice(0, 2); return { use, seen: [...(renew ? [] : seen), ...use.map((o) => o.key)] }; };
// 看门人：牌子上的话，和它说的是不是真的管这一位
export const NAMES = { cat: '小猫', dog: '小狗', rabbit: '小兔', duck: '小鸭', chick: '小鸡', bird: '小鸟', sheep: '小羊', cow: '小牛', horse: '小马', dragon: '小龙', fish: '小鱼' }, HUES = { white: '白', yellow: '黄', blue: '蓝', red: '红', green: '绿' };
export const RULE = [...['bird', 'cat', 'dog', 'rabbit', 'duck', 'sheep'].flatMap((k) => [{ say: `只有${NAMES[k]}可以进来。`, kind: k, only: true }, { say: `${NAMES[k]}不可以进来。`, kind: k, only: false }]), ...['white', 'yellow', 'red', 'blue'].flatMap((c) => [{ say: `只有${HUES[c]}的可以进来。`, hue: c, only: true }, { say: `${HUES[c]}的不可以进来。`, hue: c, only: false }]), { say: '只有小猫和小狗可以进来。', kinds: ['cat', 'dog'], only: true }, { say: '小鸟和小鸭不可以进来。', kinds: ['bird', 'duck'], only: false }];
export const allows = (r, v) => { const hit = r.hue ? v.hue === r.hue : (r.kinds || [r.kind]).includes(v.kind); return r.only ? hit : !hit; };
// 猜猜是谁：一句话，对不对得上这一位
export const HAS = { book: '本书', pen: '支笔', flower: '朵花', apple: '个苹果', peach: '个桃子' }, HERB = ['rabbit', 'sheep', 'cow', 'horse'];
export const HINTS = { fly: { say: '它可以飞。', of: (v) => v.kind === 'bird', key: '可' }, water: { say: '它住在水里。', of: (v) => v.kind === 'fish', key: '住' }, grass: { say: '它爱吃草。', of: (v) => HERB.includes(v.kind), key: '草' }, nograss: { say: '它不吃草。', of: (v) => !HERB.includes(v.kind), key: '不' }, ...Object.fromEntries(['cat', 'dog', 'bird', 'sheep', 'horse', 'cow', 'rabbit', 'fish'].map((k) => ['not-' + k, { say: `它不是${NAMES[k]}。`, of: (v) => v.kind !== k, key: '不' }])), ...Object.fromEntries(Object.keys(HAS).flatMap((k) => [1, 2, 3].map((n) => [`has-${k}-${n}`, { say: `它有${NUMS[n]}${HAS[k]}。`, of: (v) => v.item === k && v.n === n, key: { book: '书', pen: '笔', flower: '花', apple: '苹', peach: '桃' }[k] }]))) };
export const SPOKEN2 = { 16: () => ['推', '拉', '不动', ...['找', '拿', '放'].flatMap((v) => Object.keys(HEAP).map((k) => heapSay(v, k)))], 17: () => [...Object.keys(EAT).flatMap((k) => [1, 2, 3].flatMap((n) => [NUMS[n] + EAT[k], '给我' + NUMS[n] + EAT[k]])), ...Object.keys(PEN).flatMap((k) => [PEN[k].draw, ...(PEN[k].write ? [true, false].map((z) => penRead(penSay('write', k, () => z))) : [])].filter(Boolean))], 18: () => [...CHAIN.flat(), ...RULE.map((r) => r.say), ...Object.values(HINTS).map((h) => h.say), ...Object.values(NAMES)] };
// 猜猜是谁的一盘：几张牌、一个谜底、几句话。每句话都盖掉至少一张，最后只剩谜底；数目容易两说的那种话不用
export const riddle = (n, words) => { const KS = ['cat', 'dog', 'bird', 'rabbit', 'sheep', 'horse', 'cow', 'fish'], IT = Object.keys(HAS), any = (l) => l[Math.floor(Math.random() * l.length)]; for (let t = 0; t < 4000; t++) { const cards = [], ks = Array.from({ length: Math.ceil(n * .66) }, () => any(KS)), is = Array.from({ length: Math.ceil(n * .5) }, () => any(IT)); for (let k = 0; cards.length < n && k < 60; k++) { const v = { kind: any(ks), item: any(is), n: 1 + Math.floor(Math.random() * 3) }; if (!cards.some((o) => o.kind === v.kind && o.item === v.item)) cards.push(v); } if (cards.length < n) continue; const who = any(cards), clues = []; let left = [...cards]; for (let k = 0; k < words && left.length > 1; k++) { const last = k === words - 1, opts = Object.entries(HINTS).filter(([id, h]) => { if (clues.includes(id) || !h.of(who)) return false; if (/grass/.test(id) && left.some((v) => v.kind === 'fish')) return false; const [, it, m] = id.split('-'); if (id.startsWith('has-') && left.some((v) => v.item === it && v.n > +m)) return false; const r = left.filter(h.of).length; return last ? r === 1 : r > 1 && r < left.length && r >= words - k; }); if (!opts.length) break; const [id, h] = any(opts); clues.push(id); left = left.filter(h.of); } if (left.length === 1 && clues.length === words) return { cards, who: cards.indexOf(who), clues }; } return null; };

// ---- 第一组放纸飞机的纸条：一张写一件事，再玩几局，一张写两件 ----
export const SWAP = { 大: '小', 小: '大', 来: '去', 去: '来' }, GO4 = [['大', '来'], ['大', '去'], ['小', '来'], ['小', '去']];
// 挨着的两张不一样，每一种都轮得到
const mixed = (n, shuffle) => { const l = []; while (l.length < n) { const k = shuffle(GO4); if (l.length && l.at(-1).join() === k[0].join()) k.push(k.shift()); l.push(...k); } return l.slice(0, n); };
// n：天上有几架；read：先念一遍。头几张念出来，后面的自己看字
export function tickets(hard, shuffle) {
  if (!hard) return [...shuffle(['来', '去']).map((d) => ({ parts: [['', d]], n: 1, read: true })), ...mixed(6, shuffle).map((p, i) => ({ parts: [p], n: 2, read: i < 2 }))];
  if (hard === 1) return mixed(8, shuffle).map((p) => ({ parts: [p], n: 3 }));
  const k = hard > 2 ? 6 : 5; return mixed(k, shuffle).map(([s, d]) => ({ parts: [[s, d], [SWAP[s], SWAP[d]]], n: hard > 2 ? 4 : 3 }));
}
// 写在纸条上的字；中间画着一架飞机，念的时候把“飞机”也念出来
export const written = (parts) => parts.length > 1 ? parts.map((p) => p.join('')).join('，') + '。' : parts[0].join('') + '！';
export const spoken = (parts) => parts.length > 1 ? parts.map(([s, d]) => s + '飞机' + d).join('，') + '。' : parts[0][0] ? `${parts[0][0]}飞机，${parts[0][1]}吧！` : parts[0][1] + '吧！';
export const GLIDE_SAY = [...['来', '去'].map((d) => [['', d]]), ...GO4.map((p) => [p]), ...GO4.map(([s, d]) => [[s, d], [SWAP[s], SWAP[d]]])].map(spoken);
