// 06 花开了：天日月 / 星云雨 / 风山火花
import { hill, SKY } from '../lang.js';
let POOL;
export default {
  lang: 'hill', title: '花开了', badge: 'bloom', guide: '读读纸条，照着它安排。',
  pool() { if (POOL) return POOL; const o = [], W = ['云', '雨', '花'], K = ['日', '月', '云', '星星']; for (const a of W) for (const b of W) o.push(`山上有${a}，山下有${b}。`, `山下有${b}，山上有${a}。`); for (const a of K) { o.push(`天上有${a}。`); for (const b of K) if (a !== b) o.push(`天上有${a}，也有${b}。`, `天上有${a}和${b}。`); } o.push('天上有日月。', '天上有日月，也有星星。', '天上有日月，也有云。', '天上有云，也有日月。', '天上有星星，也有日月。', '天上有月和星星，也有云。'); for (const a of ['火花', '花', '云', '小鸟']) for (const b of ['上了天', '上了山', '下了山']) o.push(`风一来，${a}飞${b}。`); return POOL = [...new Set(o)]; },
  ui(t) {
    const on = hill(t); if (!on) return null; const K = on.kind;
    if (K === 'hill') return { on, slots: ['peak', 'foot'].map((k) => ({ key: k, pic: k, opts: ['cloud', 'rain', 'flower'] })) };
    if (K === 'sky') return { on, how: 'sky', toggle: 'sky', slots: SKY.map((k) => ({ key: k, pic: k === 'star' ? 'stars' : k, opts: ['in', 'out'] })) };
    const what = ['spark', 'petal', 'cloud', 'bird'], to = ['sky', 'peak', 'foot']; return { on, how: 'put', slots: [{ key: 'what', opts: what }, { key: 'to', opts: to }], put: { items: what.map((id) => ({ id, to })), read: ([p]) => ({ what: p.item.id, to: p.at }) } };
  },
  pic: (id) => id,
  gaps: { 天: [['□上有日。', ['不', '子', '了']]], 日: [['天上有□月。', ['口', '子']]], 月: [['天上有日□。', ['手', '口']]], 星: [['天上有星□。', ['手', '口']]], 云: [['山上有□，山下有雨。', ['不', '子']]], 雨: [['山上有云，山下有□。', ['不', '也']]], 山: [['□上有云，山下有花。', ['不', '了', '也']]], 风: [['□一来，云飞上了天。', ['也', '的', '不']]], 火: [['风一来，□花飞上了天。', ['也', '了', '不']]], 花: [['山下有□，山上有雨。', ['不', '也']]] },
  meet: {
    天: { word: '天上', say: '抬起头，高高的，蓝蓝的。', show: async (P) => { P.home(); await P.lookUp(); } },
    日: { word: '日月', say: '早上，山后面升起一个又圆又亮的东西。', only: '日', show: async (P) => { P.clear(); await P.perform({ sun: 'in', moon: 'out', star: 'out', cloud: 'out' }); } },
    月: { word: '日月', say: '到了晚上，换它来照着大家。', only: '月', show: async (P) => { P.clear(); await P.perform({ sun: 'out', moon: 'in', star: 'out', cloud: 'out' }); } },
    星: { word: '星星', say: '一闪一闪，数也数不清。', show: async (P) => { P.clear(); await P.perform({ sun: 'out', moon: 'out', star: 'in', cloud: 'out' }); } },
    云: { word: '云上', say: '软软的，白白的，慢慢飘过来。', show: async (P) => { P.clear(); await P.set('peak', 'cloud'); } },
    雨: { word: '下雨', say: '滴答，滴答，叶子都湿了。', show: async (P) => { P.clear(); await P.set('foot', 'rain'); await P.st.wait(.6); } },
    山: { word: '山上', say: '一级一级爬上去，可以看得很远。', show: async (P) => { P.home(); await P.hike(); } },
    风: { word: '大风', say: '呼，帽子差一点飞走。', show: async (P) => { P.home(); P.wind(); await P.sway(); } },
    火: { word: '大火', say: '把小木柴堆起来，暖暖的，亮亮的。', show: async (P) => { P.clear(); P.fire({ x: -1.0, y: P.S.G + .05, z: 1.9 }); await P.st.wait(1); } },
    花: { word: '小花', say: '红的，黄的，香香的。', show: async (P) => { P.clear(); await P.set('foot', 'flower'); } },
  },
  // 主线：把种子种进花盆，浇水、照看、送上山顶，花开了，所有朋友都来看
  acts: [
    { name: '滚水珠', pic: 'dew', goal: '第六站是最高的山。把种子种进花盆，它渴了。大叶子上有水珠，一颗一颗滚下来给它喝。', parts: ['pot', 'dew', 'sun', 'moon'], done: '种子喝饱了，冒出一点绿', next: '下一关：小苗要晒太阳，也要淋雨。' },
    { name: '照看小苗', pic: 'sprout', goal: '小苗举着牌子，要什么都写在上面。照着给它，它就长高。到了晚上，再去看看天上。', parts: ['cloud', 'rain', 'sprout', 'stars'], done: '小苗长高了', next: '下一关：起风了，要把它送上山顶。' },
    { name: '起风了', pic: 'gust', goal: '小苗要住到山顶上。风很大，帮着大风把种子吹到对的地方，再看看山上是什么天气。', parts: ['gust', 'peak', 'flower', 'slip'], done: '小苗住到山顶了', next: '下一关：花快要开了。' },
    { name: '花开了', pic: 'bloom', goal: '花就要开了，一路上认识的朋友都来看。点亮烟花，把它们写到天上去。', parts: ['slip', 'spark', 'zi', 'bloom'], done: '花开了，六站都走完了', next: '月亮、猫和狗、小鸟、爸爸妈妈，都来看花了。' },
  ],
  free: { t: 'make', id: 'u6-free', say: '今天山里是什么天气，你来定。', slots: ['山上有', ['云', '雨', '花'], '，山下有', ['云', '雨', '花']], end: '。' },
  make: (u) => [
    // 第一关：滚水珠
    { r: 0, p: 0, t: 'script', id: 'plant', run: async (g) => { const P = g.play; await P.meetActors(); await P.plant(0); await g.tell('种子埋进土里了。它想喝水。'); } },
    { r: 0, p: 0, t: 'meet', new: '日' }, { r: 0, p: 0, t: 'meet', new: '月' }, { r: 0, p: 1, t: 'meet', new: '天' },
    { r: 0, p: 1, t: 'roll', id: 'roll', set: '天日月大口手', n: 8, say: '叶子上有好几个洞。听清楚是哪个字，手指放在哪边，水珠就往哪边滚。', end: '咕嘟咕嘟，喝饱了。' },
    { r: 0, p: 2, t: 'pair', id: 'p1', texts: ['天上有日。', '天上有月。'], focus: '日月' },
    { r: 0, p: 3, t: 'aloud', words: ['日月', '天上'] },

    // 第二关：照看小苗
    { r: 1, p: 0, t: 'meet', new: '云' }, { r: 1, p: 1, t: 'meet', new: '雨' }, { r: 1, p: 1, t: 'meet', new: '星' },
    { r: 1, p: 2, t: 'garden', id: 'garden', set: '日月云雨星', n: 12, say: '小苗举起了牌子。牌子上写着什么，就给它什么。', end: '三棵小苗都开花了。' },
    { r: 1, p: 3, t: 'lines', id: 'lines', figs: ['fish', 'bird', 'cat'], set: '开门灯关我你来去大小在上下里外有猫狗看口一二三只鸟飞水鱼了不是这那谁的手子头眼耳爸妈家人好爱和也回说天日月星云雨', say: '天黑了，星星上有字。听到哪个就连哪个，看看会连出什么来。', end: '天上有鱼，有鸟，还有一只猫。' },
    { r: 1, p: 3, t: 'note', id: 'extra0', text: u.extra[0], say: '晚上做了一个梦，梦里天亮又天黑。把梦里看见的都贴上去。' },
    { r: 1, p: 3, t: 'aloud', words: ['下雨', '星星'] },

    // 第三关：起风了
    { r: 2, p: 0, t: 'meet', new: '风' }, { r: 2, p: 0, t: 'meet', new: '花' }, { r: 2, p: 0, t: 'meet', new: '火' }, { r: 2, p: 1, t: 'meet', new: '山' },
    { r: 2, p: 1, t: 'blow', id: 'blow', set: '风花火山天雨云', n: 6, say: '种子从天上飘下来。在它左边吹，它就往右走。把它吹进听到的那个花盆。', end: '每一粒都落进了花盆。' },
    { r: 2, p: 2, t: 'gap', id: 'gap1', list: [['□一来，云飞上了天。', '风', ['也', '的']], ['山下有□，山上有雨。', '花', ['不', '也']]] },
    { r: 2, p: 3, t: 'note', id: 'practice', text: u.practice, main: true, say: '小苗要搬家，先看看两处各是什么天气。' },
    { r: 2, p: 3, t: 'aloud', words: ['大风', '山上', '火花'] },

    // 第四关：花开了
    { r: 3, p: 0, t: 'inside' },
    { r: 3, p: 0, t: 'note', id: 'transfer', text: u.transfer, cold: true, spare: ['山下有云，山上有花。', '山上有花，山下有雨。', '山下有雨，山上有云。'], say: '新纸条来了。自己读，再安排。' },
    { r: 3, p: 1, t: 'note', id: 'extra1', text: u.extra[1], say: '呼的一声，有什么东西被吹跑了。它去了哪里？' },
    { r: 3, p: 1, t: 'send', id: 'send', tpl: ['M', 'N'] },
    { r: 3, p: 2, t: 'fireworks', id: 'fireworks', words: ['下雨', '小鱼', '开门', '火花', '大鸟', '开花'], pics: ['rain', 'fish-small', 'open-door', 'spark', 'bird-big', 'bloom'], say: '点亮烟花，把图上的词写到天上。先点第一个字，再点第二个字。', end: '满天都是你写的字。' },
    { r: 3, p: 3, t: 'script', id: 'gift', run: async (g) => { const P = g.play; P.clear(); P.home(); await P.plant(2); await g.tell('嘘，看着它。'); await P.bloom(); await P.friends(['cat', 'dog', 'mum', 'dad']); await P.cheer(); await g.tell('花开了。一粒小种子，走了三站路，开在最高的山上。'); g.badge('bloom'); } },
  ],
};
