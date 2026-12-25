// 02 屋里是谁：在上下 / 里外有 / 猫狗看口
import { rooms } from '../lang.js';
let POOL; const SIDE = ['in', 'out', 'step'];
export default {
  lang: 'rooms', title: '屋里是谁', badge: 'pets', guide: '读读纸条，把它们放到对的地方。',
  pool() { // “门里”平常不单说，这里一句也不出：猫和狗在门口、门外。“里”先认在箱子上，到第三组读“水里”。“有”后面不跟大灯、小灯
    if (POOL) return POOL; const o = [], P = ['门外', '门口'], has = ['猫', '狗', '小猫', '小狗', '大狗'], two = (a, b, f) => { f(a, b); f(b, a); };
    for (const p of P) { for (const x of ['猫', '狗', '大猫', '小猫', '大狗', '小狗']) o.push(`${x}在${p}。`); for (const x of has) o.push(`${p}有${x}。`, `你看，${p}有${x}。`); }
    two('门外', '门口', (p, q) => { for (const [a, b] of [['猫', '狗'], ['大猫', '小猫'], ['大狗', '小狗'], ['大猫', '小狗'], ['小猫', '大狗']]) two(a, b, (x, y) => { o.push(`${x}在${p}，${y}在${q}。`); if (has.includes(x) && has.includes(y)) o.push(`${p}有${x}，${q}有${y}。`); }); });
    const climb = (x, y) => o.push(`${x}上去，${y}下来。`, `${x}下来，${y}上去。`, `${x}上来，${y}下去。`, `${x}下去，${y}上来。`); /* 平常说上面、下面，不说“我在上，你在下”；上和下放在上来、下去、门上、灯下里读 */ two('我', '你', (x, y) => { climb(x, y); o.push(`${x}在门口，${y}在门外。`, `${x}在门外，${y}在门口。`); }); two('小猫', '小狗', climb); two('猫', '狗', (x, y) => o.push(`${x}在看${y}。`));
    for (const p of ['门上', '门外']) o.push(`灯在${p}。`, `大灯在${p}。`, `小灯在${p}。`); o.push('门外有灯。', '门上有灯。', '你看，门上有灯，灯下有猫。', '你看，门上有灯，灯下有狗。', '你看，门上有灯，灯下有小狗。', '门上有灯，门外有猫。', '门上有灯，门外有狗。'); return POOL = [...new Set(o)]; },
  ui(t, known) {
    const p = rooms(t); if (!p) return null; const e = p.expect; if (e.look) return { slots: [{ key: 'look', opts: ['cat>dog', 'dog>cat', 'cat|dog'] }] }; const vals = Object.values(e), hi = vals.some((v) => v === 'up' || v === 'down'), hang = vals.some((v) => v === 'above' || v === 'under');
    if (p.one) { const [k, z] = e.who.split('-'), who = k === 'lamp' ? ['lamp-big', 'lamp-small'] : z ? ['cat-' + z, 'dog-' + z, k + (z === 'big' ? '-small' : '-big')] : ['cat', 'dog']; const o = k === 'lamp' ? ['above', 'in', 'out'] : e.place === 'step' ? ['out', 'step'] : ['in', 'out']; /* 单说“猫在门外”，站在台阶上也算门外，就只给屋里和院子两处选 */ return { slots: [{ key: 'who', opts: who }, { key: 'place', opts: o }], how: 'put', put: { items: who.map((id) => ({ id, to: o })), read: ([p]) => ({ who: p.item.id, place: p.at }) } }; }
    const slots = Object.keys(e).map((k) => { const lamp = k.startsWith('lamp'); if (hi) return { key: k, pic: k, opts: ['up', 'down'] }; if (hang) return { key: k, pic: k, opts: lamp ? ['above', 'in', 'out'] : e[k] === 'under' ? ['under', 'in', 'out'] : ['in', 'out'] }; const o = vals.includes('step') && !lamp ? (vals.includes('in') ? ['in', 'out', 'step'] : ['out', 'step']) : ['in', 'out']; /* 以前写下的纸条里还有“门里”，和“门口”一起出现时三处都要给 */ return { key: k, pic: k, opts: o }; });
    return { slots, how: 'put', put: { items: slots.map((s) => ({ id: s.key, g: s.key, to: s.opts })), read: (l) => Object.fromEntries(l.map((p) => [p.item.id, p.at])) } };
  },
  pic: (id) => id,
  gaps: { 在: [['猫□门口。', ['有', '下']], ['狗□门外。', ['有', '下']], ['我□门口。', ['有', '下']], ['小猫□门口。', ['有', '下']], ['大狗□门外。', ['有', '下']]], 有: [['门口□猫。', ['在', '去', '了']], ['门外□狗。', ['在', '不', '上']], ['门外□小狗。', ['在', '去', '了']], ['门口□小狗。', ['在', '去']], ['门外□小猫。', ['在', '去', '了']]], 看: [['猫在□狗。', ['里', '有', '了']], ['狗在□猫。', ['里', '口', '只']], ['我在□猫。', ['有', '口', '了']], ['你□，门口有狗。', ['里', '口', '只']]] },
  meet: {
    在: { word: '我在', say: '树屋里有人。', at: 'up', show: async (P) => { P.put(P.child, P.S.spots.up, .85); await P.hop(P.child, .2, 2); } },
    上: { word: '上来', say: '爬到树屋里去。', show: async (P) => { P.put(P.child, P.S.spots.down, .85); await P.climb(P.child, true); } },
    下: { word: '下来', say: '再爬回地面。', show: async (P) => { P.put(P.child, P.S.spots.up, .85); await P.climb(P.child, false); } },
    里: { word: '里面', say: '把墙掀开，小屋亮着灯。', show: async (P) => { await P.place('lamp', 'in'); await P.lift(true); await P.st.wait(.5); await P.lift(false); } },
    外: { word: '门外', say: '院子里放了一盏灯。', show: async (P) => { await P.place('lamp', 'out'); await P.st.wait(.3); } },
    有: { word: '有大有小', say: '院子里亮着两盏灯，一大一小。', show: async (P) => { P.clear(); await P.place('lamp-big', 'out'); await P.place('lamp-small', 'out', 1); } },
    猫: { word: '小猫', say: '是谁跑出来了？', show: async (P) => { P.clear(); await P.place('cat-small', 'out'); P.snd.mew(); } },
    狗: { word: '小狗', say: '又跑出来一个。', show: async (P) => { P.clear(); await P.place('dog-small', 'out'); P.snd.woof(); } },
    看: { word: '你看', say: '小精灵往那边一指。', show: async (P) => { P.clear(); await P.place('cat', 'out'); const b = await P.reach(P.sprite, -1); P.sprite.head.rotation.y = -.5; await P.hop(P.sprite, .2, 1); await b(); P.sprite.head.rotation.y = 0; } },
    口: { word: '门口', say: '小狗站在台阶上。', show: async (P) => { P.clear(); await P.place('dog', 'step'); P.snd.woof(); } },
  },
  // 主线：小屋锁着门，拿到钥匙进去，点上灯，找到猫和狗，再一起搬新家
  acts: [
    { name: '门锁着', pic: 'key', goal: '第二站是一座小屋，屋里沙沙响，可是门锁着。钥匙挂在高高的地方，先想办法拿到它。', parts: ['balloon', 'key', 'lock'], done: '门锁打开了', next: '下一关：屋里又乱又黑，得收拾一下。' },
    { name: '收拾小屋', pic: 'box', goal: '屋里堆满了箱子，还黑漆漆的。把箱子搬走，再把灯点亮。', parts: ['box', 'lamp-big', 'lamp-small'], done: '屋子收拾好了，也亮了', next: '下一关：灯一亮，墙角有两双眼睛在看你。' },
    { name: '是谁呀', pic: 'camera', goal: '墙角躲着两个小家伙。找到它们，拍几张照片，再跟着脚印走一走。', parts: ['cat', 'camera', 'paw', 'slip'], done: '找到猫和狗了', next: '下一关：猫和狗要搬家。' },
    { name: '搬新家', pic: 'cart', goal: '猫和狗要搬进新屋子，行李车却陷在泥里了。大家一起拉。', parts: ['cart', 'door', 'slip'], done: '猫和狗有家了', next: '地图上的第三站是一片湖，鸟屋还空着。' },
  ],
  free: { t: 'make', id: 'u2-free', say: '两只小动物，你来安排它们待在哪里。', slots: [['大猫', '小猫'], '在门', ['口', '外'], '，', ['大狗', '小狗'], '在门', ['口', '外']], differ: [2, 6], end: '。' },
  make: (u, pilot) => [
    // 第一关：门锁着
    { r: 0, p: 0, t: 'script', id: 'rustle', run: async (g) => { const P = g.play; await P.meetActors(); await g.tell('小屋里沙沙响，是谁躲在里面？'); P.snd.rustle(); await P.st.wait(.5); P.snd.knock(2); await P.st.tw(.6, (e, k) => { P.S.front.rotation.z = Math.sin(k * 34) * .02 * (1 - k); }, (x) => x); P.S.front.rotation.z = 0; await g.tell('推不动，门锁着。钥匙挂在树梢上。'); g.keyAt([1.72, 3.55, .5]); P.snd.pop(); await P.st.wait(.6); } },
    { r: 0, p: 0, t: 'listen', id: 'hear1', list: [{ say: '小精灵飞到树屋里。', want: 'up', ch: '上' }, { say: '小精灵又落回地面。', want: 'down', ch: '下' }] },
    { r: 0, p: 0, t: 'meet', new: '上' }, { r: 0, p: 0, t: 'meet', new: '下' },
    { r: 0, p: 0, t: 'lift', id: 'lift', fun: 1, n: 8, say: '小精灵坐进篮子里去接气球。气球在上面，就按“上”。气球在下面，就按“下”。小心雨云。', end: '气球够多了，飞起来吧。', after: '哎呀，钥匙飞到屋顶上，挂住了。' },
    { r: 0, p: 1, t: 'meet', new: '在' },
    { r: 0, p: 1, t: 'seesaw', id: 'seesaw', n: 3, texts: ['我上去，你下来。', '你上去，我下来。', '我下来，你上去。', '你下来，我上去。', '我下去，你上来。', '你下去，我上来。'], say: '搭个跷跷板，把钥匙顶下来。读一读纸条，谁该坐到低的那一头，就点谁。', end: '钥匙掉下来了！' },
    { r: 0, p: 2, t: 'lock', id: 'lock', set: '上下来去我你', words: ['你上来', '我下去'], say: '门上是一把字锁。听暗号，把三个字转出来。', end: '门开了！' },
    { r: 0, p: 2, t: 'aloud', words: ['上来', '下去'] },

    // 第二关：收拾小屋
    { r: 1, p: 0, t: 'script', id: 'flap', run: async (g) => { const P = g.play; P.clear(); P.home(); await g.tell('这面墙能掀起来。点一点墙。', true); await g.spots([{ id: 'in', at: P.pin('above'), label: '小屋的墙' }]); await P.lift(true); await g.tell('好乱呀，到处是箱子。'); await P.lift(false); } },
    { r: 1, p: 0, t: 'meet', new: '里' }, { r: 1, p: 0, t: 'meet', new: '外' },
    { r: 1, p: 0, t: 'parcels', id: 'parcels', fun: 1, texts: ['里', '外', '外', '里', '门外', '里', '外', '里', '门外'], say: '搬家的箱子来了。箱子上写着“里”，就往屋里扔。写着“外”，就往院子里扔。', end: '箱子都搬好了。' },
    { r: 1, p: 1, t: 'meet', new: '有' },
    { r: 1, p: 1, t: 'gap', id: 'gap1', list: [['门上□灯。', '有', ['在', '去']], ['我□门外。', '在', ['有', '下']]] },
    { r: 1, p: 2, t: 'lamps', id: 'lamps', texts: ['小灯在门上。', '大灯在门外。', '门外有灯。'], say: '屋里的灯点好了，外面也要亮起来。照着纸条，先挑一盏灯，再点它该放的地方。', end: '亮堂堂的，真好看。' },
    { r: 1, p: 2, t: 'aloud', words: ['门外', '门外有灯'] },

    // 第三关：是谁呀
    { r: 2, p: 0, t: 'script', id: 'reveal', run: async (g) => { const P = g.play; P.clear(); P.home(); await g.tell('沙沙声又来了。掀开墙，找一找。', true); await P.place('cat', 'in'); await P.place('dog', 'in', 1); await P.doorTo(0); await g.spots([{ id: 'in', at: P.pin('above'), label: '小屋的墙' }]); await P.lift(true); P.snd.mew(); await P.hop(P.ent('cat'), .25, 1); P.snd.woof(); await P.hop(P.ent('dog'), .25, 1); await P.st.wait(.4); await P.lift(false); P.clear(); } },
    { r: 2, p: 0, t: 'meet', new: '猫' }, { r: 2, p: 0, t: 'meet', new: '狗' }, { r: 2, p: 0, t: 'meet', new: '口' },
    { r: 2, p: 1, t: 'photo', id: 'photo', fun: 1, texts: [...pilot.counterfactual, '狗在门口。', '大猫在门外，小猫在门口。', u.extra[1]], say: '它们跑来跑去停不下来。看准了，和纸条上写的一样，就按快门。', end: '照片洗好了，贴成一排。' },
    { r: 2, p: 2, t: 'meet', new: '看' },
    { r: 2, p: 2, t: 'trail', id: 'trail', set: '猫狗看口在有里外', texts: ['猫在看狗', '门口有狗', '小狗在门外'], say: '地上有一串脚印，踩出来是一句话。听一听，一个字一个字踩过去。' },
    { r: 2, p: 3, t: 'note', id: 'practice', text: u.practice, main: true, say: '两个小家伙也写了纸条。它们想待在什么地方？' },
    { r: 2, p: 3, t: 'aloud', words: ['小猫', '小狗', '门口'] },

    // 第四关：搬新家
    { r: 3, p: 0, t: 'inside' },
    { r: 3, p: 0, t: 'tug', id: 'tug', fun: 1, set: '里外上下猫狗看口有在', n: 12, asks: [{ i: 3, w: '小猫', pic: 'cat-small', opts: ['小猫', '大猫', '小狗'] }, { i: 7, w: '大狗', pic: 'dog-big', opts: ['大狗', '小狗', '大猫'] }, { i: 10, w: '门口', pic: 'dog-step', opts: ['门口', '灯下', '门上'] }], say: '车轮陷进泥里了。认对一个字，大家就一起使劲拉。可别停，一停车就往回滑。', end: '拉出来了！' },
    { r: 3, p: 1, t: 'script', id: 'newhouse', run: async (g) => { await g.tell('翻一页，新屋子到了。门在另一边。'); await g.swapStage(true); } },
    { r: 3, p: 1, t: 'note', id: 'transfer', text: u.transfer, cold: true, spare: ['大狗在门外，小狗在门口。', '小猫在门外，大狗在门口。', '门口有狗，门外有猫。', '门外有狗，门口有猫。'], say: '新纸条来了。自己读，再放到对的地方。' },
    { r: 3, p: 2, t: 'note', id: 'extra1', text: u.extra[0], say: '天黑了，给新屋子挂一盏灯。' },
    { r: 3, p: 2, t: 'send', id: 'send', tpl: ['U', 'YA'] },
    { r: 3, p: 2, t: 'script', id: 'gift', run: async (g) => { const P = g.play; P.clear(); P.home(); await P.doorTo(0); await P.place('cat', 'step'); await P.place('dog', 'out'); await P.cheer(); await g.tell('猫和狗都有家了。第二站，走完了。'); g.badge('pets'); } },
  ],
};
