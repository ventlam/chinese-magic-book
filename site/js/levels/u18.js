// 18 会说话的门：听问话 / 答怎么 / 哪呢可以
import { gate, TINTS } from '../lang.js';
const GOER = ['rabbit', 'chick', 'duck', 'dragon'], RIDE = ['boat', 'car', 'fly', 'walk'], TALK = ['ask', 'answer', 'hear'], WHO = ['cat', 'dog', 'bird', 'rabbit'];
let POOL;
export default {
  lang: 'gate', title: '会说话的门', badge: 'door18', guide: '读读纸条，跟大门说说话。',
  pool() {
    if (POOL) return POOL; const o = [], C = ['白', '蓝', '黄', '红'], G = { 小兔: ['坐船去', '坐车去', '走路去'], 小鸡: ['坐船去', '坐车去', '走路去'], 小鸭: ['坐船去', '坐车去', '走路去'], 小龙: ['坐船去', '坐车去', '飞过去'] }, W = ['小猫', '小狗', '小鸟', '小兔'], T = ['问', '答', '听'];
    for (const c of C) for (const n of ['', '不']) o.push(`门问：“哪只鸟${n}可以进来？”我说：“${c}的。”`, `门问：“哪本书${n}可以拿走？”我说：“${c}的。”`);
    for (const g in G) G[g].forEach((r) => o.push(`${g}怎么去？${r}。`));
    W.forEach((a, i) => W.forEach((b, j) => { if (a === b) return; o.push(`${a}问，${b}答。`, `${a}问，${b}听。`); const c = W.find((x) => x !== a && x !== b && (i + j) % 2 === W.indexOf(x) % 2) || W.find((x) => x !== a && x !== b); o.push(`${a}问，${b}答，${c}听。`); }));
    return POOL = o; },
  ui(t) {
    const on = gate(t); if (!on) return null; const K = on.kind;
    if (K === 'how') return { on, how: 'ride', slots: [{ key: 'who', opts: GOER, why: 'who' }, { key: 'by', opts: RIDE, pre: 'by-', why: 'ride' }] };
    if (K === 'talk') return { on, how: 'talk', slots: TALK.map((key) => ({ key, opts: ['none', ...WHO], why: 'talk' })), put: { one: true, full: true, need: on.n, items: WHO.map((id) => ({ id, to: TALK })), read: (l) => ({ ask: 'none', answer: 'none', hear: 'none', ...Object.fromEntries(l.map((p) => [p.at, p.item.id])) }) } };
    return { on, how: on.of === 'bird' ? 'let' : 'take', toggle: 'let', slots: TINTS.filter((k) => k in on.expect).map((key) => ({ key, opts: ['in', 'out'], pic: (on.of === 'bird' ? 'b-' : 'book-') + key, why: 'let' })) };
  },
  pic: (id, s) => (s?.pre || '') + id,
  gaps: { 听: [['小猫问，小狗□。', ['们', '把']]], 问: [['小猫□，小狗答。', ['们', '把']]], 话: [], 答: [['小猫问，小狗□。', ['们', '把']]], 怎: [['小龙□么去？飞过去。', ['们', '把']]], 么: [['小龙怎□去？飞过去。', ['们', '把']]], 哪: [['门问：“□只鸟可以进来？”我说：“白的。”', ['们', '吗']]], 可: [['门问：“哪只鸟□以进来？”我说：“白的。”', ['们', '吗']]], 以: [['门问：“哪只鸟可□进来？”我说：“白的。”', ['们', '吗']]] },
  meet: {
    听: { word: '听见', say: '耳朵竖得高高的。听，是谁在树上唱歌？', show: async (P) => { P.home(); await P.showHear(); } },
    问: { word: '问一问', say: '小狗歪着头：这是什么呀？为什么呀？', show: async (P) => { P.home(); await P.showAsk(); } },
    话: { word: '说话', say: '嘴巴一张一合，心里想什么，别人就知道了。', show: async (P) => { P.home(); await P.showTalk(); } },
    答: { word: '回答', say: '大门看着小龙。小龙站得直直的，大声说：我知道！', show: async (P) => { P.home(); await P.showReply(); } },
    怎: { word: '怎么走', say: '左边一条路，右边一条路。小鸭急得直转圈。', show: async (P) => { P.home(); await P.showLost(); } },
    么: { word: '怎么了', say: '小兔的头低低的，一声也不出。快去看看它。', show: async (P) => { P.home(); await P.showSad(); } },
    哪: { word: '哪里', say: '看看大树前面，看看大树后面。咦，小鸡躲到什么地方去了？', show: async (P) => { P.home(); await P.showWhere(); } },
    呢: { word: '小猫呢', say: '小狗来了，小鸟也来了。还差一个，大家都回头等它。', show: async (P) => { P.home(); await P.showLate(); } },
    可: { word: '可以', say: '小兔看看大门。大门点点头，笑着打开了。', show: async (P) => { P.home(); await P.showNod(); } },
    以: { word: '可以', say: '大门又点点头：你也进来吧！', show: async (P) => { P.home(); await P.showNod(true); } },
  },
  // 主线：放学路上遇见一扇会说话的门，陪它玩了一下午，门打开了，里面是一屋子书
  acts: [
    { name: '传声筒', pic: 'pipes', goal: '放学路上有一棵大树，树上有一扇门，门上还有一张脸！它的嘴在动，可是声音好小。把管子接通，听听它说什么。', parts: ['ear18', 'pipes', 'v-ask', 'zi'], done: '大门的声音传过来了', next: '大门笑了：来，跟我学说话！' },
    { name: '学说话', pic: 'echo', goal: '大门最爱玩你说我学。它先说一个字，再说一句话，一次比一次长。看你学得像不像。', parts: ['v-answer', 'echo', 'by-boat', 'zi'], done: '一个也没有记错', next: '大门打了一个大哈欠。下一关：请你来看门。' },
    { name: '小小看门人', pic: 'guard', goal: '大门困了，想睡一会儿。今天请你看门：谁进来，谁不进来，牌子上都写着。', parts: ['b-white', 'guard', 'door18', 'zi'], done: '一个也没有放错', next: '大门醒了，要出最后一道题。' },
    { name: '猜猜是谁', pic: 'whois', goal: '大门后头藏着一位朋友。读一读大门说的话，不是它的，就盖上。最后剩下谁，就是谁。', parts: ['slip', 'whois', 'door18', 'letter'], done: '大门再也难不倒你了', next: '小龙说：明天放学，我们再来看书吧！' },
  ],
  free: { t: 'make', id: 'u18-free', say: '今天听你的。哪一只可以进来？', slots: ['门问：“哪只鸟', ['可以', '不可以'], '进来？”我说：“', ['白', '蓝', '黄', '红'], '的'], end: '。”' },
  make: (u) => [
    // 第一关：传声筒
    { r: 0, p: 0, t: 'script', id: 'start', run: async (g) => { const P = g.play; P.home(); await P.arrive(); await g.tell('放学了，大家一起往家走。走到大树跟前，树上的门忽然睁开了眼睛！'); P.clear(); P.home(); } },
    { r: 0, p: 0, t: 'meet', new: '听' }, { r: 0, p: 0, t: 'meet', new: '问' }, { r: 0, p: 0, t: 'meet', new: '话' },
    { r: 0, p: 1, t: 'pipes', id: 'pipes', fun: 1, say: '点一点管子，它就转一下。从大门的嘴，一直接到写着那个字的喇叭。', end: '听清楚了！大门说的是：我们一起玩吧！' },
    { r: 0, p: 2, t: 'note', id: 'talk', text: '小猫问，小狗听。', say: '小动物们也来凑热闹。读一读，它们该站在哪里？' },
    { r: 0, p: 3, t: 'aloud', words: ['听见', '问一问', '说话'] },

    // 第二关：学说话
    { r: 1, p: 0, t: 'meet', new: '答' }, { r: 1, p: 0, t: 'meet', new: '怎' }, { r: 1, p: 0, t: 'meet', new: '么' },
    { r: 1, p: 1, t: 'echo', id: 'echo', fun: 1, say: '大门说一句，你就学一句。它说什么，你就照着样子，一个字一个字点出来。', end: '大门哈哈大笑：学得真像！' },
    { r: 1, p: 2, t: 'note', id: 'how', text: '小龙怎么去？飞过去。', say: '山那边有一片花。大门想知道，大家用什么办法过去。读一读。' },
    { r: 1, p: 3, t: 'aloud', words: ['回答', '怎么走', '怎么了'] },

    // 第三关：小小看门人
    { r: 2, p: 0, t: 'meet', new: '哪' }, { r: 2, p: 0, t: 'meet', new: '呢' }, { r: 2, p: 1, t: 'meet', new: '可' }, { r: 2, p: 1, t: 'meet', new: '以' },
    { r: 2, p: 1, t: 'guard', id: 'guard', fun: 1, say: '先读牌子，再看看来的是谁。能进来，就点“可以”。不能进来，就点“不可以”。', end: '大门伸了个懒腰：你比我看得还好！' },
    { r: 2, p: 2, t: 'note', id: 'practice', text: u.practice, main: true, say: '又飞来几只小客人。读读纸条，开门请谁？' },
    { r: 2, p: 3, t: 'aloud', words: ['哪里', '小猫呢', '可以'] },

    // 第四关：猜猜是谁
    { r: 3, p: 0, t: 'inside' },
    { r: 3, p: 0, t: 'note', id: 'transfer', text: u.transfer, cold: true, spare: ['门问：“哪只鸟不可以进来？”我说：“红的。”', '门问：“哪只鸟不可以进来？”我说：“黄的。”', '门问：“哪只鸟不可以进来？”我说：“白的。”'], say: '大门又递出来一张纸条。看仔细，这一张，自己读。' },
    { r: 3, p: 1, t: 'whois', id: 'whois', fun: 1, say: '读一读这句话。说得不对的，就点一下，把它盖上。', end: '猜对了！大门慢慢打开了。' },
    { r: 3, p: 2, t: 'note', id: 'book', text: '门问：“哪本书可以拿走？”我说：“红的。”', say: '门缝里递出来几本书。读一读，送给你的是哪一本？' },
    { r: 3, p: 3, t: 'send', id: 'send', tpl: ['YM', 'YN'] },
    { r: 3, p: 3, t: 'script', id: 'gift', run: async (g) => { const P = g.play; P.clear(); P.home(); await P.library(); await P.cheer(); await g.tell('大门打开了。里面没有金子，也没有糖，满满一屋子，全是书！小龙挑了一本，坐下来，一页一页念给大家听。'); g.badge('door18'); } },
  ],
};
