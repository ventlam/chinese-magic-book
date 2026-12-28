// 14 谁的尾巴长：鸡鸭兔 / 虫青蛙 / 龙尾巴长
import { pond, WILDS } from '../lang.js';
const PLACES = ['river', 'bridge', 'hill', 'home'], FOOD = { bug: 'bug', grass: 'f-grass', fish: 'f-fish' }, HUES = ['白', '青', '红', '黄'], SCALES = ['white', 'green', 'red', 'yellow'];
let POOL;
export default {
  lang: 'pond', title: '谁的尾巴长', badge: 'pond', guide: '读读纸条，照着来办。',
  pool() { // 谁吃什么，只写真的会吃的；小鸡和小兔不下河
    if (POOL) return POOL; const o = [], EAT = { 小鸡: ['虫'], 小鸭: ['鱼', '虫'], 小兔: ['草'], 青蛙: ['虫'] }, GO = { 小鸡: ['回家', '上山', '上桥'], 小鸭: ['下河', '回家', '上桥'], 小兔: ['上桥', '上山', '回家'], 青蛙: ['下河', '上桥', '回家'] };
    for (const a of HUES) for (const b of HUES) if (a !== b) o.push(`${a}龙的尾巴长，${b}龙的尾巴不长。`, `${a}龙的尾巴不长，${b}龙的尾巴长。`);
    for (const a in EAT) for (const b in EAT) if (a !== b) { for (const x of EAT[a]) for (const y of EAT[b]) o.push(`${a}吃${x}，${b}${x === y ? '也' : ''}吃${y}。`); GO[a].forEach((x, i) => GO[b].forEach((y, j) => { if (x !== y && (i + j) % 2) o.push(`${a}${x}，${b}${y}。`); })); }
    return POOL = o; },
  ui(t) {
    const on = pond(t); if (!on) return null; const K = on.kind;
    if (K === 'tail') { const who = SCALES.filter((k) => on.who.includes(k)); return { on: { ...on, who }, how: 'tail', slots: who.map((key) => /* 哪条龙在前是定好的，不跟着纸条走，不然先选的那条就是纸条上先说的 */ ({ key, opts: ['long', 'short'], pre: `dr-${key}-`, why: 'tail' })) }; }
    if (K === 'eat') { const ids = on.both ? ['bug', 'bug2', 'grass', 'fish'] : ['bug', 'grass', 'fish'], read = (l) => ({ ...Object.fromEntries(WILDS.map((k) => [k, 'none'])), ...Object.fromEntries(l.map((p) => [p.at, p.item.id.replace(/\d$/, '')])) }); return { on, how: 'dish', slots: WILDS.map((key) => ({ key, opts: on.guests.includes(key) ? ['none', 'bug', 'grass', 'fish'] : ['none'], why: 'dish' })), put: { one: true, full: true, need: 2, items: ids.map((id) => ({ id, pic: FOOD[id.replace(/\d$/, '')], to: on.guests })), read } }; }
    return { on, how: 'cross', slots: WILDS.map((key) => ({ key, opts: ['stay', ...PLACES], why: 'way' })), put: { one: true, full: true, need: 2, items: WILDS.map((id) => ({ id, to: PLACES })), read: (l) => ({ ...Object.fromEntries(WILDS.map((k) => [k, 'stay'])), ...Object.fromEntries(l.map((p) => [p.item.id, p.at])) }) } };
  },
  pic: (id, s) => (s?.pre || '') + id,
  gaps: { 鸡: [['小□吃虫，青蛙也吃虫。', ['们', '吗']]], 鸭: [['小□下河，小兔上桥。', ['们', '吗']]], 兔: [['小鸭下河，小□上桥。', ['们', '吗']]], 虫: [['小兔吃草，小鸡吃□。', ['们', '把']]], 青: [['小鸡吃虫，□蛙也吃虫。', ['们', '把']]], 蛙: [['小鸡吃虫，青□也吃虫。', ['们', '把']]], 龙: [['白□的尾巴长，青龙的尾巴不长。', ['们', '把']]], 尾: [['白龙的□巴长，青龙的尾巴不长。', ['们', '把']]], 巴: [['白龙的尾□长，青龙的尾巴不长。', ['们', '见']]], 长: [['白龙的尾巴□，青龙的尾巴不长。', ['们', '把']]] },
  meet: {
    鸡: { word: '小鸡', say: '黄黄的，毛茸茸的，走到哪儿都叽叽叫。', show: async (P) => { P.home(); await P.showOne('chick'); } },
    鸭: { word: '小鸭', say: '嘴巴扁扁的，走路一摇一摆，最爱玩水。', show: async (P) => { P.home(); await P.showOne('duck'); } },
    兔: { word: '小兔', say: '两只耳朵竖得高高的，走路一蹦一蹦。', show: async (P) => { P.home(); await P.showOne('rabbit', 1.35); } },
    虫: { word: '小虫', say: '小小的，软软的，在叶子上慢慢地爬。', show: async (P) => { P.home(); await P.showOne('bug', 1.7); } },
    青: { word: '青草', say: '春天的草地，一眼看过去都是这种颜色。', show: async (P) => { P.home(); await P.showGrass(); } },
    蛙: { word: '青蛙', say: '蹲在荷叶上呱呱叫，一跳跳得好远。', show: async (P) => { P.home(); await P.showOne('frog'); } },
    龙: { word: '小龙', say: '头上有小小的角，长大了，还会飞到天上去。', show: async (P) => { P.home(); await P.showOne('dragon', 1.4); } },
    尾: { word: '尾巴', say: '它长在身子最后面，小猫有，小狗也有。', show: async (P) => { P.home(); await P.showTail(4); } },
    巴: { word: '尾巴', say: '小狗一高兴，就把它摇来摇去。', show: async (P) => { P.home(); await P.showTail(6); } },
    长: { word: '长长的', say: '你看，小龙在这头，尾巴尖都到那头去了。', show: async (P) => { P.home(); await P.showLong(); } },
  },
  // 主线：大蛋搬到池塘边晒太阳，朋友们轮流守着它，等到小龙钻出来
  acts: [
    { name: '回家啦', pic: 'herd', goal: '太阳快下山了，小鸡、小鸭和小兔还在草地上乱跑。用手指赶着它们，回到自己的家。', parts: ['chick', 'herd', 'duck', 'zi'], done: '大家都回家了', next: '大蛋又晃了一下。下一关：河边飞来好多小虫。' },
    { name: '青蛙吐舌头', pic: 'tongue', goal: '青蛙肚子饿了，小虫飞来飞去。瞄准了再吐舌头，一口一只。', parts: ['frog', 'tongue', 'bug', 'zi'], done: '青蛙吃饱了', next: '听，蛋壳咔咔响！下一关就知道是谁了。' },
    { name: '小龙长尾巴', pic: 'slither', goal: '蛋壳要裂开了！快来看看，里面到底是谁？', parts: ['egg', 'dragon', 'slither', 'dr-white-long'], done: '小龙有一条长长的尾巴了', next: '小龙的鼻子痒痒的。不好，它要打喷嚏了！' },
    { name: '泡泡龙', pic: 'bubble', goal: '阿嚏！小龙喷出一大片泡泡，把朋友们都关在里面了。瞄准泡泡，救它们出来。', parts: ['slip', 'bubble', 'rabbit', 'letter'], done: '朋友们都救出来了', next: '小龙一直看着天上的云。它想家了。' },
  ],
  free: { t: 'make', id: 'u14-free', say: '两条小龙，谁的尾巴长？你来定。', slots: [HUES, '龙的尾巴长，', HUES, '龙的尾巴不长'], differ: [0, 2], end: '。' },
  make: (u) => [
    // 第一关：回家啦
    { r: 0, p: 0, t: 'script', id: 'start', run: async (g) => { const P = g.play; P.home(); await P.flockIn(); await g.tell('大蛋搬到池塘边晒太阳。大家都跑来看：你什么时候出来呀？'); P.clear(); P.home(); } },
    { r: 0, p: 0, t: 'meet', new: '鸡' }, { r: 0, p: 0, t: 'meet', new: '鸭' }, { r: 0, p: 0, t: 'meet', new: '兔' },
    { r: 0, p: 1, t: 'herd', id: 'herd', fun: 1, say: '手指按在草地上，它们就会躲开。看清门上的字，把它们赶进自己的家。', end: '小门关好了，大家睡个好觉。' },
    { r: 0, p: 2, t: 'note', id: 'trip', text: u.extra[1], say: '天亮了，大家出门去玩。读一读，它们要去哪里？' },
    { r: 0, p: 3, t: 'aloud', words: ['小鸡', '小鸭', '小兔'] },

    // 第二关：青蛙吐舌头
    { r: 1, p: 0, t: 'meet', new: '虫' }, { r: 1, p: 0, t: 'meet', new: '青' }, { r: 1, p: 0, t: 'meet', new: '蛙' },
    { r: 1, p: 1, t: 'tongue', id: 'tongue', fun: 1, say: '听一听，青蛙想吃哪个字？红线对准那只小虫的时候，马上点“吐舌头”。', end: '青蛙摸摸肚子，呱，吃饱啦。' },
    { r: 1, p: 2, t: 'note', id: 'lunch', text: u.extra[0], say: '中午了，朋友们也饿了。读一读，它们要吃什么？' },
    { r: 1, p: 3, t: 'gap', id: 'gap1', list: [['小鸡吃虫，青□也吃虫。', '蛙', ['们', '把']], ['小鸭下河，小□上桥。', '兔', ['们', '吗']]] },
    { r: 1, p: 3, t: 'aloud', words: ['小虫', '青草', '青蛙'] },

    // 第三关：小龙长尾巴
    { r: 2, p: 0, t: 'script', id: 'hatch', run: async (g) => { const P = g.play; P.home(); await P.hatch(); await g.tell('是一条小龙！它眨眨眼睛，第一个看见的就是你。'); await P.cheer(); P.clear(); P.home(); } },
    { r: 2, p: 1, t: 'meet', new: '龙' }, { r: 2, p: 1, t: 'meet', new: '尾' }, { r: 2, p: 1, t: 'meet', new: '巴' }, { r: 2, p: 1, t: 'meet', new: '长' },
    { r: 2, p: 2, t: 'slither', id: 'slither', fun: 1, say: '小龙跟着你的手指走。听到哪个字，就去吃哪个字，尾巴会越来越长。', end: '小龙回头一看，哇，尾巴这么长了！' },
    { r: 2, p: 3, t: 'note', id: 'practice', text: u.practice, main: true, say: '天上飞来两条小龙，想和它比一比尾巴。读读纸条，照着给它们装上。' },
    { r: 2, p: 3, t: 'aloud', words: ['小龙', '尾巴', '长长的'] },

    // 第四关：泡泡龙
    { r: 3, p: 0, t: 'inside' },
    { r: 3, p: 0, t: 'note', id: 'transfer', text: u.transfer, cold: true, spare: ['红龙的尾巴不长，青龙的尾巴长。', '黄龙的尾巴长，青龙的尾巴不长。', '红龙的尾巴长，青龙的尾巴不长。'], say: '又有两条小龙飞来了。这一张，自己读。' },
    { r: 3, p: 1, t: 'bubble', id: 'bubble', fun: 1, say: '听一听要打哪个字，再点一点写着它的泡泡。挨在一起的，会一起破。', end: '泡泡全破了，朋友们一个一个跳了下来。' },
    { r: 3, p: 2, t: 'note', id: 'supper', text: '小兔吃草，小鸭吃鱼。', say: '忙了一天，该吃晚饭了。读一读，它们要吃什么？' },
    { r: 3, p: 3, t: 'send', id: 'send', tpl: ['YE', 'YF'] },
    { r: 3, p: 3, t: 'script', id: 'gift', run: async (g) => { const P = g.play; P.clear(); P.home(); await P.friends(); await P.cheer(); await g.tell('小龙有了好多朋友。可是到了晚上，它总是看着天上的云。它的家，就在那上面。'); g.badge('pond'); } },
  ],
};
