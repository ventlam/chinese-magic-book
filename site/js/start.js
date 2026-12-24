// 找起点：十二次小互动，四小组。只估从哪一组开始，不推算认识多少字
import { el, I } from './ui.js';
import * as S from './store.js';
import * as Pics from './pics.js';
import { shuffle } from './levels/index.js';
const G = [
  [{ c: '开', pics: ['open-door', 'close-door', 'go'], ok: 'open-door' }, { c: '门', pics: ['close-door', 'lamp', 'boat-big'], ok: 'close-door' }, { c: '猫', pics: ['cat', 'dog', 'bird'], ok: 'cat' }],
  [{ c: '我', pics: ['child', 'sprite', 'dog'], ok: 'child' }, { c: '在', pics: ['now-out', 'now-no-out', 'fish'], ok: 'now-out' }, { c: '上', pics: ['t-up', 't-down', 't-side'], ok: 't-up' }],
  [{ c: '给', w: '给猫', pics: ['t-give', 't-take', 't-look'], ok: 't-give' }, { c: '两', w: '两只猫', pics: ['c1', 'c2', 'c3'], ok: 'c2' }, { c: '先', w: '狗先走', pics: ['t-dogfirst', 't-catfirst', 't-sideby'], ok: 't-dogfirst' }],
  [{ c: '因', w: '□为天黑了，小猫开灯。', chars: ['因', '大', '认'], ok: '因' }, { c: '为', w: '因□下雨，小狗不出门。', chars: ['为', '力', '里'], ok: '为' }, { c: '却', w: '天黑了，灯□没有亮。', chars: ['却', '去', '开'], ok: '却' }],
];
const TELL = { fill: '纸条上掉了一个字，补哪一个？', word: '读一读，选出说的是哪张图。', char: '看看这个字，选一张图。' };
export const SUGGEST = [1, 2, 5, 11, 21];
export function place(app, stop) { // 返回通过了几组
  return new Promise((done) => {
    const ui = app.ui, p = app.p, snd = app.snd; let gi = 0, qi = 0, right = 0; const pass = []; const box = document.querySelector('#over'); box.className = ''; box.hidden = false;
    const next = () => { if (qi === 3) { if (right >= 2) pass.push(gi); if (right < 2 || gi === 3) return end(); gi++; qi = 0; right = 0; } ask(); };
    const end = () => { box.hidden = true; box.replaceChildren(); done(pass.length); };
    const ask = () => { const q = G[gi][qi], n = gi * 3 + qi, run = S.runId(), t0 = performance.now(); const tell = q.chars ? TELL.fill : q.w ? TELL.word : TELL.char; snd.narrate(tell); const pick = (v) => { if (performance.now() - t0 < 300) return; const ok = v === q.ok; snd.put(); if (ok) right++; S.log(p, { itemId: q.c, taskId: 'start', contextId: q.w || q.c, evidence: 'recognition', result: ok ? 'ok' : 'practice', run }); qi++; next(); };
      const opts = shuffle(q.pics || q.chars).map((v) => q.pics ? el('button', { class: 'opt', style: '--op:clamp(92px,24vw,136px)', 'aria-label': '一张图', on: { click: () => pick(v) } }, el('img', { src: Pics.pic(v), alt: '' })) : el('button', { class: 'zi', style: '--zt:clamp(76px,20vw,104px)', textContent: v, on: { click: () => pick(v) } }));
      const long = (q.w || '').length > 6 && (innerWidth <= 560 ? ui.lay(q.w).size : innerHeight <= 360 ? 34 : 0); // 手机竖着放，字缩到半句放得下一行；横着放又很矮，缩到整句一行，给选项留出高度
      const slip = el('div', { class: 'slip open', style: 'margin:14px auto 0;width:max-content;max-width:100%' + (long ? `;--zi:${long}px` : q.w ? '' : ';--zi:92px') }, (q.w || q.c).match(/[^，]+，?/g).map((half) => el('span', { style: 'display:inline-flex;align-items:center;padding:0' }, [...half].map((c) => c === '□' ? el('span', { class: 'hole' }) : el('span', { textContent: c }))))); // 逗号前后各包成一段，一行放不下时只在逗号后面换行
      box.replaceChildren(el('div', { class: 'sheet', style: 'text-align:center' }, el('div', { style: 'display:flex;justify-content:center;gap:5px' }, Array.from({ length: 12 }, (_, i) => el('i', { style: `width:16px;height:4px;border-radius:2px;background:${i < n ? '#c88843' : i === n ? '#153f39' : '#d7d7c6'}` }))), el('p', { textContent: tell, style: 'margin-top:12px' }), slip, el('div', { class: 'row' }, opts), el('div', { class: 'row' }, el('button', { textContent: '不认识，跳过', on: { click: () => { snd.tap(); qi++; next(); } } }), el('button', { textContent: '不找了，直接开始', on: { click: () => { snd.tap(); if (right >= 2 && qi === 3) pass.push(gi); end(); } } })))); }; ask();
  });
}
