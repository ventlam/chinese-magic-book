// 01 月亮来敲门：开门灯 / 关我你 / 来去大小
import { door } from '../lang.js';
import { V3 } from '../kit.js';
const flip = { open: 'close', close: 'open', big: 'small', small: 'big', door: 'lamp', lamp: 'door' };
const A = (v, z, o) => `${v}-${z}-${o}`;
let POOL;
export default {
  lang: 'door', title: '月亮来敲门', badge: 'moon', guide: '读读纸条，照着它选。',
  pool() { // “我来开门，你去开门”“我来开门，你去关门”都像在绕口令，两个人各管一样东西才出
    if (POOL) return POOL; const o = [], W = ['我', '你'], one = (w) => { const r = []; for (const d of ['', '来', '去']) for (const v of ['开', '关']) for (const z of ['', '大', '小']) for (const x of ['门', '灯']) r.push(w + d + v + z + x); return r; }; for (const w of W) one(w).forEach((t) => o.push(t + '。')); for (const a of W) { const b = a === '我' ? '你' : '我'; for (const x of one(a)) for (const y of one(b)) { const dx = /[来去]/.test(x), dy = /[来去]/.test(y), sx = /[大小]/.test(x), sy = /[大小]/.test(y); if (sx !== sy || dx !== dy) continue; if (x.slice(1) === y.slice(1)) continue; if (dx && (x[1] === y[1] || x.slice(3) === y.slice(3))) continue; o.push(x + '，' + y + '。'); } } for (const v of ['开', '关']) for (const z of ['', '大', '小']) for (const x of ['门', '灯']) o.push(v + z + x + '。'); o.push('你来。', '你去。', '我来。', '我去。'); return POOL = o; },
  ui(t, known) {
    const p = door(t); if (!p) return null; const e = p.expect, sized = p.sized, vs = known.has('关') ? ['open', 'close'] : ['open'], slots = [];
    const opts = (a, extra = []) => { if (!sized) return vs.flatMap((v) => ['door', 'lamp'].map((o) => A(v, 'big', o))); const [v, z, o] = a.split('-'); return [...new Set([a, ...(vs.length > 1 ? [A(flip[v], z, o)] : []), A(v, flip[z], o), A(v, z, flip[o]), ...extra])]; };
    const give = (key, opts) => ({ how: 'give', put: { tray: true, items: opts.map((id) => ({ id, to: ['child', 'sprite'] })), read: ([p]) => ({ who: p.at, [key]: p.item.id }) } });
    if (e.dir) { if (e.who) slots.push({ key: 'who', opts: ['child', 'sprite'] }); slots.push({ key: 'dir', opts: ['come', 'go'] }); return { slots, ...(e.who ? give('dir', ['come', 'go']) : {}) }; }
    if (e.act) { if (e.who) slots.push({ key: 'who', opts: ['child', 'sprite'] }); const acts = opts(e.act); slots.push({ key: 'act', opts: acts, sized }); return { slots, ...(e.who ? give('act', acts) : {}) }; }
    for (const w of ['child', 'sprite']) slots.push({ key: w, pic: w, opts: opts(e[w], sized ? [e[w === 'child' ? 'sprite' : 'child']] : []), sized }); return { slots };
  },
  pic: (id, s) => s?.sized || !/-(door|lamp)$/.test(id) ? id : id.replace('-big-', '-'),
  meet: {
    开: { word: '开门', say: '门开了。', show: async (P) => { P.set('big-door', 0); await P.do('child', 'open-big-door', true); } },
    门: { word: '开门', say: '这是一扇门。', show: async (P) => { await P.walk(P.child, P.S.door.big.at); P.snd.knock(3); await P.st.wait(.8); } },
    灯: { word: '开灯', say: '灯亮了。', show: async (P) => { P.set('big-lamp', 0); await P.do('sprite', 'open-big-lamp', true); } },
    关: { word: '关门', say: '把门推回去。', show: async (P) => { P.set('big-door', 1); await P.do('child', 'close-big-door', true); } },
    我: { word: '我开门', say: '你扮的小演员指着自己。', at: 'child', show: async (P) => { await P.hop(P.child, .3, 2); } },
    你: { word: '你开灯', say: '再指一指对面的小精灵。', at: 'sprite', show: async (P) => { const b = await P.reach(P.child, 1); await P.hop(P.sprite, .3, 2); await b(); } },
    来: { word: '你来', say: '小精灵飞到我们面前。', show: (P) => P.goCome({ who: 'sprite', dir: 'come' }) },
    去: { word: '你去', say: '小精灵飞到远处了。', show: (P) => P.goCome({ who: 'sprite', dir: 'go' }) },
    大: { word: '大门', say: '城门很高。', show: async (P) => { await P.do('child', 'open-big-door', true); } },
    小: { word: '小门', say: '木屋的门很矮。', show: async (P) => { await P.do('child', 'open-small-door', true); } },
  },
  // 主线：月亮跑丢了，把它找回来，送回天上。一关一件事，做完就有结果
  acts: [
    { name: '黑漆漆的书', pic: 'open-lamp', goal: '书里的月亮、猫狗和小鸟都跑丢了。第一站，先找月亮。天太黑，得把灯点亮，把门打开。', parts: ['torch', 'zi', 'open-lamp', 'map'], done: '灯亮了，地图也拼好了', next: '下一关：远处有个圆圆的影子，它好像怕亮。' },
    { name: '月亮怕亮', pic: 'moon-peek', goal: '月亮躲在远处不敢过来。看它想要什么，把字写给它。', parts: ['zi', 'moon-peek', 'star', 'moon'], done: '月亮肯过来了', next: '下一关：它还不想回家，要玩捉迷藏。' },
    { name: '捉迷藏', pic: 'moon-hide', goal: '月亮藏起来了。读懂纸条，看它躲在哪里。', parts: ['zi', 'moon-hide', 'plane', 'moon'], done: '抓到月亮了', next: '下一关：月亮玩累了，想回天上去。' },
    { name: '送月亮回家', pic: 'moon-home', goal: '路在云上。踩对有字的云，一朵一朵跳上去，把月亮送回天上。', parts: ['slip', 'cloud', 'moon-home'], done: '月亮回家了', next: '地图上的第二站是一座小屋，里面沙沙响。' },
  ],
  free: { t: 'make', id: 'u1-free', say: '大的，还是小的？写一张自己的纸条。', slots: [['我', '你'], ['来', '去'], ['开', '关'], ['大', '小'], ['门', '灯']], end: '。' },
  make: (u, pilot) => [
    // 第一关：黑漆漆的书
    { r: 0, p: 0, t: 'script', id: 'knock', run: async (g) => { const P = g.play; P.all(0); P.moonOff(); await P.meetActors(); await g.tell('今晚天上空空的，月亮不见了。'); P.snd.knock(3); await P.stuck('big-door'); await g.tell('咚咚咚。是谁在敲门？', true); } },
    { r: 0, p: 0, t: 'try', id: 'hear1', list: [{ say: '把门打开试试。', want: 'big-door', ch: '门' }, { say: '把灯打开试试。', want: 'big-lamp', ch: '灯' }], end: '推不开，也点不亮。这本书只听字的话，得先把字找回来。' },
    { r: 0, p: 1, t: 'torch', id: 'torch', fun: 1, new: '开门灯', say: '小精灵找来一支手电筒。照一照黑的地方，看见字就点它。', at: { 门: V3(-1.05, 1.5, -.4), 灯: V3(2.05, 2.25, .7), 开: V3(.35, 2.75, -1.4) }, spots: [V3(-1.05, 1.5, -.4), V3(2.05, 2.25, .7), V3(.35, 2.75, -1.4), V3(-2.85, 2.35, -1.8), V3(-2.6, .75, 2.1), V3(2.7, .7, 2.3), V3(.1, .75, 2.4)] },
    { r: 0, p: 2, t: 'open', id: 'free1', say: '字找齐了。写给这本书看，它就会照着做。先开哪一个？' },
    { r: 0, p: 3, t: 'script', id: 'go', run: async (g) => { const P = g.play; P.moonAt(V3(P.S.gate.x, P.S.G + .98, P.S.gate.z - .45), .9); P.S.moon.face.set('oh'); await P.st.wait(.5); await g.tell('门后面有个圆圆亮亮的东西，一下就跑了。', true); await P.moonZip(); await P.cheer(); } },
    { r: 0, p: 3, t: 'aloud', words: ['开门', '开灯'] },

    // 第二关：月亮怕亮
    { r: 1, p: 0, t: 'script', id: 'far', run: async (g) => { const P = g.play; P.home(); await P.veilTo(false); P.set('big-door', 0); P.set('big-lamp', 1); P.moonAt(V3(3.05, 3.15, -2.2), .72); P.S.moon.face.set('oh'); await P.st.wait(.5); await g.tell('山后面探出一个圆脑袋。是月亮！它捂着眼睛，好像怕亮。'); } },
    { r: 1, p: 0, t: 'try', id: 'hear2', lit: true, list: [{ say: '把灯关掉试试。', want: 'big-lamp', ch: '灯' }], end: '关不掉，还缺一个字。' },
    { r: 1, p: 0, t: 'turn', id: 'turn', new: '关', say: '纸条上写着“开灯”，灯一直亮着。换成哪个字，灯才会灭？' },
    { r: 1, p: 1, t: 'shy', id: 'shy', fun: 1, say: '月亮往这边跑来了，可是一路上总有东西挡着它。快看它要什么，点下面的字帮帮它。', end: '月亮一路跑到你面前来了。', turns: [
      { want: 'close-lamp', say: '太亮了，月亮用手捂着眼睛。' },
      { want: 'open-door', say: '大门关得紧紧的，月亮过不去。' },
      { want: 'open-lamp', say: '哎呀，太黑了，月亮找不到路。' },
      { want: 'close-door', say: '那扇门没关好，冷风吹得月亮直发抖。' },
    ] },
    { r: 1, p: 2, t: 'meet', new: '我' }, { r: 1, p: 2, t: 'meet', new: '你' },
    { r: 1, p: 2, t: 'stars', id: 'stars', set: ['我', '你'], n: 8, say: '月亮一笑，天上掉星星了。掉在谁面前，就叫谁去接。' },
    { r: 1, p: 3, t: 'note', id: 'practice', text: u.practice, main: true, say: '月亮从缝隙里塞进来一张纸条。两个人要一起动手。' },
    { r: 1, p: 3, t: 'aloud', words: ['我开门', '你关灯'] },
    { r: 1, p: 3, t: 'script', id: 'hello', run: async (g) => { const P = g.play; P.home(); P.set('big-door', 1); P.set('big-lamp', 0); P.moonAt(P.hideAt('big-door')[0], .5); P.S.moon.face.set('joy'); await P.moonGo(V3(-.3, 1.3, 2.1), { s: .9, d: 1 }); await P.cheer(); await g.tell('敲门的就是月亮。它还不想回家，要玩捉迷藏。'); await P.moonZip(); } },

    // 第三关：捉迷藏
    { r: 2, p: 0, t: 'script', id: 'grow', run: async (g) => { const P = g.play; P.home(); P.moonOff(); P.all(0); await P.veilTo(false); await g.tell('书页里又长出一扇门和一盏灯，月亮更好藏了。'); await P.grow(); await P.st.wait(.5); } },
    { r: 2, p: 0, t: 'meet', new: '大' }, { r: 2, p: 0, t: 'meet', new: '小' },
    { r: 2, p: 1, t: 'seek', id: 'seek', n: 6, fun: 1, say: '月亮一会儿躲这里，一会儿躲那里。纸条上写着哪里，就等它跑到哪里，再赶快点它。' },
    { r: 2, p: 2, t: 'meet', new: '来' }, { r: 2, p: 2, t: 'meet', new: '去' },
    { r: 2, p: 2, t: 'glide', id: 'planes', fun: 1, set: '来去大小', say: '月亮跟你放纸飞机。看到“来”，就往自己这边拉；看到“去”，就往月亮那边推。', end: '月亮坐上大飞机，溜进城里去了。' },
    { r: 2, p: 3, t: 'note', id: 'extra', text: u.extra[0], main: true, say: '月亮躲进城里不出来了。这是最后一张纸条，两个人一起去。' },
    { r: 2, p: 3, t: 'aloud', words: ['我来', '你去', '大门', '小灯'] },
    { r: 2, p: 3, t: 'script', id: 'gotcha', run: async (g) => { const P = g.play; P.home(); P.set('big-door', 1); P.moonAt(P.hideAt('big-door')[0], .6); P.S.moon.face.set('oh'); await P.moonGo(V3(-.3, 1.3, 2.1), { s: .95, d: 1 }); P.S.moon.face.set('joy'); await P.cheer(); await g.tell('抓到啦！月亮玩累了，想回天上去。'); } },

    // 第四关：送月亮回家
    { r: 3, p: 0, t: 'inside' },
    { r: 3, p: 0, t: 'script', id: 'tired', run: async (g) => { const P = g.play; P.home(); P.all(0); P.moonAt(V3(-.3, 1.3, 2.1), .95); P.S.moon.face.set('smile'); await P.st.wait(.4); await g.tell('月亮说，照着新纸条做好，回家的路就会出来。', true); P.moonOff(); } },
    { r: 3, p: 0, t: 'note', id: 'transfer', text: u.transfer, cold: true, spare: ['我关灯，你开门。', '你关门，我开灯。', '我开灯，你关门。', '你开门，我关灯。'], say: '新纸条来了。自己读，照着它选。' },
    { r: 3, p: 0, t: 'send', id: 'send', tpl: ['A', 'B', 'C'], say: '月亮想带一张你写的纸条上去，念给星星听。' },
    { r: 3, p: 1, t: 'climb', id: 'climb', fun: 1, steps: 8, set: u.chars, say: '月亮会自己往上蹦。听一听是哪个字，手指左右拖一拖，带它落到那朵云上。', end: '到顶了！', phrases: [{ i: 2, t: '关灯', pic: 'close-lamp', opts: ['关灯', '开灯', '关门'] }, { i: 5, t: '开门', pic: 'open-door', opts: ['开门', '关门', '开灯'] }], more: [{ t: '关灯', pic: 'close-lamp', opts: ['关灯', '开灯', '关门'] }, { t: '开门', pic: 'open-door', opts: ['开门', '关门', '开灯'] }, { t: '开灯', pic: 'open-lamp', opts: ['开灯', '关灯', '开门'] }, { t: '关门', pic: 'close-door', opts: ['关门', '开门', '关灯'] }] },
    { r: 3, p: 2, t: 'script', id: 'gift', run: async (g) => { const P = g.play; P.home(); await P.veilTo(false); P.moonHome(); P.S.moon.face.set('joy'); await P.cheer(); await g.tell('月亮回到天上了。第一站，走完了。'); g.badge('moon'); } },
  ],
};
