// 11 点心铺开张：吃喝奶 / 米饭瓜 / 果桃苹蛋
import { shop, EATERS } from '../lang.js';
// 谁爱吃什么，照着平常的样子来：马吃草也吃苹果，猫吃鱼也喝奶
const TASTE = { 我: ['喝牛奶', '喝水', '吃苹果', '吃桃子', '吃米饭', '吃瓜', '吃蛋'], 爸爸: ['喝水', '吃瓜', '吃米饭', '吃鱼', '吃桃子'], 妈妈: ['喝水', '吃瓜', '吃米饭', '吃桃子', '吃苹果'], 小猫: ['喝奶', '吃鱼', '喝水'], 小狗: ['喝水', '喝奶'], 小牛: ['吃草', '喝水'], 小马: ['吃草', '吃苹果', '喝水'], 小羊: ['吃草', '喝水', '喝奶'] };
const LIKES = ['米饭', '苹果', '桃子', '瓜', '蛋'], f = (k) => 'f-' + k; let POOL;
export default {
  lang: 'shop', title: '点心铺开张', badge: 'shop', guide: '读读纸条，照着端上去。',
  pool() {
    if (POOL) return POOL; const o = [], W = Object.keys(TASTE); for (const a of W) for (const b of W) if (a !== b) { if (b === '我' || !['我', '爸爸', '妈妈'].includes(b) || a === '我' || a === '爸爸') for (const x of TASTE[a]) for (const y of TASTE[b]) if (x.slice(1) !== y.slice(1) && !(x.endsWith('奶') && y.endsWith('奶')) && (o.length % 3 === 0 || (a + b).length < 4)) o.push(`${a}${x}，${b}${y}。`); }
    for (const [a, b, x] of [['爸爸', '我', '吃瓜'], ['妈妈', '我', '吃桃子'], ['爸爸', '妈妈', '吃米饭'], ['小牛', '小羊', '吃草'], ['小猫', '小狗', '喝水'], ['小马', '我', '吃苹果']]) o.push(`${a}${x}，${b}也${x}。`);
    for (const a of LIKES) for (const b of LIKES) if (a !== b) o.push(`我爱吃${a}，也爱吃${b}。`); for (const a of ['桃子', '苹果', '小鸟']) for (const b of ['小猫', '小狗', '小羊']) o.push(`树上有${a}，树下有${b}。`); return POOL = o; },
  ui(t) {
    const on = shop(t); if (!on) return null; const K = on.kind;
    if (K === 'like') return { on, how: 'like', toggle: 'like', slots: ['rice', 'apple', 'peach', 'melon', 'egg'].map((k) => ({ key: k, pic: f(k), opts: ['in', 'out'], why: 'like' })) };
    if (K === 'tree') return { on, slots: [{ key: 'up', pic: 'tr-up', opts: ['peach', 'apple', 'bird'], pre: 'n-', why: 'scene' }, { key: 'down', pic: 'tr-down', opts: ['cat', 'dog', 'sheep'], pre: 'n-', why: 'scene' }] };
    const ids = on.both ? [on.dishes[0], on.dishes[0] + '2', ...on.dishes.slice(1)] : on.dishes, kinds = on.dishes; return { on, how: 'dish', slots: EATERS.map((key) => ({ key, opts: on.guests.includes(key) ? ['none', ...kinds] : ['none'], why: 'dish' })), put: { one: true, full: true, need: 2, items: ids.map((id) => ({ id, pic: f(id.replace(/\d$/, '')), to: on.guests })), read: (l) => ({ ...Object.fromEntries(EATERS.map((k) => [k, 'none'])), ...Object.fromEntries(l.map((p) => [p.at, p.item.id.replace(/\d$/, '')])) }) } };
  },
  pic: (id, s) => { const k = (s?.pre || '') + id; return { 'n-peach': 'f-peach', 'n-apple': 'f-apple', 'n-bird': 'bird', 'n-cat': 'cat', 'n-dog': 'dog', 'n-sheep': 'sheep' }[k] || k; },
  gaps: { 吃: [['我喝牛奶，小马□苹果。', ['吗', '们']]], 喝: [['小羊□水，我吃桃子。', ['吗', '们']]], 奶: [['我喝牛□，小马吃苹果。', ['见', '个']]], 米: [['我吃□饭，爸爸吃瓜。', ['们', '吗']]], 饭: [['我吃米□，爸爸吃瓜。', ['见', '们']]], 瓜: [['我吃米饭，爸爸吃□。', ['们', '见']]], 果: [['我喝牛奶，小马吃苹□。', ['们', '见']]], 桃: [['小羊喝水，我吃□子。', ['们', '见']]], 苹: [['我喝牛奶，小马吃□果。', ['们', '见']]], 蛋: [['我爱吃米饭，也爱吃□。', ['们', '见']]] },
  meet: {
    吃: { word: '吃鱼', say: '张开嘴，咬一大口，真香！', show: async (P) => { P.home(); await P.showEat('fish', 'cat'); } },
    喝: { word: '喝水', say: '端起杯子，咕咚，咕咚，真解渴。', show: async (P) => { P.home(); await P.showEat('water', 'dog'); } },
    奶: { word: '牛奶', say: '白白的，香香的，早上来一大杯。', show: async (P) => { P.home(); await P.showMilk(); } },
    米: { word: '大米', say: '一粒一粒，又小又白，煮熟了才香。', show: async (P) => { P.home(); await P.showSack(); } },
    饭: { word: '米饭', say: '刚盛出来的一大碗，还冒着热气呢。', show: async (P) => { P.home(); await P.showFood('rice'); } },
    瓜: { word: '西瓜', say: '绿皮红瓤，切开来，又甜又多汁。', show: async (P) => { P.home(); await P.showFood('melon', 1.5); } },
    果: { word: '水果', say: '红的，黄的，都是树上结出来的，又香又甜。', show: async (P) => { P.home(); await P.showFood(['apple', 'peach']); } },
    桃: { word: '桃子', say: '粉粉的，毛茸茸的，咬一口，汁水直流。', show: async (P) => { P.home(); await P.showFood('peach'); } },
    苹: { word: '苹果', say: '圆圆的，红红的，咬一口，又脆又甜。', show: async (P) => { P.home(); await P.showFood('apple'); } },
    蛋: { word: '鸡蛋', say: '圆溜溜的，外面有一层硬硬的壳，要轻轻敲开。', show: async (P) => { P.home(); await P.showFood('egg'); } },
  },
  // 主线：点心铺开张的这一天，从早上第一批客人，忙到点心全卖光
  acts: [
    { name: '第一批客人', pic: 'pour', goal: '点心铺今天开张，门口早就排好了队。先看客人手里的条子，再把吃的喝的端上来。', parts: ['f-milk', 'pour', 'f-fish', 'zi'], done: '第一批客人吃饱了', next: '下一关：去煮一大锅饭。' },
    { name: '煮一锅饭', pic: 'stir', goal: '要煮一大锅饭啦。米袋一开，大米哗啦啦往下流。画一道斜斜的坡，让大米流进锅里。', parts: ['f-rice', 'stir', 'f-melon', 'zi'], done: '一大锅饭煮好了', next: '下一关：点心出炉了。' },
    { name: '切点心', pic: 'slice', goal: '点心出炉了，一个个蹦得老高。听清楚要哪一个，手指一划就切开。', parts: ['f-apple', 'slice', 'slip', 'f-egg'], done: '点心都切好了', next: '下一关：盖上盖子，端上桌。' },
    { name: '猜盖子', pic: 'lids', goal: '客人越来越多，点心都盖着盖子端上来。盯住要的那一盘，别让它溜走。', parts: ['slip', 'lids', 'f-peach', 'letter'], done: '点心全卖光了', next: '下一站：天黑了，去河边看灯。' },
  ],
  free: { t: 'make', id: 'u11-free', say: '今天吃什么，喝什么，你来定。', slots: ['我', ['吃苹果', '吃桃子', '吃米饭', '喝水'], '，小马', ['吃苹果', '吃草', '喝水']], differ: [1, 3], end: '。' },
  make: (u) => [
    // 第一关：第一批客人
    { r: 0, p: 0, t: 'script', id: 'start', run: async (g) => { const P = g.play; await P.meetActors(); await P.open(); await g.tell('天亮了，点心铺开张啦！瞧，客人一早就来了。'); P.clear(); P.home(); } },
    { r: 0, p: 0, t: 'meet', new: '吃' }, { r: 0, p: 0, t: 'meet', new: '喝' }, { r: 0, p: 0, t: 'meet', new: '奶' },
    { r: 0, p: 1, t: 'pour', id: 'pour', fun: 1, n: 7, say: '客人手里拿着条子。条子上写着要什么，就点什么。要是喝的，再按住大按钮，把杯子倒满。', end: '客人吃饱喝足，笑着走了。' },
    { r: 0, p: 2, t: 'note', id: 'pets', text: '小猫喝奶，小狗喝水。', say: '又坐下三位。有一位还没想好要什么，先不用管它。读读纸条，把东西端过去。' },
    { r: 0, p: 3, t: 'aloud', words: ['吃鱼', '喝水', '牛奶'] },

    // 第二关：煮一锅饭
    { r: 1, p: 0, t: 'meet', new: '米' }, { r: 1, p: 0, t: 'meet', new: '饭' }, { r: 1, p: 1, t: 'meet', new: '瓜' },
    { r: 1, p: 1, t: 'stir', id: 'stir', core: '米饭瓜', set: '米饭瓜吃喝奶', n: 6, fun: 1, say: '听到哪个字，就让大米流进哪口锅。手指在米袋下面画一道斜斜的坡，大米就顺着坡流下去。', end: '锅盖一掀，满屋子都是香味。' },
    { r: 1, p: 2, t: 'note', id: 'lunch', text: '我吃米饭，爸爸吃瓜。', say: '到中午了，一家人也来坐一坐。读读纸条，该端什么上去？' },
    { r: 1, p: 3, t: 'aloud', words: ['吃饭', '米饭', '吃瓜'] },

    // 第三关：切点心
    { r: 2, p: 0, t: 'meet', new: '果' }, { r: 2, p: 0, t: 'meet', new: '桃' }, { r: 2, p: 0, t: 'meet', new: '苹' }, { r: 2, p: 1, t: 'meet', new: '蛋' },
    { r: 2, p: 1, t: 'slice', id: 'slice', fun: 1, core: '果桃苹蛋', set: '果桃苹蛋米饭瓜吃喝奶', n: 8, say: '听到哪个字，就切开哪一块。手指从它身上划过去。没划着也不要紧，它还会再蹦起来。', end: '一块一块，切得又快又齐。' },
    { r: 2, p: 2, t: 'gap', id: 'gap1', list: [['我喝牛奶，小马吃苹□。', '果', ['们', '见']], ['我吃米饭，爸爸吃□。', '瓜', ['们', '见']]] },
    { r: 2, p: 3, t: 'note', id: 'practice', text: u.practice, main: true, say: '新出炉的点心端上桌。读读纸条，可别端错了。' },
    { r: 2, p: 3, t: 'aloud', words: ['水果', '桃子', '苹果'] },

    // 第四关：猜盖子
    { r: 3, p: 0, t: 'inside' },
    { r: 3, p: 0, t: 'note', id: 'transfer', text: u.transfer, cold: true, spare: ['小马喝水，我吃苹果。', '小羊吃草，我吃桃子。', '小牛喝水，我吃桃子。'], say: '新纸条来了。自己读，再照着端上去。' },
    { r: 3, p: 1, t: 'lids', id: 'lids', fun: 1, core: '果桃苹蛋米饭瓜奶', set: '果桃苹蛋米饭瓜吃喝奶', n: 6, say: '听到哪个字，先点一点那一盘。盖上盖子，盘子就跑来跑去。盯住它，停下来再把它找出来。', end: '最后一盘也端走了，点心全卖光啦。' },
    { r: 3, p: 2, t: 'note', id: 'like', text: u.extra[0], say: '忙了大半天，轮到自己尝一尝了。读读纸条，该点哪两样？' },
    { r: 3, p: 3, t: 'send', id: 'send', tpl: ['6', '7'] },
    { r: 3, p: 3, t: 'script', id: 'gift', run: async (g) => { const P = g.play; P.clear(); P.home(); await P.sold(); await P.cheer(); await g.tell('盘子空了，锅也空了，点心一个没剩。天黑了，河边亮起了灯，大家说好一起去看。'); g.badge('shop'); } },
  ],
};
