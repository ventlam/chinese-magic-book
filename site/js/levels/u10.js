// 10 河上来了谁：牛马羊 / 车船河 / 过桥石路
import { river } from '../lang.js';
const HERD = ['cow', 'horse', 'sheep'], A = ['牛', '马', '羊'];
let POOL;
export default {
  lang: 'river', title: '河上来了谁', badge: 'river', guide: '读读纸条，照着它安排。',
  pool() { // “小马上船”会读成“马上”，小马只过桥、过河
    if (POOL) return POOL; const o = [], W = ['过桥', '上船', '上车']; for (const x of A) for (const y of A) if (x !== y) { for (const p of W) for (const q of W) if (p !== q && !/马上/.test(x + p + y + q)) o.push(`小${x}${p}，小${y}${q}。`); o.push(`这是小${x}，那是小${y}。`); }
    for (const r of ['石桥', '木桥', '小船']) for (const q of ['马车', '牛车', '小羊']) o.push(`小河上有${r}，路上有${q}。`); for (const x of A) for (const p of ['桥上', '路上']) o.push(`小${x}过河，大${x}在${p}看。`); return POOL = o; },
  ui(t) {
    const on = river(t); if (!on) return null; const K = on.kind;
    if (K === 'cross') { const to = ['bridge', 'boat', 'cart']; return { on, how: 'cross', slots: HERD.map((key) => ({ key, opts: ['stay', ...to] })), put: { one: true, full: true, need: 2, items: HERD.map((id) => ({ id, to })), read: (l) => ({ cow: 'stay', horse: 'stay', sheep: 'stay', ...Object.fromEntries(l.map((p) => [p.item.id, p.at])) }) } }; }
    if (K === 'bank') { const to = ['near', 'far']; return { on, how: 'put', slots: to.map((key) => ({ key, opts: HERD, why: 'who' })), put: { one: true, full: true, need: 2, items: HERD.map((id) => ({ id, to })), read: (l) => Object.fromEntries(l.map((p) => [p.at, p.item.id])) } }; }
    if (K === 'watch') { const to = ['ford', 'bridge', 'road']; return { on, how: 'put', slots: ['small', 'big'].map((key) => ({ key, opts: to, why: 'place' })), put: { one: true, full: true, need: 2, items: [{ id: 'small', pic: on.pet + '-small', to }, { id: 'big', pic: on.pet + '-big', to }], read: (l) => Object.fromEntries(l.map((p) => [p.item.id, p.at])) } }; }
    return { on, slots: [{ key: 'river', pic: 'skyline', opts: ['stone', 'wood', 'boat'], pre: 'v-', why: 'scene' }, { key: 'road', pic: 'lane', opts: ['horsecart', 'oxcart', 'sheep'], pre: 'v-', why: 'scene' }] };
  },
  pic: (id, s) => (s?.pre || '') + id,
  gaps: { 牛: [['这是小□，那是小羊。', ['们', '把']]], 马: [['小河上有石桥，路上有□车。', ['们', '见']]], 羊: [['这是小□，那是小马。', ['吗', '给']]], 车: [['小河上有石桥，路上有马□。', ['把', '给']]], 船: [['小马过桥，小羊上□。', ['们', '见']]], 河: [['小□上有石桥，路上有马车。', ['们', '给']]], 过: [['小马□桥，小羊上船。', ['吗', '们']]], 桥: [['小马过□，小羊上船。', ['个', '见']]], 石: [['小河上有□桥，路上有马车。', ['吗', '们']]], 路: [['小河上有石桥，□上有马车。', ['把', '吗']]] },
  meet: {
    牛: { word: '小牛', say: '头上长着两只角，尾巴一甩一甩的。', show: async (P) => { P.home(); await P.showBeast('cow'); } },
    马: { word: '小马', say: '脖子上有一排长长的毛，跑起来飘呀飘。', show: async (P) => { P.home(); await P.showBeast('horse'); } },
    羊: { word: '小羊', say: '它一身白毛，卷卷的，摸上去软乎乎的。', show: async (P) => { P.home(); await P.showBeast('sheep'); } },
    车: { word: '马车', say: '轮子骨碌碌地转，米袋和果子都装在上面。', show: async (P) => { P.home(); await P.showCart(); } },
    船: { word: '小船', say: '它漂在水面上，轻轻一划，就往前走了。', show: async (P) => { P.home(); await P.showBoat(); } },
    河: { word: '小河', say: '水从山里流下来，弯弯的，长长的，一直往前流。', show: async (P) => { P.home(); await P.showRiver(); } },
    过: { word: '过来', say: '从这一边，走到那一边去。', show: async (P) => { P.home(); await P.showOver(); } },
    桥: { word: '过桥', say: '它弯着腰趴在水面上，让大家从背上走。', show: async (P) => { P.home(); await P.showBridge(); } },
    石: { word: '石头', say: '硬邦邦，沉甸甸，山上水边到处都有。', show: async (P) => { P.home(); await P.showStone(); } },
    路: { word: '马路', say: '脚下长长的一条，顺着它走，就能走到想去的地方。', show: async (P) => { P.home(); await P.showRoad(); } },
  },
  // 主线：运动会散了，大家都饿了。牛、马、羊带着东西过河，去开一间点心铺
  acts: [
    { name: '画条路', pic: 'path', goal: '运动会散了，大家都饿了。牛、马和羊要到河对岸去开一间点心铺。先画条路，把它们带到河边。', parts: ['cow', 'path', 'sheep', 'zi'], done: '三位都到了河边', next: '下一关：小车颠了一下，果子全滚出来了。' },
    { name: '斜书页', pic: 'fork', goal: '小车下山的时候颠了一下，果子骨碌碌全滚出来了。把书斜一斜，让果子滚进对的竹筐里。', parts: ['wagon', 'fork', 'skiff', 'zi'], done: '果子一个不少，都装好了', next: '下一关：石桥坏了，去修一修。' },
    { name: '修石桥', pic: 'bridge', goal: '夜里涨了水，桥上的石板全歪了。一块一块摆正，大家才走得过去。', parts: ['v-stone', 'bridge', 'slip', 'horse'], done: '石桥修好了', next: '下一关：河中间还停着几条船。' },
    { name: '打水漂', pic: 'skip', goal: '几条小船停在河中间，划船的都睡着了。打个水漂，把他们叫醒。', parts: ['slip', 'skip', 'v-horsecart', 'letter'], done: '人和货都过了河', next: '下一站：点心铺要开张了。' },
  ],
  free: { t: 'make', id: 'u10-free', say: '谁过桥，谁上船，你来定。', slots: ['小', ['牛', '马', '羊'], ['过桥', '上船', '上车'], '，小', ['牛', '马', '羊'], ['过桥', '上船', '上车']], differ: [1, 2, 4, 5], bar: '马上', end: '。' },
  make: (u) => [
    // 第一关：画条路
    { r: 0, p: 0, t: 'script', id: 'start', run: async (g) => { const P = g.play; await P.meetActors(); await P.herdIn(); await g.tell('运动会散了，大家的肚子咕咕叫。瞧，河边来了三位新朋友，说要开一间点心铺。'); P.clear(); P.home(); } },
    { r: 0, p: 0, t: 'meet', new: '牛' }, { r: 0, p: 0, t: 'meet', new: '马' }, { r: 0, p: 0, t: 'meet', new: '羊' },
    { r: 0, p: 1, t: 'road', id: 'road', fun: 1, core: '牛马羊', more: '猫狗鸟', n: 7, say: '棚子上写着谁的名字，就是谁的。按住小动物，画一条路，把它带到自己的棚子去。', end: '都到河边了，先歇一歇。' },
    { r: 0, p: 2, t: 'note', id: 'bank', text: '这是小羊，那是小牛。', say: '一位站在你身边，一位还在对岸。读读纸条，它们是谁？' },
    { r: 0, p: 3, t: 'aloud', words: ['小牛', '小马', '小羊'] },

    // 第二关：斜书页
    { r: 1, p: 0, t: 'meet', new: '车' }, { r: 1, p: 0, t: 'meet', new: '船' }, { r: 1, p: 1, t: 'meet', new: '河' },
    { r: 1, p: 1, t: 'fork', id: 'fork', core: '车船河', set: '车船河牛马羊到他跳', n: 7, fun: 1, say: '听到哪个字，就让果子滚进哪个竹筐。手指按住书的一边，书就往那边斜，果子就往那边滚。', end: '果子都装进竹筐，可以搬上船了。' },
    { r: 1, p: 2, t: 'note', id: 'ride', text: '小牛上车，小羊上船。', say: '果子装好了，有两位要先动身。读读纸条，它们坐什么走？' },
    { r: 1, p: 3, t: 'aloud', words: ['马车', '小船', '小河'] },

    // 第三关：修石桥
    { r: 2, p: 0, t: 'meet', new: '过' }, { r: 2, p: 0, t: 'meet', new: '桥' }, { r: 2, p: 0, t: 'meet', new: '石' }, { r: 2, p: 1, t: 'meet', new: '路' },
    { r: 2, p: 1, t: 'slab', id: 'slab', fun: 1, core: '过桥石路', n: 6, say: '一个字刻在四块石板上，石板转歪了。点一下，石板就转一转，把字拼完整。', then: '石板都摆正了。听到哪个字，就点哪一块，带小羊踩着过河。', end: '小羊稳稳当当地过来了。' },
    { r: 2, p: 2, t: 'gap', id: 'gap1', list: [['小马□桥，小羊上船。', '过', ['吗', '们']], ['小河上有石桥，□上有马车。', '路', ['把', '吗']]] },
    { r: 2, p: 3, t: 'note', id: 'practice', text: u.practice, main: true, say: '该动身了。读读纸条，它们要怎么走？' },
    { r: 2, p: 3, t: 'aloud', words: ['石头', '过桥', '马路'] },

    // 第四关：打水漂
    { r: 3, p: 0, t: 'inside' },
    { r: 3, p: 0, t: 'note', id: 'transfer', text: u.transfer, cold: true, spare: ['小牛过桥，小羊上船。', '小羊上船，小马过桥。', '小羊上车，小牛过桥。'], say: '新纸条来了。有一位先留在这边，不用动。自己读，再照着安排。' },
    { r: 3, p: 1, t: 'skip', id: 'skip', fun: 1, core: '牛马羊车船河过桥石路', set: '牛马羊车船河过桥石路', n: 9, say: '听到哪个字，就叫醒哪条船。按住石头拖一拖，虚线指到船上，松手就漂过去了。', end: '船上的人都醒了，一条一条靠了岸。' },
    { r: 3, p: 2, t: 'note', id: 'view', text: u.extra[0], say: '小精灵想把这里画下来。读读纸条，画上该有什么？' },
    { r: 3, p: 3, t: 'send', id: 'send', tpl: ['4', '5'] },
    { r: 3, p: 3, t: 'script', id: 'gift', run: async (g) => { const P = g.play; P.clear(); P.home(); await P.arrive(); await P.cheer(); await g.tell('人和货都过了河，空铺子就在前面。明天一早，点心铺开张！'); g.badge('river'); } },
  ],
};
