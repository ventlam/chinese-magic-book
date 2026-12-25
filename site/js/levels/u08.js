// 08 给谁的信：他她它 / 们叫个 / 见吗把给。他、她、它念出来一样，只能靠看字和看人来分，不出听音找字的题
import { post } from '../lang.js';
const GIFTS = ['red', 'white', 'yellow', 'blue', 'fish'], WHO = ['he', 'she', 'it', 'me'], CATS = ['bai', 'hua', 'huang'];
let POOL;
export default {
  lang: 'post', title: '给谁的信', badge: 'post', guide: '读读纸条，照着它安排。',
  pool() { // 小鱼只给小猫，花给人
    if (POOL) return POOL; const o = [], P = ['他', '她', '我'], F = ['红', '白', '黄'], N = ['小白', '小花', '小黄'];
    for (const p of P) for (const f of [...F, '蓝']) o.push(`把${f}花给${p}。`, `把小鱼给它，把${f}花给${p}。`); o.push('把小鱼给它。');
    for (const p of P) for (const q of P) if (p !== q) for (const f of F) for (const g of F) if (f !== g) o.push(`把${f}花给${p}，把${g}花给${q}。`); for (const p of P) for (const q of P) if (p !== q) o.push(`红花是${p}的，白花是${q}的。`);
    for (const w of ['他', '她', '它', '他们', '她们', '它们', '小猫', '小狗', '小鸟']) o.push(`你看见${w}了吗？`); for (const a of N) for (const b of N) if (a !== b) o.push(`这个叫${a}，那个叫${b}。`); return POOL = o; },
  ui(t) {
    const on = post(t); if (!on) return null; const e = on.expect;
    if (on.kind === 'see') { const w = e.who, one = w.replace(/s$/, ''); return { on, slots: [{ key: 'who', opts: on.set === 'pet' ? ['cat', 'dog', 'bird'] : on.set === 'many' ? ['hes', 'shes', 'its', one] : ['he', 'she', 'it', w + 's'] }] }; }
    if (on.kind === 'name') { const to = ['near', 'far']; return { on, how: 'put', slots: to.map((key) => ({ key, opts: CATS })), put: { one: true, need: 2, items: CATS.map((id) => ({ id, pic: 'c-' + id, to })), read: (l) => Object.fromEntries(l.map((p) => [p.at, p.item.id])) } }; }
    return { on, how: 'give', slots: WHO.map((key) => ({ key, opts: ['none', ...GIFTS] })), put: { one: true, need: on.order.length, items: GIFTS.map((id) => ({ id, pic: id === 'fish' ? 'fish' : 'fl-' + id, to: WHO })), read: (l) => ({ he: 'none', she: 'none', it: 'none', me: 'none', ...Object.fromEntries(l.map((p) => [p.at, p.item.id])) }) } };
  },
  pic: (id, s) => (s?.pre || '') + id,
  gaps: { 他: [['把红花给□。', ['见', '吗']]], 她: [['红花是□的，白花是我的。', ['见', '吗']]], 它: [['把小鱼给□。', ['吗', '个']]], 们: [['你看见他□了吗？', ['个', '给']]], 叫: [['这个□小白，那个叫小花。', ['们', '吗']]], 个: [['这□叫小白，那个叫小花。', ['见', '吗']]], 见: [['你看□小猫了吗？', ['们', '吗']]], 吗: [['你看见她了□？', ['把', '个']]], 把: [['□红花给她。', ['见', '们']]], 给: [['把红花□她。', ['吗', '个']]] },
  meet: {
    他: { word: '他来了', say: '来了一个男孩。说到男孩，就写这个字。', show: async (P) => { P.home(); await P.showOne('he'); } },
    她: { word: '她来了', say: '来了一个女孩。说到女孩，就写这个字。', show: async (P) => { P.home(); await P.showOne('she'); } },
    它: { word: '它来了', say: '小猫也来了。说到小动物，就写这个字。', show: async (P) => { P.home(); await P.showOne('it'); } },
    们: { word: '我们', say: '一个人不算，好多人站在一起，才用得上它。', show: async (P) => { P.home(); await P.showMany(); } },
    叫: { word: '大叫', say: '汪，汪。小狗张大嘴巴，在喊谁呢？', show: async (P) => { P.home(); await P.showCall(); } },
    个: { word: '一个人', say: '数一数，来了几位朋友？', show: async (P) => { P.home(); await P.showOne('he'); } },
    见: { word: '看见', say: '抬头一看，朋友就在眼前。', show: async (P) => { P.home(); await P.showSee(); } },
    吗: { word: '好吗', say: '想问别人一句话，最后常常加上它。', show: async (P) => { P.home(); await P.showAsk(); } },
    把: { word: '把手', say: '伸出小手，抓住那朵花，拿起来。', show: async (P) => { P.home(); await P.showTake(); } },
    给: { word: '给你', say: '小手往前一送，花就到她那儿去了。', show: async (P) => { P.home(); await P.showGive(); } },
  },
  // 主线：场地布置好了，这一组把请帖送到每个朋友手里
  acts: [
    { name: '分请帖', pic: 'mailbox', goal: '到邮局了。请帖堆成一座小山，先看看每一张是给谁的。', parts: ['he', 'mailbox', 'fl-red', 'zi'], done: '请帖分好了', next: '下一关：盖上邮戳，才能送出去。' },
    { name: '盖邮戳', pic: 'stamp', goal: '每张请帖都要盖一个邮戳。请帖一张一张走过来，看准了再盖。', parts: ['shes', 'stamp', 'c-hua', 'zi'], done: '邮戳都盖好了', next: '下一关：骑上车，去送请帖。' },
    { name: '骑车送信', pic: 'bike', goal: '请帖装进车筐里，出发。前面的路分成三条，听清楚该走哪一条。', parts: ['scope', 'bike', 'slip', 'fl-yellow'], done: '一车请帖都送到了', next: '下一关：还有几位朋友没找到。' },
    { name: '望远镜', pic: 'scope', goal: '还有几位朋友没找到。爬到高处，用望远镜看一看。', parts: ['slip', 'scope', 'its', 'letter'], done: '每个朋友都收到请帖了', next: '下一站：运动会要开始了。' },
  ],
  free: { t: 'make', id: 'u8-free', say: '花送给谁，你来定。', slots: ['把', ['红花', '白花', '黄花', '蓝花'], '给', ['他', '她', '我']], end: '。' },
  make: (u) => [
    // 第一关：分请帖
    { r: 0, p: 0, t: 'script', id: 'start', run: async (g) => { const P = g.play; await P.meetActors(); await P.rain(); await g.tell('请帖都写好了，要送到每个朋友手里。有三个字念起来一样，写出来不一样，看仔细了。'); } },
    { r: 0, p: 0, t: 'meet', new: '他' }, { r: 0, p: 0, t: 'meet', new: '她' }, { r: 0, p: 0, t: 'meet', new: '它' },
    { r: 0, p: 1, t: 'sort', id: 'sort', fun: 1, set: '他她它', n: 10, say: '请帖从滑梯上滑下来了。看看画上是谁，该用哪个字，就点哪个邮筒，请帖会往那边滑。', end: '三个邮筒都装得满满的。' },
    { r: 0, p: 2, t: 'note', id: 'own', text: '红花是她的，白花是他的。', say: '每位朋友还有一朵花。读读纸条，花是谁的？' },
    { r: 0, p: 3, t: 'aloud', words: ['他来了', '她来了'] },

    // 第二关：盖邮戳
    { r: 1, p: 0, t: 'meet', new: '们' }, { r: 1, p: 0, t: 'meet', new: '叫' }, { r: 1, p: 1, t: 'meet', new: '个' },
    { r: 1, p: 1, t: 'stampit', id: 'stamp', fun: 1, core: '们叫个', set: '们叫个开回人树花你', n: 7, say: '请帖一张一张走过来。听到哪个字，等它走到印章下面，就盖下去。', end: '最后一张也盖好了。' },
    { r: 1, p: 2, t: 'note', id: 'name', text: '这个叫小白，那个叫小花。', say: '两只小猫来领请帖。读读纸条，近处是谁，远处是谁？' },
    { r: 1, p: 3, t: 'aloud', words: ['我们', '一个人'] },

    // 第三关：骑车送信
    { r: 2, p: 0, t: 'meet', new: '见' }, { r: 2, p: 0, t: 'meet', new: '吗' }, { r: 2, p: 0, t: 'meet', new: '把' }, { r: 2, p: 1, t: 'meet', new: '给' },
    { r: 2, p: 1, t: 'bike', id: 'bike', fun: 1, core: '见吗把给们叫个', set: '见吗把给们叫个红看爸家', n: 9, say: '前面有三条路，路牌上都写着字。听到哪个字，就骑到哪一条路上。', end: '叮铃铃，请帖都送到了。' },
    { r: 2, p: 2, t: 'gap', id: 'gap1', list: [['□红花给她。', '把', ['见', '们']], ['你看见她了□？', '吗', ['把', '个']]] },
    { r: 2, p: 3, t: 'note', id: 'practice', text: u.practice, main: true, say: '邮筒旁边站着四位朋友。读读纸条，把花送对。' },
    { r: 2, p: 3, t: 'aloud', words: ['看见', '给你'] },

    // 第四关：望远镜
    { r: 3, p: 0, t: 'inside' },
    { r: 3, p: 0, t: 'note', id: 'transfer', text: u.transfer, cold: true, spare: ['把黄花给他，把红花给我。', '把小鱼给它，把蓝花给她。', '把红花给我，把白花给她。'], say: '新纸条来了。有人收得到，有人收不到。自己读，再送过去。' },
    { r: 3, p: 1, t: 'scope', id: 'scope', fun: 1, set: '他她它们见', n: 5, says: ['你看见他们了吗', '你看见她们了吗', '你看见它们了吗', '你看见小鸟了吗', '你看见他了吗', '你看见她了吗'], say: '拖着望远镜看一看。纸条上问的是谁，找到了就点一下。', end: '都找到了，一个也没有落下。' },
    { r: 3, p: 2, t: 'note', id: 'extra0', text: u.extra[0], say: '小精灵跑来问你。问的是谁呢？' },
    { r: 3, p: 3, t: 'send', id: 'send', tpl: ['X', 'Y'] },
    { r: 3, p: 3, t: 'script', id: 'gift', run: async (g) => { const P = g.play; P.clear(); P.home(); P.line(); await P.rain(); await P.showMany(); await P.cheer(); await g.tell('朋友们都收到请帖了。明天一早，运动会就开始。'); g.badge('post'); } },
  ],
};
