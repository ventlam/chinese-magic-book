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
