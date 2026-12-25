// 06 花开了：天日月 / 星云雨 / 风山火花
import { hill, SKY } from '../lang.js';
let POOL;
export default {
  lang: 'hill', title: '花开了', badge: 'bloom', guide: '读读纸条，照着它安排。',
  pool() { // 平常说太阳、月亮，不说“天上有日月”，日和月就放在“三月一日”里读；云本来就在天上，不说“云飞上了天”
    if (POOL) return POOL; const o = [], N = ['一', '二', '三'], K = ['云', '星星']; for (const a of N) for (const b of N) o.push(`${a}月${b}日。`);
    for (const [a, b] of [['云', '雨'], ['云', '花'], ['雨', '花'], ['花', '雨']]) o.push(`山上有${a}，山下有${b}。`, `山下有${b}，山上有${a}。`);
    for (const a of K) { o.push(`天上有${a}。`); for (const b of K) if (a !== b) o.push(`天上有${a}，也有${b}。`); } o.push('天上有云和星星。', '天上有星星和云。');
    o.push('风一来，火花飞上了天。', '风一来，花飞上了天。', '风一来，小鸟飞上了天。'); return POOL = [...new Set(o)]; },
  ui(t) {
    const on = hill(t); if (!on) return null; const K = on.kind;
    if (K === 'date') return { on, slots: [['month', 'moon'], ['day', 'sun']].map(([key, pic]) => ({ key, pic, opts: [1, 2, 3], pre: 'd' })) };
    if (K === 'hill') return { on, slots: ['peak', 'foot'].map((k) => ({ key: k, pic: k, opts: ['cloud', 'rain', 'flower'] })) };
    if (K === 'sky') return { on, how: 'sky', toggle: 'sky', slots: SKY.map((k) => ({ key: k, pic: k === 'star' ? 'stars' : k, opts: ['in', 'out'] })) };
    const what = ['spark', 'petal', 'cloud', 'bird'], to = ['sky', 'peak', 'foot']; return { on, how: 'put', slots: [{ key: 'what', opts: what }, { key: 'to', opts: to }], put: { items: what.map((id) => ({ id, to })), read: ([p]) => ({ what: p.item.id, to: p.at }) } };
  },
  pic: (id, s) => (s?.pre || '') + id,
  gaps: { 天: [['□上有星星。', ['不', '子', '了']]], 日: [['三月一□。', ['口', '子']], ['一月二□。', ['口', '子']]], 月: [['二□三日。', ['手', '口']], ['三□一日。', ['手', '口']]], 星: [['天上有星□。', ['手', '口']]], 云: [['山上有□，山下有雨。', ['不', '子']]], 雨: [['山上有云，山下有□。', ['不', '也']]], 山: [['□上有云，山下有花。', ['不', '了', '也']]], 风: [['□一来，花飞上了天。', ['也', '的', '不']]], 火: [['风一来，□花飞上了天。', ['也', '了', '不']]], 花: [['山下有□，山上有雨。', ['不', '也']]] },
  meet: {
    天: { word: '天上', say: '抬起头，高高的，蓝蓝的。', show: async (P) => { P.home(); await P.lookUp(); } },
    日: { word: '日出', say: '早上，山后面升起一个又圆又亮的东西。', show: async (P) => { P.clear(); await P.perform({ sun: 'in', moon: 'out', star: 'out', cloud: 'out' }); } },
    月: { word: '月亮', say: '到了晚上，换它来照着大家。', show: async (P) => { P.clear(); await P.perform({ sun: 'out', moon: 'in', star: 'out', cloud: 'out' }); } },
    星: { word: '星星', say: '一闪一闪，数也数不清。', show: async (P) => { P.clear(); await P.perform({ sun: 'out', moon: 'out', star: 'in', cloud: 'out' }); } },
    云: { word: '云里', say: '软软的，白白的，慢慢飘过来。', show: async (P) => { P.clear(); await P.set('peak', 'cloud'); } },
    雨: { word: '下雨', say: '滴答，滴答，叶子都湿了。', show: async (P) => { P.clear(); await P.set('foot', 'rain'); await P.st.wait(.6); } },
    山: { word: '山上', say: '一级一级爬上去，可以看得很远。', show: async (P) => { P.home(); await P.hike(); } },
    风: { word: '大风', say: '呼，帽子差一点就被吹跑了。', show: async (P) => { P.home(); P.wind(); await P.sway(); } },
    火: { word: '大火', say: '把小木柴堆起来，暖暖的，亮亮的。', show: async (P) => { P.clear(); P.fire({ x: -1.0, y: P.S.G + .05, z: 1.9 }); await P.st.wait(1); } },
    花: { word: '小花', say: '红的，黄的，香香的。', show: async (P) => { P.clear(); await P.set('foot', 'flower'); } },
  },
  // 主线：把种子种进花盆，浇水、照看、送上山顶，花开了，所有朋友都来看
  acts: [
    { name: '滚水珠', pic: 'dew', goal: '第六站是最高的那座山。把种子种进花盆，它渴了。大叶子上有水珠，一颗一颗滚下来给它喝。', parts: ['pot', 'dew', 'sun', 'moon'], done: '种子喝饱了，冒出一点绿', next: '下一关：小苗要晒太阳，也要淋雨。' },
    { name: '照看小苗', pic: 'sprout', goal: '小苗举着牌子，要什么都写在上面。照着给它，它就长高。到了晚上，再去看看天上。', parts: ['cloud', 'rain', 'sprout', 'stars'], done: '小苗长高了', next: '下一关：起风了，要把它送上山顶。' },
    { name: '起风了', pic: 'gust', goal: '小苗要住到山顶上。风很大，帮着大风把种子吹到对的地方，再看看山上是什么天气。', parts: ['gust', 'peak', 'flower', 'slip'], done: '小苗住到山顶了', next: '下一关：花快要开了。' },
    { name: '花开了', pic: 'bloom', goal: '花就要开了，一路上认识的朋友都来看。点亮烟花，把它们写到天上去。', parts: ['slip', 'spark', 'zi', 'bloom'], done: '山顶上开满了花', next: '大家都来看花了。下一站：树林边要开一场运动会。' },
  ],
  free: { t: 'make', id: 'u6-free', say: '今天山里是什么天气，你来定。', slots: ['山上有', ['云', '雨', '花'], '，山下有', ['雨', '花']], differ: [1, 3], end: '。' },
  make: (u) => [
    // 第一关：滚水珠
    { r: 0, p: 0, t: 'script', id: 'plant', run: async (g) => { const P = g.play; await P.meetActors(); await P.plant(0); await g.tell('种子埋进土里了。它想喝水。'); } },
    { r: 0, p: 0, t: 'meet', new: '日' }, { r: 0, p: 0, t: 'meet', new: '月' }, { r: 0, p: 1, t: 'meet', new: '天' },
    { r: 0, p: 1, t: 'roll', id: 'roll', fun: 1, set: '天日月大口手', n: 8, say: '叶子上有好几个洞。听清楚是哪个字，手指放在哪边，水珠就往哪边滚。', end: '咕嘟咕嘟，喝饱了。' },
    { r: 0, p: 2, t: 'pair', id: 'p1', texts: ['一月三日。', '三月一日。'], focus: '日月', say: '种子是什么时候种下的？读读纸条，照着选。', say2: '又来一张，有两个字换了位置。再读一读，照着选。' },
    { r: 0, p: 3, t: 'aloud', words: ['三月一日', '天上'] },

    // 第二关：照看小苗
    { r: 1, p: 0, t: 'meet', new: '云' }, { r: 1, p: 1, t: 'meet', new: '雨' }, { r: 1, p: 1, t: 'meet', new: '星' },
    { r: 1, p: 2, t: 'garden', id: 'garden', fun: 1, set: '日月云雨星', n: 12, say: '小苗举起了牌子。牌子上写着什么，就给它什么。', end: '三棵小苗都开花了。' },
    { r: 1, p: 3, t: 'lines', id: 'lines', figs: ['fish', 'bird', 'cat'], set: '开门灯关我你来去大小在上下里外有猫狗看口一二三只鸟飞水鱼了不是这那谁的手子头眼耳爸妈家人好爱和也回说天日月星云雨', say: '天黑了，星星上有字。听到哪个就连哪个，看看会连出什么来。', end: '天上有鱼，有鸟，还有一只猫。' },
    { r: 1, p: 3, t: 'note', id: 'extra0', text: '天上有星星，也有云。', say: '到了晚上，抬头能看到什么？照着纸条贴出来。' },
    { r: 1, p: 3, t: 'aloud', words: ['下雨', '星星'] },

    // 第三关：起风了
    { r: 2, p: 0, t: 'meet', new: '风' }, { r: 2, p: 0, t: 'meet', new: '花' }, { r: 2, p: 0, t: 'meet', new: '火' }, { r: 2, p: 1, t: 'meet', new: '山' },
    { r: 2, p: 1, t: 'blow', id: 'blow', fun: 1, set: '风花火山天雨云', n: 6, say: '种子从天上飘下来。在它左边吹，它就往右走。把它吹进听到的那个花盆。', end: '每一粒都落进了花盆。' },
    { r: 2, p: 2, t: 'gap', id: 'gap1', list: [['□一来，花飞上了天。', '风', ['也', '的']], ['山下有□，山上有雨。', '花', ['不', '也']]] },
    { r: 2, p: 3, t: 'note', id: 'practice', text: u.practice, main: true, say: '小苗要搬到山顶去。读一读，山顶和山脚是什么天气？' },
    { r: 2, p: 3, t: 'aloud', words: ['大风', '山上', '火花'] },

    // 第四关：花开了
    { r: 3, p: 0, t: 'inside' },
    { r: 3, p: 0, t: 'note', id: 'transfer', text: u.transfer, cold: true, spare: ['山下有花，山上有云。', '山上有花，山下有雨。', '山下有雨，山上有云。'], say: '新纸条来了。自己读，再安排。' },
    { r: 3, p: 1, t: 'note', id: 'extra1', text: u.extra[1], say: '呼的一声，有什么东西被吹跑了。它去了哪里？' },
    { r: 3, p: 1, t: 'send', id: 'send', tpl: ['S', 'T'] },
    { r: 3, p: 2, t: 'fireworks', id: 'fireworks', fun: 1, words: ['下雨', '小鱼', '开门', '火花', '大鸟', '开花'], more: ['大风', '山上', '天上', '小手', '大头', '大人', '你好', '回来', '火花', '下雨'], pics: ['rain', 'fish-small', 'open-door', 'spark', 'bird-big', 'bloom'], say: '点亮烟花，把图上的词写到天上。先点第一个字，再点第二个字。', end: '满天都是你写的字。' },
    { r: 3, p: 3, t: 'script', id: 'gift', run: async (g) => { const P = g.play; P.clear(); P.home(); await P.plant(2); await g.tell('嘘，看着它。'); await P.bloom(); await P.friends(['cat', 'dog', 'mum', 'dad']); await P.cheer(); await g.tell('花开了。一粒小种子，走了三站路，开在最高的山上。'); g.badge('bloom'); } },
  ],
};
