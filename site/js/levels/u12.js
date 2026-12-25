// 12 数一数少了谁：多少几 / 四五六 / 七八九十
import { feast } from '../lang.js';
const N = '一二三四五六七八九十', K = ['猫', '狗', '鸟', '羊'], PIC = { cat: 'cat', dog: 'dog', bird: 'bird', sheep: 'sheep', white: 'b-white', yellow: 'b-yellow', out: 'k-out', in: 'k-in' };
let POOL;
export default {
  lang: 'feast', title: '数一数少了谁', badge: 'count', guide: '读读纸条，照着请它们来。',
  pool() { // 不出“二只”：平常说“两只”，“两”还没学到
    if (POOL) return POOL; const o = [], n = (i) => N[i - 1]; for (let a = 1; a < 11; a++) for (let b = 1; b < 11; b++) { if (a === b || a === 2 || b === 2 || Math.abs(a - b) > 4) continue; const i = (a * 3 + b) % 4, j = (i + 1 + (a + b) % 3) % 4; if ((a + b) % 2 || a + b < 8) { o.push(`${n(a)}只${K[i]}，${n(b)}只${K[j]}。谁多？`, `${n(a)}只${K[i]}，${n(b)}只${K[j]}。谁少？`); } if (a > 3 && b > 3 && a !== b && (a + b) % 3 === 0) o.push(`门前有${n(a)}只猫，门后有${n(b)}只狗。`); if (a + b < 11 && a > 1 && b > 1 && (a + b) > 5) o.push(`${n(a)}只白鸟，${n(b)}只黄鸟。有几只鸟？`); }
    o.push('八只猫，九只狗。谁多？', '十只鸟，七只羊。谁少？', '门前有八只猫，门后有九只狗。', '门前有十只猫，门后有七只狗。', '七只小鸟，三只小猫，小猫少。', '四只小羊，六只小狗，小狗多。', '五只小猫，八只小鸟，小鸟多。'); return POOL = [...new Set(o)]; },
  ui(t) {
    const on = feast(t); if (!on) return null; const TEN = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], A = on.ask, near = A?.how === 'sum' ? [A.to - 2, A.to - 1, A.to, A.to + 1, A.to + 2].filter((v) => v > 1 && v < 11).slice(A.to > 9 ? -3 : A.to < 4 ? 0 : 1).slice(0, 3) : [];
    return { on, how: 'tally', slots: [...on.groups.map((g) => ({ key: g.key, opts: TEN, why: 'tally' })), ...(A ? [{ key: 'ask', opts: A.how === 'sum' ? TEN : on.groups.map((g) => g.key), why: A.how === 'sum' ? 'sum' : 'more' }] : [])], count: { groups: on.groups.map((g) => ({ key: g.key, pic: PIC[g.key] })), ask: A ? { how: A.how, opts: near } : null } };
  },
  pic: (id) => PIC[id] || id,
  gaps: { 多: [['三只猫，五只狗。谁□？', ['们', '把']]], 少: [['五只猫，七只狗。谁□？', ['们', '把']]], 几: [['四只白鸟，六只黄鸟。有□只鸟？', ['们', '吗']]], 四: [['□只猫，六只狗。谁多？', ['们', '把']]], 五: [['三只猫，□只狗。谁多？', ['们', '把']]], 六: [['□只羊，四只狗。谁少？', ['们', '吗']]], 七: [['□只小鸟，三只小猫，小猫少。', ['们', '把']]], 八: [['门前有□只猫，门后有九只狗。', ['们', '见']]], 九: [['门前有八只猫，门后有□只狗。', ['们', '见']]], 十: [['□只鸟，七只羊。谁少？', ['们', '把']]] },
  meet: {
    多: { word: '好多', say: '来了一只，又来一只，一下子站满了一大片。', show: async (P) => { P.home(); await P.showMany(); } },
    少: { word: '多少', say: '刚才还有一大群，走着走着，只剩两只了。', show: async (P) => { P.home(); await P.showFew(); } },
    几: { word: '几只', say: '不知道有多少的时候，就伸出手指，一只一只数过去。', show: async (P) => { P.home(); await P.showHow(); } },
    四: { word: '四只', say: '小猫有这么多条腿，小狗也有这么多条腿。', show: async (P) => { P.home(); await P.showCount(4, 'cat'); } },
    五: { word: '五只', say: '伸开一只手，手指头正好是这么多。', show: async (P) => { P.home(); await P.showCount(5, 'dog'); } },
    六: { word: '六只', say: '一只手数完了，再多伸一根手指头。', show: async (P) => { P.home(); await P.showCount(6, 'bird'); } },
    七: { word: '七只', say: '彩虹从外到里，正好有这么多种颜色。', show: async (P) => { P.home(); await P.showCount(7, 'sheep'); } },
    八: { word: '八只', say: '章鱼有这么多条长长的腿，每一条都会卷。', show: async (P) => { P.home(); await P.showCount(8, 'dog'); } },
    九: { word: '九只', say: '再来一只，两只手的手指头就全用上了。', show: async (P) => { P.home(); await P.showCount(9, 'bird'); } },
    十: { word: '十只', say: '两只手全伸开，手指头就是这么多。', show: async (P) => { P.home(); await P.showCount(10, 'cat'); } },
  },
  // 主线：天黑以后大家去河边看灯，玩够了回家，一点人数，少了一位
  acts: [
    { name: '放河灯', pic: 'drift', goal: '天黑了，大家到河边放河灯。请萤火虫飞进河灯，河灯就亮了。读一读牌子，把对的那一群圈起来。', parts: ['cat', 'drift', 'dog', 'zi'], done: '河灯漂成了一条长龙', next: '下一关：河边还挂着一排铃铛。' },
    { name: '敲铃铛', pic: 'bells', goal: '河边挂着六只铃铛。照着曲谱敲，就能敲出一首大家都会唱的歌。', parts: ['b-white', 'bells', 'b-yellow', 'zi'], done: '一首歌敲完了', next: '下一关：去插糖葫芦。' },
    { name: '插糖葫芦', pic: 'skewer', goal: '看灯的人都想吃糖葫芦。小旗子上写着几，就往草把子上插几串。', parts: ['slip', 'skewer', 'f-candy', 'dog'], done: '糖葫芦人手一串', next: '下一关：要回家了，点点人数。' },
    { name: '少了谁', pic: 'missing', goal: '要回家了，先点点人数。幕布一拉一开，就有一位不见了。看一看，少了谁？', parts: ['slip', 'missing', 'sheep', 'letter'], done: '一个也没有少', next: '今晚的月亮，又圆又亮。' },
  ],
  free: { t: 'make', id: 'u12-free', say: '来几只，你来定。', slots: ['门前有', ['四', '五', '六', '七', '八', '九', '十'], '只猫，门后有', ['四', '五', '六', '七', '八', '九', '十'], '只狗'], end: '。' },
  make: (u) => [
    // 第一关：放河灯
    { r: 0, p: 0, t: 'script', id: 'start', run: async (g) => { const P = g.play; await P.meetActors(); await P.guestsIn(); await g.tell('灯笼都点上了，河面上亮晶晶的。大家都来看灯啦！'); P.clear(); P.home(); } },
    { r: 0, p: 0, t: 'meet', new: '多' }, { r: 0, p: 0, t: 'meet', new: '少' }, { r: 0, p: 0, t: 'meet', new: '几' },
    { r: 0, p: 1, t: 'drift', id: 'drift', n: 8, fun: 1, say: '牌子上写着“多”，就用手指画个圈，把多的那一群萤火虫圈起来。写着“少”，就圈少的那一群。写着“几”，圈起来数一数。', end: '一盏接一盏，漂到远远的地方去了。' },
    { r: 0, p: 2, t: 'note', id: 'pets', text: '三只猫，一只狗。谁多？', say: '看灯的朋友越来越热闹了。照着纸条，把它们请到河边来。' },
    { r: 0, p: 3, t: 'aloud', words: ['好多', '多少', '几只'] },

    // 第二关：敲铃铛
    { r: 1, p: 0, t: 'meet', new: '四' }, { r: 1, p: 0, t: 'meet', new: '五' }, { r: 1, p: 1, t: 'meet', new: '六' },
    { r: 1, p: 1, t: 'bells', id: 'bells', fun: 1, say: '曲谱上写着一个一个的数。写着几，就敲身上有几个圆点的那只铃铛。', end: '真好听，原来是《两只老虎》！' },
    { r: 1, p: 2, t: 'note', id: 'song', text: '六只羊，四只鸟。谁少？', say: '听见铃铛响，又有朋友跑来了。读读纸条，来的都是谁？' },
    { r: 1, p: 3, t: 'aloud', words: ['四只', '五个', '六个'] },

    // 第三关：插糖葫芦
    { r: 2, p: 0, t: 'meet', new: '七' }, { r: 2, p: 0, t: 'meet', new: '八' }, { r: 2, p: 0, t: 'meet', new: '九' }, { r: 2, p: 1, t: 'meet', new: '十' },
    { r: 2, p: 1, t: 'skewer', id: 'skewer', core: '七八九十', more: '四五六', n: 6, fun: 1, say: '小旗子上写着几，就插几串。草把子一直在转，看准空着的地方，点一下就插上一串。插好了，点“好了”。', end: '一串一串红通通的，真好看。' },
    { r: 2, p: 2, t: 'gap', id: 'gap1', list: [['三只猫，五只狗。谁□？', '多', ['们', '把']], ['□只小鸟，三只小猫，小猫少。', '七', ['们', '把']]] },
    { r: 2, p: 3, t: 'note', id: 'practice', text: u.practice, main: true, say: '来领糖葫芦的排成了两队。读读纸条，再答一答。' },
    { r: 2, p: 3, t: 'aloud', words: ['七只', '八个', '九个', '十个'] },

    // 第四关：少了谁
    { r: 3, p: 0, t: 'inside' },
    { r: 3, p: 0, t: 'note', id: 'transfer', text: u.transfer, cold: true, spare: ['六只猫，八只狗。谁少？', '九只猫，七只狗。谁少？', '五只猫，四只狗。谁多？'], say: '新纸条来了。自己读，再照着请它们来。' },
    { r: 3, p: 1, t: 'absent', id: 'absent', fun: 1, core: '牛马羊猫狗鸟', nums: '四五六七八九十', n: 7, say: '先记住台上有谁。幕布一拉一开，就有一位不见了。读读下面的字，少了谁，就点谁。', end: '小羊呢？原来它在船上睡着了。' },
    { r: 3, p: 2, t: 'note', id: 'gate', text: u.extra[1], say: '大家在圆圆的大门旁边集合。读读纸条，两边各站了几位？' },
    { r: 3, p: 3, t: 'send', id: 'send', tpl: ['8', 'YB'] },
    { r: 3, p: 3, t: 'script', id: 'gift', run: async (g) => { const P = g.play; P.clear(); P.home(); await P.allHome(); await P.cheer(); await g.tell('小羊找到了，一个也没有少。大家数着天上的星星，慢慢走回家。'); g.badge('count'); } },
  ],
};
