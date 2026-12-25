// 13 一张小订单：两双条 / 棵朵片 / 块本张支
import { yard } from '../lang.js';
const CROPS = ['lawn', 'tree', 'flower', 'rock'], TAKERS = ['dad', 'mum', 'cat', 'dog'], SPOTS = ['big', 'small', 'tree'], GOODS = { book: 'th-book', pen: 'th-pen', picture: 'th-picture', shoes: 'th-shoes', bloom: 'th-bloom', fish: 'f-fish', melon: 'f-melon' };
let POOL;
export default {
  lang: 'yard', title: '一张小订单', badge: 'yard', guide: '读读单子，照着来办。',
  pool() {
    if (POOL) return POOL; const o = [], N = ['一', '两', '三', '四', '五'], K = ['片草地', '棵树', '朵花', '块石头'], U = ['本', '支', '张', '块'], P = ['爸爸', '妈妈'], A = ['小猫', '小狗'];
    for (let a = 0; a < 3; a++) for (let b = 1; b < 4; b++) for (let c = 2; c < 5; c++) for (let i = 0; i < 4; i++) { const k = K.filter((_, j) => j !== i); if ((a + b * 2 + c + i) % 5 === 0 && !(k[0] === K[0] && a > 2)) o.push(`${N[a]}${k[0]}，${N[b]}${k[1]}，${N[c]}${k[2]}。`); }
    for (const x of K) for (const y of K) if (x !== y) o.push(`两${x}，三${y}。`); for (const x of U) for (const y of U) if (x !== y) o.push(`给我一${x}红的，一${y}白的。`, `给我一${x}白的，一${y}红的。`);
    const G = ['本', '支', '张', '双', '朵花']; for (const x of G) for (const y of G) if (x !== y) { o.push(`这${x}给爸爸，那${y}给妈妈。`, `这${x}给妈妈，那${y}给爸爸。`); } for (const p of P) for (const a of A) o.push(`这双给${p}，那条鱼给${a}。`, `这条鱼给${a}，那朵花给${p}。`); o.push('这条鱼给小猫，那块瓜给小狗。', '这块瓜给小狗，那条鱼给小猫。');
    const W = ['块大石头上', '块小石头上', '棵大树下'], L = ['小鸟', '小猫', '小狗']; for (const w of W) for (const l of L) o.push(`那${w}有一只${l}。`); W.forEach((w, i) => W.forEach((v, j) => { if (i !== j) o.push(`那${w}有一只${L[(i + j) % 3]}，那${v}有一只${L[(i + j + 1) % 3]}。`); })); return POOL = [...new Set(o)]; },
  ui(t) {
    const on = yard(t); if (!on) return null; const K = on.kind;
    if (K === 'order') return { on, how: 'grow', slots: CROPS.map((key) => ({ key, opts: [0, 1, 2, 3, 4, 5], why: 'order' })), count: { some: true, max: 5, less: '拿掉一个', more: '多来一个', groups: CROPS.map((key) => ({ key, pic: 'y-' + key })) } };
    if (K === 'pick') return { on, how: 'pick', toggle: 'like', slots: Object.keys(on.expect).map((key) => ({ key, pic: key, opts: ['in', 'out'], why: 'pick' })) };
    if (K === 'give') { const mine = Object.values(on.expect).filter((x) => x !== 'none'), more = Object.keys(GOODS).filter((x) => !mine.includes(x) && !(mine.includes('picture') && x === 'pen')), ids = [...mine, more[(t.length + mine[0].length) % more.length]].sort(); return { on, how: 'give', slots: TAKERS.map((key) => ({ key, opts: ['none', ...ids], why: 'who' })), put: { one: true, full: true, need: 2, items: ids.map((id) => ({ id, pic: GOODS[id], to: TAKERS })), read: (l) => ({ ...Object.fromEntries(TAKERS.map((k) => [k, 'none'])), ...Object.fromEntries(l.map((p) => [p.at, p.item.id])) }) } }; }
    const who = ['bird', 'cat', 'dog']; return { on, how: 'put', slots: SPOTS.map((key) => ({ key, opts: ['none', ...who], why: 'place' })), put: { one: true, full: true, need: on.n, items: who.map((id) => ({ id, to: SPOTS })), read: (l) => ({ big: 'none', small: 'none', tree: 'none', ...Object.fromEntries(l.map((p) => [p.at, p.item.id])) }) } };
  },
  pic: (id) => id,
  gaps: { 两: [['一片草地，□棵树，三朵花。', ['们', '吗']]], 双: [['这□给爸爸，那条鱼给小猫。', ['们', '见']]], 条: [['这□鱼给小猫，那块瓜给小狗。', ['们', '吗']]], 棵: [['两□树，三朵花。', ['们', '吗']]], 朵: [['两棵树，三□花。', ['们', '吗']]], 片: [['两□草地，三棵树。', ['们', '吗']]], 块: [['两□石头，三朵花。', ['们', '吗']]], 本: [['给我一□红的，一支白的。', ['们', '吗']]], 张: [['给我一□白的，一支红的。', ['们', '吗']]], 支: [['给我一本白的，一□红的。', ['们', '吗']]] },
  meet: {
    两: { word: '两个', say: '一个苹果，再来一个苹果，左手右手都拿满了。', show: async (P) => { P.home(); await P.showTwo(); } },
    双: { word: '一双', say: '鞋子、袜子和手套，都要凑成一对才好用。', show: async (P) => { P.home(); await P.showPair(); } },
    条: { word: '一条鱼', say: '细细长长的东西，像小鱼、围巾和绳子，都这样数。', show: async (P) => { P.home(); await P.showStrip(); } },
    棵: { word: '一棵树', say: '从土里长出来的大树、小树和白菜，都这样数。', show: async (P) => { P.home(); await P.showTree(); } },
    朵: { word: '一朵花', say: '花开了，就这样数。天上的云，也这样数。', show: async (P) => { P.home(); await P.showBloom(); } },
    片: { word: '一片草地', say: '薄薄的叶子，平平的草地，都这样数。', show: async (P) => { P.home(); await P.showLawn(); } },
    块: { word: '一块石头', say: '硬硬的积木，切好的蛋糕，都这样数。', show: async (P) => { P.home(); await P.showItem('stone', undefined, 1.9); } },
    本: { word: '一本', say: '一页一页订在一起，能翻着看的，就这样数。', show: async (P) => { P.home(); await P.showItem('book'); } },
    张: { word: '一张', say: '薄薄的，平平的，像画，像纸，就这样数。', show: async (P) => { P.home(); await P.showItem('picture'); } },
    支: { word: '一支', say: '直直的，细细的，像铅笔，像蜡烛，就这样数。', show: async (P) => { P.home(); await P.showItem('pen'); } },
  },
  // 主线：小羊捡到一颗大蛋。大家给它搭窝、种花园、送礼物，蛋壳上的裂缝一关比一关多
  acts: [
    { name: '抓抓机', pic: 'claw', goal: '小羊捡到一颗大蛋，可是蛋还没有窝。抓抓机里什么都有，照着单子抓，别抓错。', parts: ['egg', 'claw', 'cat', 'zi'], done: '窝里铺得软软的', next: '蛋壳响了一下，裂开一条小缝！下一关：给它种一座花园。' },
    { name: '合一合', pic: 'merge', goal: '给大蛋种一座花园吧。两颗一样的字球碰到一起，就会长出小苗。', parts: ['y-tree', 'merge', 'y-flower', 'zi'], done: '花园种好了', next: '蛋壳上又多了一条缝。下一关：装几箱礼物送给它。' },
    { name: '装箱子', pic: 'pack', goal: '大家都想送礼物。照着单子挑，把箱子摆得满满的，一个空格也不留。', parts: ['th-book', 'pack', 'th-pen', 'dad'], done: '三箱礼物装好了', next: '不好，起风了！下一关：礼物都吹到天上去了。' },
    { name: '接一接', pic: 'catch', goal: '一阵大风，把礼物都吹上了天。推着小车，看清楚牌子再去接。', parts: ['slip', 'catch', 'y-rock', 'letter'], done: '礼物都接回来了', next: '蛋里面有声音，咚咚，咚咚。是谁在里面？' },
  ],
  free: { t: 'make', id: 'u13-free', say: '你想种什么？写一张订单，看着它长出来。', slots: ['两', ['片草地', '棵树', '朵花', '块石头'], '，', ['三', '四', '五'], ['片草地', '棵树', '朵花', '块石头']], differ: [1, 4], end: '。' },
  make: (u) => [
    // 第一关：抓抓机
    { r: 0, p: 0, t: 'script', id: 'start', run: async (g) => { const P = g.play; const lay = await P.found(); await g.tell('小羊在河边捡到一颗大蛋！它好大呀，里面会是谁呢？'); await lay(); P.clear(); P.home(); } },
    { r: 0, p: 0, t: 'meet', new: '两' }, { r: 0, p: 0, t: 'meet', new: '双' }, { r: 0, p: 0, t: 'meet', new: '条' },
    { r: 0, p: 1, t: 'claw', id: 'claw', fun: 1, say: '先读单子。左右推一推爪子，对准了再松手。', end: '软软的围巾和手套，都铺到窝里去了。' },
    { r: 0, p: 2, t: 'note', id: 'thanks', text: '这双给爸爸，那条鱼给小猫。', say: '抓上来的东西，有几样是帮别人抓的。读一读，该给谁？' },
    { r: 0, p: 3, t: 'aloud', words: ['两个', '一双', '一条鱼'] },

    // 第二关：合一合
    { r: 1, p: 0, t: 'meet', new: '棵' }, { r: 1, p: 0, t: 'meet', new: '朵' }, { r: 1, p: 0, t: 'meet', new: '片' },
    { r: 1, p: 1, t: 'merge', id: 'merge', fun: 1, say: '点哪里，字球就掉到哪里。两颗一样的碰到一起，会长出小苗。两棵一样的小苗再碰到一起，就能种进花园。', end: '小苗都搬进花园里了。' },
    { r: 1, p: 2, t: 'note', id: 'practice', text: u.practice, main: true, say: '订单来了。照着上面写的，把蛋旁边种得漂漂亮亮的。' },
    { r: 1, p: 3, t: 'aloud', words: ['一棵树', '三朵花', '一片草地'] },

    // 第三关：装箱子
    { r: 2, p: 0, t: 'meet', new: '块' }, { r: 2, p: 0, t: 'meet', new: '本' }, { r: 2, p: 1, t: 'meet', new: '张' }, { r: 2, p: 1, t: 'meet', new: '支' },
    { r: 2, p: 1, t: 'pack', id: 'pack', fun: 1, say: '先读单子，再把礼物拖进箱子。每个格子都要摆满。', end: '三只箱子，装得一个空格也没有。' },
    { r: 2, p: 2, t: 'gap', id: 'gap1', list: [['两□石头，三朵花。', '块', ['们', '吗']], ['两□树，三朵花。', '棵', ['们', '吗']]] },
    { r: 2, p: 3, t: 'note', id: 'wish', text: '给我一本红的，一支白的。', say: '小演员也想要两样东西。读一读，拿给它。' },
    { r: 2, p: 3, t: 'aloud', words: ['一块石头', '一本', '一张', '一支'] },

    // 第四关：接一接
    { r: 3, p: 0, t: 'inside' },
    { r: 3, p: 0, t: 'note', id: 'transfer', text: u.transfer, cold: true, spare: ['一片草地，三块石头，四朵花。', '三棵树，两块石头，一朵花。', '两片草地，一棵树，四朵花。'], say: '哎呀，种好的都被风吹跑了。新订单来了，自己读，再种上。' },
    { r: 3, p: 1, t: 'catch', id: 'catch', fun: 1, say: '小车的牌子上写着要接什么。拖着小车去接，别的东西会弹出去。', end: '最后一件礼物，也稳稳地接住了。' },
    { r: 3, p: 2, t: 'note', id: 'guests', text: '那块大石头上有一只小鸟，那棵大树下有一只小狗。', say: '又来了几位朋友。读一读，它们都在哪里？' },
    { r: 3, p: 3, t: 'send', id: 'send', tpl: ['YC', 'YD'] },
    { r: 3, p: 3, t: 'script', id: 'gift', run: async (g) => { const P = g.play; P.clear(); P.home(); await P.party(); await P.crackTo(3); await P.cheer(); await g.tell('花开满了，礼物也摆好了。咚咚，咚咚，蛋里面有人在敲门！'); await P.wobble(2, .24); g.badge('yard'); } },
  ],
};
