// 09 动物排排坐：走跑跳 / 坐站出 / 进前后到
import { field } from '../lang.js';
const PETS = ['dog', 'cat'], TRIO = ['小猫', '小狗', '小鸟'];
export const LINEUP = TRIO.flatMap((a) => TRIO.filter((b) => b !== a).flatMap((b) => [`${a}站在${b}前头`, `${a}站在${b}后头`]));
let POOL;
export default {
  lang: 'field', title: '动物排排坐', badge: 'field', guide: '读读纸条，照着它安排。',
  pool() {
    if (POOL) return POOL; const o = [], both = (l) => { for (const x of l) for (const y of l) if (x !== y && !(x[1] === '在' && x.slice(1) === y.slice(1))) o.push(`小狗${x}，小猫${y}。`, `小猫${y}，小狗${x}。`); };
    both(['跑来了', '走来了']); both(['跑进来', '走进来', '跑出去', '走出去']); for (const [x, y] of [['跳进来', '走出去'], ['跳进来', '跑出去'], ['跳出去', '走进来'], ['跳出去', '跑进来']]) o.push(`小猫${x}，小狗${y}。`);
    both(['站在门前', '坐在门前', '站在门后', '坐在门后']); both(['站在门口', '坐在门口', '站在树下', '坐在树下']); for (const p of ['我手上', '我头上', '树上', '地上']) o.push(`小猫跳到了${p}。`, `小鸟飞到了${p}。`); o.push('小狗跳到了地上。'); return POOL = o; },
  ui(t) {
    const on = field(t); if (!on) return null; const e = on.expect, two = (opts) => PETS.map((key) => ({ key, pic: key, opts, pre: key + '-' }));
    if (on.kind === 'come') return { on, slots: two(['walk', 'run', 'jump']) };
    if (on.kind === 'move') { const v = [...new Set([...PETS.map((k) => e[k].split('-')[0]), 'run', 'walk'])].slice(0, 2).sort(); return { on, slots: two(v.flatMap((h) => [h + '-in', h + '-out'])) }; }
    if (on.kind === 'place') return { on, slots: two(['stand', 'sit'].flatMap((p) => on.where.map((w) => p + '-' + w))) };
    const who = ['cat', 'dog', 'bird'], to = ['tree', 'ground', 'hand', 'head']; return { on, how: 'put', slots: [{ key: 'who', opts: who }, { key: 'to', opts: to }], put: { items: who.map((id) => ({ id, to })), read: ([p]) => ({ who: p.item.id, to: p.at }) } };
  },
  pic: (id, s) => (s?.pre || '') + id,
  gaps: { 走: [['小狗□来了，小猫跑来了。', ['个', '给']]], 跑: [['小狗□进来，小猫走出去。', ['见', '个']]], 跳: [['小猫□到了我手上。', ['吗', '把']]], 坐: [['小狗□在门口，小猫站在树下。', ['个', '吗']]], 站: [['小狗坐在门前，小猫□在门后。', ['个', '吗']]], 出: [['小狗跑进来，小猫走□去。', ['手', '吗']]], 进: [['小狗跑□来，小猫走出去。', ['吗', '个']]], 前: [['小狗站在门□，小猫坐在门后。', ['个', '见']]], 后: [['小狗站在门前，小猫坐在门□。', ['个', '见']]], 到: [['小猫跳□了我手上。', ['们', '吗']]] },
  meet: {
    走: { word: '走上去', say: '一步，一步，不着急，慢慢来。', show: async (P) => { P.home(); await P.showGo('walk'); } },
    跑: { word: '跑来了', say: '快一点，再快一点，耳朵都飘起来了。', show: async (P) => { P.home(); await P.showGo('run'); } },
    跳: { word: '跳上去', say: '小脚一蹬，离开地面，越过去。', show: async (P) => { P.home(); await P.showGo('jump'); } },
    坐: { word: '坐下', say: '累了，找个软垫子歇一歇。', show: async (P) => { P.home(); await P.showPose('sit'); } },
    站: { word: '站好', say: '四条腿伸直，一动也不动。', show: async (P) => { P.home(); await P.showPose('stand'); } },
    出: { word: '出去', say: '门打开了，小狗往外面走。', show: async (P) => { P.home(); await P.showGate('out'); } },
    进: { word: '进来', say: '门打开了，小狗到里面来。', show: async (P) => { P.home(); await P.showGate('in'); } },
    前: { word: '门前', say: '小猫在门的这一边，看得清清楚楚。', show: async (P) => { P.home(); await P.showSide('front'); } },
    后: { word: '门后', say: '小猫躲到门的那一边，只露出半个身子。', show: async (P) => { P.home(); await P.showSide('back'); } },
    到: { word: '到家了', say: '跑啊跑，终于摸着小旗子了。', show: async (P) => { P.home(); await P.showReach(); } },
  },
  // 主线：运动会开始了，一项一项比过去，最后站上领奖台
  acts: [
    { name: '跨栏赛跑', pic: 'hurdle', goal: '运动会开始了。第一项是跨栏赛跑，牌子上写什么，就怎么过去。', parts: ['dog-run', 'hurdle', 'cat-walk', 'zi'], done: '小猫第一个冲过终点', next: '下一关：来玩木头人。' },
    { name: '木头人', pic: 'whistle', goal: '第二项是木头人。牌子叫你走，你就往前，牌子叫你站好，就一动也不能动。', parts: ['cat-sit-front', 'whistle', 'dog-stand-step', 'zi'], done: '一次也没有被抓住', next: '下一关：排好队，准备上场。' },
    { name: '排好队', pic: 'queue', goal: '下一项要排队上场。谁在前头，谁在后头，纸条上都写着。', parts: ['dog-walk-in', 'queue', 'slip', 'dog-run-in'], done: '队伍排得整整齐齐', next: '下一关：最后一项，跳格子。' },
    { name: '跳格子', pic: 'podium', goal: '最后一项是跳格子。一格一格跳过去，那边就是领奖台。', parts: ['slip', 'cat-jump', 'letter', 'medal'], done: '每个朋友都有奖牌', next: '下一站：小河边来了三位新朋友。' },
  ],
  free: { t: 'make', id: 'u9-free', say: '它们怎么进场，你来定。', slots: ['小狗', ['走', '跑', '跳'], ['进来', '出去'], '，小猫', ['走', '跑', '跳'], ['进来', '出去']], differ: [1, 4], end: '。' },
  make: (u) => [
    // 第一关：跨栏赛跑
    { r: 0, p: 0, t: 'script', id: 'start', run: async (g) => { const P = g.play; await P.meetActors(); await P.doors(1); await P.gather(['dog', 'cat', 'bird'], [[-2.2, 1.9], [-.6, 2.0], [1.0, 1.9]].map(([x, z]) => P.S.front[0].clone().set(x, P.S.G + .04, z))); await P.doors(0); await g.tell('朋友们都到了。森林运动会，现在开始！'); P.clear(); P.home(); } },
    { r: 0, p: 0, t: 'meet', new: '走' }, { r: 0, p: 0, t: 'meet', new: '跑' }, { r: 0, p: 1, t: 'meet', new: '跳' },
    { r: 0, p: 1, t: 'hurdle', id: 'hurdle', fun: 1, set: '走跑跳', n: 10, say: '小猫跟小狗比赛。看看牌子上的字，点对了，小猫就冲过去。', end: '小猫冲过终点了！' },
    { r: 0, p: 2, t: 'note', id: 'come', text: '小狗跑来了，小猫走来了。', say: '又来了两位选手。读读纸条，它们是怎么来的？' },
    { r: 0, p: 3, t: 'aloud', words: ['跑来了', '跳上去'] },

    // 第二关：木头人
    { r: 1, p: 0, t: 'meet', new: '坐' }, { r: 1, p: 0, t: 'meet', new: '站' }, { r: 1, p: 1, t: 'meet', new: '出' },
    { r: 1, p: 1, t: 'statue', id: 'statue', fun: 1, go: '走跑跳出', stay: '坐站', n: 12, say: '看牌子。写着走、跑、跳、出，就按住大按钮往前。写着坐、站，马上松手。', end: '到终点了，没有被抓住。' },
    { r: 1, p: 2, t: 'note', id: 'rest', text: '小狗坐在门口，小猫站在树下。', say: '比累了，歇一会儿。读读纸条，它们在哪里，在做什么？' },
    { r: 1, p: 3, t: 'aloud', words: ['坐下', '站好', '出去'] },

    // 第三关：排好队
    { r: 2, p: 0, t: 'meet', new: '进' }, { r: 2, p: 0, t: 'meet', new: '前' }, { r: 2, p: 0, t: 'meet', new: '后' }, { r: 2, p: 1, t: 'meet', new: '到' },
    { r: 2, p: 1, t: 'queue', id: 'queue', fun: 1, n: 6, says: LINEUP, say: '大家排着队往前走，小旗子那一边是前头。读读纸条，带着发光的小动物跑到对的地方。哨子一响，就不能动了。', end: '排好了，一二三，进场！' },
    { r: 2, p: 2, t: 'gap', id: 'gap1', list: [['小狗跑□来，小猫走出去。', '进', ['吗', '个']], ['小狗站在门前，小猫坐在门□。', '后', ['个', '见']]] },
    { r: 2, p: 3, t: 'note', id: 'practice', text: u.practice, main: true, say: '大门开了。读读纸条，看看它们往哪边去，是怎么去的。' },
    { r: 2, p: 3, t: 'aloud', words: ['门前', '门后', '到家了'] },

    // 第四关：跳格子
    { r: 3, p: 0, t: 'inside' },
    { r: 3, p: 0, t: 'note', id: 'transfer', text: u.transfer, cold: true, spare: ['小猫跳进来，小狗走出去。', '小狗跑出去，小猫走进来。', '小猫走出去，小狗跑进来。'], say: '新纸条来了。自己读，再照着安排。' },
    { r: 3, p: 1, t: 'leap', id: 'leap', fun: 1, core: '走跑跳坐站出进前后到', set: '走跑跳坐站出进前后到', n: 10, say: '按住大按钮，小猫就蹲下来蓄力。箭头指到听见的那个字，松手，它就跳过去。', end: '跳到领奖台边上了。' },
    { r: 3, p: 2, t: 'note', id: 'hand', text: '小猫跳到了我手上。', say: '比完了，大家高兴极了。读读纸条，谁跳到哪儿去了？' },
    { r: 3, p: 2, t: 'send', id: 'send', tpl: ['2', '3'] },
    { r: 3, p: 3, t: 'script', id: 'gift', run: async (g) => { const P = g.play; P.clear(); P.home(); await P.awards(['cat', 'dog', 'bird']); await P.cheer(); await g.tell('一块金牌，一块银牌，一块铜牌。跑得快，跳得高，大家都是好样的。'); g.badge('field'); } },
  ],
};
