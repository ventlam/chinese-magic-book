// 04 认一认朋友：是这那 / 谁的手 / 子头眼耳
import { town } from '../lang.js';
let POOL; const Z = ['大', '小'], WHO = ['我', '你'], PET = ['猫', '狗'], SZ = ['big', 'small'];
export default {
  lang: 'town', title: '认一认朋友', badge: 'pot', guide: '读读纸条，再照着选一选。',
  pool() { // 两只都归一个人，要说“也是”，“也”还没学，所以这里只出一人一只
    if (POOL) return POOL; const o = [], FACE = ['大大', '小小'], other = (w) => w === '我' ? '你' : '我';
    for (const d of ['这', '那']) for (const p of PET) for (const w of WHO) o.push(`${d}只${p}是${w}的。`); for (const p of PET) for (const q of PET) for (const a of WHO) o.push(`这只${p}是${a}的。那只${q}是${other(a)}的。`, `那只${q}是${other(a)}的。这只${p}是${a}的。`);
    for (const w of WHO) for (const at of ['头', '手']) o.push(`谁的手在${w}的${at}上？`, `${other(w)}的手在${w}的${at}上。`);
    for (const f of ['这只', '门口的']) for (const z of Z) for (const p of PET) for (const a of FACE) for (const b of FACE) o.push(`${f}${z}${p}，${a}的眼，${b}的耳。`, `${f}${z}${p}，${b}的耳，${a}的眼。`);
    for (const [a, b] of [Z, [...Z].reverse()]) o.push(`大门上有${a}口子，小门上有${b}口子。`, `小门上有${b}口子，大门上有${a}口子。`); return POOL = [...new Set(o)]; },
  ui(t, known) {
    const on = town(t); if (!on) return null; const e = on.expect, K = on.kind, own = ['child', 'sprite'];
    if (K === 'own1') { const pets = ['near-cat', 'near-dog', 'far-cat', 'far-dog']; return { on, how: 'own', slots: [{ key: 'pet', opts: pets }, { key: 'owner', opts: own }], put: { items: own.map((id) => ({ id, to: pets })), read: ([p]) => ({ pet: p.at, owner: p.item.id }) } }; }
    if (K === 'own') return { on, slots: ['near', 'far'].map((k) => ({ key: k, pic: `${k}-${on.pets[k]}`, opts: own })) };
    if (K === 'hand') { const at = own.flatMap((w) => known.has('头') || /head/.test(e.at) ? [w + '-head', w + '-hand'] : [w + '-hand']), hs = e.hand ? /cat|dog/.test(e.hand) ? ['cat', 'dog'] : own : ['cat']; return { on, how: 'hand', slots: [...(e.hand ? [{ key: 'hand', opts: hs, pre: 'palm-' }] : []), { key: 'at', opts: at }], put: { items: hs.map((h) => ({ id: 'palm-' + h, to: at })), read: ([p]) => ({ ...(e.hand ? { hand: p.item.id.slice(5) } : {}), at: p.at }) } }; }
    if (K === 'face') return { on, slots: ['eye', 'ear'].map((k) => ({ key: k, pic: k, opts: SZ, pre: k + '-' })) };
    return { on, slots: ['gate-big', 'gate-small'].map((k) => ({ key: k, pic: k, opts: SZ, pre: 'hole-' })) };
  },
  pic: (id, s) => (s?.pre || '') + id,
  gaps: { 是: [['这只狗□我的。', ['在', '不']], ['那只猫□你的。', ['在', '里']]], 的: [['这只猫是你□。', ['里', '一']], ['我□手在你的手上。', ['了', '不', '是']]], 手: [['我的□在你的头上。', ['了', '去']], ['谁的□在我的头上？', ['了', '去']]], 子: [['大门上有大口□，小门上有小口子。', ['去', '里']]], 谁: [['□的手在你的头上？', ['不', '了']]] },
  meet: {
    是: { word: '是你', say: '纸窗后面有个影子，点点头。', show: async (P) => { P.home(); P.sprite.g.position.z -= .6; await P.hop(P.sprite, .3, 2); await P.st.tw(.9, (e, k) => { P.sprite.head.rotation.x = Math.sin(k * 14) * .32 * (1 - k); }); } },
    这: { word: '这里', say: '有一只小狗，就在手边。', show: async (P) => { P.clear(); P.home(); await P.place('near-dog', 1); P.snd.woof(); } },
    那: { word: '那里', say: '还有一只，远远地站在小山坡上。', show: async (P) => { P.clear(); P.home(); await P.place('far-dog', 1); P.snd.woof(); } },
    谁: { word: '是谁', say: '有一只手从旁边伸出来。', show: async (P) => { P.clear(); await P.wave('cat'); } },
    的: { word: '我的', say: '小演员抱住了自己的小猫。', show: async (P) => { P.clear(); P.home(); await P.place('near-cat', 1); await P.go(P.child, 'near'); await P.hug(P.child, P.ent('near-cat')); } },
    手: { word: '小手', say: '举得高高的，招一招。', show: async (P) => { P.clear(); await P.wave('child'); } },
    头: { word: '大头', say: '戴帽子的地方。', show: async (P) => { P.clear(); P.home(); await P.nod(P.child); } },
    眼: { word: '眼睛', say: '睁得圆圆的。', show: async (P) => { P.clear(); await P.big('eye'); } },
    耳: { word: '耳朵', say: '竖起来听一听。', show: async (P) => { P.clear(); await P.big('ear'); } },
    子: { word: '口子', say: '门板上破了一个洞，有人往外看。', show: async (P) => { P.clear(); P.home(); P.wall(); await P.punch('big', 'big'); } },
  },
  // 主线：小鸟衔来一粒种子，要种到最高的山上。先到镇上认识朋友，帮木偶戏开演，换来一个花盆
  acts: [
    { name: '窗纸后面', pic: 'shade', goal: '小鸟衔来一粒种子，要种到最高的山上。第四站是一座小镇，先去借一个花盆。铺子还关着，窗纸后面有影子。', parts: ['shade', 'near-dog', 'far-dog'], done: '早市热闹起来了', next: '下一关：大家都举着手，等你来认识。' },
    { name: '击个掌', pic: 'palm-child', goal: '镇上的朋友想认识你。先和大家拍拍手，看清楚伸出来的是什么。', parts: ['palm-child', 'palm-cat', 'zi'], done: '大家都认识你了', next: '下一关：木偶还没有缝好，戏开不了场。' },
    { name: '缝木偶', pic: 'puppet', goal: '镇上晚一点要演木偶戏，木偶还是一只空布袋。照着纸条，把它一片一片缝起来。', parts: ['eye', 'ear', 'puppet', 'slip'], done: '木偶缝好了', next: '下一关：幕布要拉开了。' },
    { name: '木偶戏开演', pic: 'curtain', goal: '看戏的人都来了。先帮大家找到座位，再带木偶上台跳舞。演好了，镇上就送你一个花盆。', parts: ['slip', 'gate-big', 'puppet', 'pot'], done: '花盆拿到了', next: '下一站：天快黑了，去长街上找一家人。' },
  ],
  free: { t: 'make', id: 'u4-free', say: '小动物都跟谁回去？你来安排。', slots: ['这只', PET, '是', WHO, '的。那只', PET, '是', WHO, '的'], differ: [3, 7], end: '。' },
  make: (u) => [
    // 第一关：窗纸后面
    { r: 0, p: 0, t: 'script', id: 'seed', run: async (g) => { const P = g.play; await P.meetActors(); await P.bringSeed(); await g.tell('小鸟把种子放在你手里。先到镇上借一个花盆。'); } },
    { r: 0, p: 0, t: 'meet', new: '是' },
    { r: 0, p: 0, t: 'shadow', id: 'shadow', set: '猫狗鱼鸟灯门', list: [{ w: '猫', is: 'cat', not: 'dog' }, { w: '狗', is: 'dog', not: 'cat' }, { w: '鱼', is: 'fish', not: 'bird' }, { w: '鸟', is: 'bird', not: 'fish' }, { w: '灯', is: 'lamp', not: 'door' }, { w: '门', is: 'door', not: 'lamp' }], n: 5, say: '窗纸后面躲着一样东西。读一读小牌子，说得对不对？', end: '窗子都推开了，铺子开张啦。' },
    { r: 0, p: 1, t: 'meet', new: '这' }, { r: 0, p: 2, t: 'meet', new: '那' },
    { r: 0, p: 2, t: 'toss', id: 'toss', fun: 1, texts: ['这只猫在看你。', '那只猫在看你。', '那只狗在看我。', '这只狗在看我。', '那只大猫来了。', '这只大狗来了。', '那只小狗来了。', '这只小猫来了。'], n: 7, say: '有小动物等着吃果子。按住果子，圆圈会来回走。走到谁面前，谁就亮起来，这时候松手就扔给它。', end: '都吃到了。' },
    { r: 0, p: 2, t: 'aloud', words: ['这里', '那里', '是你'] },

    // 第二关：击个掌
    { r: 1, p: 0, t: 'meet', new: '手' }, { r: 1, p: 0, t: 'meet', new: '的' },
    { r: 1, p: 1, t: 'clap', id: 'clap', fun: 1, texts: ['小猫的手', '小狗', '我的手', '小狗的手', '小猫', '你的手'], each: 3, say: '木栏后面，朋友一个接一个探出来。牌子上写着什么，就和什么击掌。', end: '啪啪啪，大家都认识你了。' },
    { r: 1, p: 2, t: 'pair', id: 'near', texts: ['这只猫是我的。', '那只猫是我的。'], focus: '这那', say: '四位小客人排好了。纸条上写的是哪一位，要跟谁走？' },
    { r: 1, p: 2, t: 'meet', new: '谁' },
    { r: 1, p: 2, t: 'note', id: 'hand', text: '我的手在你的手上。', say: '过桥要手拉手。读一读，是谁的手，搭在哪里？' },
    { r: 1, p: 2, t: 'gap', id: 'gap1', list: [['你□手在我的手上。', '的', ['了', '不']], ['那只猫□你的。', '是', ['在', '里']]] },
    { r: 1, p: 2, t: 'aloud', words: ['我的', '小手', '是谁'] },

    // 第三关：缝木偶
    { r: 2, p: 0, t: 'meet', new: '眼' }, { r: 2, p: 1, t: 'meet', new: '耳' },
    { r: 2, p: 1, t: 'note', id: 'extra1', text: '门口的小猫，大大的眼，小小的耳。', say: '先照着一位客人学一学。它长什么样？' },
    { r: 2, p: 2, t: 'meet', new: '头' },
    { r: 2, p: 2, t: 'puppet', id: 'puppet', texts: ['大大的头，小小的眼', '小小的耳，大大的手', '小小的头，大大的眼', '大大的耳，小小的手'], fun: 1, say: '布片都挂在绳子上，有大有小。读一读纸条，挑出要的那一片。等木偶走到它下面，就把绳子剪断。', end: '小木偶站起来了，还冲你眨眼。' },
    { r: 2, p: 3, t: 'note', id: 'extra0', text: u.extra[0], say: '哎呀，有人轻轻拍了一下，转过身，人又不见了。拍的是哪里？' },
    { r: 2, p: 3, t: 'note', id: 'practice', text: u.practice, main: true, say: '看戏的客人走散了。照着纸条，送它们回到主人身边。' },
    { r: 2, p: 3, t: 'meet', new: '子' }, { r: 2, p: 3, t: 'aloud', words: ['大头', '看一眼'] },

    // 第四关：木偶戏开演
    { r: 3, p: 0, t: 'inside' },
    { r: 3, p: 0, t: 'note', id: 'transfer', text: u.transfer, cold: true, spare: ['那只狗是你的。这只狗是我的。', '那只猫是你的。这只猫是我的。', '这只猫是你的。那只猫是我的。'], say: '又有两位小客人找不到主人。自己读，再安排。' },
    { r: 3, p: 1, t: 'note', id: 'extra2', text: u.extra[2], say: '后台有两扇木门，挡住了外面的客人。照着纸条开两个洞，让他们也看得见戏。' },
    { r: 3, p: 2, t: 'dance', id: 'dance', fun: 1, set: '头手眼耳口', n: 12, say: '音乐响了，牌子一块一块走过来。等牌子走进金圈，看看上面写的是哪里，就点木偶的哪里。', end: '台下的客人把手都拍红了。' },
    { r: 3, p: 2, t: 'send', id: 'send', tpl: ['Q', 'R'] },
    { r: 3, p: 3, t: 'script', id: 'gift', run: async (g) => { const P = g.play; P.clear(); P.home(); await P.giftPot(); await P.cheer(); await g.tell('镇上送来一个花盆，种子有地方住了。'); g.badge('pot'); } },
  ],
};
