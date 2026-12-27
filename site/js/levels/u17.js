// 17 书包里的画：书包笔 / 纸画写 / 字读学同
import { desk } from '../lang.js';
const WORK = ['read', 'write', 'paint'], TO = ['bag', 'under', 'mum', 'dad'], N = ['一', '两', '三', '四', '五'], TWIN = { fish: 'flower', flower: 'bird', bird: 'fish', tree: 'flower', hill: 'fish' };
let POOL;
export default {
  lang: 'desk', title: '书包里的画', badge: 'school', guide: '读读纸条，照着来做。',
  pool() {
    if (POOL) return POOL; const o = [], D = ['一条鱼', '一朵花', '一只鸟', '一棵树'], W = ['鱼', '花', '鸟', '山'], T = ['放进书包', '放在书下面', '给妈妈', '给爸爸'], K = ['读书', '写字', '画画'];
    for (const t of T) { D.forEach((d) => o.push(`在纸上画${d}，把画${t}。`)); W.forEach((w) => o.push(`在纸上写一个“${w}”字，把纸${t}。`)); }
    for (const a of K) for (const b of K) if (a !== b) { o.push(`同学们在${a}，我在${b}。`); if (b !== '读书') o.push(`同学们在${a}，我拿起笔${b}。`); }
    for (let a = 0; a < 5; a++) for (let b = 0; b < 5; b++) if (a !== b) o.push(`书包里有${N[a]}本书，${N[b]}支笔。`);
    return POOL = o; },
  ui(t) {
    const on = desk(t); if (!on) return null; const K = on.kind;
    if (K === 'class') return { on, how: 'class', slots: [{ key: 'class', opts: WORK, pic: 'mates', pre: 'w-', why: 'work' }, { key: 'me', opts: WORK, pic: 'me', pre: 'w-', why: 'work' }] };
    if (K === 'bag') return { on, how: 'bag', slots: ['book', 'pen'].map((key) => ({ key, opts: [1, 2, 3, 4, 5], why: 'order' })), count: { max: 5, less: '拿走一样', more: '放进一样', groups: [{ key: 'book', pic: 'th-book' }, { key: 'pen', pic: 'th-pen' }] } };
    const [how, what] = on.expect.make.split('-'), other = how === 'draw' && what === 'tree' ? 'write-flower' : what === 'hill' ? 'draw-hill' : (how === 'draw' ? 'write-' : 'draw-') + what, q = TWIN[what];
    return { on, how: 'draw', slots: [{ key: 'make', opts: [on.expect.make, other, 'draw-' + q, 'write-' + q].filter((x, i, l) => l.indexOf(x) === i), pre: 'pp-', why: 'make' }, { key: 'to', opts: TO, pre: 'to-', why: 'to17' }] };
  },
  pic: (id, s) => (s?.pre || '') + id,
  gaps: { 书: [['□包里有两本书，三支笔。', ['们', '吗']]], 包: [['书□里有两本书，三支笔。', ['们', '吗']]], 笔: [['书包里有两本书，三支□。', ['们', '吗']]], 纸: [['在□上画一条鱼，把画放进书包。', ['们', '吗']]], 画: [['在纸上□一条鱼，把画放进书包。', ['们', '吗']]], 写: [['在纸上□一个“山”字，把纸放在书下面。', ['们', '吗']]], 字: [['同学们在读书，我拿起笔写□。', ['们', '吗']]], 读: [['同学们在□书，我拿起笔写字。', ['们', '吗']]], 学: [['同□们在读书，我拿起笔写字。', ['把', '吗']]], 同: [['□学们在读书，我拿起笔写字。', ['把', '吗']]] },
  meet: {
    书: { word: '看书', say: '一页一页翻过去，里面藏着好多好多故事。', show: async (P) => { P.home(); await P.showBook(); } },
    包: { word: '书包', say: '背在身上，鼓鼓的。拉链一拉开，什么都装得下。', show: async (P) => { P.home(); await P.showBag(); } },
    笔: { word: '一支笔', say: '细细长长的，拿在手里，走过的地方都会留下颜色。', show: async (P) => { P.home(); await P.showPen(); } },
    纸: { word: '一张纸', say: '白白的，薄薄的，风一吹，就飘到天上去了。', show: async (P) => { P.home(); await P.showPaper(); } },
    画: { word: '画画', say: '红的涂一点，蓝的涂一点。咦，变出一条小鱼来！', show: async (P) => { P.home(); await P.showMade('draw-fish'); } },
    写: { word: '写一写', say: '一横，一竖，慢慢来，不着急。', show: async (P) => { P.home(); await P.showMade('write-hill'); } },
    字: { word: '写字', say: '门是一个，山是一个，水也是一个。你已经认得一百多个了。', show: async (P) => { P.home(); await P.showLetters(); } },
    读: { word: '读书', say: '捧在手里，张开嘴巴，大声念出来。', show: async (P) => { P.home(); await P.showRead(); } },
    学: { word: '上学', say: '天亮了，背上小书包，高高兴兴走进教室。', show: async (P) => { P.home(); await P.showSchool(); } },
    同: { word: '同学', say: '大家坐在一间教室里，一起上课，一起玩。', show: async (P) => { P.home(); await P.showMates(); } },
  },
  // 主线：小龙第一天上学，会吃东西的书包、老师的神笔、会唱歌的琴，放学时把东西都收好
  acts: [
    { name: '喂书包', pic: 'gobble', goal: '小龙的新书包会吃东西！啊呜，啊呜，越吃越大。带它转一圈，把上课要用的都吃进去。', parts: ['th-book', 'gobble', 'bag17', 'zi'], done: '书包吃得饱饱的', next: '丁零零，上课了！下一关：老师有一支神笔。' },
    { name: '神笔', pic: 'magic', goal: '老师的神笔可厉害了，画什么，什么就会变成真的。谁有难处，就用它帮一帮。', parts: ['paper-white', 'magic', 'pp-draw-fish', 'zi'], done: '一支笔，帮了好多忙', next: '下一关：音乐教室里有一架会唱歌的琴。' },
    { name: '唱歌的琴', pic: 'piano', goal: '这架琴上都是字。听到哪个字，就按哪个键。都按对了，歌就唱出来了。', parts: ['mates', 'piano', 'w-read', 'zi'], done: '一首歌，从头唱到了尾', next: '放学了！咦，桌上怎么这么乱？' },
    { name: '连连看', pic: 'link', goal: '放学要收桌子。两张一样的连起来，它们就自己飞回书包。', parts: ['slip', 'link', 'bag17', 'letter'], done: '桌子收得干干净净', next: '回家的路上，有一扇会说话的门。' },
  ],
  free: { t: 'make', id: 'u17-free', say: '你想画什么？画好了，给谁看？', slots: ['在纸上画', ['一条鱼', '一朵花', '一只鸟', '一棵树'], '，把画', ['放进书包', '放在书下面', '给妈妈', '给爸爸']], end: '。' },
  make: (u) => [
    // 第一关：喂书包
    { r: 0, p: 0, t: 'script', id: 'start', run: async (g) => { const P = g.play; P.home(); await P.arrive(); await g.tell('过了小桥，就到学校了。小龙背着新书包，坐到自己的座位上。书包动了一下，说：我饿了！'); P.clear(); P.home(); } },
    { r: 0, p: 0, t: 'meet', new: '书' }, { r: 0, p: 0, t: 'meet', new: '包' }, { r: 0, p: 0, t: 'meet', new: '笔' },
    { r: 0, p: 1, t: 'gobble', id: 'gobble', fun: 1, say: '书包想吃什么，上面写着呢。手指带着它走，走到跟前，它就一口吃掉。', end: '嗝！书包打了一个大大的饱嗝。' },
    { r: 0, p: 2, t: 'note', id: 'bag', text: '书包里有两本书，三支笔。', say: '上课了，老师请大家把东西摆好。读一读，要摆几样？' },
    { r: 0, p: 3, t: 'aloud', words: ['看书', '书包', '一支笔'] },

    // 第二关：神笔
    { r: 1, p: 0, t: 'meet', new: '纸' }, { r: 1, p: 0, t: 'meet', new: '画' }, { r: 1, p: 0, t: 'meet', new: '写' },
    { r: 1, p: 1, t: 'magic', id: 'magic', fun: 1, say: '先读一读，要画，还是要写？挑对那张纸，再照着虚线描一遍。', end: '神笔累了，躺在笔盒里睡着了。' },
    { r: 1, p: 2, t: 'note', id: 'practice', text: u.practice, main: true, say: '轮到你了。读一读，要做什么，做好了送到哪里去？' },
    { r: 1, p: 3, t: 'aloud', words: ['一张纸', '画画', '写一写'] },

    // 第三关：唱歌的琴
    { r: 2, p: 0, t: 'meet', new: '字' }, { r: 2, p: 0, t: 'meet', new: '读' }, { r: 2, p: 1, t: 'meet', new: '学' }, { r: 2, p: 1, t: 'meet', new: '同' },
    { r: 2, p: 1, t: 'piano', id: 'piano', fun: 1, say: '琴键一排一排往下走。听到哪个字，就按写着它的键，别让它溜走。', end: '唱完了！大家给你鼓掌。' },
    { r: 2, p: 2, t: 'note', id: 'class', text: u.extra[0], say: '教室里真安静。看看纸条，大家都在忙什么？' },
    { r: 2, p: 3, t: 'aloud', words: ['一个字', '读书', '上学', '同学'] },

    // 第四关：连连看
    { r: 3, p: 0, t: 'inside' },
    { r: 3, p: 0, t: 'note', id: 'transfer', text: u.transfer, cold: true, spare: ['在纸上写一个“鱼”字，把纸给妈妈。', '在纸上写一个“花”字，把纸放进书包。', '在纸上写一个“鸟”字，把纸放在书下面。'], say: '老师递过来一张小纸条。这一张，自己读。' },
    { r: 3, p: 1, t: 'link', id: 'link', fun: 1, say: '找出两张一样的，一张一张点。中间没有东西挡着，它们就连上了。', end: '桌子空了，书包满了，可以回家啦。' },
    { r: 3, p: 2, t: 'note', id: 'gift17', text: '在纸上画一朵花，把画给妈妈。', say: '小龙想带一样东西回家。读一读，要做什么，送到谁手里？' },
    { r: 3, p: 3, t: 'send', id: 'send', tpl: ['YK', 'YL'] },
    { r: 3, p: 3, t: 'script', id: 'gift', run: async (g) => { const P = g.play; P.clear(); P.home(); await P.showing(); await P.cheer(); await g.tell('老师把大家的画都贴到了墙上。小龙的那一张，贴在最中间。'); g.badge('school'); } },
  ],
};
