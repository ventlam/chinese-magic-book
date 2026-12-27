// 16 过桥的办法：找拿放 / 拉推动 / 住起又再
import { mend } from '../lang.js';
const SPOT = ['on', 'under', 'tree'], LOAD = ['wood', 'stone', 'apple', 'peach'], WHO = ['cat', 'dog', 'rabbit', 'duck'], HAUL = ['sheep', 'horse', 'cow', 'dragon'], ACT = ['stand', 'jump', 'sit'];
let POOL;
export default {
  lang: 'mend', title: '过桥的办法', badge: 'bridge16', guide: '读读纸条，帮小龙把桥修好。',
  pool() {
    if (POOL) return POOL; const o = [], T = ['木头', '石头', '苹果', '桃子'], W = ['桥上', '桥下', '树下'], A = ['小猫', '小狗', '小兔', '小鸭'], H = ['小羊', '小马', '小牛', '小龙'], M = [['站起来', '跳一下'], ['站起来', '坐下来'], ['跳一下', '坐下来'], ['坐下来', '站起来']];
    T.forEach((a, i) => W.forEach((x, j) => { o.push(`拿起${a}，放在${x}。`); T.forEach((b, k) => { if (a === b) return; const y = W[(j + 1 + (i + k) % 2) % 3]; o.push(`把${a}放在${x}，把${b}放在${y}。`, `拿起${a}，放在${x}。再拿起${b}，放在${y}。`); if (x !== '桥上') o.push(`拿起${a}，放在${x}。再把${b}拿走。`); }); }));
    A.forEach((a) => { M.forEach(([x, y]) => o.push(`${a}${x}，再${y}。`)); A.forEach((b) => { if (a !== b) o.push(`${a}找到${b}了。`, `${a}又找到${b}了！`); }); o.push(`${a}又找到我了！`); });
    H.forEach((a) => { o.push(`我拉住小车，${a}推不动了。`); H.forEach((b) => { if (a !== b) o.push(`${a}在前面拉，${b}在后面推，小车动了。`, `${a}在前面拉，${b}在后面推，小车又动了。`, `${a}拉住小车，${b}推不动了。`); }); });
    return POOL = o; },
  ui(t) {
    const on = mend(t); if (!on) return null; const K = on.kind;
    if (K === 'steps') return { on, how: 'steps', slots: [{ key: 'who', opts: WHO, why: 'who' }, { key: 'first', opts: ACT, pre: 'do-', why: 'step' }, { key: 'then', opts: ACT, pre: 'do-', why: 'step' }] };
    if (K === 'haul') { const who = on.expect.pull === 'me' ? ['me', ...HAUL.filter((k) => k === on.expect.push), ...HAUL.filter((k) => k !== on.expect.push).slice(0, 2)] : HAUL; return { on, how: 'haul', slots: [{ key: 'pull', opts: who, pic: 'h-pull', why: 'haul' }, { key: 'push', opts: who, pic: 'h-push', why: 'haul' }, { key: 'go', opts: ['yes', 'no'], pic: 'h-cart', pre: 'cart-', why: 'cart' }] }; }
    if (K === 'found') { const all = on.expect.whom === 'me' ? [...WHO.slice(0, 3), 'me'] : WHO; return { on, how: 'found', slots: [{ key: 'who', opts: [...new Set([on.expect.who, ...WHO])].slice(0, 4), pic: 'seeker', why: 'who' }, { key: 'whom', opts: [...new Set([on.expect.whom, ...all])].slice(0, 4), pic: 'hider', why: 'who' }] }; }
    const used = new Set([...Object.values(on.expect).filter((k) => k !== 'none'), ...on.start.map((q) => q.id)]), items = LOAD.filter((k) => used.has(k) || LOAD.filter((q) => !used.has(q)).indexOf(k) < 3 - used.size).map((id) => ({ id, pic: 'g-' + id, to: SPOT })), n = Object.values(on.expect).filter((k) => k !== 'none').length;
    return { on, how: on.start.length ? 'lay2' : 'lay', slots: SPOT.map((key) => ({ key, opts: ['none', ...LOAD], why: 'place' })), put: { one: true, full: true, need: n, room: n + on.start.length, items, start: on.start, read: (l) => ({ on: 'none', under: 'none', tree: 'none', ...Object.fromEntries(l.map((p) => [p.at, p.item.id])) }) } };
  },
  pic: (id, s) => (s?.pre || '') + id,
  gaps: { 找: [['小狗又□到我了！', ['们', '把']]], 拿: [['□起木头，放在桥上。', ['们', '吗']]], 放: [['拿起木头，□在桥上。', ['们', '吗']]], 拉: [['小羊在前面□，小龙在后面推，小车动了。', ['们', '吗']]], 推: [['小羊在前面拉，小龙在后面□，小车动了。', ['们', '吗']]], 动: [['小羊在前面拉，小龙在后面推，小车□了。', ['们', '吗']]], 住: [['我拉□小车，小龙推不动了。', ['们', '吗']]], 起: [['小猫站□来，再跳一下。', ['们', '吗']]], 又: [['小狗□找到我了！', ['们', '吗']]], 再: [['小猫站起来，□跳一下。', ['们', '吗']]] },
  meet: {
    找: { word: '找到', say: '小狗闻一闻这里，看一看那里。原来小猫躲在大树后头！', show: async (P) => { P.home(); await P.showSeek(); } },
    拿: { word: '拿出来', say: '地上有一段木头。小龙弯下腰，两只手一抬，木头就到手上了。', show: async (P) => { P.home(); await P.showLift(); } },
    放: { word: '放下', say: '抱着走累了，轻轻搁在地上，歇一歇。', show: async (P) => { P.home(); await P.showDrop(); } },
    拉: { word: '拉车', say: '绳子套在小羊身上。它在前头走，小车就在后头跟着跑。', show: async (P) => { P.home(); await P.showHaul('pull'); } },
    推: { word: '推车', say: '小龙站在小车后头，两只手顶上去，使劲往前送。', show: async (P) => { P.home(); await P.showHaul('push'); } },
    动: { word: '动了', say: '大石头晃了一下，一点一点往前挪。哎呀，它走起来啦！', show: async (P) => { P.home(); await P.showBudge(); } },
    住: { word: '站住', say: '小兔跑得飞快。前头有个大水坑！它赶紧停下来。', show: async (P) => { P.home(); await P.showHalt(); } },
    起: { word: '站起来', say: '小猫一屁股坐在地上。歇够了，两条腿一撑，个子一下子变高了。', show: async (P) => { P.home(); await P.showRise(); } },
    又: { word: '又来了', say: '小鸟飞走了。咦，没过一会儿，它拐了个弯，还是飞到这里来。', show: async (P) => { P.home(); await P.showAgain(); } },
    再: { word: '再跳一下', say: '小兔跳了一下，大家拍拍手。没看够，多来一下吧！', show: async (P) => { P.home(); await P.showMore(); } },
  },
  // 主线：小龙第一天上学，路上的小桥被大风吹坏了，大家一起把它修好
  acts: [
    { name: '翻箱子', pic: 'heap', goal: '小龙要去上学了。昨天刮大风，路上的小桥吹坏了。先翻翻大箱子，看有什么可以用。', parts: ['g-wood', 'heap', 'g-stone', 'zi'], done: '修桥的东西都有了', next: '下一关：木头好重，要用小车送过去。' },
    { name: '推小车', pic: 'cart16', goal: '修桥要好多木头。装上小车，一车一车送到河边去。', parts: ['cart-yes', 'cart16', 'h-pull', 'zi'], done: '木头都送到河边了', next: '下一关：河水好宽，得有人先到对面去。' },
    { name: '跳石头', pic: 'hop', goal: '水里露出好多大石头。踩着它们，一块一块跳到对面去。', parts: ['do-jump', 'hop', 'bridge16', 'zi'], done: '小龙跳到对面了', next: '下一关：小桥就差最后一根绳子了。' },
    { name: '荡绳子', pic: 'swing', goal: '最后一根绳子，要有人带到对面去。抓住树上的绳子，一根接一根荡过去！', parts: ['slip', 'swing', 'bridge16', 'letter'], done: '小桥修好了', next: '过了桥，就是学校。小龙的书包里会有什么呢？' },
  ],
  free: { t: 'make', id: 'u16-free', say: '修桥的东西放在哪里？你来定。', slots: ['拿起', ['木头', '石头', '苹果', '桃子'], '，放在', ['桥上', '桥下', '树下']], end: '。' },
  make: (u) => [
    // 第一关：翻箱子
    { r: 0, p: 0, t: 'script', id: 'start', run: async (g) => { const P = g.play; P.home(); await P.arrive(); await g.tell('小龙今天第一天上学，大家都来送它。走到河边，咦，小桥怎么断了？'); P.clear(); P.home(); } },
    { r: 0, p: 0, t: 'meet', new: '找' }, { r: 0, p: 0, t: 'meet', new: '拿' }, { r: 0, p: 0, t: 'meet', new: '放' },
    { r: 0, p: 1, t: 'heap', id: 'heap', fun: 1, say: '要找的，就点一点它。要拿的，就把它拖出箱子。要放的，就把它拖进箱子。挡路的东西，推到一边去。', end: '木头、石头和绳子，都翻出来了。' },
    { r: 0, p: 2, t: 'note', id: 'lay', text: '把木头放在桥上，把石头放在桥下。', say: '该怎么修呢？读读纸条，照着做。' },
    { r: 0, p: 3, t: 'aloud', words: ['找到', '拿出来', '放下'] },

    // 第二关：推小车
    { r: 1, p: 0, t: 'meet', new: '拉' }, { r: 1, p: 0, t: 'meet', new: '推' }, { r: 1, p: 0, t: 'meet', new: '动' },
    { r: 1, p: 1, t: 'cart', id: 'cart', fun: 1, say: '推一下，小车就往前跑。拉一下，小车就退回来。按“不动”，它就停住。停在小旗子跟前，木头就装上车了。', end: '满满一车木头，稳稳当当送到河边。' },
    { r: 1, p: 2, t: 'note', id: 'haul', text: '小羊在前面拉，小龙在后面推，小车动了。', say: '石头也来了一车。读读纸条，请谁来帮忙？' },
    { r: 1, p: 3, t: 'aloud', words: ['拉车', '推车', '动了'] },

    // 第三关：跳石头
    { r: 2, p: 0, t: 'meet', new: '住' }, { r: 2, p: 0, t: 'meet', new: '起' }, { r: 2, p: 1, t: 'meet', new: '又' }, { r: 2, p: 1, t: 'meet', new: '再' },
    { r: 2, p: 1, t: 'hop', id: 'hop', fun: 1, say: '听到哪个字，就按住写着它的那块石头。按得久，跳得远。红点走到石头上，就松手。', end: '最后一跳，稳稳地落在对面的草地上。' },
    { r: 2, p: 2, t: 'note', id: 'practice', text: u.practice, main: true, say: '东西都送过来了。读一读，第一步做什么？' },
    { r: 2, p: 3, t: 'note', id: 'warm', text: u.extra[2], say: '活儿真多，先动一动身子。读一读，谁来带头，怎么做？' },
    { r: 2, p: 3, t: 'aloud', words: ['站住', '站起来', '又来了', '再跳一下'] },

    // 第四关：荡绳子
    { r: 3, p: 0, t: 'inside' },
    { r: 3, p: 0, t: 'note', id: 'transfer', text: u.transfer, cold: true, spare: ['拿起苹果，放在桥下。再把石头拿走。', '拿起桃子，放在树下。再把木头拿走。', '拿起石头，放在树下。再把木头拿走。'], say: '走上去还有点晃。这一张，自己读。' },
    { r: 3, p: 1, t: 'swing', id: 'swing', fun: 1, say: '听到哪个字，就荡到写着它的那根绳子上。荡得近了，再点它，小龙就跳过去。', end: '嗖的一下，小龙带着绳子到了对面！' },
    { r: 3, p: 2, t: 'note', id: 'tug', text: u.extra[1], say: '小车往坡下溜，快来帮忙。读一读，谁在前头，谁在后头？' },
    { r: 3, p: 3, t: 'send', id: 'send', tpl: ['YI', 'YJ'] },
    { r: 3, p: 3, t: 'script', id: 'gift', run: async (g) => { const P = g.play; P.clear(); P.home(); await P.opened(); await P.cheer(); await g.tell('小桥修好啦！小龙第一个走过去，回过头来，把大家一个一个接过来。桥那头，就是学校。'); g.badge('bridge16'); } },
  ],
};
