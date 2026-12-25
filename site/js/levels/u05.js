// 05 谁先回家：爸妈家 / 人好爱 / 和也回说
import { home, FAMILY } from '../lang.js';
let POOL; const P5 = ['爸爸', '妈妈', '我', '你', '小狗'];
export default {
  lang: 'home', title: '谁先回家', badge: 'can', guide: '读读纸条，该进屋的请进屋，别的先在外面等。',
  pool() { // “我和你回家了”“小狗和我回家了”“有人在门里说”都不像平常说的话，不出
    if (POOL) return POOL; const o = [], P3 = P5.slice(0, 3), both = [['爸爸', '妈妈'], ['妈妈', '爸爸'], ['我', '爸爸'], ['我', '妈妈'], ['爸爸', '我'], ['妈妈', '我'], ['你', '爸爸'], ['你', '妈妈'], ['我', '小狗'], ['爸爸', '小狗'], ['妈妈', '小狗']];
    for (const a of P5) { o.push(`${a}回家了。`, `${a}在家。`); for (const b of P5) if (a !== b) { o.push(`${a}回家了，${b}也回家了。`, `${a}在家，${b}不在家。`, `${a}爱${b}。`); if (a !== '小狗') o.push(`${a}在家，${b}也在家。`); } } for (const [a, b] of both) o.push(`${a}和${b}回家了。`);
    for (const a of ['我', '你', '小狗']) o.push(`${a}爱爸爸和妈妈。`); o.push('爸爸爱我和妈妈。', '妈妈爱我和爸爸。', '爸爸爱你和我。', '妈妈爱你和我。', '大人回家了。', '大人在家。', '大家回家了。', '大人回家了，我也回家了。', '大人在家，小狗也在家。', '大人回家了，小狗也回家了。');
    for (const w of ['有人', '爸爸', '妈妈', '小狗']) for (const p of ['口', '外']) o.push(`${w}在门${p}说：“你好！”`); for (const a of P3) for (const b of P3) for (const c of P3) if (a !== b && b !== c && a !== c) o.push(`${a}回家了，${b}和${c}也回家了。`); return POOL = [...new Set(o)]; },
  ui(t) {
    const on = home(t); if (!on) return null; const e = on.expect, K = on.kind;
    if (K === 'home') return { on, how: 'home', toggle: 'house', slots: FAMILY.map((k) => ({ key: k, pic: k, opts: ['in', 'out'] })) };
    if (K === 'greet') { const who = ['some', 'dad', 'mum', 'dog'], to = ['step', 'in', 'out']; return { on, how: 'put', slots: [{ key: 'who', opts: who }, { key: 'place', opts: to }], put: { items: who.map((id) => ({ id, to })), read: ([p]) => ({ who: p.item.id, place: p.at }) } }; }
    const to = e.to.split('+'), four = [...new Set([e.from, ...to, ...(/^(child|sprite)$/.test(e.from) ? ['child', 'sprite'] : []), 'dad', 'mum', 'child', 'dog'])].slice(0, 4), pair = (a, b) => FAMILY.filter((k) => k === a || k === b).join('+');
    return { on, slots: [{ key: 'from', pic: 'give', opts: four }, { key: 'to', pic: 'get', opts: to.length > 1 ? [e.to, to[0], to[1], pair(e.from, to[0])] : [...new Set([e.to, e.from, ...four])].slice(0, 4) }] };
  },
  pic: (id) => id,
  gaps: { 爸: [['爸□回家了。', ['家', '人']]], 妈: [['妈□在家。', ['家', '人']]], 家: [['爸爸回□了。', ['爸', '人', '口']], ['妈妈在□。', ['爸', '去']]], 爱: [['我□妈妈。', ['在', '人']], ['妈妈□我。', ['好', '在', '口']]], 和: [['我□妈妈回家了。', ['在', '了']]], 也: [['爸爸回家了，我□回家了。', ['口', '子']]], 回: [['妈妈□家了。', ['的', '是']]], 说: [['有人在门口□：“你好！”', ['家', '人']]], 人: [['有□在门口说：“你好！”', ['了', '在', '也']]], 好: [['有人在门口说：“你□！”', ['口', '子']]] },
  meet: {
    爸: { word: '爸爸', say: '走在前面的这一位，个子最高，戴着眼镜。', show: async (P) => { P.home(); await P.hop(P.dad, .3, 2); } },
    妈: { word: '妈妈', say: '系着围裙的这一位，正朝你挥手。', show: async (P) => { P.home(); const b = await P.reach(P.mum, 1); await P.hop(P.mum, .25, 2); await b(); } },
    家: { word: '大家', say: '窗子亮着灯，桌上摆着热饭。', show: async (P) => { P.clear(); await P.warm(); } },
    人: { word: '大人', say: '两条腿站得直直的。', show: async (P) => { P.home(); P.hop(P.dad, .2, 1); await P.hop(P.mum, .2, 1); } },
    好: { word: '你好', say: '见面的时候，笑一笑，打声招呼。', show: async (P) => { P.clear(); await P.perform({ who: 'mum', place: 'step' }); } },
    爱: { word: '我爱你', say: '心里暖暖的，想送给别人。', show: async (P) => { P.clear(); P.row(); await P.sendHeart(P.mum, P.child); } },
    和: { word: '我和你', say: '两个人手拉着手。', show: async (P) => { P.clear(); P.home(); await P.hand(P.child, P.sprite); } },
    也: { word: '我也去', say: '小狗跳起来，它想跟着走。', show: async (P) => { P.home(); await P.hop(P.dog, .35, 3); P.snd.woof(); } },
    回: { word: '回来', say: '走出去，转个身，又走进来。', show: async (P) => { P.home(); await P.turnBack(P.child); } },
    说: { word: '你说', say: '小精灵张开嘴，嘴边冒出一个泡泡。', show: async (P) => { P.home(); await P.talk(P.sprite); } },
  },
  // 主线：天黑了，搭灯塔照路、拼好门牌、打电话叫大家回来，一起吃饭，换来一把水壶
  acts: [
    { name: '搭灯塔', pic: 'tower', goal: '第五站是一条长街。天快黑了，一家人还在外面，路灯又矮又暗。搭一座高高的灯塔，给他们照路。', parts: ['dad', 'mum', 'tower', 'house'], done: '灯塔亮了', next: '下一关：门牌被风吹破了，找不到是哪一家。' },
    { name: '拼门牌', pic: 'plate', goal: '灯亮了，可是门牌都被风吹成了两半。把门牌拼好，再把心意送到对的人手里。', parts: ['plate', 'heart', 'zi'], done: '门牌都挂好了', next: '下一关：电话线那头，有人在等。' },
    { name: '纸杯电话', pic: 'cups', goal: '有几个人还没回来。用纸杯做一部电话，把话一个词一个词传过去，叫他们回来。', parts: ['cups', 'heart', 'house'], done: '大家都往回走了', next: '下一关：饭做好了，就等人齐。' },
    { name: '一起吃饭', pic: 'table', goal: '换一座房子，请大家进屋吃饭。是谁的菜，就转到谁面前。', parts: ['slip', 'gran', 'table', 'can'], done: '水壶拿到了', next: '下一站：带上花盆和水壶，去爬最高的山。' },
  ],
  free: { t: 'make', id: 'u5-free', say: '天黑了，你来安排谁先进屋。', slots: [['爸爸', '妈妈'], '回家了，', ['我', '你', '小狗'], '也回家了'], end: '。' },
  make: (u) => [
    // 第一关：搭灯塔
    { r: 0, p: 0, t: 'script', id: 'dusk', run: async (g) => { const P = g.play; await P.meetActors(); await g.tell('天黑下来了，街上看不清路。'); } },
    { r: 0, p: 0, t: 'meet', new: '爸' }, { r: 0, p: 1, t: 'meet', new: '妈' }, { r: 0, p: 2, t: 'meet', new: '家' },
    { r: 0, p: 2, t: 'tower', id: 'tower', fun: 1, set: '爸妈家手头眼是', n: 9, say: '绳子上挂着一块块砖。听清楚是哪个字，等它走到塔顶上面，就点一下放下来。', end: '塔搭好了，灯一下子照亮了整条街。' },
    { r: 0, p: 3, t: 'pair', id: 'p1', texts: ['爸爸在家，妈妈不在家。', '妈妈在家，爸爸不在家。'], focus: '爸妈' },
    { r: 0, p: 3, t: 'aloud', words: ['爸爸', '妈妈', '大家'] },

    // 第二关：拼门牌
    { r: 1, p: 0, t: 'meet', new: '人' }, { r: 1, p: 0, t: 'meet', new: '好' },
    { r: 1, p: 0, t: 'mend', id: 'mend', fun: 1, set: '好妈爸家你猫', n: 6, say: '门牌裂成了两半，有一半被风吹到街上去了。听一听是哪个字，手指点哪里，小狗就往哪里跑，把那一半捡回来。路上有旋风，要躲着走。', end: '门牌都挂回去了。' },
    { r: 1, p: 1, t: 'meet', new: '爱' },
    { r: 1, p: 1, t: 'hearts', id: 'hearts', texts: ['妈妈爱我。', '我爱妈妈。', '爸爸爱小狗。', '小狗爱爸爸。', '我爱你。', '你爱我。'], say: '纸条上写着谁送出爱心，送给了谁。按住送的人，拖到收的人那里。', end: '每个人都收到了。' },
    { r: 1, p: 2, t: 'gap', id: 'gap1', list: [['妈妈□我。', '爱', ['好', '在']], ['爸爸在□。', '家', ['人', '去']]] },
    { r: 1, p: 2, t: 'aloud', words: ['大人', '你好', '我爱你'] },

    // 第三关：纸杯电话
    { r: 2, p: 0, t: 'meet', new: '说' }, { r: 2, p: 0, t: 'meet', new: '回' }, { r: 2, p: 0, t: 'meet', new: '和' },
    { r: 2, p: 0, t: 'phone', id: 'phone', fun: 1, lines: [['妈妈', '我', '爱', '你'], ['爸爸', '回', '家', '了'], ['小狗', '你', '回', '来'], ['我', '和', '小猫', '在', '家'], ['妈妈', '说', '我', '爱', '你']], says: ['妈妈，我爱你', '爸爸，回家了', '小狗，你回来', '我和小猫在家', '妈妈说：我爱你'], more: [['我和妈妈回家了', '我', '和', '妈妈', '回家', '了'], ['爸爸和小狗回家了', '爸爸', '和', '小狗', '回家', '了'], ['我爱爸爸和妈妈', '我', '爱', '爸爸', '和', '妈妈'], ['爸爸爱你和我', '爸爸', '爱', '你', '和', '我'], ['大家回家了', '大家', '回家', '了']], say: '小精灵来帮忙传话。听清楚这句话，再从下往上跳，先说的词先跳。', end: '那头听见了，正往回走。' },
    { r: 2, p: 1, t: 'note', id: 'extra0', text: u.extra[0], say: '电话那头传来一句悄悄话。读一读，爱心要送给谁？' },
    { r: 2, p: 2, t: 'meet', new: '也' },
    { r: 2, p: 2, t: 'note', id: 'practice', text: u.practice, main: true, say: '脚步声到门口了。照着纸条开门，没提到的先等一等。' },
    { r: 2, p: 2, t: 'aloud', words: ['我和你', '我也去', '回来'] },

    // 第四关：一起吃饭
    { r: 3, p: 0, t: 'inside' },
    { r: 3, p: 0, t: 'script', id: 'newhouse', run: async (g) => { await g.swapStage(true); await g.tell('这是另一座房子，门在另一边。'); } },
    { r: 3, p: 0, t: 'note', id: 'transfer', text: u.transfer, cold: true, spare: ['爸爸回家了，妈妈也回家了。', '妈妈回家了，我也回家了。', '小狗回家了，爸爸也回家了。'], say: '新纸条来了。自己读，再请人进屋。' },
    { r: 3, p: 1, t: 'note', id: 'extra1', text: u.extra[1], say: '咚咚咚，外面有动静。来的是谁，站在哪里？' },
    { r: 3, p: 2, t: 'spin', id: 'spin', fun: 1, texts: ['大鱼是爸爸的。', '小鱼是小狗的。', '水是妈妈的。', '小鱼是我的。', '水是你的。', '大鱼是妈妈的。'], say: '开饭了。读一读纸条，把菜转到那个人面前，再按铃。', end: '大家吃得真香。' },
    { r: 3, p: 2, t: 'send', id: 'send', tpl: ['K', 'L'] },
    { r: 3, p: 3, t: 'script', id: 'gift', run: async (g) => { const P = g.play; P.clear(); await P.everyone(); await P.giftCan(); await P.cheer(); await g.tell('一家人送你一把水壶，明天带着它上山。'); g.badge('can'); } },
  ],
};
