// 07 树上开了什么花：木树林 / 草地白 / 红黄绿蓝
import { grove } from '../lang.js';
const HUES = ['red', 'white', 'yellow', 'blue'], K = ['红', '白', '黄', '蓝'];
let POOL;
export default {
  lang: 'grove', title: '树上开了什么花', badge: 'grove', guide: '读读纸条，照着它安排。',
  pool() {
    if (POOL) return POOL; const o = [];
    for (const a of K) for (const b of K) if (a !== b) o.push(`树下有${a}花，草地上有${b}花。`, `草地上有${b}花，树下有${a}花。`, `树下开了${a}花，草地上开了${b}花。`, `大花是${a}的，小花是${b}的。`);
    for (const p of ['树下', '草地上', '树林里']) o.push(`${p}有一只小猫。`, `${p}有一只小狗。`, `${p}有木头。`); for (const p of ['树上', '草地上', '树林里']) o.push(`${p}有一只小鸟。`); o.push('树上有一只小猫。'); return POOL = o; },
  ui(t) {
    const on = grove(t); if (!on || on.plain) return null;
    if (on.kind === 'size') return { on, slots: [['big', 'bf-'], ['small', 'sf-']].map(([key, pre]) => ({ key, pic: pre + 'plain', opts: HUES, pre })) };
    if (on.kind === 'where') { const to = ['shade', 'crown', 'lawn', 'woods'], who = ['cat', 'dog', 'bird', 'log']; return { on, how: 'put', slots: [{ key: 'who', opts: who }, { key: 'place', opts: to }], put: { items: who.map((id) => ({ id, to: id === 'log' ? ['shade', 'lawn', 'woods'] : to })), read: ([p]) => ({ who: p.item.id, place: p.at }) } }; }
    const to = ['shade', 'lawn']; return { on, how: 'put', slots: to.map((key) => ({ key, opts: HUES })), put: { one: true, need: 2, items: HUES.map((id) => ({ id, pic: 'fl-' + id, to })), read: (l) => Object.fromEntries(l.map((p) => [p.at, p.item.id])) } };
  },
  pic: (id, s) => (s?.pre || '') + id,
  gaps: { 木: [['树林里有□头。', ['口', '手']]], 树: [['□上有一只小鸟。', ['飞', '也']]], 林: [['树□里有一只小狗。', ['人', '火']]], 草: [['□地上有一只小猫。', ['耳', '说']]], 地: [['草□上有一只小狗。', ['也', '天']]], 白: [['天是蓝的，云是□的。', ['不', '也']]], 红: [['树下有□花，草地上有白花。', ['不', '也']]], 黄: [['树下有红花，草地上有□花。', ['不', '也']]], 绿: [['草是□的，花是红的。', ['不', '也']]], 蓝: [['天是□的，云是白的。', ['不', '也']]] },
  meet: {
    木: { word: '木头', say: '咚的一声，滚来几根又圆又硬的东西。', show: async (P) => { P.home(); await P.showLog(); } },
    树: { word: '大树', say: '它长得高高的，热的时候，底下可以乘凉。', show: async (P) => { P.home(); await P.showTree(); } },
    林: { word: '树林', say: '好多好多棵长在一起，走进去凉凉的。', show: async (P) => { P.home(); await P.showWoods(); } },
    草: { word: '小草', say: '矮矮的，细细的，风一吹就点头。', show: async (P) => { P.home(); await P.showGrass(); } },
    地: { word: '草地', say: '小脚踩着它，种子睡在它里面。', show: async (P) => { P.home(); await P.showGround(); } },
    白: { word: '白云', say: '雪和牛奶，都是这个颜色。', show: async (P) => { P.home(); await P.showBloom('white'); } },
    红: { word: '红花', say: '苹果熟了，就是这个颜色。', show: async (P) => { P.home(); await P.showBloom('red'); } },
    黄: { word: '黄花', say: '香蕉和小鸭子，都是这个颜色。', show: async (P) => { P.home(); await P.showBloom('yellow'); } },
    绿: { word: '绿草', say: '春天来了，叶子都换上了这个颜色。', show: async (P) => { P.home(); await P.showLeaf(); } },
    蓝: { word: '蓝天', say: '抬起头，天气好的时候，天空就是这个颜色。', show: async (P) => { P.home(); await P.showSky(); } },
  },
  // 主线：花开以后，朋友们要开一场森林运动会。这一组先把场地布置好
  acts: [
    { name: '扫落叶', pic: 'leaves', goal: '花开以后，大家要在树林边开一场运动会。可是满地都是落叶，先把它扫干净。', parts: ['treetop', 'leaves', 'log', 'zi'], done: '落叶扫干净了', next: '下一关：草长得太高，要割一割。' },
    { name: '割草地', pic: 'mower', goal: '草长得比小狗还高，没法跑步。推着小车，把草割短。', parts: ['cloud', 'mower', 'dog', 'zi'], done: '草割短了，可以跑步了', next: '下一关：墙上的画还没有颜色。' },
    { name: '染颜色', pic: 'paint', goal: '运动会的画贴出来了，还没有颜色。打开颜料桶，给它染上颜色。', parts: ['pail-red', 'paint', 'slip', 'fl-red'], done: '画染好了，花也种下了', next: '下一关：花一开，蜜蜂就来了。' },
    { name: '蜜蜂采花', pic: 'bee', goal: '场地上开满了花，蜜蜂飞来采蜜。看看它的纸条，它要去哪一朵？', parts: ['slip', 'bee', 'bf-yellow', 'bunting'], done: '场地布置好了', next: '下一站：去邮局，给朋友们送请帖。' },
  ],
  free: { t: 'make', id: 'u7-free', say: '树下开什么花，草地上开什么花，都由你来定。', slots: ['树下有', ['红', '白', '黄', '蓝'], '花，草地上有', ['红', '白', '黄', '蓝'], '花'], differ: [1, 3], end: '。' },
  make: (u) => [
    // 第一关：扫落叶
    { r: 0, p: 0, t: 'script', id: 'start', run: async (g) => { const P = g.play; await P.meetActors(); await g.tell('风吹来一张纸条。朋友们说，要开一场森林运动会。'); } },
    { r: 0, p: 0, t: 'meet', new: '木' }, { r: 0, p: 0, t: 'meet', new: '树' }, { r: 0, p: 1, t: 'meet', new: '林' },
    { r: 0, p: 1, t: 'rake', id: 'rake', core: '木树林', set: '木树林天山火花水', boards: 2, say: '落叶把字盖住了。手指划过去，把叶子扫开，听到哪个字就点哪个字。', end: '都扫干净了，地上一片叶子也没有。' },
    { r: 0, p: 2, t: 'note', id: 'extra0', text: u.extra[0], say: '小狗搬来好多东西，放在哪里好呢？读读纸条，把它放好。' },
    { r: 0, p: 3, t: 'aloud', words: ['木头', '大树', '树林'] },

    // 第二关：割草地
    { r: 1, p: 0, t: 'meet', new: '白' }, { r: 1, p: 0, t: 'meet', new: '草' }, { r: 1, p: 1, t: 'meet', new: '地' },
    { r: 1, p: 1, t: 'mow', id: 'mow', set: '木树林草地白', says: ['草地上有小狗', '树下有白花', '白云在天上', '小猫在树林里'], say: '听一句话。从亮着的那一格开始，按着话里的字，一格一格割过去。', end: '草割得整整齐齐，可以跑步了。' },
    { r: 1, p: 2, t: 'note', id: 'who', text: '草地上有一只小狗。', say: '有人想先来打个滚。读读纸条，请它过去。' },
    { r: 1, p: 3, t: 'aloud', words: ['草地', '白云'] },

    // 第三关：染颜色
    { r: 2, p: 0, t: 'meet', new: '红' }, { r: 2, p: 0, t: 'meet', new: '黄' }, { r: 2, p: 0, t: 'meet', new: '绿' }, { r: 2, p: 1, t: 'meet', new: '蓝' },
    { r: 2, p: 1, t: 'dye', id: 'dye', n: 9, says: ['蓝天', '白云', '绿树', '绿草', '红花', '黄花', '蓝花', '白花', '红门', '绿门', '蓝门', '红灯', '黄灯', '绿灯', '白鸟', '蓝鸟', '黄鸟'], say: '小牌子上写着颜色。读一读，再点那一桶颜料。', end: '画上什么颜色都有了，真好看。' },
    { r: 2, p: 2, t: 'gap', id: 'gap1', list: [['草是□的，花是红的。', '绿', ['不', '也']], ['草□上有一只小狗。', '地', ['也', '天']]] },
    { r: 2, p: 3, t: 'note', id: 'practice', text: u.practice, main: true, say: '花种分成两包。读读纸条，哪一包种在哪里？' },
    { r: 2, p: 3, t: 'aloud', words: ['红花', '绿草', '蓝天'] },

    // 第四关：蜜蜂采花
    { r: 3, p: 0, t: 'inside' },
    { r: 3, p: 0, t: 'note', id: 'transfer', text: u.transfer, cold: true, spare: ['树下有蓝花，草地上有红花。', '草地上有白花，树下有蓝花。', '树下有黄花，草地上有蓝花。'], say: '又来了两包花种。自己读，再种下去。' },
    { r: 3, p: 1, t: 'bees', id: 'bees', n: 7, says: ['树下', '草地上'].flatMap((p) => K.map((k) => `${p}的${k}花`)), say: '蜜蜂举着一张小纸条。上面写的是哪一朵花，就点哪一朵。', end: '罐子满了，今年的蜂蜜真甜。' },
    { r: 3, p: 2, t: 'pair', id: 'p1', texts: ['大花是红的，小花是黄的。', '大花是黄的，小花是红的。'], focus: '红黄', say: '在领奖台边上种两棵花，一棵高，一棵矮。读读纸条，照着选。', say2: '又来一张，有两个字换了位置。再读一读，照着选。' },
    { r: 3, p: 2, t: 'send', id: 'send', tpl: ['V', 'W'] },
    { r: 3, p: 3, t: 'script', id: 'gift', run: async (g) => { const P = g.play; P.clear(); P.home(); await P.dressUp(); await P.gather(['cat', 'dog'], [P.S.at.lawn.clone().add({ x: -.9, y: 0, z: .55 }), P.S.at.lawn.clone().add({ x: .9, y: 0, z: .55 })]); await P.cheer(); await g.tell('小彩旗挂起来，场地布置好了。下一站，去给大家送请帖。'); g.badge('grove'); } },
  ],
};
