// 摆一摆：把图片拖到亮着的圈里（也可以点图片，再点圈）。台上摆成什么样，就算选了什么
import * as Pics from './pics.js';
import { el, I, busy, hold } from './ui.js';
import { V3 } from './kit.js';
import { shuffle } from './levels/index.js';
import { motion } from './stage.js';

const HAND = '<svg viewBox="0 0 80 96" aria-hidden="true"><path d="M30 8c6 0 9 4 9 10v22c2-3 11-3 12 3 3-3 11-2 11 4 4-2 10 0 10 6v14c0 16-9 25-24 25-13 0-19-6-25-17L11 54c-3-6 4-11 9-6l2 3V18c0-6 3-10 8-10z" fill="#fffdf6" stroke="#8f4a33" stroke-width="4" stroke-linejoin="round"/><path d="M39 40v14M51 44v11M62 48v9" stroke="#c98f74" stroke-width="3" stroke-linecap="round"/></svg>';

// 一只手做给孩子看：从哪儿拖到哪儿。steps() 每一遍给出 {from,to,img}，返回一个停下来的函数
export function ghost(steps, o = {}) {
  let dead = false, node = null, k = 0; const stop = () => { dead = true; node?.remove(); };
  (async () => { while (!dead && k < (o.times || 99)) { const s = steps(k++); if (!s) return stop(); node?.remove(); node = el('div', { class: 'guide' + (s.img ? '' : ' bare') }, s.img ? el('img', { src: s.img, alt: '' }) : null, el('span', { html: HAND })); document.body.append(node); const T = o.ms || 1500, a = s.from, b = s.to, mid = { x: (a.x + b.x) / 2, y: Math.min(a.y, b.y) - (s.img ? 26 : 0) }, put = (p, z, op) => ({ left: p.x + 'px', top: p.y + 'px', scale: z, opacity: op }), kf = o.sway ? [put(a, 1, 0), { ...put(a, 1, 1), offset: .12 }, { ...put(b, 1, 1), offset: .5 }, { ...put(a, 1, 1), offset: .88 }, put(a, 1, 0)] : [{ ...put(a, 1.15, 0), offset: 0 }, { ...put(a, 1, 1), offset: .18 }, { ...put(mid, 1, 1), offset: .52 }, { ...put(b, 1, 1), offset: .82 }, { ...put(b, .92, 0), offset: 1 }]; const an = node.animate(kf, { duration: motion.calm ? T * 1.5 : T, easing: 'ease-in-out', fill: 'both' }); await an.finished.catch(() => {}); if (dead) return; await new Promise((r) => setTimeout(r, o.rest ?? 420)); } stop(); })();
  return stop;
}

// 台上的一块地方，在屏幕上是多大一块：立着的门洞量宽和高，平铺的草地和水面量左右和前后
export function outline(r, screen) { const go = (x, y, z) => screen(r.at.clone().add(V3(x, y, z))), l = go(-r.w / 2, 0, 0).x, q = go(r.w / 2, 0, 0).x, a = r.d ? go(0, 0, -r.d / 2).y : go(0, r.h / 2, 0).y, b = r.d ? go(0, 0, r.d / 2).y : go(0, -r.h / 2, 0).y; return { x: (l + q) / 2, y: (a + b) / 2, w: Math.max(40, q - l), h: Math.max(26, b - a) }; }
// 圈跟着镜头变大变小，刚好把那块地方盖住
export function shape(st, z) { const o = outline(z.area, (v) => st.screen(v)), c = st.screen(z.area.at), set = (k, v) => z.b.style.setProperty(k, Math.round(v) + 'px'); set('--zw', o.w); set('--zh', o.h); set('--zy', o.y - c.y); }
// 一个点离圈的边有多远，在里面是负数。平铺的一片按椭圆算，门洞和屋子按方框算
export const gap = (dx, dy, hw, hh, oval) => { dx = Math.abs(dx); dy = Math.abs(dy); if (!oval) return dx < hw && dy < hh ? Math.max(dx - hw, dy - hh) : Math.hypot(Math.max(0, dx - hw), Math.max(0, dy - hh)); const k = Math.hypot(dx / hw, dy / hh); return k < 1 ? (k - 1) * Math.min(hw, hh) : Math.hypot(dx, dy) * (1 - 1 / k); };
// 点到台上摆好的一只，是往这儿再放一只，还是请它回去（返回 null）。手里拿着图片，点在它身上也算放；没拿图片但只有一种图片可放，点在圈里算放，点小叉或圈外的身子算请它回去
export const tapOn = ({ held, sole, at, zone, x }) => held ? (zone && held.to.includes(zone) ? zone : at) : sole && !x && zone && sole.to.includes(zone) ? zone : null;
const mid = (n) => { const r = n.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };

// ui.put.one：一个圈只放一样，新放的换掉原来的；need：一共要放几样才能点“好了”
// 返回 { ans, placed }；o.keep 是上一次摆好的样子，答错以后接着改，不用从头来
export function putBoard(U, ui, P, o = {}) {
  const Q = ui.put, live = !!Q.live, st = U.st, items = o.order || shuffle(Q.items), places = [...new Set(items.flatMap((i) => i.to))], groups = [...new Set(items.map((i) => i.g || ''))], max = (g) => Q.max?.[g] || 1;
  return new Promise((done) => {
    let placed = [...(o.keep || (Q.start || []).map((q, i) => ({ item: items.find((x) => x.id === q.id), at: q.at, k: i })))], held = null, tapped = null, zones = [], over = false, idle = 0, stop = null, shown = o.teach ? 0 : 1, sole = items.length === 1;
    const area = (id) => Q.tray ? null : P.area?.(id), at = (id) => area(id)?.at || P.pin?.(id) || P[id].g.position.clone().add(V3(0, .9 * P[id].g.scale.y, .2)), ready = () => Q.need ? placed.length >= Q.need : groups.every((g) => placed.some((p) => (p.item.g || '') === g)), full = (it) => !Q.one && placed.filter((p) => (p.item.g || '') === (it.g || '')).length >= max(it.g || '');
    const quiet = () => { idle = 0; stop?.(); stop = null; };
    const go = U.btn('好了', null, () => { if (!ready()) return; over = true; quiet(); clearInterval(tick); removeEventListener('pointerdown', quiet, true); U.unpin(); U.snd.tap(); U.tray.querySelectorAll('button').forEach((b) => { b.disabled = true; }); done({ ans: Q.read(placed, o.want || {}), placed }); }, 'play');
    // ---- 放上去、拿下来 ----
    const drop = async (it, id) => { if (over) return; quiet(); if (!it.to.includes(id)) { U.snd.hmm(); P.refuse?.(it.id, id); arm(null); return; } const g = it.g || ''; if (Q.one) { placed.filter((p) => p.at === id || p.item === it).forEach((p) => take(p, true)); if (placed.length >= (Q.room || Q.need || 1)) take(placed[0], true); } const mine = placed.filter((p) => (p.item.g || '') === g); if (!Q.one && mine.length >= max(g)) { if (max(g) > 1) { U.snd.hmm(); shake(it); return; } take(mine[0], true); } const used = placed.filter((p) => p.at === id).map((p) => p.k); let k = 0; while (used.includes(k)) k++; const p = { item: it, at: id, k }; placed.push(p); U.snd.put(); if (live) { p.who = P.sit(it.id, id, k, it.act); U.snd.note(placed.length * 2 - 2); } arm(null); };
    const take = (p, swap) => { quiet(); placed = placed.filter((q) => q !== p); if (live) P.leave(p.who); if (!swap) { U.snd.whoosh(); draw(); } };
    const shake = (it) => { const b = U.tray.querySelector(`[data-i="${it.id}"]`); b?.classList.remove('nudge'); void b?.offsetWidth; b?.classList.add('nudge'); };
    const arm = (it) => { held = it; draw(); };
    // ---- 拖 ----
    const drag = (node, src, it, from) => { node.style.touchAction = 'none'; node.addEventListener('pointerdown', (e) => { if (e.button || over || busy(e)) return; if (from?.who) { from = near(e.clientX, e.clientY) || from; it = from.item; src = Pics.pic(it.pic || it.id); } const x0 = e.clientX, y0 = e.clientY; let g = null, hit = null; const end = hold(e, (ev) => { if (!g && Math.hypot(ev.clientX - x0, ev.clientY - y0) > 9) { if (!from && full(it) && max(it.g || '') > 1) { shake(it); return end(); } g = el('div', { class: 'drag' }, el('img', { src, alt: '' })); document.body.append(g); U.snd.lift?.(); held = it; paint(); if (from) { from.who && (from.who.g.visible = false); node.style.opacity = 0; } try { node.releasePointerCapture(ev.pointerId); } catch { /* 没有捕获 */ } } if (g) { ev.preventDefault(); g.style.left = ev.clientX + 'px'; g.style.top = ev.clientY + 'px'; const t = zoneAt(ev.clientX, ev.clientY, it); if (t !== hit) { hit?.b.classList.remove('hot'); hit = t; hit?.b.classList.add('hot'); if (hit) U.snd.tick(); } } }, (off) => { if (!g) return; g.remove(); node.dataset.dragged = 1; setTimeout(() => delete node.dataset.dragged, 60); if (off && !from) hit = null; if (from) { if (off || (hit && hit.id === from.at)) { from.who && (from.who.g.visible = true); held = null; draw(); return; } take(from, !!hit); } if (hit) drop(it, hit.id); else { held = null; draw(); } }); }); };
    // 两只鸟挨得近，手指离谁近就算谁
    const near = (x, y) => { let best = null, bd = 1e9; for (const p of placed) { const q = p.who && st.screen(p.who.g.position), d = q ? Math.hypot(q.x - x, q.y - 6 - y) : 1e9; if (d < bd) { bd = d; best = p; } } return best; };
    // 画出来的圈有多大，就按多大判。放在圈外面一点也行，离哪个圈的边近就算哪个
    const zoneAt = (x, y, it, bd = 60) => { let best = null; for (const z of zones) { if (it && !it.to.includes(z.id)) continue; const r = z.b.getBoundingClientRect(), d = gap(x - r.left - r.width / 2, y - r.top - r.height / 2, r.width / 2, r.height / 2, !z.area || z.area.form.startsWith('lawn')); if (d < bd) { bd = d; best = z; } } return best; };
    const only = () => sole && !full(items[0]) ? items[0] : null;
    const tapZone = (id) => { const it = held || only(); if (!it) { U.snd.hmm(); items.forEach(shake); return; } drop(it, id); };
    const paint = () => { zones.forEach((z) => { const can = !held || held.to.includes(z.id); z.b.classList.toggle('no', !can); z.b.classList.toggle('want', !!held && can); }); U.tray.querySelectorAll('[data-i]').forEach((b) => { const on = held?.id === b.dataset.i; b.classList.toggle('sel', on); b.setAttribute('aria-pressed', on); }); };
    const draw = () => {
      if (over) return; U.unpin(); zones = []; const kids = [], stick = (p) => { const b = el('img', { src: Pics.pic(p.item.pic || p.item.id), alt: '', draggable: false }); return b; };
      if (Q.tray) { const row = el('div', { class: 'row homes' }, places.map((id) => { const p = placed.find((q) => q.at === id), b = el('button', { class: 'who home', 'aria-label': Pics.label(id), on: { click: () => p && !held ? take(p) : tapZone(id) } }, el('span', { class: 'opt' }, el('img', { src: Pics.pic(id), alt: '', draggable: false })), el('span', { class: 'put' + (p ? ' full' : '') }, p ? stick(p) : null)); b.dataset.pin = id; zones.push({ id, b }); return b; })); kids.push(row); }
      else for (const id of places) { let spot = null; const on = (q) => live ? [] : placed.filter((p) => p.at === q), here = on(id), z = U.pin({ id, at: at(id), label: Pics.label(id), on: () => { const to = spot || id, l = on(to); spot = null; if (l.length && !held) return take(l[0]); tapZone(to); } }); z.b.addEventListener('pointerdown', (e) => { spot = zoneAt(e.clientX, e.clientY)?.id; }); // 小圈的点击区比画的大，几个圈挨着时算离得最近的那个
        z.area = area(id); z.b.classList.add('zone', ...(z.area ? ['area', ...z.area.form.split(' ')] : ['mid'])); if (z.area) { z.free = 1; z.fit = () => shape(st, z); z.fit(); } if (live && placed.some((p) => p.at === id)) z.b.classList.add('has'); if (here.length) { z.b.classList.add('full'); if (here.length > 1) z.b.classList.add('two'); here.forEach((p) => z.b.append(stick(p))); if (here.length === 1) drag(z.b, Pics.pic(here[0].item.pic || here[0].item.id), here[0].item, here[0]); } zones.push(z); }
      if (live) placed.forEach((p) => { const t = U.tag({ cls: 'sitter', label: held ? Pics.label(p.at) : '点一下，请它回去', at: p.who.g.position, dy: -6, html: held ? '' : `<i>${I.x}</i>`, on: () => { const c = tapped || {}, q = placed.includes(c.p) ? c.p : p, to = tapOn({ held, sole: only(), at: q.at, zone: c.zone, x: c.x }); tapped = null; if (t.b.dataset.dragged) return; to ? tapZone(to) : take(q); } }); t.b.addEventListener('pointerdown', (e) => { tapped = { p: near(e.clientX, e.clientY), zone: zoneAt(e.clientX, e.clientY, null, 0)?.id, x: !!e.target.closest?.('i') }; }); t.b.dataset.sit = p.item.id + '@' + p.at; drag(t.b, Pics.pic(p.item.pic || p.item.id), p.item, p); });
      kids.push(el('div', { class: 'pane row cards' + (items.length > 4 ? ' many' : '') + (Q.full ? ' full' : '') }, items.map((it) => { const out = max(it.g || '') > 1 && full(it), b = el('button', { class: 'opt card' + (out ? ' out' : ''), 'aria-label': Pics.label(it.pic || it.id), 'aria-pressed': held === it, on: { click: () => { if (b.dataset.dragged) return; quiet(); if (out) { U.snd.hmm(); return shake(it); } U.snd.tap(); arm(held === it ? null : it); } } }, el('img', { src: Pics.pic(it.pic || it.id), alt: '', draggable: false })); b.dataset.i = it.id; if (!out && !Q.tray && !live && placed.some((p) => p.item === it)) b.classList.add('used'); drag(b, Pics.pic(it.pic || it.id), it); return b; })));
      const ok = ready(); go.classList.toggle('off', !ok); go.classList.toggle('go', ok); U.fill(...kids, go); paint();
    };
    // ---- 一开始和发呆的时候，有一只手做一遍；每一遍去的圈都不一样，不会漏答案 ----
    const demo = () => { if (stop || over) return; let n = 0; stop = ghost((k) => { const it = items[k % items.length], b = U.tray.querySelector(`[data-i="${it.id}"]`), z = zones.filter((q) => it.to.includes(q.id)); if (!b || !z.length || n++ > places.length) { stop = null; return null; } const to = z[(k + shown) % z.length]; return { from: mid(b), to: mid(to.b), img: Pics.pic(it.pic || it.id) }; }); shown++; };
    const tick = setInterval(() => { if (!U.tray.isConnected) return; if (o.gone?.()) { clearInterval(tick); quiet(); return; } if (live && !held && idle % 3 === 2) placed.forEach((p) => p.off && P.wobble(p.who)); if (++idle >= (placed.length ? 24 : shown ? 9 : 1)) { idle = 0; if (!ready() || !placed.length) demo(); else { go.classList.remove('nudge'); void go.offsetWidth; go.classList.add('nudge'); } } }, 1000);
    addEventListener('pointerdown', quiet, true); draw();
  });
}
