// دار 55 - الدفعة 5: ألعاب جديدة
'use strict';

// ============ الغميضة ============
// واحد بيفتّش (عيونه مسكّرة وقت التخبية)، والباقي بيتخبّوا جوّا الشجيرات. بالعتمة، ضو البطارية بيكشف اللي برّا الشجر.
const HIDE_BUSH = ['Bush_Yellow_Green_01', 'Bush_Yellow_Green_03'];
// مخبأ: شجيرة، كومة قش، صناديق خشب، أو براميل
function hideSpot(c, o, w) {
  if (o.kind === 'bush' || !o.kind) { llProp(c, o.n, o.x + w, o.y + o.r * 0.7, 0.6, o.fl); return; }
  flNoINK(() => { c.save(); c.translate(o.x + w, o.y); c.lineWidth = 3; c.strokeStyle = '#3b2412'; c.lineJoin = 'round';
    c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(4, 22, 44, 12, 0, 0, TAU); c.fill();
    if (o.kind === 'hay') { c.fillStyle = '#e8b84a'; c.beginPath(); c.moveTo(-44, 22); c.quadraticCurveTo(-46, -30, 0, -38); c.quadraticCurveTo(46, -30, 44, 22); c.closePath(); c.fill(); c.stroke(); c.strokeStyle = 'rgba(150,100,30,.55)'; c.lineWidth = 2; for (let i = -36; i <= 36; i += 9) { c.beginPath(); c.moveTo(i, 18); c.quadraticCurveTo(i * 0.7, -6, i * 0.35, -30); c.stroke(); } c.fillStyle = '#ffd56a'; c.beginPath(); c.ellipse(-12, -22, 12, 5, -0.4, 0, TAU); c.fill(); }
    else if (o.kind === 'crate') { const box = (x, y, s2) => { rrect(c, x - s2 / 2, y - s2, s2, s2, 4); c.fillStyle = '#b8763c'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#3b2412'; c.stroke(); c.strokeStyle = '#7a4a22'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - s2 / 2 + 5, y - s2 + 5); c.lineTo(x + s2 / 2 - 5, y - 5); c.moveTo(x + s2 / 2 - 5, y - s2 + 5); c.lineTo(x - s2 / 2 + 5, y - 5); c.stroke(); }; box(-22, 24, 44); box(22, 24, 44); box(0, -18, 40); }
    else if (o.kind === 'barrel') { const br = (x, y) => { c.fillStyle = '#8a5428'; c.beginPath(); c.ellipse(x, y + 18, 18, 6, 0, 0, Math.PI); c.lineTo(x - 18, y - 22); c.ellipse(x, y - 22, 18, 6, 0, Math.PI, 0); c.closePath(); c.fill(); c.lineWidth = 3; c.strokeStyle = '#3b2412'; c.stroke(); c.strokeStyle = '#4b5263'; c.lineWidth = 4; for (const yy of [-12, 8]) { c.beginPath(); c.ellipse(x, yy, 18.5, 6, 0, 0, Math.PI); c.stroke(); } c.fillStyle = '#a8662f'; c.beginPath(); c.ellipse(x, y - 22, 16, 5, 0, 0, TAU); c.fill(); }; br(-20, 10); br(20, 12); br(0, -4); }
    c.restore(); });
}
const Hide = {
  id: 'hide', controls: 'stick', label: TR('فتّش 🔦'),
  desc: TR('واحد منكم بيفتّش والباقي بيتخبّوا! وقت التخبية، اللي بيفتّش لازم يسكّر عيونه 🙈، والباقي بيركضوا لجوّا الشجيرات. بعدين بتعتم الدنيا، وهو بيدوّر بالبطارية: بيمسك اللي بيشوفه، وبيفتّش الشجيرات بالزر.'),
  hint: TR('إذا عم تتخبّى: ادخل جوّا شجيرة وضل ساكت. إذا عم تفتّش: دوّر بالضو، واضغط «فتّش» جنب الشجيرة'),
  init(ps) {
    this.ps = ps; this.n = ps.length; this.t = 0; this.sc = {}; ps.forEach((p) => (this.sc[p.pid] = 0));
    this.A = { x: 14, y: 62, w: 932, h: 468 }; this.HT = 10; this.ST = 28;
    this.order = shuffle(ps.slice()); this.rounds = Math.min(this.n > 1 ? this.n : 1, 3); this.ri = -1;
    dropLayer('hide');
    // شجيرات (مخبأ) وشجر (عائق)
    const R = llRng((Math.random() * 1e6) | 0);
    this.bush = []; const tryAdd = (arr, r, pad) => { for (let k = 0; k < 60; k++) { const x = this.A.x + 50 + R() * (this.A.w - 100), y = this.A.y + 50 + R() * (this.A.h - 90); if ([...this.bush, ...(this.trees || [])].every((o) => Math.hypot(o.x - x, o.y - y) > o.r + r + pad)) { arr.push({ x, y, r, n: HIDE_BUSH[(R() * HIDE_BUSH.length) | 0], sh: 0, fl: R() < 0.5 }); return; } } };
    // مخابئ مرتبة على شبكة (شجيرات، كومة قش، صناديق، براميل) وبيناتها شجر
    this.trees = []; this.bush = []; const K = ['bush', 'bush', 'hay', 'crate', 'barrel', 'bush'];
    for (let r = 0; r < 3; r++) for (let q = 0; q < 6; q++) { const x = this.A.x + 85 + q * ((this.A.w - 170) / 5) + (R() - 0.5) * 50, y = this.A.y + 70 + r * ((this.A.h - 130) / 2) + (R() - 0.5) * 34; if (r === 1 && (q === 2 || q === 3)) continue; this.bush.push({ x, y, r: 36, kind: K[(R() * K.length) | 0], n: 'Bush_Yellow_Green_0' + (1 + ((R() * 5) | 0)), sh: 0, fl: R() < 0.5 }); }
    for (let r = 0; r < 2; r++) for (let q = 0; q < 4; q++) { const x = this.A.x + 175 + q * ((this.A.w - 350) / 3) + (R() - 0.5) * 40, y = this.A.y + 150 + r * 190 + (R() - 0.5) * 20; if (this.bush.every((o) => Math.hypot(o.x - x, o.y - y) > 80)) this.trees.push({ x, y, r: 20 }); }
    this.obs = this.trees.map((o) => ({ t: 'c', x: o.x, y: o.y, r: o.r }));
    this.light = document.createElement('canvas'); this.light.width = 480; this.light.height = 270; this.lc = this.light.getContext('2d');
    this.nextRound();
  },
  nextRound() {
    this.ri++; this.seeker = this.order[this.ri % this.order.length];
    this.ph = 'hide'; this.pt = 0; this.caught = 0;
    const sx = this.A.x + this.A.w / 2, sy = this.A.y + this.A.h / 2;
    this.bs = this.ps.map((p, i) => {
      if (p === this.seeker) { const b = mkBody(p, sx, sy, 18); b.seek = true; return b; }
      const a = (i / this.ps.length) * TAU; return mkBody(p, sx + Math.cos(a) * 120, sy + Math.sin(a) * 90, 16);
    });
    sfx('whoosh');
    for (const p of this.ps) vibe(p, p === this.seeker ? [300] : [60, 40, 60]);
  },
  inBush(b) { return this.bush.find((o) => Math.hypot(o.x - b.x, (o.y - b.y) * 1.25) < o.r - 4); },
  lit(b) { // الضو بيكشف اللاعب؟ (دائرة حول اللي بيفتّش + مخروط البطارية)
    const s = this.bs.find((q) => q.seek); if (!s) return true;
    const dx = b.x - s.x, dy = b.y - s.y, d = Math.hypot(dx, dy); if (d < 70) return true; if (d > 260) return false;
    const fa = Math.atan2(s.fy || 0, s.fx || 1), a = Math.atan2(dy, dx); let da = Math.abs(a - fa); if (da > Math.PI) da = TAU - da; return da < 0.5;
  },
  catchB(b, how) {
    if (!b.alive || b.seek) return; b.alive = false; b.elim = this.t; b.fall = 0; b.caught = true; this.caught++;
    const s = this.bs.find((q) => q.seek); if (s) this.sc[s.p.pid] += 3;
    sfx('right'); burst(b.x, b.y, b.p.color, 16, 220, 0.6, 6); popEmo(b.x, b.y - 30, how === 'bush' ? '🌿' : '👀'); vibe(b.p, [200, 80, 200]);
  },
  update(dt) {
    this.t += dt; this.pt += dt;
    for (const o of this.bush) o.sh = Math.max(0, o.sh - dt * 3);
    const s = this.bs.find((q) => q.seek);
    if (this.ph === 'hide') {
      if (s) { s.p.in.x = 0; s.p.in.y = 0; s.p.in.a = 0; s.vx = s.vy = 0; }
      stepBodies(this, dt, { acc: 950, fr: 0.06, A: this.A, obs: this.obs });
      if (s) { s.x = this.A.x + this.A.w / 2; s.y = this.A.y + this.A.h / 2; }
      if (this.pt >= this.HT) { this.ph = 'seek'; this.pt = 0; sfx('ding'); if (s) vibe(s.p, [100, 50, 100]); }
    } else if (this.ph === 'seek') {
      stepBodies(this, dt, { acc: 950, fr: 0.06, A: this.A, obs: this.obs, onTouch: (a, b) => { const sk = a.seek ? a : b.seek ? b : null, h = sk === a ? b : a; if (sk && h.alive && !this.inBush(h)) this.catchB(h, 'touch'); } });
      for (const b of this.bs) { if (!b.alive || b.seek) continue; const o = this.inBush(b); if (o && Math.hypot(b.vx, b.vy) > 60) o.sh = Math.min(1, o.sh + dt * 4); }
      if (s && s.p.in.a && !s.lastA && s.cd <= 0) { // فتّش أقرب شجيرة
        s.cd = 1.1; const o = this.bush.find((q) => Math.hypot(q.x - s.x, q.y - s.y) < q.r + 46);
        if (o) { o.sh = 1; sfx('poke'); const found = this.bs.filter((b) => b.alive && !b.seek && this.inBush(b) === o); found.forEach((b) => this.catchB(b, 'bush')); if (!found.length) popEmo(o.x, o.y - 40, '❌'); }
      }
      if (s) s.lastA = s.p.in.a;
      const left = this.bs.filter((b) => b.alive && !b.seek).length;
      if (left === 0 || this.pt >= this.ST) {
        for (const b of this.bs) if (b.alive && !b.seek) { this.sc[b.p.pid] += 5; popEmo(b.x, b.y - 30, '🏆'); }
        this.ph = 'end'; this.pt = 0; sfx(left ? 'win' : 'right');
      }
    } else if (this.pt > 2.2) {
      if (this.ri + 1 < this.rounds) this.nextRound(); else { this.over = true; this.ranking = rankBy(this.ps, (p) => this.sc[p.pid]); }
    }
    if (this.n === 1 && this.ph === 'seek' && this.pt > 12) this.pt = this.ST; // لاعب لحاله: جولة قصيرة
  },
  bot(p) {
    const b = bodyOf(this, p); if (!b || !b.alive) return; p.in.a = 0; const ai = p.ai;
    if (b.seek) {
      if (this.ph !== 'seek') return;
      const vis = this.bs.filter((q) => q.alive && !q.seek && !this.inBush(q) && this.lit(q));
      if (vis.length) { const q = vis[0]; steer(p, q.x, q.y, b.x, b.y, 0.05); return; }
      if (!ai.tb || Math.hypot(ai.tb.x - b.x, ai.tb.y - b.y) < ai.tb.r + 30) {
        if (ai.tb && Math.random() < 0.6) { p.in.a = 1; }
        const shaking = this.bush.filter((o) => o.sh > 0.3); ai.tb = shaking.length && Math.random() < 0.6 ? pick(shaking) : pick(this.bush);
      }
      steer(p, ai.tb.x, ai.tb.y, b.x, b.y, 0.1);
    } else {
      if (!ai.hb) ai.hb = pick(this.bush);
      const s = this.bs.find((q) => q.seek);
      if (this.ph === 'seek' && s && Math.hypot(s.x - b.x, s.y - b.y) < 110 && Math.random() < 0.01) ai.hb = pick(this.bush);
      const d = Math.hypot(ai.hb.x - b.x, ai.hb.y - b.y);
      if (d > 10) steer(p, ai.hb.x, ai.hb.y, b.x, b.y, 0.05); else { p.in.x = 0; p.in.y = 0; }
    }
  },
  draw(c) {
    const A = this.A;
    drawLayer(c, 'hide', (b) => {
      b.fillStyle = '#6fae4f'; b.fillRect(0, 0, W, H); texFill(b, 't_grass', 0, 0, W, H, 0, 54, 0.05);
      flNoINK(() => { const Q = llRng(12); flBlotches(b, { x: 0, y: 0, w: W, h: H }, ['rgba(90,150,60,1)', 'rgba(130,190,90,1)'], 26, Q, 50, 140, 0.4);
        b.strokeStyle = 'rgba(196,160,104,.85)'; b.lineWidth = 30; b.lineCap = 'round'; b.beginPath(); b.moveTo(-20, A.y + A.h * 0.5); b.bezierCurveTo(W * 0.3, A.y + A.h * 0.3, W * 0.6, A.y + A.h * 0.75, W + 20, A.y + A.h * 0.45); b.stroke(); b.beginPath(); b.moveTo(W * 0.5, A.y - 20); b.quadraticCurveTo(W * 0.45, H * 0.6, W * 0.52, H + 20); b.stroke();
        b.strokeStyle = 'rgba(160,120,70,.35)'; b.lineWidth = 3; b.setLineDash([6, 10]); b.beginPath(); b.moveTo(-20, A.y + A.h * 0.5); b.bezierCurveTo(W * 0.3, A.y + A.h * 0.3, W * 0.6, A.y + A.h * 0.75, W + 20, A.y + A.h * 0.45); b.stroke(); b.setLineDash([]);
        flTufts(b, { x: 0, y: 0, w: W, h: H }, 90, Q, '#4f8f3a', '#8fd16a'); flFlowers(b, { x: 0, y: 0, w: W, h: H }, 40, Q); });
      woodFence(b, { x: 10, y: 40, w: W - 20, h: H - 46 }, 0);
      for (const o of this.trees) { b.fillStyle = 'rgba(0,0,0,.22)'; b.beginPath(); b.ellipse(o.x + 6, o.y + 8, o.r * 1.4, o.r * 0.6, 0, 0, TAU); b.fill(); }
    });
    // الشجر تحت الشخصيات، والشجيرات فوقهم (لتغطّي اللي جوّاها)
    for (const o of this.trees) llProp(c, 'Tree_Green_0' + (1 + (((o.x * 7) | 0) % 3)), o.x, o.y + 10, 0.42);
    drawBodies(c, this.bs.filter((b) => b.alive && (b.seek || !this.inBush(b) || this.ph === 'end')), { opt: (b) => (b.seek && this.ph === 'hide' ? { pose: 'peek', walk: 0 } : null), over: (b) => { if (b.seek && this.ph === 'hide') emo(c, '🙈', b.x, b.y - b.r - 50, 30); if (b.seek && this.ph !== 'hide') emo(c, '🔦', b.x + (b.fx || 1) * 22, b.y - 6 + (b.fy || 0) * 14, 22); } });
    for (const b of this.bs) if (b.caught) { c.globalAlpha = 0.55; blob(c, b.x, b.y, b.r, b.p.color, { dead: true, noShadow: true }); c.globalAlpha = 1; }
    if (this.ph === 'hide') for (const b of this.bs) if (b.alive && !b.seek && this.inBush(b)) { c.globalAlpha = 0.5; blob(c, b.x, b.y, b.r, b.p.color, { noShadow: true }); c.globalAlpha = 1; }
    for (const o of this.bush) hideSpot(c, o, Math.sin(this.t * 40) * o.sh * 3);
    // العتمة وقت التفتيش
    if (this.ph === 'seek') {
      const s = this.bs.find((q) => q.seek), L = this.lc, k = 0.5;
      L.globalCompositeOperation = 'source-over'; L.clearRect(0, 0, 480, 270); L.fillStyle = 'rgba(6,12,38,.86)'; L.fillRect(0, 0, 480, 270);
      if (s) {
        L.globalCompositeOperation = 'destination-out';
        const g = L.createRadialGradient(s.x * k, s.y * k, 4, s.x * k, s.y * k, 42); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); L.fillStyle = g; L.beginPath(); L.arc(s.x * k, s.y * k, 42, 0, TAU); L.fill();
        const fa = Math.atan2(s.fy || 0, s.fx || 1), cg = L.createRadialGradient(s.x * k, s.y * k, 10, s.x * k, s.y * k, 135); cg.addColorStop(0, 'rgba(0,0,0,1)'); cg.addColorStop(0.8, 'rgba(0,0,0,.85)'); cg.addColorStop(1, 'rgba(0,0,0,0)');
        L.fillStyle = cg; L.beginPath(); L.moveTo(s.x * k, s.y * k); L.arc(s.x * k, s.y * k, 135, fa - 0.5, fa + 0.5); L.closePath(); L.fill();
      }
      c.drawImage(this.light, 0, 0, W, H);
      if (s) { c.save(); c.globalAlpha = 0.16; c.fillStyle = '#fff6b0'; const fa = Math.atan2(s.fy || 0, s.fx || 1); c.beginPath(); c.moveTo(s.x, s.y); c.arc(s.x, s.y, 270, fa - 0.5, fa + 0.5); c.closePath(); c.fill(); c.restore(); }
    }
    // شريط فوق
    const hc = hudC(c), sk = this.seeker;
    if (this.ph === 'hide') {
      const left = Math.ceil(this.HT - this.pt);
      panel(hc, 230, 8, 500, 50, 25, 'rgba(6,18,52,.82)');
      txt(hc, '🙈 ' + sk.name + TR(' سكّر عيونك! والباقي تخبّوا… ') + left, 480, 33, 19, '#ffe58a', 'center', null, 480);
    } else if (this.ph === 'seek') {
      hudTime(c, this.ST - this.pt, 480, 31);
      txt(hc, '🔦 ' + sk.name + TR(' عم يفتّش'), 260, 33, 17, '#fff', 'center', null);
      txt(hc, '🌿 ' + this.bs.filter((b) => b.alive && !b.seek).length + TR(' متخبّين'), 700, 33, 17, '#fff', 'center', null);
    } else {
      panel(hc, 280, 8, 400, 50, 25, 'rgba(6,18,52,.82)');
      txt(hc, this.caught ? '🔦 ' + sk.name + TR(' مسك ') + this.caught : TR('ما حدا انمسك! 🌿'), 480, 33, 19, '#ffe58a', 'center', null);
    }
    txt(hc, TR('جولة ') + (this.ri + 1) + '/' + this.rounds, 900, 515, 14, 'rgba(255,255,255,.8)', 'center', null);
  },
};

// ============ الأرض المتكسّرة: كل اتنين مربوطين بحبل ============
// غرف ورا بعض. بكل غرفة الباب بيتسكّر قدامكم والبلاط بيبلش يتكسّر شوي شوي.
// إذا واحد وقع، شريكه بيوقع معه! بعدين الباب بينفتح ومنكمّل عالغرفة الجاية.
const RP_TS = 54, RP_C = 15, RP_R = 7, RP_WALL = 40, RP_RH = RP_R * RP_TS + RP_WALL, RP_X = (960 - RP_C * RP_TS) / 2;
const Rope = {
  id: 'rope', controls: 'stick', label: TR('شدّ 💪'),
  desc: TR('كل اتنين مربوطين ببعض بحبل! الباب بيتسكّر قدامكم والأرض بتبلش تتكسّر بلاطة بلاطة. ضلّوا على البلاط السليم، وإذا واحد وقع بيسحب شريكه معه! لما ينفتح الباب، اركضوا عالغرفة الجاية قبل ما تنهار الأرض وراكم.'),
  hint: TR('انتبه للبلاط اللي عم يرجف! تحرّك مع شريكك، ولما ينفتح الباب اركضوا لفوق 🚪'),
  init(ps) {
    this.ps = ps; this.n = ps.length; this.t = 0; this.endAt = null; this.L = 96; this.room = 0; this.deb = [];
    this.tiles = new Map(); this.R = llRng((Math.random() * 1e6) | 0);
    this.makeRoom(0, true); this.makeRoom(1);
    this.camY = this.camT = this.camFor(0);
    this.bs = ps.map((p, i) => { const pr = (i / 2) | 0, np = Math.ceil(ps.length / 2), x = 480 + (pr - (np - 1) / 2) * 150 + (i % 2 ? 34 : -34); const b = mkBody(p, x, RP_R * RP_TS - 80, 17); b.fy = -1; b.pair = pr; return b; });
    this.bs.forEach((b) => (b.mate = this.bs.find((q) => q !== b && q.pair === b.pair) || null));
    this.ph = 'ready'; this.pt = 0; this.gate = 0; this.setObs();
  },
  camFor(k) { return -k * RP_RH + RP_R * RP_TS - 524; },
  key(k, r, c) { return k * 1000 + (r + 2) * 20 + (c + 2); },
  makeRoom(k, first) {
    const R = this.R, holes = first ? 0 : Math.min(10, 2 + k * 2);
    for (let r = 0; r < RP_R; r++) for (let c = 0; c < RP_C; c++) this.tiles.set(this.key(k, r, c), { k, r, c, s: 1, ct: 0 });
    const gc = 4 + ((R() * (RP_C - 8)) | 0); this['gate' + k] = gc;
    for (let h = 0; h < holes; h++) { const r = 1 + ((R() * (RP_R - 2)) | 0), c = (R() * RP_C) | 0; if (r <= 1 && c >= gc - 1 && c <= gc + 3) continue; const t = this.tiles.get(this.key(k, r, c)); if (t) t.s = 0; } // مكان الباب بالحيط اللي فوق الغرفة
  },
  tileAt(x, y) { // إحداثيات العالم
    const k = Math.floor(-(y - RP_R * RP_TS) / RP_RH), y0 = -k * RP_RH, r = Math.floor((y - y0) / RP_TS), c = Math.floor((x - RP_X) / RP_TS);
    if (r < 0 || r >= RP_R || c < 0 || c >= RP_C) return null; return this.tiles.get(this.key(k, r, c));
  },
  wallY(k) { return -k * RP_RH - RP_WALL; }, // أعلى الحيط فوق الغرفة k
  setObs() {
    this.obs = [];
    for (const k of [this.room, this.room - 1]) {
      if (k < 0) continue; const y = this.wallY(k), g = this['gate' + k], open = k < this.room || this.gate >= 1 ? (k < this.room ? 0 : 1) : 0;
      const gx = RP_X + g * RP_TS;
      this.obs.push({ t: 'r', x: RP_X - 40, y, w: gx - RP_X + 40, h: RP_WALL }, { t: 'r', x: gx + 3 * RP_TS, y, w: RP_X + RP_C * RP_TS + 40 - gx - 3 * RP_TS, h: RP_WALL });
      if (!open) this.obs.push({ t: 'r', x: gx, y, w: 3 * RP_TS, h: RP_WALL });
    }
  },
  crack(t, delay) { if (t && t.s === 1) { t.s = 2; t.ct = delay; } },
  pathOK(k, ex) { // كل لاعب لسا فيه يوصل للباب إذا شلنا هالبلاطة؟
    const ok = (r, c) => { const t = this.tiles.get(this.key(k, r, c)); return t && t !== ex && t.s === 1; }, g = this['gate' + k];
    for (const b of this.bs) {
      if (!b.alive) continue; const r0 = Math.floor((b.y + k * RP_RH) / RP_TS), c0 = Math.floor((b.x - RP_X) / RP_TS); if (r0 < 0 || r0 >= RP_R) continue;
      const seen = new Set(), q = []; for (const [dc, dr] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) if (ok(r0 + dr, c0 + dc)) { q.push([r0 + dr, c0 + dc]); seen.add((r0 + dr) * 16 + c0 + dc); }
      let found = false;
      while (q.length) { const [r, c] = q.shift(); if (r === 0 && c >= g && c < g + 3) { found = true; break; } for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nr = r + dr, nc = c + dc, kk = nr * 16 + nc; if (!seen.has(kk) && ok(nr, nc)) { seen.add(kk); q.push([nr, nc]); } } }
      if (!found) return false;
    }
    return true;
  },
  dropTile(t) { t.rg = this.ph === 'crack' ? rand(2.4, 3.6) : 0; t.s = 0; this.deb.push({ x: RP_X + t.c * RP_TS, y: -t.k * RP_RH + t.r * RP_TS, a: 0 }); if (Math.random() < 0.3) sfx('poke'); },
  fall(b, title) {
    if (!b.alive) return; knock(this, b, title); b.fallFx = 1; shake(5);
    if (b.mate && b.mate.alive) { const m = b.mate; setTimeout(() => { if (m.alive && !this.over) { m.vx += (b.x - m.x) * 3; m.vy += (b.y - m.y) * 3; this.fall(m, TR('شريكك وقع وسحبك معه! 🪢')); } }, 350); }
  },
  update(dt) {
    this.t += dt; this.pt += dt;
    const al = this.bs.filter((b) => b.alive), k = this.room;
    // مراحل الغرفة
    if (this.ph === 'ready' && this.pt > 1.6) { this.ph = 'crack'; this.pt = 0; this.ctT = 0; sfx('whoosh'); }
    else if (this.ph === 'crack') {
      const dur = 8 + Math.min(4, k), rate = 0.75 - Math.min(0.4, k * 0.07) - this.pt * 0.02;
      this.ctT -= dt;
      if (this.ctT <= 0) { this.ctT = Math.max(0.12, rate);
        // نختار بلاطة: غالباً تحت لاعب أو جنبه (لنجبرهم يتحركوا)، بس دايماً بيضل في طريق للباب
        const live = [...this.tiles.values()].filter((t) => t.k === k && t.s === 1), cand = [];
        if (al.length && Math.random() < 0.55) { const b = pick(al); for (const [dc, dr] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const t = this.tiles.get(this.key(k, Math.floor((b.y + k * RP_RH) / RP_TS) + dr, Math.floor((b.x - RP_X) / RP_TS) + dc)); if (t && t.s === 1) cand.push(t); } }
        cand.push(...shuffle(live).slice(0, 6));
        for (const t of cand) if (this.pathOK(k, t)) { this.crack(t, 1.4); break; }
      }
      if (this.pt > dur) { this.ph = 'open'; this.pt = 0; this.gate = 0; sfx('ding'); for (const b of al) vibe(b.p, [60, 40, 60]); }
    } else if (this.ph === 'open') {
      this.gate = Math.min(1, this.gate + dt * 1.6); if (this.gate >= 1 && !this.gOpen) { this.gOpen = true; this.setObs(); }
      if (al.length) { const my = al.reduce((a, b) => a + b.y, 0) / al.length; this.camT = clamp(my - 330, this.camFor(k + 1), this.camFor(k)); }
      // الأرض ورا بتنهار صف صف من تحت
      const row = RP_R - 1 - Math.floor((this.pt - 1.2) / 0.55);
      if (this.pt > 1.2) for (const t of this.tiles.values()) if (t.k === k && t.r >= row) this.crack(t, 0.5);
      const passed = al.every((b) => b.y < this.wallY(k) - 4);
      if ((passed && al.length) || this.pt > 7) {
        this.room++; this.gate = 0; this.gOpen = false; this.ph = 'ready'; this.pt = 0; this.makeRoom(this.room + 1); this.camT = this.camFor(this.room); this.setObs();
        for (const t of this.tiles.values()) if (t.k === k && t.s) this.crack(t, Math.random() * 0.6);
        for (const b of al) if (b.y > this.wallY(k)) this.fall(b, TR('ضلّيت ورا الباب! 🚪'));
        if (al.length) { sfx('right'); popEmo(480, this.camT + 300, '🚪'); }
      }
    }
    for (const t of this.tiles.values()) {
      if (t.s === 2 && (t.ct -= dt) <= 0) this.dropTile(t);
      else if (t.s === 0 && t.rg > 0 && t.k === this.room && this.ph === 'crack' && (t.rg -= dt) <= 0) { t.s = 1; t.grow = 0.45; puff(RP_X + (t.c + 0.5) * RP_TS, -t.k * RP_RH + (t.r + 0.5) * RP_TS - this.camY * 0, 18, 0.3); }
      if (t.grow > 0) t.grow -= dt;
    }
    for (const d of this.deb) d.a += dt;
    this.deb = this.deb.filter((d) => d.a < 0.9);
    for (const key of [...this.tiles.keys()]) if (this.tiles.get(key).k < k - 1) this.tiles.delete(key);
    this.camY = lerp(this.camY, this.camT, Math.min(1, dt * 2.2));
    // حركة + حبل بين الشريكين
    stepBodies(this, dt, { acc: 820, fr: 0.08, A: { x: RP_X, y: -99999, w: RP_C * RP_TS, h: 199999 }, obs: this.obs, wallK: 0.2 });
    for (let it = 0; it < 3; it++) for (const a of this.bs) {
      const b = a.mate; if (!b || a.pair !== b.pair || a !== this.bs.find((q) => q.pair === a.pair) || !a.alive || !b.alive) continue;
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1; if (d <= this.L) continue;
      const e = (d - this.L) / 2, ux = dx / d, uy = dy / d; a.x += ux * e; a.y += uy * e; b.x -= ux * e; b.y -= uy * e;
      const rv = (b.vx - a.vx) * ux + (b.vy - a.vy) * uy; if (rv > 0) { a.vx += ux * rv / 2; a.vy += uy * rv / 2; b.vx -= ux * rv / 2; b.vy -= uy * rv / 2; }
    }
    for (const b of al) { if (!b.alive) continue; const t = this.tileAt(b.x, b.y), kk = Math.floor(-(b.y - RP_R * RP_TS) / RP_RH), wy = this.wallY(kk), inWall = b.y >= wy - 2 && b.y <= wy + RP_WALL + 2;
      if (!inWall && (!t || t.s === 0)) this.fall(b, TR('وقعت بالحفرة! 🕳️')); }
    const left = this.bs.filter((b) => b.alive), pairs = new Set(left.map((b) => b.pair)).size, np = Math.ceil(this.n / 2);
    if ((np > 1 ? pairs <= 1 : left.length === 0 || this.room >= 4) || this.room >= 7 || this.t > 120) if (endSoon(this, 1.6)) { this.bs.forEach((b) => (b.bonus = this.room)); this.over = true; this.ranking = elimRank(this); }
  },
  bot(p) {
    const b = bodyOf(this, p); if (!b || !b.alive) return; p.in.a = 0; const ai = p.ai, k = this.room;
    if (this.ph === 'open' && this.gate > 0.6) { const gx = RP_X + (this['gate' + k] + 1.5) * RP_TS, gy = this.wallY(k); const ty = b.y > gy + RP_WALL + 10 ? gy + RP_WALL + 20 : gy - 120; steer(p, b.y > gy + RP_WALL + 10 && Math.abs(b.x - gx) > 30 ? gx : gx, ty, b.x, b.y, 0.05); return; }
    const here = this.tileAt(b.x, b.y), danger = !here || here.s !== 1;
    if (danger || !ai.tg || ai.tg.s !== 1 || ai.tg.k !== k || (ai.tt = (ai.tt || 0) - 1 / 60) <= 0) {
      let best = null, bs = -1e9; const mate = b.mate && b.mate.alive ? b.mate : null;
      for (const t of this.tiles.values()) { if (t.k !== k || t.s !== 1) continue; const x = RP_X + (t.c + 0.5) * RP_TS, y = -k * RP_RH + (t.r + 0.5) * RP_TS; let sc = -Math.hypot(x - b.x, y - b.y) * 0.02 - (mate ? Math.max(0, Math.hypot(x - mate.x, y - mate.y) - 80) * 0.03 : 0) + Math.random() * 0.5;
        for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = this.tiles.get(this.key(k, t.r + dr, t.c + dc)); if (n && n.s === 1) sc += 0.4; }
        if (sc > bs) { bs = sc; best = t; } }
      ai.tg = best; ai.tt = rand(0.8, 1.6);
    }
    if (ai.tg) { const x = RP_X + (ai.tg.c + 0.5) * RP_TS, y = -k * RP_RH + (ai.tg.r + 0.5) * RP_TS; if (Math.hypot(x - b.x, y - b.y) > 8) steer(p, x, y, b.x, b.y, 0.03); else { p.in.x = 0; p.in.y = 0; } }
  },
  draw(c) {
    drawLayer(c, 'rope-bg', (b) => {
      const g = b.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1d3b6e'); g.addColorStop(1, '#0b1730'); b.fillStyle = g; b.fillRect(0, 0, W, H);
      const R = llRng(12);
      for (let i = 0; i < 9; i++) { const x = R() * W, w = 50 + R() * 70, top = 260 + R() * 200, g2 = b.createLinearGradient(0, top, 0, H); g2.addColorStop(0, 'rgba(70,90,140,.55)'); g2.addColorStop(1, 'rgba(10,20,45,.9)'); b.fillStyle = g2; b.beginPath(); b.moveTo(x - w / 2, H); b.lineTo(x - w * 0.3, top + 20); b.lineTo(x - w * 0.1, top); b.lineTo(x + w * 0.25, top + 12); b.lineTo(x + w / 2, H); b.closePath(); b.fill(); }
      for (let i = 0; i < 60; i++) { b.fillStyle = 'rgba(255,255,255,' + (0.03 + (i % 5) * 0.015) + ')'; b.beginPath(); b.ellipse((i * 137) % W, (i * 89) % H, 40 + (i % 4) * 16, 8 + (i % 3) * 3, 0, 0, TAU); b.fill(); }
      const fg = b.createLinearGradient(0, H * 0.55, 0, H); fg.addColorStop(0, 'rgba(160,190,255,0)'); fg.addColorStop(1, 'rgba(160,190,255,.18)'); b.fillStyle = fg; b.fillRect(0, 0, W, H);
    });
    const cy = this.camY, o = INK_ON;
    c.save(); c.translate(0, -cy);
    // البلاط: وجه + جنب (عمق) + رجفة إذا عم يتكسّر
    INK_ON = false;
    const vis = [...this.tiles.values()].filter((t) => { const y = -t.k * RP_RH + t.r * RP_TS - cy; return y > -RP_TS * 2 && y < H + 20; });
    for (const t of vis) { if (!t.s) continue; const x = RP_X + t.c * RP_TS, y = -t.k * RP_RH + t.r * RP_TS; const below = this.tiles.get(this.key(t.k, t.r + 1, t.c)); if (!below || !below.s) { c.fillStyle = '#6b4a2b'; c.fillRect(x + 1, y + RP_TS - 2, RP_TS - 2, 16); c.fillStyle = '#4a321d'; c.fillRect(x + 1, y + RP_TS + 10, RP_TS - 2, 4); } }
    for (const d of this.deb) { const k2 = d.a / 0.9, sc = 1 - k2 * 0.7; c.save(); c.globalAlpha = Math.max(0, 1 - k2); c.translate(d.x + RP_TS / 2, d.y + RP_TS / 2 + k2 * k2 * 120); c.rotate(k2 * (d.x % 2 ? 0.8 : -0.8)); c.scale(sc, sc); rrect(c, -RP_TS / 2 + 2, -RP_TS / 2 + 2, RP_TS - 4, RP_TS - 4, 8); c.fillStyle = '#b8a582'; c.fill(); c.fillStyle = '#6b4a2b'; c.fillRect(-RP_TS / 2 + 3, RP_TS / 2 - 4, RP_TS - 6, 10); c.restore(); }
    INK_ON = o;
    for (const t of vis) {
      if (!t.s) continue; let x = RP_X + t.c * RP_TS, y = -t.k * RP_RH + t.r * RP_TS;
      if (t.s === 2) { const amp = t.ct < 0.5 ? 3.5 : 1.6; x += Math.sin(this.t * 60 + t.c) * amp; y += Math.cos(this.t * 50 + t.r) * amp * 0.6; }
      if (t.grow > 0) { const k2 = 1 - t.grow / 0.45; c.save(); c.translate(x + RP_TS / 2, y + RP_TS / 2 + (1 - k2) * 20); c.scale(0.4 + 0.6 * k2, 0.4 + 0.6 * k2); c.globalAlpha = k2; c.translate(-x - RP_TS / 2, -y - RP_TS / 2); }
      rrect(c, x + 2, y + 2, RP_TS - 4, RP_TS - 4, 8); c.fillStyle = t.s === 2 ? (t.ct < 0.4 ? '#d98a6a' : '#e6c79a') : (t.c * 7 + t.r * 3) % 3 === 0 ? '#c9bfa8' : (t.c + t.r) % 2 ? '#d9cbb0' : '#cfc0a2'; c.fill();
      if (t.s === 1 && (t.c * 13 + t.r * 7 + t.k) % 5 === 0) { const o = INK_ON; INK_ON = false; circle(c, x + 10, y + RP_TS - 12, 6, 'rgba(110,160,70,.55)'); circle(c, x + 17, y + RP_TS - 9, 4, 'rgba(130,180,80,.5)'); INK_ON = o; }
      rrect(c, x + 7, y + 6, RP_TS - 18, 7, 3); c.fillStyle = 'rgba(255,255,255,.35)'; c.fill();
      if (t.s === 2) { c.strokeStyle = '#5a3a1c'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + 12, y + 10); c.lineTo(x + 26, y + 26); c.lineTo(x + 20, y + 40); c.moveTo(x + 26, y + 26); c.lineTo(x + 42, y + 30); if (t.ct < 0.6) { c.moveTo(x + 26, y + 26); c.lineTo(x + 34, y + 10); c.moveTo(x + 20, y + 40); c.lineTo(x + 40, y + 46); } c.stroke(); }
      if (t.grow > 0) { c.restore(); c.globalAlpha = 1; }
    }
    // الحيطان والأبواب
    for (let k = Math.max(0, this.room - 1); k <= this.room + 1; k++) {
      const y = this.wallY(k); if (y - cy > H || y - cy < -RP_WALL - 10) continue; const g = this['gate' + k]; if (g == null) continue;
      const gx = RP_X + g * RP_TS, gw = 3 * RP_TS, op = k < this.room ? 1 : k === this.room ? this.gate : 0;
      for (let x = RP_X - 40; x < RP_X + RP_C * RP_TS + 40; x += 46) { if (x + 46 > gx && x < gx + gw) continue; const w = Math.min(46, gx > x ? gx - x : RP_X + RP_C * RP_TS + 40 - x); for (let r = 0; r < 2; r++) { rrect(c, x + (r ? 23 : 0) - (r ? 23 : 0), y + r * 20, w - 3, 18, 4); c.fillStyle = r ? '#8d8f9c' : '#a3a5b3'; c.fill(); } }
      const dw = (gw / 2) * (1 - op);
      rrect(c, gx, y, dw, RP_WALL, 4); c.fillStyle = '#a0612b'; c.fill(); rrect(c, gx + gw - dw, y, dw, RP_WALL, 4); c.fillStyle = '#a0612b'; c.fill();
      if (op < 1) { c.fillStyle = '#ffd23f'; circle(c, gx + dw - 8, y + RP_WALL / 2, 4, '#ffd23f'); circle(c, gx + gw - dw + 8, y + RP_WALL / 2, 4, '#ffd23f'); }
      if (k === this.room && this.ph !== 'open') emo(c, '🔒', gx + gw / 2, y + RP_WALL / 2, 26);
      if (k === this.room && this.ph === 'open') emo(c, '⬆️', gx + gw / 2, y - 26 + Math.sin(this.t * 8) * 4, 30);
    }
    // الحبال
    for (const a of this.bs) { const b = a.mate; if (!b || a !== this.bs.find((q) => q.pair === a.pair) || (!a.alive && !b.alive)) continue; if (!a.alive || !b.alive) continue;
      const d = Math.hypot(b.x - a.x, b.y - a.y), sag = Math.max(0, this.L - d) * 0.6 + 4, mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2 + sag;
      c.lineCap = 'round'; c.strokeStyle = '#5a3a1c'; c.lineWidth = 7; c.beginPath(); c.moveTo(a.x, a.y + 4); c.quadraticCurveTo(mx, my + 4, b.x, b.y + 4); c.stroke();
      c.strokeStyle = d >= this.L - 1 ? '#f0c27a' : '#c9915a'; c.lineWidth = 3.5; c.setLineDash([6, 5]); c.beginPath(); c.moveTo(a.x, a.y + 3); c.quadraticCurveTo(mx, my + 3, b.x, b.y + 3); c.stroke(); c.setLineDash([]); c.lineCap = 'butt'; }
    drawBodies(c, this.bs.filter((b) => b.alive), { over: (b) => { const t = this.tileAt(b.x, b.y); if (t && t.s === 2) emo(c, '😰', b.x + 18, b.y - 38, 18); } });
    c.restore();
    const hc = hudC(c);
    panel(hc, 20, 10, 150, 44, 22, 'rgba(6,18,52,.8)'); txt(hc, '🚪 ' + TR('غرفة ') + (this.room + 1), 95, 32, 18, '#fff', 'center', null);
    const np = Math.ceil(this.n / 2), pl = new Set(this.bs.filter((b) => b.alive).map((b) => b.pair)).size;
    if (this.ph === 'crack') { panel(hc, 300, 10, 360, 44, 22, 'rgba(255,77,109,.9)'); txt(hc, '⚠️ ' + TR('الأرض عم تتكسّر!'), 480, 32, 19, '#fff', 'center', null); }
    else if (this.ph === 'open') { panel(hc, 300, 10, 360, 44, 22, 'rgba(34,197,94,.92)'); txt(hc, '🚪 ' + TR('الباب انفتح! اركضوا لفوق'), 480, 32, 19, '#fff', 'center', null); }
    else { panel(hc, 300, 10, 360, 44, 22, 'rgba(6,18,52,.8)'); txt(hc, '🪢 ' + (np > 1 ? TR('باقي فرق: ') + pl : TR('جاهزين؟')), 480, 32, 19, '#fff', 'center', null); }
  },
};

// ============ سيارة كرتونية (للعبتين الجداد) ============
function drawCar5(c, b, o = {}) {
  const ang = o.ang != null ? o.ang : Math.atan2(b.fy || 0, b.fx || 1), col = b.p.color, dk = shade(col, -0.35), lt = shade(col, 0.35);
  c.save(); c.translate(b.x, b.y); if (o.alpha != null) c.globalAlpha = o.alpha;
  c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(2, 9, 34, 20, 0, 0, TAU); c.fill();
  c.rotate(ang);
  // عجلات
  for (const [x, y] of [[-19, -21], [13, -21], [-19, 21], [13, 21]]) { rrect(c, x - 9, y - 6, 18, 12, 5); c.fillStyle = '#26262e'; c.fill(); rrect(c, x - 4, y - 3, 8, 6, 2); c.fillStyle = '#9aa0b0'; c.fill(); }
  // الهيكل: طبقة غامقة للعمق، وفوقها اللون
  c.beginPath(); c.moveTo(-30, -15); c.lineTo(20, -16); c.quadraticCurveTo(34, -14, 35, 0); c.quadraticCurveTo(34, 14, 20, 16); c.lineTo(-30, 15); c.quadraticCurveTo(-35, 0, -30, -15); c.closePath(); c.fillStyle = dk; c.fill();
  c.beginPath(); c.moveTo(-28, -13); c.lineTo(19, -14); c.quadraticCurveTo(31, -12, 32, -1); c.quadraticCurveTo(31, 10, 19, 12); c.lineTo(-28, 11); c.quadraticCurveTo(-32, -1, -28, -13); c.closePath(); c.fillStyle = col; c.fill();
  // خط سباق + لمعة
  c.fillStyle = 'rgba(255,255,255,.85)'; c.fillRect(4, -3.5, 26, 5);
  c.fillStyle = 'rgba(255,255,255,.3)'; rrect(c, -24, -11, 40, 5, 3); c.fill();
  // جناح خلفي + أضواء
  rrect(c, -38, -17, 8, 34, 3); c.fillStyle = '#2b2b36'; c.fill(); rrect(c, -36, -15, 4, 30, 2); c.fillStyle = lt; c.fill();
  circle(c, 30, -9, 3.5, '#fffbd0'); circle(c, 30, 7, 3.5, '#fffbd0');
  // المقصورة
  rrect(c, -20, -11, 22, 20, 7); c.fillStyle = shade(col, -0.55); c.fill(); // المقعد
  c.fillStyle = 'rgba(190,230,255,.9)'; c.beginPath(); c.ellipse(9, -1, 4, 10, 0, 0, TAU); c.fill();
  c.restore();
  // الشخصية قاعدة جوّا (راس وكتاف) فوق المقصورة
  const hx = b.x + Math.cos(ang) * -6, hy = b.y + Math.sin(ang) * -6;
  // نقصّ الرجلين: بيبان بس النص الفوقاني كأنه قاعد بالمقعد، وقدّامه حافة المقصورة
  const r = 18, cy2 = hy - 12, cut = cy2 + r * 0.62;
  blob(c, hx, cy2 - 2, r, col, { noShadow: true, ring: false, noTeam: true, part: 'upper', lx: Math.cos(ang), dead: o.dead, still: true, alpha: o.alpha, pose: o.dead ? null : 'drive', front: (q, P) => amWheel(q, P, performance.now() / 1000) });
  if (o.alpha != null) c.globalAlpha = o.alpha;
  c.strokeStyle = dk; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.ellipse(hx, cut - 2, r * 0.95, 4, 0, 0.15, Math.PI - 0.15); c.stroke(); c.lineCap = 'butt';
  // المقود قدّامه (بيلف مع السيارة)
  c.save(); c.translate(b.x, b.y); c.rotate(ang); c.strokeStyle = '#26262e'; c.lineWidth = 3; c.beginPath(); c.ellipse(9, -1, 3, 7, 0, 0, TAU); c.stroke(); c.restore();
  c.globalAlpha = 1;
  if (o.name !== false) txt(c, b.p.name, b.x, b.y - 42, 13, '#fff');
}

// ============ صفّ السيارة (متل الكراسي الموسيقية) ============
const Park = {
  id: 'park', controls: 'stick', label: TR('تيربو 🔥'),
  desc: TR('كلكم عم تسوقوا بالباركنج والموسيقى شغّالة. لما توقف الموسيقى، بتختفي مواقف وبيضل أقل من عدد السيارات! صفّ سيارتك بأي موقف فاضي بسرعة. اللي ما بيلاقي موقف بيطلع، وآخر واحد بيربح.'),
  hint: TR('لفّ بالسيارة مع الموسيقى. لما توقف، ادخل بأي موقف فاضي 🅿️'),
  init(ps) {
    this.ps = ps; this.n = ps.length; this.t = 0; this.endAt = null; this.rounds = 0;
    this.A = { x: 36, y: 74, w: 888, h: 446 }; this.isl = { x: 330, y: 262, w: 300, h: 70 };
    this.obs = [{ t: 'r', x: this.isl.x, y: this.isl.y, w: this.isl.w, h: this.isl.h, k: 1 }];
    this.bs = spawnRing(ps, 480, 297, 300, 120, 22); this.bs.forEach((b) => { b.fx = 1; b.fy = 0; });
    dropLayer('park'); this.newRound();
  },
  slots(m) { // مواقف موزّعة عشوائياً بالماب، كل واحد باتجاه
    const out = [], A = this.A, I = this.isl;
    for (let k = 0; k < m; k++) {
      for (let tr = 0; tr < 200; tr++) {
        const hz = Math.random() < 0.5, w = hz ? 98 : 74, h = hz ? 74 : 98, x = A.x + 16 + w / 2 + Math.random() * (A.w - w - 32), y = A.y + 16 + h / 2 + Math.random() * (A.h - h - 32);
        if (x + w / 2 > I.x - 30 && x - w / 2 < I.x + I.w + 30 && y + h / 2 > I.y - 30 && y - h / 2 < I.y + I.h + 30) continue;
        if (out.some((o) => Math.abs(o.x - x) < (o.w + w) / 2 + 34 && Math.abs(o.y - y) < (o.h + h) / 2 + 34)) continue;
        if (this.bs && this.bs.some((q) => q.alive && Math.abs(q.x - x) < w / 2 + 30 && Math.abs(q.y - y) < h / 2 + 30)) continue;
        out.push({ x, y, w, h, hz, side: hz ? (x < 480 ? 1 : -1) * (Math.random() < 0.8 ? 1 : -1) : (y < 297 ? 1 : -1) * (Math.random() < 0.8 ? 1 : -1), open: false, gone: false, b: null }); break;
      }
    }
    return out;
  },
  newRound() {
    const al = this.bs.filter((b) => b.alive); this.rounds++;
    this.sl = this.slots(al.length + 2); this.ph = 'music'; this.pt = 0; this.dur = rand(6, 10);
    al.forEach((b) => { b.parked = null; b.mass = 1; });
    musicStart();
  },
  inSlot(b, s) { return Math.abs(b.x - s.x) < s.w / 2 - 6 && Math.abs(b.y - s.y) < s.h / 2 - 8; },
  update(dt) {
    this.t += dt; this.pt += dt;
    const al = this.bs.filter((b) => b.alive);
    if (this.ph === 'music') {
      // وقت الموسيقى، المواقف مسكّرة بأقماع: اللي بيفوت عليها بيترجع
      stepBodies(this, dt, { acc: 820, fr: 0.1, dash: 480, A: this.A, wallK: 0.5, obs: this.obs.concat(this.sl.map((s) => ({ t: 'r', x: s.x - s.w / 2, y: s.y - s.h / 2, w: s.w, h: s.h, k: 0.6 }))) });
      if (this.pt > this.dur) {
        this.ph = 'park'; this.pt = 0; musicStop(); sfx('go'); shake(4);
        const keep = Math.max(1, al.length - 1), idx = shuffle(this.sl.map((_, i) => i));
        idx.forEach((i, k) => { if (k < keep) this.sl[i].open = true; else { this.sl[i].gone = true; puff(this.sl[i].x, this.sl[i].y, 40, 0.6); } });
        al.forEach((b) => vibe(b.p, [80, 40, 80]));
      }
    } else if (this.ph === 'park') {
      stepBodies(this, dt, { acc: 820, fr: 0.1, dash: 480, A: this.A, wallK: 0.5, obs: this.obs });
      for (const s of this.sl) {
        if (!s.open) continue;
        if (s.b) { const b = s.b; b.x = lerp(b.x, s.x, Math.min(1, dt * 8)); b.y = lerp(b.y, s.y, Math.min(1, dt * 8)); b.vx = b.vy = 0; if (s.hz) { b.fx = -s.side; b.fy = 0; } else { b.fx = 0; b.fy = -s.side; } continue; }
        const b = al.find((q) => !q.parked && this.inSlot(q, s));
        if (b) { s.b = b; b.parked = s; b.mass = 30; sfx('coin'); burst(s.x, s.y, b.p.color, 12, 160, 0.5, 5); vibe(b.p, 120); }
      }
      const free = this.sl.filter((s) => s.open && !s.b).length;
      if (free === 0 || this.pt > 9) {
        for (const b of al) if (!b.parked) knock(this, b, TR('ما لقيت موقف! 🅿️'));
        this.ph = 'end'; this.pt = 0;
      }
    } else if (this.pt > 1.6) {
      const left = this.bs.filter((b) => b.alive).length;
      if ((this.n > 1 ? left <= 1 : this.rounds >= 3) || this.t > 150) { this.over = true; musicStop(); this.ranking = elimRank(this); } else this.newRound();
    }
  },
  bot(p) {
    const b = bodyOf(this, p); if (!b || !b.alive || b.parked) return; p.in.a = 0; const ai = p.ai;
    if (this.ph === 'music') { const a = Math.atan2((b.y - 297) / 0.6, b.x - 480) + 0.5; steer(p, 480 + Math.cos(a) * 300, 297 + Math.sin(a) * 120, b.x, b.y, 0.1); ai.re = rand(0.1, 0.6); return; }
    if (this.ph === 'park') {
      if ((ai.re -= 1 / 60) > 0) return;
      const fr = this.sl.filter((s) => s.open && !s.b); if (!fr.length) return;
      const s = fr.reduce((m, q) => (Math.hypot(q.x - b.x, q.y - b.y) < Math.hypot(m.x - b.x, m.y - b.y) ? q : m));
      steer(p, s.x, s.y, b.x, b.y, 0.04); if (Math.hypot(s.x - b.x, s.y - b.y) > 220 && b.cd <= 0 && Math.random() < 0.03) p.in.a = 1;
    }
  },
  draw(c) {
    const A = this.A, I = this.isl;
    drawLayer(c, 'park', (b) => {
      llGround(b, 'forest', 23, 0, 0, W, H);
      rrect(b, A.x - 8, A.y - 8, A.w + 16, A.h + 16, 26); b.fillStyle = '#f4ead2'; b.fill();
      rrect(b, A.x, A.y, A.w, A.h, 20); b.fillStyle = '#545a68'; b.fill();
      flNoINK(() => { const R = llRng(23); flClip(b, A, 20); flBlotches(b, A, ['rgba(70,75,88,1)', 'rgba(100,106,120,1)'], 20, R, 50, 140, 0.5); flSpeckle(b, A, ['rgba(255,255,255,.18)', 'rgba(0,0,0,.25)'], 2200, R, 1.8); flCracks(b, A, 14, R, 'rgba(20,22,30,.45)');
        for (let i = 0; i < 6; i++) { const x = A.x + 40 + R() * (A.w - 80), y = A.y + 40 + R() * (A.h - 80); b.fillStyle = 'rgba(15,15,25,.3)'; b.beginPath(); b.ellipse(x, y, 18 + R() * 16, 9 + R() * 8, R(), 0, TAU); b.fill(); }
        circle(b, A.x + 120, A.y + A.h / 2, 20, '#3d424f'); circle(b, A.x + 120, A.y + A.h / 2, 16, '#686e7d'); b.strokeStyle = '#3d424f'; b.lineWidth = 2; for (let k = -2; k <= 2; k++) { b.beginPath(); b.moveTo(A.x + 106, A.y + A.h / 2 + k * 5); b.lineTo(A.x + 134, A.y + A.h / 2 + k * 5); b.stroke(); }
        b.fillStyle = 'rgba(255,255,255,.5)'; for (const [x, y, d] of [[A.x + A.w - 130, A.y + A.h / 2, 1], [A.x + A.w / 2, A.y + 120, -1]]) { b.save(); b.translate(x, y); b.rotate(d > 0 ? Math.PI / 2 : 0); b.fillRect(-5, -6, 10, 26); b.beginPath(); b.moveTo(-14, -6); b.lineTo(14, -6); b.lineTo(0, -24); b.closePath(); b.fill(); b.restore(); }
        b.restore(); flInnerShadow(b, A, 20, 28, 0.4); });
      b.setLineDash([22, 16]); b.strokeStyle = 'rgba(255,255,255,.45)'; b.lineWidth = 4; rrect(b, I.x - 70, I.y - 62, I.w + 140, I.h + 124, 40); b.stroke(); b.setLineDash([]);
      rrect(b, I.x - 6, I.y - 4, I.w + 12, I.h + 12, 34); b.fillStyle = '#c9ccd4'; b.fill(); rrect(b, I.x - 6, I.y - 6, I.w + 12, I.h + 10, 34); b.fillStyle = '#e6e8ee'; b.fill();
      rrect(b, I.x, I.y, I.w, I.h, 30); b.fillStyle = '#7cc95a'; b.fill(); flNoINK(() => flTufts(b, { x: I.x + 10, y: I.y + 8, w: I.w - 20, h: I.h - 14 }, 16, llRng(3)));
      llProp(b, 'Bush_Yellow_Green_01', I.x + 60, I.y + 58, 0.4); llProp(b, 'Tree_Green_01', I.x + I.w / 2, I.y + 60, 0.38); llProp(b, 'Bush_Yellow_Green_03', I.x + I.w - 60, I.y + 58, 0.4);
    });
    const blink = ((this.t * 8) | 0) % 2;
    for (const s of this.sl) {
      if (s.gone) continue;
      const x = s.x - s.w / 2, y = s.y - s.h / 2, col = s.b ? s.b.p.color : s.open ? (blink ? '#ffd23f' : '#ffffff') : 'rgba(255,255,255,.75)';
      c.lineWidth = 4; c.strokeStyle = col; c.beginPath();
      if (s.hz) { const ox = s.side > 0 ? x + s.w : x; const bx = s.side > 0 ? x : x + s.w; c.moveTo(ox, y); c.lineTo(bx, y); c.lineTo(bx, y + s.h); c.lineTo(ox, y + s.h); }
      else { const oy = s.side > 0 ? y + s.h : y; const by = s.side > 0 ? y : y + s.h; c.moveTo(x, oy); c.lineTo(x, by); c.lineTo(x + s.w, by); c.lineTo(x + s.w, oy); }
      c.stroke();
      if (s.b) { c.globalAlpha = 0.25; c.fillStyle = s.b.p.color; c.fillRect(x, y, s.w, s.h); c.globalAlpha = 1; }
      else txt(c, '🅿️', s.x, s.y, 26, '#fff', 'center', null);
      if (!s.open) for (const dd of [-20, 0, 20]) { const cx = s.hz ? s.x + s.side * 34 : s.x + dd, cy = s.hz ? s.y + dd : s.y + s.side * 34; c.fillStyle = '#ff8a2a'; c.beginPath(); c.moveTo(cx - 9, cy + 10); c.lineTo(cx + 9, cy + 10); c.lineTo(cx, cy - 14); c.closePath(); c.fill(); c.fillStyle = '#fff'; c.fillRect(cx - 5, cy - 2, 10, 3); }
    }
    for (const b of [...this.bs].sort((q, w) => q.y - w.y)) { if (!b.alive) continue; drawCar5(c, b); if (b.parked) emo(c, '✅', b.x + 22, b.y - 22, 18); }
    const hc = hudC(c);
    if (this.ph === 'music') { panel(hc, 300, 8, 360, 46, 23, 'rgba(6,18,52,.8)'); txt(hc, '🎵 ' + TR('لفّوا مع الموسيقى…'), 480, 31, 19, '#fff', 'center', null); }
    else if (this.ph === 'park') { panel(hc, 300, 8, 360, 46, 23, 'rgba(255,77,109,.92)'); txt(hc, '🅿️ ' + TR('صفّوا بسرعة! ') + Math.max(0, Math.ceil(9 - this.pt)), 480, 31, 20, '#fff', 'center', null); }
    else txt(hc, aliveText(this.bs.filter((b) => b.alive).length), 480, 32, 20, '#fff');
  },
};

// ============ سباق الدفش على الطريق السريع ============
const Highway = {
  id: 'highway', controls: 'stick', label: TR('ضربة 💥'),
  desc: TR('كلكم عم تسوقوا بسرعة على طريق سريع بيتعرّج وبيضيق مع الوقت، وفي حجار بنص الطريق! الحجر متل الحيط: إذا خبطت فيه بتوقف سيارتك، ارجع لورا بزر «رجوع» ولفّ من جنبه. ادفش غيرك ليطلع عن الطريق. إذا طلعت عن الطريق أو تأخّرت وطلعت من تحت الشاشة بتخسر. آخر سيارة بتربح.'),
  hint: TR('سوق لقدّام وضل عالطريق. إذا علقت بحجر ارجع لورا ولفّ من جنبه 🔙'),
  ui() { return { layout: 'stick', label: TR('ضربة 💥'), label2: TR('رجوع 🔙') }; },
  init(ps) {
    this.ps = ps; this.n = ps.length; this.t = 0; this.endAt = null; this.scroll = 0; this.rocks = []; this.rt = 2.5;
    const n = ps.length; this.bs = ps.map((p, i) => { const b = mkBody(p, 480 - ((n - 1) * 52) / 2 + i * 52, 360 + (i % 2) * 44, 21); b.fx = 0; b.fy = -1; b.offT = 0; return b; });
  },
  width(t) { return Math.max(230, 560 - Math.max(0, t - 4) * 6); },
  speed() { return 170 + this.t * 2.5; },
  center(y) { const z = y - this.scroll, k = Math.min(1, this.t / 10); return 480 + Math.sin(z * 0.0045) * 150 * k + Math.sin(z * 0.011 + 1.3) * 40 * k; },
  crash(b, title) { shake(6); burst(b.x, b.y, ['#ffd23f', '#fff', '#888'], 18, 260, 0.5, 6); knock(this, b, title); },
  update(dt) {
    this.t += dt; const sp = this.speed(); this.scroll += sp * dt;
    const w = this.width(this.t);
    // حجار بنص الطريق
    this.rt -= dt;
    if (this.rt <= 0 && this.t > 4) { this.rt = Math.max(0.8, 1.8 - this.t * 0.02); const cx = this.center(-40); this.rocks.push({ t: 'c', x: cx + rand(-0.38, 0.38) * w, y: -40, r: rand(18, 26), k: (Math.random() * 5) | 0 }); }
    for (const r of this.rocks) r.y += sp * dt;
    this.rocks = this.rocks.filter((r) => r.y < H + 60);
    // الطريق بيسحبك لورا إذا ما سقت لقدّام
    const drift = sp * 0.45;
    for (const b of this.bs) if (b.alive) b.y += drift * dt;
    // زر الرجوع: السيارة بترجع لورا (لتحت) وبتقدر تلف
    for (const b of this.bs) if (b.alive && b.p.in.b) { b.vy += 700 * dt; b.vx += clamp(b.p.in.x || 0, -1, 1) * 500 * dt; b.vy = Math.min(b.vy, 260); }
    stepBodies(this, dt, { acc: 980, fr: 0.08, dash: 560, A: { x: -200, y: 74, w: 1360, h: 4000 }, wallK: 0.3, onHit: () => { if (Math.random() < 0.3) sfx('honk'); } });
    for (const b of this.bs) {
      if (!b.alive) continue; b.fy = b.p.in.b ? 1 : -1 + (b.fy + 1) * 0.5;
      // الحجر حيط: بيوقّف السيارة وبيدفشها لورا معه
      for (const r of this.rocks) { const dx = b.x - r.x, dy = b.y - r.y, d = Math.hypot(dx, dy) || 1, m = r.r + b.r - 4; if (d < m) { const nx = dx / d, ny = dy / d; b.x = r.x + nx * m; b.y = r.y + ny * m; const vn = b.vx * nx + b.vy * ny; if (vn < 0) { b.vx -= vn * nx * 1.2; b.vy -= vn * ny * 1.2; } b.vx *= 0.5; if (!b.bumpT || this.t - b.bumpT > 0.6) { b.bumpT = this.t; sfx('hit'); shake(3); vibe(b.p, [60]); popEmo(b.x, b.y - 40, '💥'); } } }
      if (b.y > H - 8) { this.crash(b, TR('تأخّرت وطلعت من الشاشة! 🐢')); continue; }
      const out = Math.abs(b.x - this.center(b.y)) > w / 2 - 6;
      b.offT = out ? b.offT + dt : 0;
      if (b.offT > 0.2) this.crash(b, TR('طلعت عن الطريق! 🚧'));
    }
    const left = this.bs.filter((b) => b.alive).length;
    if ((this.n > 1 ? left <= 1 : left === 0 || this.t > 45) || this.t > 100) if (endSoon(this)) { this.over = true; this.ranking = elimRank(this); }
  },
  bot(p) {
    const b = bodyOf(this, p); if (!b || !b.alive) return; p.in.a = 0; const ai = p.ai, w = this.width(this.t);
    let tx = this.center(b.y - 90), ty = Math.min(b.y - 80, 300);
    // تفادى الحجار اللي قدّامه
    const rk = this.rocks.find((r) => r.y < b.y + 10 && r.y > b.y - 170 && Math.abs(r.x - b.x) < r.r + 34);
    p.in.b = 0; if (b.bumpT && this.t - b.bumpT < 0.5) { p.in.b = 1; p.in.x = b.x < (rk ? rk.x : b.x) ? -1 : 1; return; }
    if (rk) { const side = b.x < rk.x ? -1 : 1, nx = rk.x + side * (rk.r + 46); tx = Math.abs(nx - this.center(b.y)) < w / 2 - 30 ? nx : rk.x - side * (rk.r + 46); steer(p, tx, b.y - 60, b.x, b.y, 0.04); return; }
    if (Math.abs(b.x - this.center(b.y)) > w * 0.3 || b.y > 400) { steer(p, tx, ty, b.x, b.y, 0.05); return; }
    ai.t = (ai.t || 0) - 1 / 60; if (ai.t <= 0 || !ai.tg || !ai.tg.alive) { const o2 = this.bs.filter((q) => q.alive && q !== b); ai.tg = o2.length ? pick(o2) : null; ai.t = rand(1.2, 2.5); }
    if (ai.tg && Math.abs(ai.tg.y - b.y) < 120) { steer(p, ai.tg.x, ai.tg.y - 20, b.x, b.y, 0.15); if (Math.hypot(ai.tg.x - b.x, ai.tg.y - b.y) < 100 && b.cd <= 0 && Math.random() < 0.04) p.in.a = 1; } else steer(p, tx, ty, b.x, b.y, 0.1);
  },
  draw(c) {
    const w = this.width(this.t), o = INK_ON; INK_ON = false;
    c.fillStyle = '#6cb34a'; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 26; i++) { const y = ((i * 97 + this.scroll) % (H + 120)) - 60, x = (i * 211) % W; llProp(c, i % 3 ? 'Bush_Yellow_Green_0' + (1 + (i % 4)) : 'Tree_Green_0' + (1 + (i % 3)), x, y, i % 3 ? 0.36 : 0.4); }
    const pts = []; for (let y = -20; y <= H + 20; y += 20) pts.push([this.center(y), y]);
    const edge = (s, off) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x + s * (w / 2 + off), y) : c.moveTo(x + s * (w / 2 + off), y))); };
    c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x - w / 2 - 14, y) : c.moveTo(x - w / 2 - 14, y))); for (let i = pts.length - 1; i >= 0; i--) c.lineTo(pts[i][0] + w / 2 + 14, pts[i][1]); c.closePath(); c.fillStyle = '#e04f4f'; c.fill();
    c.save(); c.clip(); for (let y = -40 + (this.scroll % 40); y < H + 40; y += 40) { c.fillStyle = '#ffffff'; c.fillRect(0, y, W, 20); } c.restore();
    c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x - w / 2, y) : c.moveTo(x - w / 2, y))); for (let i = pts.length - 1; i >= 0; i--) c.lineTo(pts[i][0] + w / 2, pts[i][1]); c.closePath(); c.fillStyle = '#4b5060'; c.fill();
    c.lineWidth = 3; c.strokeStyle = '#2a2b3a'; edge(-1, 14); c.stroke(); edge(1, 14); c.stroke();
    c.setLineDash([34, 30]); c.lineDashOffset = -this.scroll; c.lineWidth = 5; c.strokeStyle = 'rgba(255,255,255,.75)';
    for (const f of [-1 / 6, 1 / 6]) { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x + f * w * 1.2, y) : c.moveTo(x + f * w * 1.2, y))); c.stroke(); }
    c.setLineDash([]); c.lineDashOffset = 0;
    // خط الخطر تحت
    const dg = c.createLinearGradient(0, H - 60, 0, H); dg.addColorStop(0, 'rgba(255,40,60,0)'); dg.addColorStop(1, 'rgba(255,40,60,.35)'); c.fillStyle = dg; c.fillRect(0, H - 60, W, 60);
    INK_ON = o;
    drawRocks(c, this.rocks);
    for (const b of [...this.bs].sort((q, z) => q.y - z.y)) {
      if (!b.alive) continue;
      if (b.dash > 0) { c.globalAlpha = 0.5; emo(c, '💨', b.x, b.y + 36, 26); c.globalAlpha = 1; }
      drawCar5(c, b, { ang: Math.atan2(b.fy || -1, b.fx || 0) });
      if (b.offT > 0 || b.y > H - 70) emo(c, '⚠️', b.x, b.y - 56, 20);
    }
    txt(hudC(c), aliveText(this.bs.filter((b) => b.alive).length), 480, 32, 20, '#fff');
  },
};

// ============ معركة الأسهم ============
const Arrows = {
  id: 'arrows', controls: 'stick', label: TR('ارمِ 🏹'),
  desc: TR('كل واحد معه قوس! تحرّك بالحلبة وارمِ أسهم على الباقيين. كل واحد عنده قلبين: السهم التاني بيطلّعك. تخبّى ورا الصخور، وآخر واحد بيضل بيربح.'),
  hint: TR('السهم بيطلع لوين ما إنت متّجه. اضغط الزر لترمي، وتحرّك كتير لا تكون هدف سهل!'),
  init(ps) {
    this.ps = ps; this.n = ps.length; this.t = 0; this.endAt = null; this.ar = [];
    this.A = { x: 40, y: 72, w: 880, h: 446 }; dropLayer('arrows');
    const R = llRng((Math.random() * 1e6) | 0); this.obs = [];
    const spots = [[480, 295], [250, 190], [710, 190], [250, 400], [710, 400], [480, 140], [480, 450], [130, 295], [830, 295]];
    for (const [x, y] of spots) if (R() < 0.8 || (x === 480 && y === 295)) this.obs.push({ t: 'c', x: x + (R() - 0.5) * 50, y: y + (R() - 0.5) * 30, r: 24 + R() * 12 });
    this.bs = spawnFree(ps, this.obs, this.A, 20); this.bs.forEach((b) => { b.lives = 2; b.inv = 1.5; b.cd = 0.8; b.aim = Math.atan2(295 - b.y, 480 - b.x); });
  },
  shoot(b) {
    const a = b.aim, sp = 560; b.cd = 0.75; sfx('whoosh');
    this.ar.push({ x: b.x + Math.cos(a) * (b.r + 8), y: b.y + Math.sin(a) * (b.r + 8), vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, a, o: b, life: 1.6 });
  },
  update(dt) {
    this.t += dt;
    for (const b of this.bs) { b.inv -= dt; if (b.alive && (Math.abs(b.p.in.x || 0) + Math.abs(b.p.in.y || 0)) > 0.2) b.aim = Math.atan2(b.p.in.y, b.p.in.x); }
    stepBodies(this, dt, { acc: 760, fr: 0.1, A: this.A, obs: this.obs });
    for (const b of this.bs) { if (!b.alive) continue; b.cd -= 0; if (b.p.in.a && !b.lastA2 && b.cd <= 0) this.shoot(b); b.lastA2 = b.p.in.a; }
    for (const r of this.ar) {
      r.x += r.vx * dt; r.y += r.vy * dt; r.life -= dt;
      if (r.x < this.A.x || r.x > this.A.x + this.A.w || r.y < this.A.y || r.y > this.A.y + this.A.h) { r.life = Math.min(r.life, 0); r.stuck = 0.8; continue; }
      if (this.obs.some((o) => Math.hypot(o.x - r.x, o.y - r.y) < o.r)) { r.life = 0; puff(r.x, r.y, 14, 0.3); sfx('poke'); continue; }
      for (const b of this.bs) {
        if (!b.alive || b === r.o || b.inv > 0 || Math.hypot(b.x - r.x, b.y - r.y) > b.r + 4) continue;
        r.life = 0; b.lives--; b.inv = 1.2; b.vx += r.vx * 0.5; b.vy += r.vy * 0.5; shake(5); vibe(b.p, 220);
        burst(b.x, b.y, ['#ff4d6d', '#fff'], 14, 240, 0.5, 5); popEmo(b.x, b.y - 30, '💔');
        if (r.o.alive) popEmo(r.o.x, r.o.y - 34, '🎯');
        if (b.lives <= 0) { r.o.kills = (r.o.kills || 0) + 1; knock(this, b, TR('انصبت بسهمين! 🏹')); } else sfx('boom');
        break;
      }
    }
    this.ar = this.ar.filter((r) => r.life > 0);
    const left = this.bs.filter((b) => b.alive).length;
    if ((this.n > 1 ? left <= 1 : left === 0 || this.t > 40) || this.t > 80) if (endSoon(this)) { this.bs.forEach((b) => (b.bonus = b.lives + (b.kills || 0))); this.over = true; this.ranking = elimRank(this); }
  },
  bot(p) {
    const b = bodyOf(this, p); if (!b || !b.alive) return; p.in.a = 0; const ai = p.ai;
    ai.t = (ai.t || 0) - 1 / 60;
    if (ai.t <= 0 || !ai.tg || !ai.tg.alive) { const o2 = this.bs.filter((q) => q.alive && q !== b); ai.tg = o2.length ? o2.reduce((m, q) => (Math.hypot(q.x - b.x, q.y - b.y) < Math.hypot(m.x - b.x, m.y - b.y) ? q : m)) : null; ai.t = rand(1, 2.5); ai.side = Math.random() < 0.5 ? 1 : -1; }
    const tg = ai.tg; if (!tg) return;
    const dx = tg.x - b.x, dy = tg.y - b.y, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
    // لفّ حوالين الهدف، وكل شوي وجّه عليه وارمِ
    ai.ph = (ai.ph || 0) + 1 / 60;
    if (ai.ph % 1.4 < 0.35) { p.in.x = Math.cos(a) * 0.4; p.in.y = Math.sin(a) * 0.4; if (Math.abs(((b.aim - a + 9 * Math.PI) % TAU) - Math.PI) < 0.25 && b.cd <= 0 && d < 520) p.in.a = 1; }
    else { const k = d > 260 ? 0.6 : d < 150 ? -0.6 : 0, s = ai.side; p.in.x = Math.cos(a) * k - Math.sin(a) * s * 0.8; p.in.y = Math.sin(a) * k + Math.cos(a) * s * 0.8; const A = this.A; if (b.x < A.x + 60 || b.x > A.x + A.w - 60 || b.y < A.y + 50 || b.y > A.y + A.h - 50) ai.side *= -1; }
  },
  drawArrow(c, x, y, a, len = 34) {
    c.save(); c.translate(x, y); c.rotate(a);
    c.strokeStyle = '#6b3f1d'; c.lineWidth = 4; c.beginPath(); c.moveTo(-len, 0); c.lineTo(0, 0); c.stroke();
    c.fillStyle = '#d9dde6'; c.beginPath(); c.moveTo(8, 0); c.lineTo(-4, -6); c.lineTo(-4, 6); c.closePath(); c.fill();
    c.fillStyle = '#ff4d6d'; c.beginPath(); c.moveTo(-len, 0); c.lineTo(-len - 8, -7); c.lineTo(-len + 6, 0); c.lineTo(-len - 8, 7); c.closePath(); c.fill();
    c.restore();
  },
  draw(c) {
    const A = this.A;
    drawLayer(c, 'arrows', (b) => {
      llGround(b, 'forest', 31, 0, 0, W, H);
      flFrame(b, A, 24, 'wood', 16);
      flNoINK(() => { const R = llRng(31); flClip(b, A, 24);
        b.fillStyle = '#e6c483'; b.fillRect(A.x, A.y, A.w, A.h);
        flBlotches(b, A, ['rgba(214,170,98,1)', 'rgba(240,214,160,1)', 'rgba(200,150,80,1)'], 26, R, 40, 130, 0.5);
        flSpeckle(b, A, ['rgba(150,100,45,.35)', 'rgba(255,255,255,.35)'], 900, R, 2.2);
        // آثار أقدام وحوافر
        for (let i = 0; i < 40; i++) { const x = A.x + R() * A.w, y = A.y + R() * A.h, a = R() * TAU; b.fillStyle = 'rgba(150,100,45,.22)'; b.beginPath(); b.ellipse(x, y, 5, 3, a, 0, TAU); b.fill(); b.beginPath(); b.ellipse(x + Math.cos(a + 1.6) * 9, y + Math.sin(a + 1.6) * 9, 5, 3, a, 0, TAU); b.fill(); }
        // هدف مرسوم بالنص
        for (const [r, c2] of [[118, 'rgba(255,255,255,.35)'], [96, 'rgba(220,60,60,.28)'], [70, 'rgba(255,255,255,.35)'], [44, 'rgba(220,60,60,.3)'], [18, 'rgba(255,215,64,.55)']]) { b.fillStyle = c2; b.beginPath(); b.arc(480, 295, r, 0, TAU); b.fill(); }
        b.restore(); flInnerShadow(b, A, 24, 30, 0.35); flSheen(b, A, 0.1); });
    });
    drawRocks(c, this.obs);
    for (const r of this.ar) this.drawArrow(c, r.x, r.y, r.a);
    for (const b of this.bs) if (b.alive) { // خط التصويب
      c.save(); c.globalAlpha = 0.35; c.setLineDash([8, 8]); c.strokeStyle = b.p.color; c.lineWidth = 3; c.beginPath(); c.moveTo(b.x + Math.cos(b.aim) * 30, b.y + Math.sin(b.aim) * 30); c.lineTo(b.x + Math.cos(b.aim) * 110, b.y + Math.sin(b.aim) * 110); c.stroke(); c.restore();
    }
    drawBodies(c, this.bs.filter((b) => b.alive && !(b.inv > 0 && ((b.inv * 10) | 0) % 2 && this.t > 1.6)), { opt: (b) => { const pull = clamp(1 - b.cd / 0.5, 0, 1); return { pose: { k: 'aim', a: b.aim, pull }, mood: null, front: (q, P) => amBow(q, P, b.aim, pull, b.cd <= 0) }; }, over: (b) => {
      for (let k = 0; k < 2; k++) txt(c, k < b.lives ? '♥' : '♡', b.x - 7 + k * 14, b.y + b.r + 16, 15, '#ff4d6d', 'center', null);
    } });
    txt(hudC(c), aliveText(this.bs.filter((b) => b.alive).length), 480, 32, 20, '#fff');
  },
};

// ============ لوّن الأرض ============
const PT_C = 24, PT_R = 12, PT_S = 36, PT_X = (960 - PT_C * PT_S) / 2, PT_Y = 80;
const Paint = {
  id: 'paint', controls: 'stick', label: TR('سبلاش 🎨'),
  desc: TR('كل واحد معه لون! وين ما بتمشي بتلوّن الأرض بلونك، وفيك تلوّن فوق لون غيرك. الزر بيرمي سطل دهان كبير. بآخر الوقت، اللي لوّن أكتر مساحة بيربح.'),
  hint: TR('امشِ على الأماكن الفاضية ولوّن فوق ألوان غيرك. الزر = سطل دهان 🪣'),
  init(ps) {
    this.ps = ps; this.t = 0; this.D = 70; this.g = new Int8Array(PT_C * PT_R).fill(-1); this.cnt = ps.map(() => 0); this.splats = [];
    this.A = { x: PT_X, y: PT_Y, w: PT_C * PT_S, h: PT_R * PT_S };
    this.bs = spawnRing(ps, 480, PT_Y + (PT_R * PT_S) / 2, 330, 150, 18); this.bs.forEach((b, i) => { b.i = i; b.cd = 1; });
  },
  set(cx, cy, i) { if (cx < 0 || cy < 0 || cx >= PT_C || cy >= PT_R) return; const k = cy * PT_C + cx, o = this.g[k]; if (o === i) return; if (o >= 0) this.cnt[o]--; this.g[k] = i; this.cnt[i]++; },
  update(dt) {
    this.t += dt;
    stepBodies(this, dt, { acc: 900, fr: 0.08, A: this.A });
    for (const b of this.bs) {
      const cx = Math.floor((b.x - PT_X) / PT_S), cy = Math.floor((b.y - PT_Y) / PT_S); this.set(cx, cy, b.i);
      if (b.p.in.a && !b.lastA && b.cd <= 0) {
        b.cd = 3; sfx('poke'); const tx = b.x + (b.fx || 0) * 120, ty = b.y + (b.fy || 0) * 120; this.splats.push({ x: b.x, y: b.y, tx, ty, t: 0, i: b.i, col: b.p.color });
      }
      b.lastA = b.p.in.a;
    }
    for (const s of this.splats) {
      s.t += dt * 2.2;
      if (s.t >= 1 && !s.done) { s.done = true; const cx = Math.floor((s.tx - PT_X) / PT_S), cy = Math.floor((s.ty - PT_Y) / PT_S); for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) if (x * x + y * y <= 5) this.set(cx + x, cy + y, s.i); sfx('boom'); burst(s.tx, s.ty, s.col, 20, 260, 0.5, 6); }
    }
    this.splats = this.splats.filter((s) => s.t < 1.4);
    if (this.t >= this.D) { this.over = true; this.ranking = rankBy(this.ps, (p) => this.cnt[this.ps.indexOf(p)]); }
  },
  bot(p) {
    const b = bodyOf(this, p); if (!b) return; p.in.a = 0; const ai = p.ai;
    if (!ai.tg || Math.hypot(ai.tg.x - b.x, ai.tg.y - b.y) < 20 || (ai.tt = (ai.tt || 0) - 1 / 60) <= 0) {
      let best = null, bs = -1; for (let k = 0; k < 14; k++) { const cx = (Math.random() * PT_C) | 0, cy = (Math.random() * PT_R) | 0, v = this.g[cy * PT_C + cx], d = Math.hypot(PT_X + cx * PT_S - b.x, PT_Y + cy * PT_S - b.y), sc = (v === b.i ? 0 : v < 0 ? 2 : 1.5) - d / 400; if (sc > bs) { bs = sc; best = { x: PT_X + (cx + 0.5) * PT_S, y: PT_Y + (cy + 0.5) * PT_S }; } }
      ai.tg = best; ai.tt = rand(1.5, 3);
    }
    steer(p, ai.tg.x, ai.tg.y, b.x, b.y, 0.12); if (b.cd <= 0 && Math.random() < 0.02) p.in.a = 1;
  },
  draw(c) {
    drawLayer(c, 'paint', (b) => {
      llGround(b, 'forest', 41, 0, 0, W, H);
      rrect(b, PT_X - 10, PT_Y - 10, PT_C * PT_S + 20, PT_R * PT_S + 20, 22); b.fillStyle = '#f4ead2'; b.fill();
    });
    drawLayer(c, 'paint-base', (b) => { flNoINK(() => { const PA = { x: PT_X, y: PT_Y, w: PT_C * PT_S, h: PT_R * PT_S }; flTiles(b, PA, PT_S, '#f7f8fb', '#e9edf4', llRng(2), { grout: '#c9ced9', bevel: 2, rad: 5, vary: 0.03 });
      const R = llRng(8); for (let i = 0; i < 14; i++) { const x = PT_X + R() * PA.w, y = PT_Y + R() * PA.h; b.fillStyle = ['rgba(255,77,109,.08)', 'rgba(59,130,246,.08)', 'rgba(250,204,21,.1)', 'rgba(34,197,94,.08)'][i % 4]; for (let k = 0; k < 5; k++) circle(b, x + (R() - 0.5) * 30, y + (R() - 0.5) * 30, 6 + R() * 10, b.fillStyle); } }); });
    const o = INK_ON; INK_ON = false;
    for (let y = 0; y < PT_R; y++) for (let x = 0; x < PT_C; x++) { const v = this.g[y * PT_C + x]; if (v < 0) continue; const X = PT_X + x * PT_S, Y = PT_Y + y * PT_S, col = this.ps[v].color; rrect(c, X + 1.5, Y + 1.5, PT_S - 3, PT_S - 3, 6); c.fillStyle = shade(col, (x + y) % 2 ? 0.04 : -0.06); c.fill(); rrect(c, X + 4, Y + 4, PT_S - 10, 5, 3); c.fillStyle = 'rgba(255,255,255,.3)'; c.fill(); }
    INK_ON = o;
    c.lineWidth = 4; c.strokeStyle = '#3b2a1a'; c.strokeRect(PT_X, PT_Y, PT_C * PT_S, PT_R * PT_S);
    for (const s of this.splats) { if (s.t >= 1) { c.globalAlpha = Math.max(0, 1 - (s.t - 1) * 2.5); circle(c, s.tx, s.ty, 70 + (s.t - 1) * 60, s.col); c.globalAlpha = 1; continue; } const x = lerp(s.x, s.tx, s.t), y = lerp(s.y, s.ty, s.t) - Math.sin(s.t * Math.PI) * 70; emo(c, '🪣', x, y, 30); }
    drawBodies(c, this.bs, { opt: (b) => (b.cd > 2.55 ? { pose: { k: 'throw', ph: (3 - b.cd) / 0.45 }, face: b.fx || 1 } : null) });
    hudTime(c, this.D - this.t);
    // نسبة كل لون
    const hc = hudC(c), tot = PT_C * PT_R; let x = 60; const order = this.ps.map((p, i) => i).sort((a, b) => this.cnt[b] - this.cnt[a]).slice(0, 4);
    for (const i of order) { const pct = Math.round((this.cnt[i] / tot) * 100); panel(hc, x - 4, 12, 116, 38, 19, 'rgba(6,18,52,.75)'); circle(hc, x + 16, 31, 12, this.ps[i].color); txt(hc, pct + '%', x + 66, 31, 18, '#fff', 'center', null); x += 128; if (x > 400) x = 600; }
  },
};

Object.assign(IMPL, { hide: Hide, rope: Rope, park: Park, highway: Highway, arrows: Arrows, paint: Paint });
