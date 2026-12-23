// 台面、灯光、镜头、翻开的书，和一套“慢慢变到”的小工具
import * as T from './three.js';
import { V3, TAU, rng, Bag, make, group, paper, glowing, solid, grain, xf, poly, smooth, rrect, disc, star, ring, hole, blob, crinkle, curve } from './kit.js';
import { C } from './props.js';
export const TEST = /[?&]t=1/.test(location.search), LO = /[?&]lo=/.test(location.search) ? +location.search.match(/lo=([\d.]+)/)[1] : 0;
const mq = matchMedia('(prefers-reduced-motion: reduce)'); export const motion = { calm: mq.matches };
export const E = { io: (t) => t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2, out: (t) => 1 - (1 - t) ** 3, in: (t) => t * t, back: (t) => 1 + 2.3 * (t - 1) ** 3 + 1.3 * (t - 1) ** 2, lin: (t) => t, spring: (t) => 1 - Math.cos(t * 9.5) * Math.exp(-t * 5.2) };
export const W = 7.6, D = 4.9;

export class Stage {
  constructor(canvas) {
    this.tws = new Set(); this.ticks = new Set(); this.gen = 0; this.t = 0; this.speed = 1; this.scene = null; this.pad = { t: 70, b: 220, l: 0, r: 0 };
    const r = this.r = new T.WebGLRenderer({ canvas, antialias: LO !== 1, powerPreference: 'high-performance' }); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.outputColorSpace = T.SRGBColorSpace; r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1.0;
    this.s = new T.Scene(); this.s.background = new T.Color('#ebe7da'); this.cam = new T.PerspectiveCamera(24, 1, 1, 120);
    this.hemi = new T.HemisphereLight('#fffaf0', '#b5a88c', 1.15); this.key = new T.DirectionalLight('#fff0d6', 3.0); this.key.position.set(-9, 14, 7.5); this.fill = new T.DirectionalLight('#dfe9ee', .42); this.fill.position.set(4, 4, 13); this.s.add(this.hemi, this.key, this.key.target, this.fill);
    const k = this.key; k.castShadow = true; k.shadow.mapSize.setScalar(LO === 1 ? 1024 : 2048); Object.assign(k.shadow.camera, { left: -10.5, right: 10.5, top: 10, bottom: -8.5, near: 2, far: 36 }); k.shadow.bias = -.0005; k.shadow.normalBias = .018; k.shadow.radius = 3.2;
    this.blind = TEST && /blind=1/.test(location.search); this.view = { box: [-7, 7, 0, 5, -3, 4], el: .42 }; this.world = new T.Group(); this.s.add(this.world); this.table(); this.book();
    let last = 0, slow = 16, n = 0; const loop = (now) => { requestAnimationFrame(loop); const real = (now - last) / 1000 || 0; last = now; if (!LO && !this.covered && real < .2) { slow = slow * .97 + real * 30; if (++n > 150 && !this.low && slow > 30) { this.low = true; k.shadow.mapSize.setScalar(1024); k.shadow.map?.dispose(); k.shadow.map = null; this.resize(); } } const dt = Math.min(LO ? .2 : .05, real); this.tick(dt * this.speed, dt); };
    this.resize(); addEventListener('resize', () => this.resize()); requestAnimationFrame(loop);
  }
  resize() { const w = innerWidth, h = innerHeight; this.r.setPixelRatio(LO ? (LO === 1 ? .7 : LO) : Math.min(devicePixelRatio || 1, this.low ? 1.3 : 2)); this.r.setSize(w, h, false); this.cam.aspect = w / h; this.fit(true); }
  // ---- 时间：换场时 gen 加一，旧的动作自动作废 ----
  tw(dur, fn, ease = E.io, keep) { const g = this.gen; if (motion.calm) dur *= .55; return new Promise((res) => this.tws.add({ t: 0, dur: Math.max(.001, dur), fn, ease, g, keep, res })); }
  wait(s) { return this.tw(s, () => {}); }
  tick(dt, real) { this.t += dt; for (const w of [...this.tws]) { if (w.g !== this.gen && !w.keep) { this.tws.delete(w); continue; } w.t += dt; const k = Math.min(1, w.t / w.dur); w.fn(w.ease(k), k); if (k >= 1) { this.tws.delete(w); w.res(); } } for (const f of [...this.ticks]) f(dt, this.t); this.move(real); if (!this.covered) { if (!this.blind) this.r.render(this.s, this.cam); this.onframe?.(); } }
  cancel() { this.gen++; }
  // ---- 镜头 ----
  look(box, el, now) { this.view = { box, el }; this.fit(now); }
  fit(now) { const w = innerWidth, h = innerHeight, p = this.pad, [x0, x1, y0, y1, z0, z1] = this.view.box, port = w / h < .8, el = (this.view.el ?? .42) + (port ? .1 : 0), c = V3((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), tan = Math.tan(this.cam.fov * Math.PI / 360), asp = w / h, uh = Math.max(120, h - p.t - p.b) / h, uw = Math.max(160, w - p.l - p.r) / w, dir = V3(0, Math.sin(el), Math.cos(el)), up = V3(0, Math.cos(el), -Math.sin(el)); let d = 4;
    for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) { const q = V3(x, y, z).sub(c), f = q.dot(dir); d = Math.max(d, f + Math.abs(q.x) / (tan * asp * uw * .97), f + Math.abs(q.dot(up)) / (tan * uh * .97)); }
    this.goal = { c, d, el, oy: (p.t - p.b) / 2, ox: (p.l - p.r) / 2 }; if (now || !this.cur) this.cur = { ...this.goal, c: c.clone() }; }
  move(dt) { const g = this.goal, c = this.cur; if (!g) return; const k = 1 - Math.exp(-dt * (motion.calm ? 9 : 2.9)); c.c.lerp(g.c, k); ['d', 'el', 'oy', 'ox'].forEach((n) => { c[n] += (g[n] - c[n]) * k; }); const az = motion.calm ? 0 : Math.sin(this.t * .21) * .035, ce = Math.cos(c.el); this.cam.position.set(c.c.x + Math.sin(az) * ce * c.d, c.c.y + Math.sin(c.el) * c.d, c.c.z + Math.cos(az) * ce * c.d); this.cam.lookAt(c.c); this.cam.far = c.d + 260; this.cam.setViewOffset(innerWidth, innerHeight, -c.ox, -c.oy, innerWidth, innerHeight); }
  screen(v, el) { const p = v.clone(); p.project(this.cam); return { x: (p.x + 1) / 2 * innerWidth, y: (1 - p.y) / 2 * innerHeight }; }
  // ---- 台面和窗光 ----
  table() {
    const N = 1024, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), r = rng(11); x.fillStyle = '#e3e3da'; x.fillRect(0, 0, N, N);
    for (let i = 0; i < N; i += 3) { x.fillStyle = `rgba(${r() < .5 ? '255,255,246' : '92,98,80'},${r(.02, .075)})`; x.fillRect(i + r(-1, 1), 0, r(1, 2.2), N); x.fillStyle = `rgba(${r() < .5 ? '255,255,246' : '92,98,80'},${r(.02, .075)})`; x.fillRect(0, i + r(-1, 1), N, r(1, 2.2)); }
    for (let i = 0; i < 500; i++) { x.fillStyle = `rgba(80,84,66,${r(.04, .14)})`; const h = r() < .5, l = r(6, 26); x.fillRect(r(N), r(N), h ? l : 1.4, h ? 1.4 : l); }
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(35.5, 35.5); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; this.tableM = new T.MeshStandardMaterial({ map: t, roughness: 1, color: '#ffffff' }); const m = new T.Mesh(new T.PlaneGeometry(420, 420), this.tableM); m.rotation.x = -Math.PI / 2; m.position.y = -1.02; m.receiveShadow = true; this.s.add(m);
    // 窗格的光：斜斜落在桌上
    const q = document.createElement('canvas'); q.width = q.height = 512; const y = q.getContext('2d'); y.fillStyle = '#000'; y.fillRect(0, 0, 512, 512); y.filter = 'blur(24px)'; y.fillStyle = '#fff'; for (let a = 0; a < 3; a++) for (let b = 0; b < 2; b++) { y.save(); y.transform(1, .16, -.42, 1, 150, 10); y.fillRect(20 + a * 118, 40 + b * 200, 98, 176); y.restore(); } const l = new T.CanvasTexture(q); l.colorSpace = T.SRGBColorSpace; this.gobo = new T.Mesh(new T.PlaneGeometry(58, 46), new T.MeshBasicMaterial({ map: l, transparent: true, blending: T.AdditiveBlending, opacity: .13, color: '#fff3dc', depthWrite: false })); this.gobo.rotation.x = -Math.PI / 2; this.gobo.position.set(-3, -1.0, -7); this.s.add(this.gobo);
    const sh = document.createElement('canvas'); sh.width = sh.height = 256; const z = sh.getContext('2d'); z.filter = 'blur(20px)'; z.fillStyle = 'rgba(48,46,30,.8)'; z.fillRect(38, 46, 180, 164); this.under = new T.Mesh(new T.PlaneGeometry(W * 2 * 256 / 180 + 1.5, D * 2 * 256 / 164 + 1.6), new T.MeshBasicMaterial({ map: new T.CanvasTexture(sh), transparent: true, depthWrite: false })); this.under.rotation.x = -Math.PI / 2; this.under.position.set(.25, -.995, .2); this.s.add(this.under);
  }
  // ---- 书：厚厚一叠毛边纸，青布包角 ----
  book() {
    const g = this.bk = new T.Group(); this.s.add(g); const b = new Bag(), r = rng(21), flat = (sh, c, d, y, o) => b.flat(sh, c, d, y, o);
    flat(rrect(-W - .32, -D - .3, 2 * W + .64, 2 * D + .6, .12), '#2f5f62', .1, -1.0, { core: .1 }); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, c]) => flat(poly([[a * (W + .34), c * (D + .32)], [a * (W - 1.0), c * (D + .32)], [a * (W + .34), c * (D - 1.04)]].map((p) => p)), '#c79a6c', .11, -.995, { core: .1 }));
    flat(rrect(-.5, -D - .34, 1, 2 * D + .68, .05), '#a5552f', .03, -.9);
    const deckle = (s, k) => { const p = [], x0 = .03, x1 = W - k * .5 - r(.09), z1 = D - .05 - k * .2 - r(.05); const q = (ax, az, bx, bz, n) => { for (let i = 0; i < n; i++) { const t = i / n; p.push([s * (ax + (bx - ax) * t + r(-.022, .022)), az + (bz - az) * t + r(-.022, .022)]); } }; q(x0, -z1, x1, -z1, 34); q(x1, -z1, x1, z1, 30); q(x1, z1, x0, z1, 34); return poly(s > 0 ? p : p.reverse()); };
    const cols = ['#e8dcc2', '#f3e9d4', '#decfb2', '#efe4cc', '#e4d6ba', '#f5ecd9']; for (let i = 0; i < 14; i++) [-1, 1].forEach((s) => flat(deckle(s, 1 - i / 14), cols[(i * 5 + (s > 0 ? 1 : 0)) % 6], .064, -.9 + i * .0625, { core: 0 }));
    // 拉纸条
    [[-1, 1.9], [1, -1.6]].forEach(([s, z]) => { flat(rrect(s > 0 ? W - .4 : -W - .75, -z - .3, 1.15, .6, .06), '#f1e7d3', .03, -.42); });
    g.add(b.mesh());
    // 书页：中间高、书沟低，印着压花边
    const pc = document.createElement('canvas'); pc.width = 1024; pc.height = 1320; const x = pc.getContext('2d'); x.fillStyle = '#efe5d0'; x.fillRect(0, 0, 1024, 1320); const gr = x.createLinearGradient(0, 0, 1024, 0); gr.addColorStop(0, 'rgba(96,72,40,.5)'); gr.addColorStop(.035, 'rgba(120,92,56,.2)'); gr.addColorStop(.13, 'rgba(120,92,56,0)'); x.fillStyle = gr; x.fillRect(0, 0, 1024, 1320);
    const emb = (f) => { x.save(); x.translate(1.6, 1.8); x.strokeStyle = 'rgba(255,253,244,.95)'; f(); x.restore(); x.strokeStyle = 'rgba(150,126,86,.5)'; f(); }; x.lineWidth = 2.6; emb(() => { x.strokeRect(74, 62, 884, 1196); x.strokeRect(96, 84, 840, 1152); }); x.lineWidth = 2; for (let i = 0; i < 26; i++) [[96 + 840 / 26 * (i + .5), 73], [96 + 840 / 26 * (i + .5), 1247]].forEach(([a, c]) => emb(() => { x.beginPath(); x.arc(a, c, 7, 0, 7); x.stroke(); x.beginPath(); x.arc(a, c, 2.5, 0, 7); x.stroke(); })); for (let i = 0; i < 36; i++) [[85, 84 + 1152 / 36 * (i + .5)], [947, 84 + 1152 / 36 * (i + .5)]].forEach(([a, c]) => emb(() => { x.beginPath(); x.arc(a, c, 6, 0, 7); x.stroke(); }));
    const pt = new T.CanvasTexture(pc); pt.colorSpace = T.SRGBColorSpace; pt.anisotropy = 8; this.pageM = new T.MeshStandardMaterial({ map: pt, bumpMap: grain(1), bumpScale: 1, roughness: .95, side: T.DoubleSide }); this.pageM.bumpMap.repeat.set(4, 5);
    this.pages = [-1, 1].map((s) => { const n = 40, m = 30, ge = new T.PlaneGeometry(1, 1, n, m), p = ge.attributes.position, uv = ge.attributes.uv, q = rng(s + 3); for (let i = 0; i < p.count; i++) { const u = p.getX(i) + .5, v = p.getY(i) + .5, ed = u > .99 || v < .01 || v > .99; const X = u * (W - .02) + (u > .99 ? q(-.03, .03) : 0); p.setXYZ(i, s * X, Stage.pageY(X), (.5 - v) * 2 * (D - .06) + (ed ? q(-.02, .02) : 0)); uv.setXY(i, u, v); } if (s < 0) { const ix = ge.index.array; for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]]; } ge.computeVertexNormals(); const me = new T.Mesh(ge, this.pageM); me.receiveShadow = true; g.add(me); return me; });
    // 封面合上时用
    this.lid = new T.Group(); g.add(this.lid); this.lid.visible = false;
  }
  static pageY(x) { const a = Math.min(1, Math.abs(x) / 1.5); return -.11 + .13 * Math.sin(a * Math.PI / 2) - .03 * Math.max(0, (Math.abs(x) - 5) / 3); }
  mood(m, dur = 1) { // 每一页的光
    const cur = this.md || { key: '#fff0d6', ki: 3.0, sky: '#fffaf0', gnd: '#b5a88c', hi: 1.15, table: '#ffffff', page: '#ffffff', gobo: .13, fill: .42, bg: '#9fa48f', win: 0 }, a = { ...cur }, b = { ...cur, ...m }; this.md = b; const col = (k) => new T.Color(a[k]).lerp(new T.Color(b[k]), this._e), num = (k) => a[k] + (b[k] - a[k]) * this._e;
    return this.tw(dur, (e) => { this._e = e; this.key.color.copy(col('key')); this.key.intensity = num('ki'); this.hemi.color.copy(col('sky')); this.hemi.groundColor.copy(col('gnd')); this.hemi.intensity = num('hi'); this.tableM.color.copy(col('table')); this.pageM.color.copy(col('page')); this.gobo.material.opacity = num('gobo'); this.fill.intensity = num('fill'); this.s.background.copy(col('bg')); glowing().emissiveIntensity = num('win'); }, E.io, true);
  }
  // ---- 立体页立起来、放倒 ----
  async rise(o, dur = .9, delay = 0) { o.visible = true; const a = o.userData.flat ?? -Math.PI / 2 * .98; o.rotation.x = a; if (delay) await this.wait(delay); this.snd?.pop(); await this.tw(dur, (e) => { o.rotation.x = a * (1 - e); }, E.spring); o.rotation.x = 0; }
  async lie(o, dur = .5, delay = 0) { if (delay) await this.wait(delay); const a = o.userData.flat ?? -Math.PI / 2 * .98; await this.tw(dur, (e) => { o.rotation.x = a * e; }, E.in); o.visible = false; }
}
