// 03 有几只鸟：一二三 / 只鸟飞 / 水鱼了不
import { lake } from '../lang.js';
let POOL;
export default {
  lang: 'lake', title: '有几只鸟', badge: 'birds', guide: '读读纸条，照着它安排。',
  pool() { if (POOL) return POOL; const o = [], N = ['一', '二', '三'], P = ['门外', '水上'], Z = ['大', '小']; N.forEach((n) => o.push(n + '。')); for (const a of ['一', '三']) for (const b of ['一', '三']) o.push(`${a}大${b}小。`); // 两条船要说“两”，这个字还没学，所以不出“二大三小”
    for (const n of ['一', '三']) for (const z of ['', '大', '小']) for (const p of P) o.push(`${n}只${z}鸟在${p}飞。`, `${p}有${n}只${z}鸟。`); for (const z of Z) for (const c of ['鱼', '鸟', '猫', '狗']) { o.push(`${z}${c}来了。`); if (/鱼|鸟/.test(c)) o.push(`一、二、三，${z}${c}来了！`); } for (const z of Z) for (const p of P) o.push(`${z}鸟在${p}。`, `${z}鸟不在${p}了。`); for (const a of Z) for (const b of Z) for (const p of P) o.push(`${a}鱼在水里，${b}鸟在${p}。`, `${b}鸟在${p}，${a}鱼在水里。`); for (const p of P) for (const q of P) if (p !== q) o.push(`大鸟在${p}，小鸟在${q}。`, `小鸟在${p}，大鸟在${q}。`); for (const z of Z) o.push(`${z}鸟飞来了。`, `${z}鸟飞上去了。`, `${z}鸟飞下来了。`); return POOL = [...new Set(o)]; },
  ui(t, known) {
    const p = lake(t); if (!p || p.plain) return null; const e = p.expect, K = p.kind, pl = known.has('水') ? ['in', 'out', 'water'] : ['in', 'out'];
    if (K === 'n') return { slots: [{ key: 'n', opts: [1, 2, 3], pre: 'n' }] }; if (K === 'boats') return { slots: [{ key: 'big', pic: 'boat-big', opts: [1, 2, 3], pre: 'n' }, { key: 'small', pic: 'boat-small', opts: [1, 2, 3], pre: 'n' }] };
    if (K === 'birds') { const s = [{ key: 'count', opts: [1, 2, 3], pre: 'b' }]; if (e.size) s.push({ key: 'size', opts: ['big', 'small'], pre: 'bird-' }); s.push({ key: 'place', opts: pl }); if (e.act) s.push({ key: 'act', opts: ['fly', 'rest'] }); const odd = (l, w) => l.find((x) => x !== w) ?? w;
      // 纸条上写了“飞”，就有飞着的和停着的两种图片，读到“飞”才挑得对
      const items = (e.size ? ['big', 'small'] : ['']).flatMap((z) => { const id = z ? 'bird-' + z : 'bird'; return e.act ? ['fly', 'rest'].map((act) => ({ id: id + '-' + act, pic: z ? (act === 'fly' ? id + '-fly' : id) : act, size: z, act, to: pl })) : [{ id, size: z, to: pl }]; });
      // off：这一只放得和纸条不一样。答错以后，就是它自己晃一晃
      return { slots: s, how: 'birds', put: { live: true, off: (p, w) => (w.place && p.at !== w.place) || (w.size && p.item.size !== w.size) || (w.act && p.item.act !== w.act) || false, max: { '': 3 }, items, read: (l, w) => ({ count: l.length, ...(e.size ? { size: odd(l.map((p) => p.item.size), w.size) } : {}), place: odd(l.map((p) => p.at), w.place), ...(e.act ? { act: odd(l.map((p) => p.item.act), w.act) } : {}) }) } }; }
    if (K === 'guest') { const [w, z] = e.guest.split('-'), o = z === 'big' ? 'small' : 'big', others = (known.has('猫') && /[猫狗]/.test(t) ? ['cat', 'dog', 'bird', 'fish'] : ['fish', 'bird', 'cat']).filter((x) => x !== w).slice(0, 2); return { slots: [{ key: 'guest', opts: [e.guest, w + '-' + o, ...others.map((x) => x + '-' + z)] }] }; }
    if (K === 'now') { const at = e.now.replace('no-', ''), b = at === 'out' ? 'in' : at === 'in' ? 'out' : 'out'; return { slots: [{ key: 'now', opts: [at, 'no-' + at, b, 'no-' + b], pre: 'now-' }] }; }
    if (K === 'dir') return { slots: [{ key: 'dir', opts: ['come', 'go'], pre: 'bird-' }] };
    if (K === 'where') return { slots: [{ key: 'fish', opts: ['big', 'small'], pre: 'fish-' }, { key: 'bird', opts: ['big', 'small'], pre: 'bird-' }, { key: 'place', opts: pl }], how: 'put', put: { live: true, off: (p, w) => p.item.id !== p.item.g + '-' + w[p.item.g] || (p.item.g === 'bird' && p.at !== w.place), items: ['fish-big', 'fish-small', 'bird-big', 'bird-small'].map((id) => ({ id, g: id.slice(0, 4), to: id[0] === 'f' ? ['under'] : pl })), read: (l) => { const f = l.find((p) => p.item.g === 'fish'), b = l.find((p) => p.item.g === 'bird'); return { fish: f.item.id.slice(5), bird: b.item.id.slice(5), place: b.at }; } } };
    return { slots: Object.keys(e).map((k) => ({ key: k, pic: k, opts: pl })), how: 'put', put: { live: true, off: (p, w) => p.at !== w[p.item.id], items: Object.keys(e).map((id) => ({ id, g: id, to: pl })), read: (l) => Object.fromEntries(l.map((p) => [p.item.id, p.at])) } };
  },
  pic: (id, s) => (s?.pre || '') + id,
  gaps: { 只: [['三□鸟。', ['在', '有']], ['门外有一□鸟。', ['里', '不']], ['门口有一□狗。', ['在', '不']], ['门口有三□猫。', ['下', '了']]], 了: [['小鱼来□。', ['在', '有', '里']], ['小鸟飞□。', ['有', '在', '口']], ['小鸟不在水上□。', ['在', '有', '来']], ['大狗来□。', ['有', '在', '里']]], 里: [['小鱼在水□，小鸟在水上。', ['有', '了', '不']], ['大鱼在水□，小鸟在门外。', ['有', '了', '不']]], 不: [['小鸟□在门外了。', ['看', '了']], ['小猫□在门外了。', ['看', '了']]] },
  meet: {
    一: { word: '一二三', say: '小精灵扔出一块石片，跳了一下。', only: '一', show: (P) => P.skip(1) }, 二: { word: '一二三', say: '再扔一块。', only: '二', show: (P) => P.skip(2) }, 三: { word: '一二三', say: '这一块跳得最远。', only: '三', show: (P) => P.skip(3) },
    鸟: { word: '小鸟', say: '谁飞到了台阶上？', show: async (P) => { P.clear(); await P.perform({ count: 1, place: 'step', act: 'rest' }); } },
    飞: { word: '飞来', say: '它张开翅膀。', show: async (P) => { P.clear(); await P.perform({ dir: 'come' }); } },
    只: { word: '一只鸟', say: '数一数，来了几只。', show: async (P) => { P.clear(); await P.perform({ count: 3, place: 'out', act: 'rest' }); } },
    水: { word: '水里', say: '湖面起了一圈一圈的波纹。', show: async (P) => { P.clear(); P.snd.splash(); await P.ripple({ x: 2.75, y: .36, z: 1.2, clone() { return this; } }, 3); } },
    鱼: { word: '小鱼', say: '是谁跳出来了？', show: async (P) => { P.clear(); await P.leap(1.4); } },
    不: { word: '我不来', say: '小精灵摇摇头。', show: async (P) => { P.clear(); await P.st.tw(1.2, (e, k) => { P.sprite.head.rotation.y = Math.sin(k * 18) * .5 * (1 - k); }); } },
    了: { word: '飞了', say: '台阶上空空的，小鸟呢？', show: async (P) => { P.clear(); await P.perform({ now: 'no-step' }); } },
  },
  // 主线：鸟屋空着，叫船去接，请小鸟进屋，再把少的那只找回来，最后开音乐会
  acts: [
    { name: '叫船来', pic: 'drum', goal: '第三站是一片湖，鸟屋空着，小鸟都在湖对面。叫几条船，划过去接它们。', parts: ['n3', 'boat-big', 'drum'], done: '船划到对岸了', next: '下一关：小鸟坐着船回来了。' },
    { name: '请鸟进屋', pic: 'b3', goal: '小鸟回来了，大的小的混在一起。先带它们练练翅膀，再照着纸条请进屋。', parts: ['fly', 'b3', 'slip'], done: '小鸟住进鸟屋了', next: '下一关：数来数去，还少一只。' },
    { name: '少了一只', pic: 'hook', goal: '还有一只小鸟没回来，它跟着鱼跑到湖上去了。去水边找一找。', parts: ['hook', 'net', 'slip'], done: '最后一只也找到了', next: '下一关：大家要开一场音乐会。' },
    { name: '湖边音乐会', pic: 'song', goal: '月亮、猫和狗都来了。把小鸟请到台上，一起开音乐会。', parts: ['slip', 'zi', 'song'], done: '音乐会开完了', next: '月亮、猫和狗、小鸟，都找回来了。' },
  ],
  free: { t: 'make', id: 'u3-free', say: '湖边的早晨是什么样的？你来安排。', slots: [['大', '小'], '鱼在水里，', ['大', '小'], '鸟在', ['水上', '门外']], end: '。' },
  make: (u, pilot) => [
    // 第一关：叫船来
    { r: 0, p: 0, t: 'script', id: 'morning', run: async (g) => { const P = g.play; await P.meetActors(); await g.tell('天亮了。湖边的鸟屋空空的，小鸟都在湖那边。'); P.snd.tweet(); await P.st.wait(.5); } },
    { r: 0, p: 0, t: 'count', id: 'hear1', list: [{ say: '点三下湖面。', n: 3, ch: '三' }, { say: '再点一下。', n: 1, ch: '一' }] },
    { r: 0, p: 0, t: 'meet', new: '一' }, { r: 0, p: 0, t: 'meet', new: '二' }, { r: 0, p: 0, t: 'meet', new: '三' },
    { r: 0, p: 1, t: 'fleet', id: 'fleet', texts: ['一大三小。', '三大一小。'], say: '小鸟要坐船了。纸条上写着要几条大船、几条小船。点够了，就鸣笛开船。', end: '开船啦，去接小鸟。' },
    { r: 0, p: 2, t: 'drum', id: 'drum', fun: 1, set: '一二三', n: 9, say: '小猫和小狗也划着船来了，比一比谁先到对岸。牌子上写着几，就敲几下鼓，船就往前冲。', end: '我们先到啦！' },
    { r: 0, p: 2, t: 'aloud', words: ['一二三'] },

    // 第二关：请鸟进屋
    { r: 1, p: 0, t: 'meet', new: '鸟' }, { r: 1, p: 0, t: 'meet', new: '飞' },
    { r: 1, p: 0, t: 'flight', id: 'flight', fun: 1, set: '鸟飞来去大小', n: 9, asks: [{ i: 4, w: '飞来', opts: ['飞来', '上来'] }, { i: 6, w: '小鸟', opts: ['小鸟', '大鸟'] }, { i: 8, w: '大鸟', opts: ['小鸟', '大鸟'] }], say: '这只小鸟刚学会拍翅膀。手指往高处或者低处移，带它钻进你听到的那个云圈。', end: '它学会了！' },
    { r: 1, p: 1, t: 'meet', new: '只' },
    { r: 1, p: 1, t: 'flock', id: 'flock', texts: ['来三只小鸟。', '来一只大鸟。', '来三只大鸟。', '来一只小鸟。'], say: '小鸟到了，绕着湖转圈。读一读纸条，点一下该进屋的小鸟，它就飞进去。点好了按“好了”。', end: '小鸟都认得家了。' },
    { r: 1, p: 2, t: 'pair', id: 'p2', texts: ['门外有一只鸟。', '门外有三只鸟。'], focus: pilot.focus },
    { r: 1, p: 2, t: 'aloud', words: ['一只鸟', '三只鸟', '飞来'] },

    // 第三关：少了一只
    { r: 2, p: 0, t: 'script', id: 'lost', run: async (g) => { const P = g.play; P.clear(); P.home(); await g.tell('一、二、三，怎么少了一只？'); await P.leap(1.3); await g.tell('湖面上有动静，过去问一问。'); } },
    { r: 2, p: 0, t: 'meet', new: '水' }, { r: 2, p: 0, t: 'meet', new: '鱼' },
    { r: 2, p: 0, t: 'fishing', id: 'fishing', fun: 1, set: '水鱼鸟飞只', n: 7, say: '鱼身上有字。听一听是哪个字，把钩子移到那条鱼头上，再点一下。', end: '有一条鱼说，它看见小鸟了。' },
    { r: 2, p: 1, t: 'meet', new: '了' }, { r: 2, p: 1, t: 'meet', new: '不' },
    { r: 2, p: 1, t: 'net', id: 'net', time: 5, texts: ['小鱼来了！', '小鱼不来。', '大鱼来了！', '小鸟来了。', '大鱼不来。', '小鱼来了！', '大鸟来了。', '小鱼不来。', u.extra[0]], say: '换网来捞鱼。读一读牌子，上面说有鱼过来，才按下去。别的时候别动。', end: '捞了满满一桶。' },
    { r: 2, p: 2, t: 'note', id: 'extra2', text: u.extra[1], say: '湖那边漂来一张纸条。小鸟到底去了哪里？' },
    { r: 2, p: 2, t: 'note', id: 'practice', text: u.practice, main: true, say: '湖那边又漂来了纸条。读懂它，就能找到那只小鸟。' },
    { r: 2, p: 2, t: 'aloud', words: ['水里', '小鱼', '飞了'] },

    // 第四关：湖边音乐会
    { r: 3, p: 0, t: 'inside' },
    { r: 3, p: 0, t: 'note', id: 'transfer', text: u.transfer, cold: true, spare: ['三只大鸟在水上飞。', '三只小鸟在水上飞。', '一只小鸟在门外飞。', '三只大鸟在门外飞。'], say: '新纸条来了。自己读，再安排。' },
    { r: 3, p: 1, t: 'send', id: 'send', tpl: ['P', 'G'] },
    { r: 3, p: 2, t: 'script', id: 'guests', run: async (g) => { const P = g.play; P.clear(); P.home(); await P.guests(); await g.tell('月亮、猫和狗都来听了。'); } },
    { r: 3, p: 2, t: 'chorus', id: 'chorus', fun: 1, set: '开门灯关我你来去大小在上下里外有猫狗看口一二三只鸟飞水鱼了不', lens: [2, 3, 3, 4], say: '每只小鸟都有名牌。听清楚先叫谁、后叫谁，再一个一个点它们出来唱。' },
    { r: 3, p: 2, t: 'script', id: 'gift', run: async (g) => { const P = g.play; P.clear(true); await P.perform({ count: 3, place: 'in', act: 'rest' }); await P.leap(1.4); await P.cheer(); await g.tell('鸟屋住满了。月亮、猫和狗、小鸟，全都找回来了。'); g.badge('birds'); } },
  ],
};
