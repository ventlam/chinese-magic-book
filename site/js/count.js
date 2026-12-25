// 数一数：每一群有一张牌子，点加号来一只，点减号走一只；数目对了，再答纸条最后问的那一句
import * as Pics from './pics.js';
import { el } from './ui.js';

const MAX = 10, NUM = '一二三四五六七八九十';
// ui.count = { groups: [{ key, pic }], ask: { how: 'more' | 'less' | 'sum', opts }, some, max }；some 是有几样可以空着，max 是一样最多几个；o.keep 是上一次数好的，答错了接着改
export function countBoard(U, ui, P, o = {}) {
  const Q = ui.count, TOP = Q.max || MAX, want = o.want || {}, near = (v) => { const l = [v - 3, v - 2, v + 1, v + 2].filter((x) => x > 0 && x <= TOP); return l[Math.floor(Math.random() * l.length)]; }; // 数目大的，台上先来了几只：数一数，再添上几只或者请走几只，不用从头点
  const n = { ...(o.keep || Object.fromEntries(Q.groups.map((g) => [g.key, !Q.max && want[g.key] > 4 ? near(want[g.key]) : 0]))) };
  return new Promise((done) => {
    let over = false; const ready = () => Q.groups[Q.some ? 'some' : 'every']((g) => n[g.key] > 0), right = () => Q.groups.every((g) => n[g.key] === want[g.key]), out = (ask) => { over = true; U.tray.querySelectorAll('button').forEach((b) => { b.disabled = true; }); done({ ans: { ...n, ...(Q.ask ? { ask } : {}) }, n }); };
    const go = U.btn('好了', null, () => { if (over || !ready()) return; U.snd.tap(); if (!right() || !Q.ask) return out(want.ask); ask(); }, 'play');
    const cards = Q.groups.map((g) => { const pips = el('span', { class: 'pips', 'aria-hidden': true }, Array.from({ length: TOP }, () => el('i'))), set = (d) => { if (over) return; const v = n[g.key] + d; if (v < 0 || v > TOP) { U.snd.hmm(); return; } n[g.key] = v; if (d > 0) U.snd.note(v - 1); else U.snd.whoosh(); P.tally(g.key, v); draw(); }, less = el('button', { class: 'step', 'aria-label': (Q.less || '走一只') + Pics.label(g.pic), textContent: '−', on: { click: () => set(-1) } }), more = el('button', { class: 'step', 'aria-label': (Q.more || '来一只') + Pics.label(g.pic), textContent: '+', on: { click: () => set(1) } }); less.dataset.n = g.key + '-'; more.dataset.n = g.key + '+'; const node = el('div', { class: 'tcard' }, el('img', { src: Pics.pic(g.pic), alt: Pics.label(g.pic), draggable: false }), pips, el('div', { class: 'steps' }, less, more)); return { g, node, pips, less, more }; });
    const draw = () => { cards.forEach((c) => { const v = n[c.g.key]; [...c.pips.children].forEach((x, i) => x.classList.toggle('on', i < v)); c.less.classList.toggle('off', !v); c.more.classList.toggle('off', v >= TOP); }); go.classList.toggle('off', !ready()); go.classList.toggle('go', ready()); };
    // 数目都对了，才问最后一句
    const ask = () => { const A = Q.ask, kids = A.how === 'sum' ? A.opts.map((v) => { const b = el('button', { class: 'zi', textContent: NUM[v - 1], 'aria-label': NUM[v - 1], on: { click: () => { if (over) return; U.snd.put(); out(v); } } }); b.dataset.v = v; return b; }) : Q.groups.map((g) => { const b = el('button', { class: 'opt', 'aria-label': Pics.label(g.pic), on: { click: () => { if (over) return; U.snd.put(); out(g.key); } } }, el('img', { src: Pics.pic(g.pic), alt: '', draggable: false })); b.dataset.v = g.key; return b; }); U.fill(el('div', { class: 'pane row askrow' }, kids)); o.asked?.(); };
    if (o.keep && right() && Q.ask) return ask(); Q.groups.forEach((g) => P.tally(g.key, n[g.key])); U.fill(el('div', { class: 'pane row tallies' + (Q.groups.length > 3 ? ' four' : '') }, cards.map((c) => c.node)), go); draw();
  });
}
