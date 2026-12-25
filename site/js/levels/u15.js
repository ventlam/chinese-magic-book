// 15 给小龙带路：左右边 / 面中间 / 旁方位往
import { way } from '../lang.js';
const ROW = ['left', 'mid', 'right'], AROUND = ['tree-front', 'tree-back', 'stone-top', 'stone-side'], none = (l) => Object.fromEntries(l.map((k) => [k, 'none']));
let POOL;
export default {
  lang: 'way', title: '给小龙带路', badge: 'gate', guide: '读读纸条，给小龙带路。',
  pool() {
    if (POOL) return POOL; const o = [], A = ['小兔', '小鸭', '小鸡', '小龙'], W = ['左边', '中间', '右边'], N = ['一', '两', '三', '四', '五'], B = ['小猫', '小狗', '小鸟', '小兔'], S = ['大树前面', '大树后面', '大石头上面', '大石头旁边'];
    for (const w of ['左', '右']) for (const s of ['两棵树中间', '大石头旁边']) o.push(`往${w}走，站在${s}。`); W.forEach((w) => o.push(`前方有三条路，走${w}那条。`));
    A.forEach((a, i) => A.forEach((b, j) => { if (i !== j) { W.forEach((x, k) => { const y = W[(k + 1 + (i + j) % 2) % 3]; o.push(`${a}在${x}，${b}在${y}。`); }); const c = A[[0, 1, 2, 3].find((q) => q !== i && q !== j)]; o.push(`${a}在左边，${b}在中间，${c}在右边。`); } }));
    for (let a = 0; a < 5; a++) for (let b = 0; b < 5; b++) if (a !== b && Math.abs(a - b) < 4) o.push(`左边有${N[a]}位大人，右边有${N[b]}位大人。`);
    B.forEach((a, i) => B.forEach((b, j) => { if (i !== j) S.forEach((x, k) => { const y = S[(k + 1 + (i * 2 + j) % 3) % 4]; o.push(`${a}在${x}，${b}在${y}。`); }); })); return POOL = [...new Set(o)]; },
  ui(t) {
    const on = way(t); if (!on) return null; const K = on.kind;
    if (K === 'go') return { on, how: 'way', slots: [{ key: 'way', opts: ['left', 'right'], pre: 'way-', why: 'turn' }, { key: 'at', opts: ['mid', 'stone'], pre: 'at-', why: 'stand' }] };
    if (K === 'path') return { on, how: 'one', slots: [{ key: 'path', opts: ROW, pre: 'p-', why: 'path' }] };
    if (K === 'crowd') return { on, how: 'crowd', slots: ['left', 'right'].map((key) => ({ key, opts: [1, 2, 3, 4, 5], why: 'crowd' })), count: { max: 5, less: '走一位', more: '来一位', groups: ['left', 'right'].map((key) => ({ key, pic: 'm-' + key })) } };
    const row = K === 'row', to = row ? ROW : AROUND, who = row ? ['rabbit', 'duck', 'chick', 'dragon'] : ['cat', 'dog', 'bird', 'rabbit']; return { on, how: 'put', slots: to.map((key) => ({ key, opts: ['none', ...who], why: 'place' })), put: { one: true, full: true, need: row ? on.n : 2, items: who.map((id) => ({ id, to })), read: (l) => ({ ...none(to), ...Object.fromEntries(l.map((p) => [p.at, p.item.id])) }) } };
  },
  pic: (id, s) => (s?.pre || '') + id,
  gaps: { 左: [['往□走，站在两棵树中间。', ['们', '把']]], 右: [['往□走，站在大石头旁边。', ['们', '把']]], 边: [['小兔在左□，小鸭在右边。', ['们', '把']]], 面: [['小猫在大树后□，小狗在大树前面。', ['们', '把']]], 中: [['小兔在□间，小鸭在左边。', ['们', '把']]], 间: [['小兔在中□，小鸭在左边。', ['们', '把']]], 旁: [['往右走，站在大石头□边。', ['们', '把']]], 方: [['前□有三条路，走中间那条。', ['们', '把']]], 位: [['左边有三□大人，右边有一位大人。', ['们', '吗']]], 往: [['□左走，站在两棵树中间。', ['们', '见']]] },
  meet: {
    左: { word: '左边', say: '看，小箭头朝这一头指。小龙就飞到这一头去。', show: async (P) => { P.home(); await P.showSide(-1); }, x: -1.4 },
    右: { word: '右边', say: '小箭头转了个身，朝另外一头指。小龙也跟着飞过去。', show: async (P) => { P.home(); await P.showSide(1); }, x: 1.4 },
    边: { word: '左边', say: '小龙走呀走，走到云朵的尽头，才停下来。', show: async (P) => { P.home(); await P.showEdge(); } },
    面: { word: '前面', say: '小兔先躲起来，再走出来，让大家都看得见。', show: async (P) => { P.home(); await P.showFace(); } },
    中: { word: '中间', say: '两头各站了一个。小兔跳下来，不靠这头，也不靠那头。', show: async (P) => { P.home(); await P.showMid(); } },
    间: { word: '中间', say: '两个朋友让出一个空，请小龙站进来。', show: async (P) => { P.home(); await P.showMid(true); } },
    旁: { word: '旁边', say: '小鸭走累了，靠着大石头歇一会儿。', show: async (P) => { P.home(); await P.showNext(); } },
    方: { word: '前方', say: '抬起头，看着要去的那一头，一直走，一直走。', show: async (P) => { P.home(); await P.showAhead(); } },
    位: { word: '三位大人', say: '家里来了客人，这样数才有礼貌。', show: async (P) => { P.home(); await P.showMen(); } },
    往: { word: '往前走', say: '朝着要去的地方迈开步子，就不会走错。', show: async (P) => { P.home(); await P.showAhead(); } },
  },
  // 主线：小龙的家在云上面，大家送它回去；云上的大门散成了五块，要一块一块找回来
  acts: [
    { name: '云上赛跑', pic: 'race', goal: '小龙的家在云上面。沿着云朵路往上跑，看清楚牌子，写着哪边，就走哪边。', parts: ['way-left', 'race', 'way-right', 'zi'], done: '一口气跑到了云上', next: '下一关：小龙要和你玩捉迷藏。' },
    { name: '猜罐子', pic: 'jars', goal: '小龙钻进了一只罐子。罐子换来换去，看看你的眼睛跟不跟得上。', parts: ['at-mid', 'jars', 'dragon', 'zi'], done: '藏在哪里都找得到', next: '下一关：前面的路，小龙不认得了。' },
    { name: '指路卡', pic: 'route', goal: '前面的云是一格一格的，小龙不认得路。给它摆好指路卡，它就照着卡片走。', parts: ['m-left', 'route', 'at-stone', 'zi'], done: '小龙走到了家门口', next: '咦，大门怎么不见了？下一关：一起去找。' },
    { name: '挖宝', pic: 'dig', goal: '云上的大门散成了五块，都埋在土里。读一读线索，挖对地方，把大门拼起来。', parts: ['slip', 'dig', 'gate15', 'letter'], done: '大门拼好了，小龙到家了', next: '小龙说，下次还要和你一起玩。' },
  ],
  free: { t: 'make', id: 'u15-free', say: '小龙要去哪里？你来告诉它。', slots: ['往', ['左', '右'], '走，站在', ['两棵树中间', '大石头旁边']], end: '。' },
  make: (u) => [
    // 第一关：云上赛跑
    { r: 0, p: 0, t: 'script', id: 'start', run: async (g) => { const P = g.play; P.home(); await P.arrive(); await g.tell('小龙要回家啦。它的家在云的最上面，路可不好认，你来带路吧！'); P.clear(); P.home(); } },
    { r: 0, p: 0, t: 'meet', new: '左' }, { r: 0, p: 0, t: 'meet', new: '右' }, { r: 0, p: 0, t: 'meet', new: '边' },
    { r: 0, p: 1, t: 'race', id: 'race', fun: 1, say: '点一点左右两半，小龙就换到那一边。牌子上写着哪边，就从哪边过。', end: '呼，跑得真快！小龙飞到云上来了。' },
    { r: 0, p: 2, t: 'note', id: 'sit', text: '小兔在左边，小鸭在右边。', say: '朋友们也跟上来了，坐下歇一歇。读一读，它们坐在哪里？' },
    { r: 0, p: 3, t: 'aloud', words: ['左边', '右边', '左右'] },

    // 第二关：猜罐子
    { r: 1, p: 0, t: 'meet', new: '面' }, { r: 1, p: 0, t: 'meet', new: '中' }, { r: 1, p: 0, t: 'meet', new: '间' },
    { r: 1, p: 1, t: 'jars', id: 'jars', fun: 1, say: '盯住小龙钻进去的那只罐子。等罐子停下来，再点一点下面的字，说说它在哪里。', end: '哈哈，又被你找到了。' },
    { r: 1, p: 2, t: 'note', id: 'photo', text: '小鸭在左边，小龙在中间，小兔在右边。', say: '大家一起拍张照片吧。读一读，谁站在哪里？' },
    { r: 1, p: 3, t: 'note', id: 'hide', text: '小猫在大树后面，小狗在大树前面。', say: '又有朋友来捉迷藏了。读一读，它们躲在哪里？' },
    { r: 1, p: 3, t: 'aloud', words: ['前面', '上面', '中间'] },

    // 第三关：指路卡
    { r: 2, p: 0, t: 'meet', new: '旁' }, { r: 2, p: 0, t: 'meet', new: '方' }, { r: 2, p: 1, t: 'meet', new: '位' }, { r: 2, p: 1, t: 'meet', new: '往' },
    { r: 2, p: 1, t: 'route', id: 'route', fun: 1, say: '先读一读小龙要去哪里。再点卡片，一张一张摆好，最后点“出发”。', end: '小龙照着卡片走，一步也没走错。' },
    { r: 2, p: 2, t: 'note', id: 'practice', text: u.practice, main: true, say: '家门口就在前头了。读一读，小龙该在哪里等？' },
    { r: 2, p: 3, t: 'note', id: 'hosts', text: '左边有三位大人，右边有一位大人。', say: '云上住着好多大人，都出来看热闹。读读纸条，数数来了几位。' },
    { r: 2, p: 3, t: 'aloud', words: ['旁边', '前方', '三位大人', '往前走'] },

    // 第四关：挖宝
    { r: 3, p: 0, t: 'inside' },
    { r: 3, p: 0, t: 'note', id: 'transfer', text: u.transfer, cold: true, spare: ['往左走，站在大石头旁边。', '往右走，站在两棵树中间。'], say: '地上有一张旧纸条，是龙妈妈留下的。自己读一读，照着走。' },
    { r: 3, p: 1, t: 'dig', id: 'dig', fun: 1, say: '读一读线索，想一想在哪里，再点一点那个小土堆。', end: '五块都挖出来了，快把大门拼好！' },
    { r: 3, p: 2, t: 'note', id: 'road', text: '前方有三条路，走中间那条。', say: '大门后面有三条路。读一读，小龙的家在哪一条路上？' },
    { r: 3, p: 3, t: 'send', id: 'send', tpl: ['YG', 'YH'] },
    { r: 3, p: 3, t: 'script', id: 'gift', run: async (g) => { const P = g.play; P.clear(); P.home(); await P.reunion(); await P.cheer(); await g.tell('大门开了，爸爸妈妈跑出来，一把抱住了小龙。小龙回头喊：明天还来玩呀！'); g.badge('gate'); } },
  ],
};
