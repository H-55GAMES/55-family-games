// لمّة - ألعاب التوقيت والذكاء والجماعية (الدفعة 2)
'use strict';
const ALL_EMO = [].concat(...EMO_SETS);
function ptsPop(c, x, y, v, col = '#3ee08f') { txt(c, (v > 0 ? '+' : '') + v, x, y, 15, col); }

// ============ العدّاد الرقمي (وقّف على الصفر) ============
const Stop10 = {
  id: 'stop10', controls: 'tap', label: TR('وقّف! ✋'),
  desc: TR('عدّاد رقمي كبير: 3، 2، 1… وبيبلّش يعدّ لتحت من رقم مفاجئ (ثانيتين، 5، 7 أو 10 ثواني). بنص العدّ بتختفي الأرقام! اضغط لما تحس إنه وصل 0.000 بالضبط. الأقرب للصفر بيربح الجولة. 5 جولات.'),
  hint: TR('عدّ براسك واضغط لما يوصل العدّاد للصفر'),
  init(ps) {
    this.ps = ps; this.R = 5; this.r = 0; this.err = {}; this.wins = {}; ps.forEach((p) => { this.err[p.pid] = 0; this.wins[p.pid] = 0; });
    const pool = [2, 3, 5, 7, 10, 4, 6, 8]; this.Ds = []; while (this.Ds.length < this.R) { const d = pool.splice(randi(0, pool.length - 1), 1)[0]; this.Ds.push(d); }
    this.newRound();
  },
  newRound() { this.ph = 'ready'; this.t = 0; this.pr = {}; this.D = this.Ds[this.r]; this.hideAt = this.D * rand(0.35, 0.5); this.best = null; },
  update(dt) {
    this.t += dt;
    if (this.ph === 'ready') { const k = Math.ceil(3 - this.t); if (k !== this.lastK && k > 0) { this.lastK = k; sfx('tick'); } if (this.t >= 3) { this.ph = 'run'; this.t = 0; this.lastK = null; sfx('go'); } }
    else if (this.ph === 'run') {
      if (this.t > this.D + 3 || this.ps.every((p) => this.pr[p.pid] != null || !p.online)) {
        let best = null; for (const p of this.ps) { if (this.pr[p.pid] == null) this.pr[p.pid] = this.D - this.t; const e = Math.abs(this.pr[p.pid]); this.err[p.pid] += Math.min(e, 3); if (!best || e < Math.abs(this.pr[best.pid])) best = p; }
        this.best = best; if (best) this.wins[best.pid]++; this.ph = 'show'; this.t = 0; sfx('ding'); if (best) confetti(10);
      }
    } else if (this.ph === 'show' && this.t > 4.5) { this.r++; if (this.r >= this.R) { this.over = true; this.ranking = rankBy(this.ps, (p) => this.wins[p.pid] * 1000 - this.err[p.pid]); } else this.newRound(); }
  },
  input(p, d) { if (d.tap && this.ph === 'run' && this.pr[p.pid] == null && this.t > 0.2) { this.pr[p.pid] = this.D - this.t; sfx('tap'); vibe(p, [40]); } },
  bot(p) { if (this.ph !== 'run' || this.pr[p.pid] != null) return; const ai = p.ai; if (ai.r !== this.r) { ai.r = this.r; ai.at = this.D + (Math.random() + Math.random() + Math.random() - 1.5) * (0.25 + this.D * 0.08); } if (this.t >= ai.at) this.input(p, { tap: 1 }); },
  fmt(v) { const a = Math.abs(v), s = a.toFixed(3); return (v < -0.0005 ? '-' : '') + (a < 10 ? '0' : '') + s; },
  draw(c) {
    const o = INK_ON; INK_ON = false;
    txt(hudC(c), TR('الجولة ') + (this.r + 1) + TR(' من ') + this.R, 480, 30, 18, 'rgba(255,255,255,.8)', 'center', null);
    // جهاز العدّاد: شاشة LED سودا بإطار معدني
    const X = 250, Y = 70, Wd = 460, Hd = 170;
    c.fillStyle = 'rgba(0,0,0,.35)'; rrect(c, X + 6, Y + 10, Wd, Hd, 26); c.fill();
    const mg = c.createLinearGradient(0, Y, 0, Y + Hd); mg.addColorStop(0, '#d7dde8'); mg.addColorStop(0.5, '#8b95a7'); mg.addColorStop(1, '#4b5263');
    rrect(c, X, Y, Wd, Hd, 26); c.fillStyle = mg; c.fill(); c.lineWidth = 4; c.strokeStyle = '#1e2230'; c.stroke();
    rrect(c, X + 18, Y + 18, Wd - 36, Hd - 36, 16); c.fillStyle = '#0b0f14'; c.fill(); c.lineWidth = 3; c.stroke();
    for (const sx of [X + 12, X + Wd - 12]) for (const sy of [Y + 12, Y + Hd - 12]) circle(c, sx, sy, 4, '#3b4150');
    let shown, col = '#ff3b3b', glow = 'rgba(255,59,59,.55)';
    if (this.ph === 'ready') shown = this.fmt(this.D);
    else if (this.ph === 'run') { const rem = this.D - this.t; shown = this.t < this.hideAt ? this.fmt(Math.max(0, rem)) : (((this.t * 6) | 0) % 2 ? '--.---' : '??.???'); if (this.t >= this.hideAt) { col = '#ffb020'; glow = 'rgba(255,176,32,.5)'; } }
    else { shown = '00.000'; col = '#3ee08f'; glow = 'rgba(62,224,143,.5)'; }
    c.save(); c.font = '92px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.shadowColor = glow; c.shadowBlur = 22; c.fillStyle = col; c.fillText(shown, 480, Y + Hd / 2 + 4); c.restore();
    if (this.ph === 'ready') { const k = Math.ceil(3 - this.t); txt(c, k, 480, 300, 70, '#fff', 'center', 'rgba(0,0,0,.4)'); txt(c, TR('من ') + this.D + TR(' ثواني لتحت'), 480, 350, 22, 'rgba(255,255,255,.85)', 'center', null); }
    else if (this.ph === 'run') {
      // الزر الأحمر الكبير
      const pr = Object.keys(this.pr).length, pul = 1 + Math.sin(this.t * 8) * 0.03;
      c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(480, 334, 78, 24, 0, 0, TAU); c.fill();
      c.fillStyle = '#4b5263'; c.beginPath(); c.ellipse(480, 322, 74, 26, 0, 0, TAU); c.fill(); c.lineWidth = 3; c.strokeStyle = '#1e2230'; c.stroke();
      c.fillStyle = '#b91c1c'; c.beginPath(); c.ellipse(480, 312, 56 * pul, 22 * pul, 0, 0, TAU); c.fill(); c.fillRect(480 - 56 * pul, 296, 112 * pul, 16);
      const bg = c.createRadialGradient(470, 290, 4, 480, 296, 60); bg.addColorStop(0, '#ff8a8a'); bg.addColorStop(1, '#ef4444'); c.fillStyle = bg; c.beginPath(); c.ellipse(480, 296, 56 * pul, 22 * pul, 0, 0, TAU); c.fill(); c.stroke();
      if (this.t >= this.hideAt) txt(c, TR('🤫 كمّل العدّ براسك…'), 480, 372, 20, 'rgba(255,255,255,.85)', 'center', null);
    } else if (this.best) {
      const v = this.pr[this.best.pid]; blob(c, 400, 330, 26, this.best.color, { happy: true, crown: true, noShadow: true });
      txt(c, this.best.name, 520, 312, 26, '#fff', 'center', 'rgba(0,0,0,.4)'); txt(c, (v >= 0 ? '+' : '') + v.toFixed(3) + 's', 520, 346, 22, '#3ee08f', 'center', null);
    }
    INK_ON = o;
    playersRow(c, this, 452, (p, x, y) => {
      const v = this.pr[p.pid]; blob(c, x, y, 18, p.color, { name: p.name, nameSize: 13, bot: p.bot, happy: this.ph === 'show' && this.best === p });
      if (this.ph === 'run' && v != null) txt(c, '✓', x, y + 34, 18, '#3ee08f');
      if (this.ph === 'show' && v != null) { const e = Math.abs(v); txt(c, (v >= 0 ? '' : '-') + e.toFixed(3), x, y + 34, 14, e < 0.1 ? '#3ee08f' : e < 0.5 ? '#ffd23f' : '#ff4d6d', 'center', 'rgba(0,0,0,.5)'); }
      txt(c, '🏆' + this.wins[p.pid], x, y + 56, 12, '#fff', 'center', 'rgba(0,0,0,.5)');
    });
  },
};

// ============ رمي السهام ============
const Darts = {
  id: 'darts', controls: 'tap', label: TR('ارمي! 🎯'),
  desc: TR('كل واحد عنده علامة ملونة بتتحرك فوق اللوح. اضغط لترمي سهمك لما تكون علامتك بالنص! كل واحد عنده 5 سهام، والنص بـ50 نقطة.'),
  hint: TR('اضغط لما علامتك تكون بنص اللوح'),
  init(ps) { this.ps = ps; this.t = 0; this.cx = 480; this.cy = 290; this.st = {}; ps.forEach((p) => (this.st[p.pid] = { n: 0, sc: 0, fx: rand(1.1, 1.7), fy: rand(1.3, 2.1), ph: rand(0, 6), ph2: rand(0, 6), cd: 0, tt: 0 })); this.darts = []; },
  pos(p) { const s = this.st[p.pid], k = 1 + s.n * 0.18, tt = s.tt; return [this.cx + Math.sin(tt * s.fx * k + s.ph) * 190, this.cy + Math.sin(tt * s.fy * k + s.ph2) * 190]; },
  ring(d) { return d < 20 ? 50 : d < 60 ? 25 : d < 120 ? 10 : d < 195 ? 5 : 0; },
  update(dt) {
    this.t += dt; for (const p of this.ps) { const s = this.st[p.pid]; s.cd -= dt; s.tt += dt; }
    if (this.ps.every((p) => this.st[p.pid].n >= 5 || !p.online) || this.t > 50) if (endSoon(this, 1.2)) { this.over = true; this.ranking = rankBy(this.ps, (p) => this.st[p.pid].sc); }
  },
  input(p, d) {
    const s = this.st[p.pid]; if (!d.tap || s.n >= 5 || s.cd > 0) return;
    const [x, y] = this.pos(p), v = this.ring(Math.hypot(x - this.cx, y - this.cy)); s.n++; s.sc += v; s.cd = 0.5;
    this.darts.push({ p, x, y, v, t: this.t }); sfx(v >= 25 ? 'right' : v ? 'hit' : 'wrong'); if (v === 50) { burst(x, y, '#ffd23f', 20, 260, 0.6, 5); vibe(p, [60, 40, 60]); }
  },
  bot(p) { const s = this.st[p.pid]; if (s.n >= 5 || s.cd > 0) return; const [x, y] = this.pos(p), d = Math.hypot(x - this.cx, y - this.cy); const ai = p.ai; ai.w = (ai.w || 0) + 1 / 60; if ((d < 55 && Math.random() < 0.12) || ai.w > 7) { ai.w = 0; this.input(p, { tap: 1 }); } },
  draw(c) {
    const R = [[195, '#1f2937'], [180, '#f5f5f4'], [120, '#dc2626'], [60, '#f5f5f4'], [20, '#16a34a']];
    circle(c, this.cx, this.cy + 8, 200, 'rgba(0,0,0,.35)'); for (const [r, col] of R) circle(c, this.cx, this.cy, r, col);
    c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 2; for (let a = 0; a < 20; a++) { c.beginPath(); c.moveTo(this.cx, this.cy); c.lineTo(this.cx + Math.cos((a / 20) * TAU) * 180, this.cy + Math.sin((a / 20) * TAU) * 180); c.stroke(); }
    for (const dd of this.darts) { circle(c, dd.x, dd.y, 7, dd.p.color); circle(c, dd.x, dd.y, 3, '#111'); if (this.t - dd.t < 1) txt(c, '+' + dd.v, dd.x, dd.y - 18 - (this.t - dd.t) * 20, 16, '#fff'); }
    for (const p of this.ps) { const s = this.st[p.pid]; if (s.n >= 5) continue; const [x, y] = this.pos(p); c.strokeStyle = p.color; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 14, 0, TAU); c.moveTo(x - 22, y); c.lineTo(x + 22, y); c.moveTo(x, y - 22); c.lineTo(x, y + 22); c.stroke(); }
    this.ps.forEach((p, i) => { const s = this.st[p.pid], y = 70 + i * 52, x = i % 2 ? 860 : 860; blob(c, x + 50, y, 14, p.color, { noShadow: true, bot: p.bot }); txt(c, s.sc, x, y, 20, '#fff', 'center'); for (let k = 0; k < 5 - s.n; k++) circle(c, x - 40 - k * 9, y, 3, p.color); });
  },
};

// ============ وقّف المؤشر ============
const Gauge = {
  id: 'gauge', controls: 'tap', label: TR('وقّف! ✋'),
  desc: TR('كل واحد عنده عدّاد بإبرة رايحة جاية. اضغط لتوقّفها بالمنطقة الخضرا بالنص! كل ما تقرّب من النص بتاخد نقاط أكتر، والإبرة بتسرع بعد كل ضغطة. 5 محاولات.'),
  hint: TR('اضغط لما الإبرة تكون بالنص بالأخضر'),
  init(ps) { this.ps = ps; this.t = 0; this.st = {}; ps.forEach((p) => (this.st[p.pid] = { n: 0, sc: 0, sp: rand(1.6, 2.2), ph: rand(0, 6), tt: 0, last: null, lt: -9, cd: 0 })); },
  pos(s) { return (Math.sin(s.tt * s.sp + s.ph) + 1) / 2; },
  update(dt) { this.t += dt; for (const p of this.ps) { const s = this.st[p.pid]; s.cd -= dt; if (s.cd <= 0) s.tt += dt; } if (this.ps.every((p) => this.st[p.pid].n >= 5 || !p.online) || this.t > 45) if (endSoon(this, 1.2)) { this.over = true; this.ranking = rankBy(this.ps, (p) => this.st[p.pid].sc); } },
  input(p, d) { const s = this.st[p.pid]; if (!d.tap || s.n >= 5 || s.cd > 0) return; const v = Math.round(100 * Math.max(0, 1 - Math.abs(this.pos(s) - 0.5) * 2.2)); s.sc += v; s.n++; s.last = v; s.lt = this.t; s.cd = 0.7; s.sp *= 1.22; sfx(v > 85 ? 'right' : v > 50 ? 'coin' : 'wrong'); },
  bot(p) { const s = this.st[p.pid]; if (s.n >= 5 || s.cd > 0) return; const ai = p.ai; ai.w = (ai.w || 0) + 1 / 60; if ((Math.abs(this.pos(s) - 0.5) < 0.07 && Math.random() < 0.25) || ai.w > 6) { ai.w = 0; this.input(p, { tap: 1 }); } },
  draw(c) {
    const n = this.ps.length, cols = n <= 4 ? n : 4, rows = Math.ceil(n / cols), cw = 210, ch = 200;
    this.ps.forEach((p, i) => {
      const s = this.st[p.pid], col = i % cols, row = (i / cols) | 0, x = 480 + (col - (cols - 1) / 2) * cw, y = (rows === 1 ? 280 : 175 + row * ch);
      c.lineWidth = 22; c.strokeStyle = 'rgba(255,255,255,.12)'; c.beginPath(); c.arc(x, y + 30, 80, Math.PI, TAU); c.stroke();
      c.strokeStyle = '#ffd23f'; c.beginPath(); c.arc(x, y + 30, 80, Math.PI * 1.36, Math.PI * 1.64); c.stroke();
      c.strokeStyle = '#3ee08f'; c.beginPath(); c.arc(x, y + 30, 80, Math.PI * 1.45, Math.PI * 1.55); c.stroke();
      const a = Math.PI + this.pos(s) * Math.PI; c.strokeStyle = s.n >= 5 ? 'rgba(255,255,255,.3)' : p.color; c.lineWidth = 6; c.beginPath(); c.moveTo(x, y + 30); c.lineTo(x + Math.cos(a) * 92, y + 30 + Math.sin(a) * 92); c.stroke(); circle(c, x, y + 30, 9, p.color);
      blob(c, x, y + 66, 15, p.color, { noShadow: true, bot: p.bot }); txt(c, p.name + '  ' + s.sc, x, y + 96, 15, '#fff');
      if (s.last != null && this.t - s.lt < 1.2) txt(c, '+' + s.last, x, y - 30 - (this.t - s.lt) * 20, 22, s.last > 85 ? '#3ee08f' : '#ffd23f');
      for (let k = 0; k < 5 - s.n; k++) circle(c, x - 20 + k * 10, y + 112, 3, '#fff');
    });
  },
};

// ============ قفز الحواجز ============
const Hurdles = {
  id: 'hurdles', controls: 'tap', label: TR('نطّ! 🦘'),
  desc: TR('كل واحد عم يركض بخطه لحاله، وفي حواجز بالطريق. اضغط لتنط فوقها! إذا خبطت بتتعثر وبتبطّأ. أول واحد بيوصل بيربح.'),
  hint: TR('اضغط لتنط لما يقرب الحاجز'),
  init(ps) {
    this.t = 0; this.ps = ps; this.GOAL = 4200; this.endAt = null; this.fin = 0; this.hs = []; let x = 500; while (x < this.GOAL - 200) { this.hs.push(x); x += rand(230, 420); }
    const top = 72, bot = 520; this.lh = Math.min(110, (bot - top) / ps.length); this.y0 = top + (bot - top - this.lh * ps.length) / 2;
    this.rs = ps.map((p, i) => ({ p, i, d: 0, z: 0, vz: 0, st: 0, hit: -1, done: 0 }));
  },
  input(p, d) { const r = this.rs.find((q) => q.p === p); if (!d.tap || !r || r.done || r.z > 0) return; r.vz = 560; r.z = 0.01; sfx('dash'); },
  update(dt) {
    this.t += dt;
    for (const r of this.rs) {
      if (r.done) continue; r.st -= dt; const sp = r.st > 0 ? 90 : 290 + Math.min(80, this.t * 3); r.d += sp * dt;
      if (r.z > 0) { r.z += r.vz * dt; r.vz -= 1700 * dt; if (r.z <= 0) { r.z = 0; r.vz = 0; } }
      for (let k = 0; k < this.hs.length; k++) { const hx = this.hs[k]; if (k !== r.hit && Math.abs(hx - r.d) < 12 && r.z < 34) { r.hit = k; r.st = 0.8; sfx('hit'); vibe(r.p, 150); } }
      if (r.d >= this.GOAL) { r.done = this.t; this.fin++; sfx('ding'); setUI(r.p, { layout: 'info', title: '🏁', text: TR('المركز ') + ORD[this.fin - 1], big: true, mood: this.fin === 1 ? 'good' : null }); }
    }
    if (this.rs.every((r) => r.done || !r.p.online) || this.t > 40) if (endSoon(this, 1)) { this.over = true; this.ranking = rankBy(this.ps, (p) => { const r = this.rs.find((q) => q.p === p); return r.done ? 1e6 - r.done : r.d; }); }
  },
  bot(p) { const r = this.rs.find((q) => q.p === p); if (!r || r.done || r.z > 0) return; const next = this.hs.find((h) => h > r.d); if (next == null) return; const ai = p.ai; if (ai.h !== next) { ai.h = next; ai.at = Math.random() < 0.12 ? rand(5, 25) : rand(30, 110); } if (next - r.d < ai.at) this.input(p, { tap: 1 }); },
  draw(c) {
    const { lh, y0 } = this;
    drawLayer(c, 'hurdles-bg' + this.rs.length, (b) => { b.fillStyle = '#1e1b4b'; b.fillRect(0, 0, W, H); scene(b, 'fall', 160, 'rgba(30,10,60,.35)'); for (let i = 0; i < this.rs.length; i++) { const y = y0 + i * lh; texFill(b, 'pf_dirt', 30, y + lh - 14, 900, 14, 0, 28); b.fillStyle = 'rgba(255,255,255,.08)'; b.fillRect(30, y + lh - 15, 900, 2); } });
    this.rs.forEach((r, i) => {
      const y = y0 + i * lh, gy = y + lh - 10, px = 170;
      c.fillStyle = i % 2 ? 'rgba(255,255,255,.05)' : 'rgba(255,255,255,.09)'; c.fillRect(30, y, 900, lh);
      c.fillStyle = '#c2410c'; c.fillRect(30, gy, 900, 4);
      for (const hx of this.hs) { const sx = px + (hx - r.d); if (sx < 20 || sx > 940) continue; c.fillStyle = '#fff'; c.fillRect(sx - 3, gy - 30, 6, 30); c.fillStyle = '#ef4444'; c.fillRect(sx - 12, gy - 32, 24, 8); }
      const fx = px + (this.GOAL - r.d); if (fx < 940) for (let k = 0; k * 10 < lh - 10; k++) { c.fillStyle = k % 2 ? '#fff' : '#111'; c.fillRect(fx, y + k * 10, 10, 10); }
      const rr = Math.min(20, lh * 0.25), bob = r.z > 0 ? 0 : Math.abs(Math.sin(this.t * 14 + i)) * 4;
      blob(c, px, gy - rr - r.z * 0.6 - bob, rr, r.p.color, { lx: 1, noShadow: true, dead: r.st > 0, happy: !!r.done, bot: r.p.bot });
      txt(c, r.p.name, 80, y + lh / 2, Math.min(15, lh * 0.25), '#fff');
      c.fillStyle = r.p.color; c.fillRect(30, y + 2, 900 * Math.min(1, r.d / this.GOAL), 3);
    });
  },
};

// ============ اضغط اللون ============
const ColorTap = {
  id: 'colortap', controls: 'choice',
  desc: TR('شكل ملوّن بيطلع على الشاشة، وأنتو اضغطوا نفس اللون والشكل على جوالكم بأسرع ما يمكن! الغلط بينقّص. 12 جولة.'),
  hint: TR('اضغط نفس اللون والشكل اللي على الشاشة بسرعة'),
  ui() { return { layout: 'choice', multi: true, title: TR('اضغط اللون!'), options: [{ text: '' }, { text: '' }, { text: '' }, { text: '' }] }; },
  init(ps) { this.ps = ps; this.t = 0; this.R = 12; this.r = -1; this.sc = {}; ps.forEach((p) => (this.sc[p.pid] = 0)); this.next(); },
  next() { this.r++; this.ph = 'wait'; this.t = 0; this.wait = rand(0.6, 1.6); this.tg = randi(0, 3); this.got = {}; },
  update(dt) {
    this.t += dt;
    if (this.ph === 'wait' && this.t > this.wait) { this.ph = 'go'; this.t = 0; sfx('tick'); }
    else if (this.ph === 'go' && (this.t > Math.max(1.2, 2.2 - this.r * 0.08) || this.ps.every((p) => this.got[p.pid] || !p.online))) { this.ph = 'res'; this.t = 0; }
    else if (this.ph === 'res' && this.t > 0.9) { if (this.r + 1 >= this.R) { this.over = true; this.ranking = rankBy(this.ps, (p) => this.sc[p.pid]); } else this.next(); }
  },
  input(p, d) {
    if (d.c == null || this.got[p.pid] || this.ph === 'res') return; const i = Number(d.c);
    if (this.ph === 'go' && i === this.tg) { const v = Math.round(1000 - 500 * Math.min(1, this.t / 2)); this.sc[p.pid] += v; this.got[p.pid] = v; sfx('coin'); }
    else { this.sc[p.pid] = Math.max(0, this.sc[p.pid] - 150); this.got[p.pid] = -150; sfx('wrong'); vibe(p, 150); }
  },
  bot(p) { if (this.ph !== 'go' || this.got[p.pid]) return; const ai = p.ai; if (ai.r !== this.r) { ai.r = this.r; ai.at = rand(0.35, 0.9); } if (this.t > ai.at) this.input(p, { c: Math.random() < 0.88 ? this.tg : randi(0, 3) }); },
  draw(c) {
    txt(hudC(c), (this.r + 1) + ' / ' + this.R, 480, 30, 18, 'rgba(255,255,255,.7)', 'center', null);
    if (this.ph !== 'wait') { const s = this.ph === 'go' ? back(this.t * 5) : 1; c.save(); c.translate(480, 230); c.scale(s, s); circle(c, 0, 8, 130, 'rgba(0,0,0,.3)'); circle(c, 0, 0, 130, shade(CH_COLORS[this.tg], -0.4)); shapeIcon(c, this.tg, 0, 0, 80, CH_COLORS[this.tg]); c.restore(); }
    else { txt(c, '…', 480, 230, 90, 'rgba(255,255,255,.4)', 'center', null); }
    playersRow(c, this, 460, (p, x, y) => { const g = this.got[p.pid]; blob(c, x, y, 18, p.color, { name: p.name, nameSize: 13, bot: p.bot, happy: g > 0, dead: g < 0 }); if (g) ptsPop(c, x, y + 33, g, g > 0 ? '#3ee08f' : '#ff4d6d'); txt(c, this.sc[p.pid], x, y + 52, 12, 'rgba(255,255,255,.55)', 'center', null); });
  },
};

// ============ شدّ الحبل ============
const Tug = {
  id: 'tug', controls: 'tap', label: TR('شدّ! 💪'), counter: true,
  desc: TR('فريقين: الأحمر ضد الأزرق. كل ضغطة بتشد الحبل لصوب فريقك! أول فريق بيجر العلامة لعنده بيربح.'),
  hint: TR('اضغط بأسرع ما يمكن لتشد الحبل لفريقك'),
  init(ps) { this.ps = ps; this.t = 0; this.team = teamSplit(ps); this.pos = 0; this.size = [0, 0]; ps.forEach((p) => this.size[this.team[p.pid]]++); this.endAt = null; this.win = -1; this.pull = {}; },
  input(p, d) { if (!d.tap || this.win >= 0) return; const tm = this.team[p.pid]; this.pos += (tm === 0 ? -1 : 1) * 0.011 / Math.max(1, this.size[tm]) * 2; this.pull[p.pid] = 1; if (Math.random() < 0.3) sfx('tap'); },
  update(dt) {
    this.t += dt; for (const k in this.pull) this.pull[k] = Math.max(0, this.pull[k] - dt * 5);
    if (this.win < 0 && (Math.abs(this.pos) >= 1 || this.t > 30)) { this.win = this.pos < 0 ? 0 : this.pos > 0 ? 1 : 2; sfx('win'); shake(8); }
    if (this.win >= 0 && endSoon(this, 2)) { this.over = true; this.ranking = rankBy(this.ps, (p) => (this.win === 2 ? 1 : this.team[p.pid] === this.win ? 1 : 0)); }
  },
  bot(p) { const ai = p.ai; if (!ai.rate) ai.rate = rand(4.8, 6.8); ai.acc = (ai.acc || 0) + (1 / 60) * ai.rate; while (ai.acc >= 1) { ai.acc -= 1; this.input(p, { tap: 1 }); } },
  draw(c) {
    const mx = 480 + clamp(this.pos, -1, 1) * 300;
    drawLayer(c, 'tug-bg', (b) => { b.fillStyle = '#1e1b4b'; b.fillRect(0, 0, W, H); if (scene(b, 'grass', 170, null, 392) !== 'll') { for (let x = -24; x < W + 48; x += 48) spr(b, 'grassTop', x, 376, 48, 48); texFill(b, 'pf_dirt', 0, 399, W, H, 0, 48); } });
    c.strokeStyle = '#fff'; c.setLineDash([10, 8]); c.lineWidth = 3; c.beginPath(); c.moveTo(480, 120); c.lineTo(480, 352); c.stroke(); c.setLineDash([]);
    // اللاعبين ماسكين الحبل بإيديهن ومايلين لورا، والحبل بيمرق من إيديهن
    let ry = 318; const hands = [];
    [0, 1].forEach((tm) => { const mem = this.ps.filter((p) => this.team[p.pid] === tm); mem.forEach((p, i) => { const x = tm === 0 ? mx - 90 - i * 70 : mx + 90 + i * 70, lean = (this.pull[p.pid] || 0) * 10 * (tm === 0 ? -1 : 1); blob(c, x + lean, 330, 22, p.color, { name: p.name, nameSize: 13, lx: tm === 0 ? 1 : -1, bot: p.bot, pose: 'pull', sy: 1 - (this.pull[p.pid] || 0) * 0.06 }); if (AM_PT) hands.push((AM_PT.hl.y + AM_PT.hr.y) / 2); }); });
    if (hands.length) ry = hands.reduce((a, b) => a + b, 0) / hands.length;
    c.strokeStyle = '#d6a76a'; c.lineWidth = 8; c.beginPath(); c.moveTo(40, ry); c.lineTo(920, ry); c.stroke(); c.strokeStyle = '#8b5a2b'; c.lineWidth = 2; for (let x = 40; x < 920; x += 14) { c.beginPath(); c.moveTo(x, ry - 3); c.lineTo(x + 7, ry + 3); c.stroke(); }
    c.fillStyle = '#ef4444'; c.fillRect(mx - 6, ry - 28, 12, 56);
    panel(hudC(c), 380, 8, 200, 50, 25, 'rgba(0,0,0,.5)'); txt(hudC(c), Math.max(0, Math.ceil(30 - this.t)), 480, 33, 24, '#fff', 'center', null);
    if (this.win >= 0) txt(c, this.win === 2 ? TR('تعادل!') : this.win === 0 ? TR('الأحمر ربح!') : TR('الأزرق ربح!'), 480, 180, 60, this.win === 2 ? '#fff' : TEAM_COL[this.win], 'center', '#1a0f33');
  },
};

// ============ كروت الذاكرة ============
const Memory = makeChoiceGame({
  id: 'memory', N: 8, TL: 9, memo: 1, layout: 'pick', cols: 4,
  desc: TR('شوفوا الكروت منيح قبل ما تنقلب! بعدين بيفتح كرت، ولازم تختاروا من جوالكم وين مكان الكرت التاني اللي متله.'),
  hint: TR('احفظ أماكن الكروت، وبعدين اختار مكان الكرت المطابق'),
  init(ps) { this.ps = ps; this.q = -1; this.tot = {}; ps.forEach((p) => (this.tot[p.pid] = 0)); this.ph = 'ready'; this.t = 0; this.ans = {}; const set = shuffle(pick(EMO_SETS).slice()).slice(0, 6); this.cards = shuffle(set.concat(set)); this.open = this.cards.map(() => false); this.cur = null; },
  memoTime() { return this.q === 0 ? 6 : 0.01; },
  gen() {
    const cand = this.cards.map((_, i) => i).filter((i) => !this.open[i]); const a = pick(cand); const b = this.cards.findIndex((e, i) => i !== a && e === this.cards[a]);
    this.A = a; this.B = b;
    return { ci: b, opts: this.cards.map((e) => e), optObjs: this.cards.map((e, i) => ({ text: this.open[i] || i === a ? e : '❓', dis: this.open[i] || i === a })) };
  },
  onReveal() { this.open[this.A] = this.open[this.B] = true; },
  botAcc: 0.5,
  draw(c) {
    const showAll = this.ph === 'memo' && this.q === 0;
    for (let i = 0; i < 12; i++) {
      const col = i % 4, row = (i / 4) | 0, x = 200 + col * 145, y = 60 + row * 130, w = 125, h = 112;
      const up = showAll || this.open[i] || (this.cur && (i === this.A || (this.ph === 'reveal' && i === this.B)));
      const hl = this.cur && this.ph !== 'memo' && (i === this.A || (this.ph === 'reveal' && i === this.B));
      rrect(c, x, y + 5, w, h, 14); c.fillStyle = 'rgba(0,0,0,.3)'; c.fill();
      if (!up && gOK()) { g9(c, 'btn_Blue', x, y, w, h + 6, (h + 6) / 145); rrect(c, x, y, w, h, 14); } else { rrect(c, x, y, w, h, 14); c.fillStyle = up ? '#fff' : '#7c3aed'; c.fill(); }
      if (hl) { c.lineWidth = 6; c.strokeStyle = '#ffd23f'; c.stroke(); }
      if (up) emo(c, this.cards[i], x + w / 2, y + h / 2, 62); else { txt(c, '?', x + w / 2, y + h / 2, 44, 'rgba(255,255,255,.35)', 'center', null); txt(c, i + 1, x + 14, y + 14, 12, 'rgba(255,255,255,.4)', 'center', null); }
    }
    if (this.ph === 'memo' && this.q === 0) { const k = 1 - this.t / 6; rrect(c, 330, 452, 300, 8, 4); c.fillStyle = '#ffd23f'; c.fill(); rrect(c, 330 + 300 * k, 452, 300 * (1 - k), 8, 4); c.fillStyle = 'rgba(0,0,0,.5)'; c.fill(); }
    if (this.ph === 'ask') this.timer(c, 452);
    this.footer(c);
  },
});

// ============ مين اختفى؟ ============
const Missing = makeChoiceGame({
  id: 'missing', N: 8, TL: 10, memo: 1, layout: 'pick', cols: 4,
  desc: TR('شوية أشكال بتطلع على الشاشة، احفظوها! بعدين بيختفي واحد منها… مين اختفى؟ اختاروه من جوالكم.'),
  hint: TR('احفظ الأشكال، وبعدين اختار اللي اختفى'),
  memoTime() { return 4.5; },
  gen(level) {
    const set = shuffle(pick(EMO_SETS).slice()); const k = 5 + Math.round(level * 5); const items = set.slice(0, k); const miss = randi(0, k - 1);
    const pool = shuffle(set.slice(0, 12).concat(set.slice(k, 12)).filter((v, i, a) => a.indexOf(v) === i)).slice(0, 12);
    if (!pool.includes(items[miss])) pool[randi(0, pool.length - 1)] = items[miss];
    const opts = shuffle(pool); return { items, miss, opts, ci: opts.indexOf(items[miss]) };
  },
  botAcc: 0.55,
  draw(c) {
    const q = this.cur; if (!q) { emo(c, '👀', 480, 250, 120); this.footer(c); return; }
    const n = q.items.length, cols = Math.min(5, n), rows = Math.ceil(n / cols);
    q.items.forEach((e, i) => { const col = i % cols, row = (i / cols) | 0, x = 480 + (col - (cols - 1) / 2) * 140, y = 220 + (row - (rows - 1) / 2) * 140;
      rrect(c, x - 58, y - 58, 116, 116, 22); c.fillStyle = 'rgba(255,255,255,.08)'; c.fill();
      if (this.ph === 'memo' || i !== q.miss) emo(c, e, x, y, 76);
      else if (this.ph === 'reveal') { emo(c, e, x, y, 76); c.lineWidth = 5; c.strokeStyle = '#ffd23f'; c.beginPath(); c.arc(x, y, 56, 0, TAU); c.stroke(); }
      else { c.setLineDash([8, 8]); c.lineWidth = 4; c.strokeStyle = '#ffd23f'; rrect(c, x - 50, y - 50, 100, 100, 18); c.stroke(); c.setLineDash([]); txt(c, '?', x, y, 54, '#ffd23f', 'center', null); } });
    if (this.ph === 'memo') { const k = 1 - this.t / 4.5; rrect(c, 330, 26, 300, 8, 4); c.fillStyle = '#ffd23f'; c.fill(); rrect(c, 330 + 300 * k, 26, 300 * (1 - k), 8, 4); c.fillStyle = 'rgba(0,0,0,.5)'; c.fill(); }
    if (this.ph === 'ask') this.timer(c, 26);
    this.footer(c);
  },
});

// ============ لعبة الكاسات ============
const Shells = makeChoiceGame({
  id: 'shells', N: 8, TL: 8, memo: 1,
  desc: TR('الطابة تحت كاسة من الكاسات، والكاسات كلها متل بعض. ركّزوا منيح وهي عم تتخربط! بعدين اختاروا رقم مكان الكاسة اللي تحتها الطابة.'),
  hint: TR('تابع الكاسة بعيونك، واختار رقم مكانها: 1 عالشمال'),
  memoTime() { return this.cur ? this.cur.dur : 1; },
  gen(level) {
    const n = level < 0.4 ? 3 : 4, swaps = 4 + Math.round(level * 8), st = Math.max(0.28, 0.6 - level * 0.3);
    const ball = randi(0, n - 1), sw = []; for (let i = 0; i < swaps; i++) { const a = randi(0, n - 1); let b = randi(0, n - 2); if (b >= a) b++; sw.push([a, b]); }
    const opts = []; for (let i = 0; i < n; i++) opts.push(String(i + 1));
    const q = { n, ball, sw, st, dur: 2.2 + swaps * st, opts, plain: 1 }; q.ci = this.slots(q, 1e9)[ball][0]; return q;
  },
  slots(q, t) { // لكل كاسة: [مكانها, ارتفاع الحركة]
    const slotOf = []; for (let c2 = 0; c2 < q.n; c2++) slotOf.push(c2);
    if (t < 2.2) return slotOf.map((sl) => [sl, 0]);
    const k = (t - 2.2) / q.st; let i = 0;
    for (; i < q.sw.length && i + 1 <= k; i++) { const [a, b] = q.sw[i]; const ca = slotOf.indexOf(a), cb = slotOf.indexOf(b); slotOf[ca] = b; slotOf[cb] = a; }
    const out = slotOf.map((sl) => [sl, 0]);
    if (i < q.sw.length) { const f = k - i, [a, b] = q.sw[i]; const ca = slotOf.indexOf(a), cb = slotOf.indexOf(b); out[ca] = [lerp(a, b, ease(f)), -Math.sin(f * Math.PI)]; out[cb] = [lerp(b, a, ease(f)), Math.sin(f * Math.PI)]; }
    return out;
  },
  botAcc: 0.6,
  draw(c) {
    const q = this.cur; if (!q) { emo(c, '🥤', 480, 250, 120); this.seats(c); return; }
    const sl = this.ph === 'memo' ? this.slots(q, this.t) : this.slots(q, 1e9);
    const lift = this.ph === 'memo' ? (this.t < 1.6 ? Math.min(1, this.t * 3) * (this.t > 1.2 ? (1.6 - this.t) / 0.4 : 1) : 0) : this.ph === 'reveal' ? 1 : 0;
    const gap = 200, x0 = 480 - ((q.n - 1) * gap) / 2;
    { // طاولة خشب
      const L = x0 - 150, R = x0 + (q.n - 1) * gap + 150, T = 262, B = 410;
      c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(480, B + 50, (R - L) / 2 + 10, 12, 0, 0, TAU); c.fill();
      for (const lx of [L + 40, R - 40]) { c.fillStyle = '#7a4a24'; c.fillRect(lx - 11, B + 20, 22, 30); }
      c.fillStyle = '#a8662f'; c.beginPath(); c.moveTo(L + 30, T); c.lineTo(R - 30, T); c.lineTo(R, B); c.lineTo(L, B); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(90,45,15,.35)'; c.lineWidth = 2; for (let k = 1; k < 4; k++) { const yy = T + ((B - T) * k) / 4, ins = 30 * (1 - k / 4); c.beginPath(); c.moveTo(L + ins, yy); c.lineTo(R - ins, yy); c.stroke(); }
      rrect(c, L - 6, B, R - L + 12, 24, 8); c.fillStyle = '#8b5228'; c.fill();
      c.fillStyle = '#f4ead2'; c.beginPath(); c.moveTo(L + 120, T + 8); c.lineTo(R - 120, T + 8); c.lineTo(R - 100, B - 8); c.lineTo(L + 100, B - 8); c.closePath(); c.fill();
    }
    sl.forEach(([pos, dy], cup) => {
      const x = x0 + pos * gap, y = 280 + dy * 50; const up = cup === q.ball ? lift * 70 : this.ph === 'reveal' ? 0 : 0;
      if (cup === q.ball && lift > 0) { circle(c, x, 320, 20, '#f8fafc'); circle(c, x - 6, 314, 6, 'rgba(0,0,0,.1)'); }
      c.globalAlpha = this.ph === 'reveal' && cup !== q.ball ? 0.35 : 1;
      c.fillStyle = '#b91c1c'; c.beginPath(); c.moveTo(x - 62, y + 50 - up); c.lineTo(x + 62, y + 50 - up); c.lineTo(x + 44, y - 70 - up); c.lineTo(x - 44, y - 70 - up); c.closePath(); c.fill();
      rrect(c, x - 66, y + 40 - up, 132, 16, 8); c.fillStyle = '#ef4444'; c.fill();
      c.fillStyle = 'rgba(255,255,255,.9)'; c.fillRect(x - 52, y - 4 - up, 104, 10); c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(x - 36, y - 62 - up, 10, 56); c.globalAlpha = 1;
    });
    if (this.ph !== 'memo' || this.t > q.dur - 0.3) for (let i = 0; i < q.n; i++) { const x = x0 + i * gap, ok = this.ph === 'reveal' && i === q.ci; circle(c, x, 380, 26, ok ? '#22c55e' : '#fde68a'); txt(c, i + 1, x, 382, 30, ok ? '#fff' : '#7c2d12', 'center', null); }
    if (this.ph === 'ask') this.timer(c, 40);
    this.seats(c);
  },
  // اللاعبين قاعدين على كراسي خشب حوالين الطاولة
  seats(c) {
    const rev = this.ph === 'reveal';
    playersRow(c, this, 452, (p, x, y) => {
      const o = INK_ON; INK_ON = false; const Ys = y + 10;
      c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(x, Ys + 44, 30, 7, 0, 0, TAU); c.fill();
      rrect(c, x - 24, Ys - 44, 48, 40, 8); c.fillStyle = '#8a5428'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#3b2412'; c.stroke(); c.fillStyle = shade(p.color, -0.1); rrect(c, x - 17, Ys - 38, 34, 26, 6); c.fill();
      c.fillStyle = '#5c3418'; c.fillRect(x - 22, Ys, 6, 42); c.fillRect(x + 16, Ys, 6, 42);
      rrect(c, x - 28, Ys - 6, 56, 14, 6); c.fillStyle = '#b8763c'; c.fill(); c.lineWidth = 3; c.stroke();
      INK_ON = o;
      const a = this.ans[p.pid];
      blob(c, x, y, 20, p.color, { name: p.name, nameSize: 13, bot: p.bot, pose: rev && a && a.i === this.cur.ci ? 'cheer' : 'sit', lift: 4, noShadow: true, ring: false, sad: rev && (!a || a.i !== this.cur.ci), alpha: p.online ? 1 : 0.4 });
      { const o2 = INK_ON; INK_ON = false; c.fillStyle = '#6b3f1d'; c.fillRect(x - 26, Ys + 6, 7, 40); c.fillRect(x + 19, Ys + 6, 7, 40); INK_ON = o2; }
      if (this.ph === 'ask' && a) txt(c, '✓', x, y + 62, 18, '#3ee08f');
      if (rev && a && a.pts) txt(c, '+' + a.pts, x, y + 62, 15, '#3ee08f');
      txt(c, this.tot[p.pid], x, y + 78, 13, 'rgba(255,255,255,.85)', 'center', 'rgba(0,0,0,.5)');
    }, true);
  },
});

// ============ كمّل النمط ============
const Pattern = makeChoiceGame({
  id: 'pattern', N: 9, TL: 10,
  desc: TR('في نمط من الأشكال عم يتكرر… شو الشكل اللي لازم يجي بعدين؟ اختاروه من جوالكم!'),
  hint: TR('شوف كيف الأشكال عم تتكرر، واختار اللي بعدها'),
  gen(level) {
    const set = shuffle(pick(EMO_SETS).slice()); const types = level < 0.3 ? ['AB', 'AAB'] : level < 0.7 ? ['ABC', 'ABB', 'AABB'] : ['ABCD', 'AABC', 'ABAC', 'ABCB'];
    const tp = pick(types); const sym = {}; let k = 0; for (const ch of tp) if (!(ch in sym)) sym[ch] = set[k++];
    const len = Math.min(9, tp.length * 2 + 1 + (level > 0.5 ? 1 : 0)); const seq = []; for (let i = 0; i <= len; i++) seq.push(sym[tp[i % tp.length]]);
    const ans = seq.pop(); const optsSet = new Set([ans, ...Object.values(sym)]); for (const e of set) { if (optsSet.size >= 4) break; optsSet.add(e); }
    const opts = shuffle([...optsSet].slice(0, 4)); if (!opts.includes(ans)) opts[0] = ans;
    return { seq, ans, opts, ci: opts.indexOf(ans) };
  },
  botAcc: 0.6,
  draw(c) {
    const q = this.cur; if (!q) { emo(c, '🔁', 480, 220, 110); this.footer(c); return; }
    const n = q.seq.length + 1, sz = Math.min(90, 860 / n);
    q.seq.forEach((e, i) => emo(c, e, 480 + (i - (n - 1) / 2) * sz, 150, sz * 0.78));
    const x = 480 + ((n - 1) / 2) * sz; rrect(c, x - sz * 0.45, 150 - sz * 0.45, sz * 0.9, sz * 0.9, 14); c.fillStyle = 'rgba(255,210,63,.2)'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#ffd23f'; c.stroke();
    if (this.ph === 'reveal') emo(c, q.ans, x, 150, sz * 0.78); else txt(c, '?', x, 152, sz * 0.6, '#ffd23f', 'center', null);
    this.timer(c, 230);
    if (this.ph !== 'ready') { for (let i = 0; i < 4; i++) { const bx = i % 2 ? 490 : 150, by = i < 2 ? 260 : 350, rev = this.ph === 'reveal'; c.globalAlpha = rev && i !== q.ci ? 0.28 : 1; chBox(c, i, bx, by, 320, 78, 18, false); shapeIcon(c, i, bx + 290, by + 39, 13, 'rgba(255,255,255,.85)'); emo(c, q.opts[i], bx + 160, by + 39, 50); c.globalAlpha = 1; } }
    this.footer(c);
  },
});

// ============ طابق الظل ============
const _sil = {};
function silhouette(e, size) {
  const k = e + size; if (_sil[k]) return _sil[k];
  const cv = document.createElement('canvas'); cv.width = cv.height = size * 1.3; const c = cv.getContext('2d');
  emo(c, e, cv.width / 2, cv.height / 2, size); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#0b0b14'; c.fillRect(0, 0, cv.width, cv.height);
  return (_sil[k] = cv);
}
const Shadow = makeChoiceGame({
  id: 'shadow', N: 9, TL: 10,
  desc: TR('في ظل أسود لشكل معيّن على الشاشة. لمين هالظل؟ اختاروا الشكل الصح من جوالكم!'),
  hint: TR('شوف الظل، واختار الشكل اللي إله'),
  gen() { const set = pick(EMO_SETS), ans = pick(set); const opts = shuffle([ans].concat(shuffle(set.filter((e) => e !== ans)).slice(0, 3))); return { ans, opts, ci: opts.indexOf(ans) }; },
  botAcc: 0.65,
  draw(c) {
    const q = this.cur; if (!q) { emo(c, '👤', 480, 220, 110); this.footer(c); return; }
    circle(c, 480, 160, 120, 'rgba(255,255,255,.85)');
    if (this.ph === 'reveal') emo(c, q.ans, 480, 160, 150); else { const s = silhouette(q.ans, 150); c.drawImage(s, 480 - s.width / 2, 160 - s.height / 2); }
    this.timer(c, 292);
    for (let i = 0; i < 4; i++) { const bx = 120 + i * 185, by = 314, rev = this.ph === 'reveal'; c.globalAlpha = rev && i !== q.ci ? 0.28 : 1; chBox(c, i, bx, by, 165, 100, 18, false); shapeIcon(c, i, bx + 145, by + 20, 11, 'rgba(255,255,255,.85)'); emo(c, q.opts[i], bx + 82, by + 52, 58); c.globalAlpha = 1; }
    this.footer(c);
  },
});

// ============ الأكبر والأصغر ============
const Sizes = makeChoiceGame({
  id: 'sizes', N: 8, TL: 7,
  desc: TR('إذا طلع الفيل 🐘 اختاروا الشكل الأكبر، وإذا طلعت النملة 🐜 اختاروا الأصغر! الفرق بيصير أصغر كل جولة.'),
  hint: TR('🐘 = الأكبر  •  🐜 = الأصغر'),
  gen(level) {
    const e = pick(ALL_EMO), big = Math.random() < 0.5, step = lerp(26, 5, level), b = 58; const sizes = shuffle([b, b + step, b + step * 2, b + step * 3]);
    const ans = big ? sizes.indexOf(Math.max(...sizes)) : sizes.indexOf(Math.min(...sizes));
    return { e, big, sizes, ci: ans, opts: ['', '', '', ''] };
  },
  botAcc: 0.7,
  draw(c) {
    const q = this.cur; if (!q) { emo(c, '🐘', 400, 240, 100); emo(c, '🐜', 560, 260, 50); this.footer(c); return; }
    rrect(c, 410, 10, 140, 60, 30); c.fillStyle = 'rgba(0,0,0,.45)'; c.fill(); emo(c, q.big ? '🐘' : '🐜', 480, 40, 44);
    this.timer(c, 78);
    const Q = [[130, 96], [490, 96], [130, 268], [490, 268]];
    Q.forEach(([x, y], i) => { const rev = this.ph === 'reveal'; c.globalAlpha = rev && i !== q.ci ? 0.3 : 1; rrect(c, x, y, 340, 160, 18); c.fillStyle = shade(CH_COLORS[i], -0.45); c.fill(); c.lineWidth = 5; c.strokeStyle = CH_COLORS[i]; c.stroke(); shapeIcon(c, i, x + 316, y + 22, 13, CH_COLORS[i]); emo(c, q.e, x + 170, y + 80, q.sizes[i] * 1.4); c.globalAlpha = 1; });
    this.footer(c);
  },
});

// ============ ركّب الصورة ============
const _scene = {};
// لوحة مرسومة (منظر كامل بنفس ستايل اللعبة) بتتولّد من رقم: مزرعة، بحر، تلج، ليل، صحرا، مدينة
function sceneImg(seed) {
  if (_scene[seed]) return _scene[seed];
  const S = 360, cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d');
  let st = seed * 9301 + 49297; const R = () => ((st = (st * 16807) % 2147483647) / 2147483647); const Ri = (a, b) => a + R() * (b - a);
  const TH = [
    { sky: ['#7cc8ff', '#d6f0ff'], hill: ['#7fd26b', '#5bb44e'], ground: '#8fd16a', obj: ['🏠', '🌳', '🐄', '🐔', '🚜', '🌻', '🐑', '🌳'], sun: 1 },
    { sky: ['#5ab8f0', '#bfe9ff'], hill: ['#4aa3d9', '#2f86c2'], ground: '#f3d9a0', obj: ['⛱️', '🐚', '🦀', '🌴', '⛵', '🏐', '🐬', '🌴'], sun: 1, sea: 1 },
    { sky: ['#a9c9e8', '#eef6ff'], hill: ['#e6f0fa', '#cfdcea'], ground: '#f8fbff', obj: ['⛄', '🌲', '🦌', '🛷', '🌲', '🏠', '🐧', '🎄'], sun: 1 },
    { sky: ['#1b1f4b', '#45307a'], hill: ['#2c2a5e', '#201c47'], ground: '#2f3a5c', obj: ['🏰', '🦉', '🎃', '🌲', '👻', '🏚️', '🦇', '🌲'], moon: 1 },
    { sky: ['#ffb86b', '#ffe3a8'], hill: ['#e9a35f', '#d8894a'], ground: '#f1c27d', obj: ['🐪', '🌵', '⛺', '🦂', '🌵', '🏜️', '🦎', '🌴'], sun: 1 },
    { sky: ['#8fd3ff', '#e8f7ff'], hill: ['#9aa8c7', '#7d8db0'], ground: '#9bd77a', obj: ['🏙️', '🚲', '🌳', '🎈', '🐕', '🚗', '🎡', '🌳'], sun: 1 },
  ];
  const T = TH[seed % TH.length];
  const g = c.createLinearGradient(0, 0, 0, S * 0.62); g.addColorStop(0, T.sky[0]); g.addColorStop(1, T.sky[1]); c.fillStyle = g; c.fillRect(0, 0, S, S);
  if (T.moon) { for (let i = 0; i < 30; i++) circle(c, Ri(0, S), Ri(0, S * 0.5), Ri(0.8, 2), 'rgba(255,255,255,.8)'); circle(c, Ri(60, 300), Ri(45, 90), 30, '#fff6c8'); circle(c, 0, 0, 0, '#000'); }
  if (T.sun) { const sx = Ri(50, 310), sy = Ri(40, 80); circle(c, sx, sy, 42, 'rgba(255,240,170,.45)'); circle(c, sx, sy, 28, '#ffd54a'); c.lineWidth = 3; c.strokeStyle = '#e0a800'; c.stroke(); }
  for (let i = 0; i < 3; i++) { const x = Ri(20, 340), y = Ri(30, 120), k = Ri(0.7, 1.2); c.fillStyle = T.moon ? 'rgba(255,255,255,.18)' : '#ffffff'; c.beginPath(); c.arc(x, y, 16 * k, 0, TAU); c.arc(x + 20 * k, y - 8 * k, 20 * k, 0, TAU); c.arc(x + 42 * k, y, 15 * k, 0, TAU); c.fill(); }
  const hill = (base, amp, col, ph) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, S); for (let x = 0; x <= S; x += 8) c.lineTo(x, base + Math.sin(x / 60 + ph) * amp + Math.sin(x / 23 + ph * 2) * amp * 0.3); c.lineTo(S, S); c.closePath(); c.fill(); c.lineWidth = 3; c.strokeStyle = 'rgba(0,0,0,.25)'; c.stroke(); };
  hill(S * 0.48, 18, T.hill[0], Ri(0, 6)); hill(S * 0.56, 12, T.hill[1], Ri(0, 6));
  c.fillStyle = T.ground; c.fillRect(0, S * 0.64, S, S); c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(0, S * 0.64, S, 4);
  if (T.sea) { c.fillStyle = '#3aa0e0'; c.fillRect(0, S * 0.5, S, S * 0.14); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 2; for (let i = 0; i < 6; i++) { const y = S * 0.53 + i * 6, x = Ri(0, 300); c.beginPath(); c.moveTo(x, y); c.lineTo(x + 30, y); c.stroke(); } }
  for (let i = 0; i < 14; i++) { c.fillStyle = 'rgba(0,0,0,.07)'; c.beginPath(); c.ellipse(Ri(0, S), Ri(S * 0.68, S), Ri(10, 26), Ri(3, 6), 0, 0, TAU); c.fill(); }
  // أغراض بالمنظر: كبيرة قدّام، أصغر لورا (وكل مربع فيه شي مميز)
  const objs = T.obj.slice().sort(() => R() - 0.5), spots = [[70, 230, 62], [180, 250, 92], [295, 225, 66], [100, 320, 56], [265, 320, 60], [60, 140, 0], [300, 140, 0]];
  for (let i = 0; i < 5; i++) { const [x, y, z] = spots[i]; c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(x, y + z * 0.38, z * 0.42, z * 0.1, 0, 0, TAU); c.fill(); emo(c, objs[i], x + Ri(-10, 10), y, z); }
  emo(c, T.moon ? '🦇' : '🐦', Ri(60, 140), Ri(100, 150), 26); emo(c, T.moon ? '⭐' : pick(['🎈', '🦋', '🪁']), Ri(220, 320), Ri(95, 150), 30);
  const vg = c.createRadialGradient(S / 2, S / 2, S * 0.35, S / 2, S / 2, S * 0.75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.25)'); c.fillStyle = vg; c.fillRect(0, 0, S, S);
  return (_scene[seed] = cv);
}
// إطار خشبي على حامل رسم (ستاند) واقف عالأرض
function easelFrame(c, x, y, w, h, legs) {
  const o = INK_ON; INK_ON = false; const F = 16;
  if (legs) { c.lineCap = 'round'; for (const [x0, x1] of [[x + w * 0.18, x + w * 0.08], [x + w * 0.82, x + w * 0.92]]) { c.strokeStyle = '#3b2412'; c.lineWidth = 16; c.beginPath(); c.moveTo(x0, y + h); c.lineTo(x1, 470); c.stroke(); c.strokeStyle = '#8a5a2b'; c.lineWidth = 10; c.stroke(); } c.strokeStyle = '#3b2412'; c.lineWidth = 12; c.beginPath(); c.moveTo(x + w / 2, y + h); c.lineTo(x + w / 2, 480); c.stroke(); c.strokeStyle = '#6b4220'; c.lineWidth = 7; c.stroke(); }
  c.fillStyle = 'rgba(0,0,0,.35)'; rrect(c, x - F + 8, y - F + 12, w + F * 2, h + F * 2, 12); c.fill();
  const g = c.createLinearGradient(x - F, y - F, x + w + F, y + h + F); g.addColorStop(0, '#c98a4b'); g.addColorStop(0.5, '#a46a33'); g.addColorStop(1, '#7a4a1f');
  rrect(c, x - F, y - F, w + F * 2, h + F * 2, 12); c.fillStyle = g; c.fill(); c.lineWidth = 4; c.strokeStyle = '#3b2412'; c.stroke();
  c.strokeStyle = 'rgba(255,230,190,.35)'; c.lineWidth = 2; rrect(c, x - F + 5, y - F + 5, w + F * 2 - 10, h + F * 2 - 10, 9); c.stroke();
  rrect(c, x - 3, y - 3, w + 6, h + 6, 4); c.fillStyle = '#2a1a0c'; c.fill();
  INK_ON = o;
}
const Puzzle = makeChoiceGame({
  id: 'puzzle', N: 8, TL: 10, memo: 1, layout: 'pick',
  desc: TR('صورة بتطلع شوي وبعدين بتتقسّم لقطع. بيطلعلكم قطعة وحدة… وين مكانها بالصورة؟ اختاروا المربع الصح من جوالكم.'),
  hint: TR('احفظ الصورة، وبعدين اختار مكان القطعة'),
  memoTime() { return 3.5; },
  gen(level) { const n = level < 0.5 ? 3 : 4; const seed = randi(0, 9999); const k = randi(0, n * n - 1); const opts = []; for (let i = 0; i < n * n; i++) opts.push('⬜'); return { n, seed, k, opts, ci: k, cols: n }; },
  botAcc: 0.55,
  draw(c) {
    const q = this.cur; if (!q) { emo(c, '🧩', 480, 240, 110); this.footer(c); return; }
    const img = sceneImg(q.seed), S = 330, gx = 170, gy = 58, ts = S / q.n;
    easelFrame(c, gx, gy, S, S, true);
    if (this.ph === 'memo' || this.ph === 'reveal') c.drawImage(img, gx, gy, S, S);
    else { // اللوحة مغطّاية بقماش، والمربعات مرقّمة
      const cg = c.createLinearGradient(gx, gy, gx + S, gy + S); cg.addColorStop(0, '#f4ead7'); cg.addColorStop(1, '#e2d3b5'); c.fillStyle = cg; c.fillRect(gx, gy, S, S);
      c.strokeStyle = 'rgba(120,90,50,.12)'; c.lineWidth = 1; for (let i = 0; i < S; i += 6) { c.beginPath(); c.moveTo(gx + i, gy); c.lineTo(gx + i, gy + S); c.stroke(); }
      for (let i = 0; i < q.n * q.n; i++) txt(c, i + 1, gx + (i % q.n + 0.5) * ts, gy + (((i / q.n) | 0) + 0.5) * ts, 28, 'rgba(110,80,40,.45)', 'center', null);
    }
    c.strokeStyle = 'rgba(60,40,20,.55)'; c.lineWidth = 3; for (let i = 1; i < q.n; i++) { c.beginPath(); c.moveTo(gx + i * ts, gy); c.lineTo(gx + i * ts, gy + S); c.moveTo(gx, gy + i * ts); c.lineTo(gx + S, gy + i * ts); c.stroke(); }
    if (this.ph !== 'memo') {
      const sx = (q.k % q.n) * ts, sy = ((q.k / q.n) | 0) * ts; const bx = 620, by = 110, bs = 200, isx = sx * (img.width / S), isy = sy * (img.width / S), its = ts * (img.width / S);
      // القطعة على ورقة معلّقة بدبوس
      { const o = INK_ON; INK_ON = false; c.save(); c.translate(bx + bs / 2, by + bs / 2); c.rotate(Math.sin(this.t * 1.5) * 0.03 + 0.04); c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(-bs / 2 - 8, -bs / 2 - 2, bs + 20, bs + 22); c.fillStyle = '#fffdf6'; c.fillRect(-bs / 2 - 12, -bs / 2 - 12, bs + 24, bs + 24); c.lineWidth = 3; c.strokeStyle = '#3b2412'; c.strokeRect(-bs / 2 - 12, -bs / 2 - 12, bs + 24, bs + 24); c.drawImage(img, isx, isy, its, its, -bs / 2, -bs / 2, bs, bs); c.strokeRect(-bs / 2, -bs / 2, bs, bs); circle(c, 0, -bs / 2 - 4, 9, '#ef4444'); c.lineWidth = 2.5; c.stroke(); circle(c, -3, -bs / 2 - 7, 3, 'rgba(255,255,255,.7)'); c.restore(); INK_ON = o; }
      txt(c, TR('وين مكانها؟'), bx + bs / 2, by + bs + 34, 22, '#fff', 'center', 'rgba(0,0,0,.45)');
      if (this.ph === 'reveal') { c.lineWidth = 6; c.strokeStyle = '#ffd23f'; c.strokeRect(gx + sx, gy + sy, ts, ts); }
      this.timer(c, 20);
    }
    this.footer(c);
  },
});

// ============ المتاهة ============
const Maze = {
  id: 'maze', controls: 'stick', label: '🌀',
  desc: TR('متاهة كبيرة والكل بيبلّش من نفس المكان. أول واحد بيوصل للباب 🚪 وبيطلع بيربح! حرّك بالعصا ودوّر عالطريق.'),
  hint: TR('حرّك بالعصا ولاقي طريقك للباب 🚪'),
  init(ps) {
    this.t = 0; this.ps = ps; this.endAt = null; this.fin = 0; const cw = 13, chh = 7; this.TW = cw * 2 + 1; this.TH = chh * 2 + 1;
    this.ts = Math.floor(Math.min(880 / this.TW, 446 / this.TH)); this.ox = Math.round(480 - (this.TW * this.ts) / 2); this.oy = Math.round(72 + (446 - this.TH * this.ts) / 2);
    const g = new Uint8Array(this.TW * this.TH).fill(1); const st = [[0, 0]]; const seen = new Set(['0,0']); g[1 * this.TW + 1] = 0;
    while (st.length) { const [x, y] = st[st.length - 1]; const nb = shuffle([[1, 0], [-1, 0], [0, 1], [0, -1]]).map(([dx, dy]) => [x + dx, y + dy, dx, dy]).filter(([nx, ny]) => nx >= 0 && ny >= 0 && nx < cw && ny < chh && !seen.has(nx + ',' + ny));
      if (!nb.length) { st.pop(); continue; } const [nx, ny, dx, dy] = nb[0]; seen.add(nx + ',' + ny); g[(y * 2 + 1 + dy) * this.TW + x * 2 + 1 + dx] = 0; g[(ny * 2 + 1) * this.TW + nx * 2 + 1] = 0; st.push([nx, ny]); }
    for (let k = 0; k < 10; k++) { const x = randi(1, this.TW - 2), y = randi(1, this.TH - 2); if ((x + y) % 2) g[y * this.TW + x] = 0; }
    this.g = g; this.goal = [this.TW - 2, this.TH - 2];
    this.dist = new Int32Array(this.TW * this.TH).fill(-1); const q = [this.goal]; this.dist[this.goal[1] * this.TW + this.goal[0]] = 0;
    while (q.length) { const [x, y] = q.shift(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy, i = ny * this.TW + nx; if (nx < 0 || ny < 0 || nx >= this.TW || ny >= this.TH || g[i] || this.dist[i] >= 0) continue; this.dist[i] = this.dist[y * this.TW + x] + 1; q.push([nx, ny]); } }
    this.bs = ps.map((p, i) => ({ p, x: this.ox + this.ts * 1.5 + ((i % 3) - 1) * 6, y: this.oy + this.ts * 1.5 + (((i / 3) | 0) - 1) * 6, r: this.ts * 0.3, done: 0, fx: 1, fy: 0 }));
  },
  solid(x, y) { const tx = Math.floor((x - this.ox) / this.ts), ty = Math.floor((y - this.oy) / this.ts); if (tx < 0 || ty < 0 || tx >= this.TW || ty >= this.TH) return true; return this.g[ty * this.TW + tx] === 1; },
  hits(x, y, r) { return this.solid(x - r, y - r) || this.solid(x + r, y - r) || this.solid(x - r, y + r) || this.solid(x + r, y + r); },
  tile(b) { return [Math.floor((b.x - this.ox) / this.ts), Math.floor((b.y - this.oy) / this.ts)]; },
  update(dt) {
    this.t += dt; const sp = this.ts * 5.2;
    for (const b of this.bs) {
      if (b.done) continue; const ix = b.p.in.x || 0, iy = b.p.in.y || 0; if (Math.hypot(ix, iy) > 0.2) { b.fx = ix; b.fy = iy; }
      const nx = b.x + ix * sp * dt; if (!this.hits(nx, b.y, b.r)) b.x = nx; else { const ty = (Math.floor((b.y - this.oy) / this.ts) + 0.5) * this.ts + this.oy; b.y = lerp(b.y, ty, Math.min(1, dt * 8 * Math.abs(ix))); }
      const ny = b.y + iy * sp * dt; if (!this.hits(b.x, ny, b.r)) b.y = ny; else { const tx = (Math.floor((b.x - this.ox) / this.ts) + 0.5) * this.ts + this.ox; b.x = lerp(b.x, tx, Math.min(1, dt * 8 * Math.abs(iy))); }
      const [tx, ty] = this.tile(b); if (tx === this.goal[0] && ty === this.goal[1]) { b.done = this.t; this.fin++; sfx('ding'); burst(b.x, b.y, COLORS, 20, 240, 0.7, 5); setUI(b.p, { layout: 'info', title: '⭐', text: TR('المركز ') + ORD[this.fin - 1], big: true, mood: this.fin === 1 ? 'good' : null }); }
    }
    if (this.bs.every((b) => b.done || !b.p.online) || this.t > 75) if (endSoon(this, 1)) { this.over = true; this.ranking = rankBy(this.ps, (p) => { const b = this.bs.find((q) => q.p === p); if (b.done) return 1e6 - b.done; const [tx, ty] = this.tile(b); return -(this.dist[ty * this.TW + tx] + 0.01 || 999); }); }
  },
  bot(p) {
    const b = this.bs.find((q) => q.p === p); if (!b || b.done) return; const ai = p.ai; ai.w = (ai.w || 0) - 1 / 60; if (ai.w > 0) { p.in.x = p.in.y = 0; return; } if (Math.random() < 0.004) ai.w = rand(0.3, 1);
    const [tx, ty] = this.tile(b); let best = null, bd = this.dist[ty * this.TW + tx];
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const i = (ty + dy) * this.TW + tx + dx; const d = this.dist[i]; if (d >= 0 && d < bd) { bd = d; best = [tx + dx, ty + dy]; } }
    if (!best) { p.in.x = p.in.y = 0; return; } const cx = this.ox + (best[0] + 0.5) * this.ts, cy = this.oy + (best[1] + 0.5) * this.ts; const dx = cx - b.x, dy = cy - b.y, l = Math.hypot(dx, dy) || 1; p.in.x = (dx / l) * 0.85; p.in.y = (dy / l) * 0.85;
  },
  draw(c) {
    const { ts, ox, oy } = this, TW = this.TW, TH = this.TH, G = this.g;
    if (this._g !== G) { this._g = G; this._mk = 'maze-' + ((Math.random() * 1e9) | 0); }
    drawLayer(c, this._mk, (b) => { const MA = { x: ox, y: oy, w: TW * ts, h: TH * ts }, R = llRng(7);
      llGround(b, 'forest', 71, 0, 0, W, H); flFrame(b, MA, 6, 'stone', 10);
      flNoINK(() => { b.fillStyle = '#e8d6a6'; b.fillRect(MA.x, MA.y, MA.w, MA.h);
        for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) if (!G[y * TW + x]) { rrect(b, ox + x * ts + 1, oy + y * ts + 1, ts - 2, ts - 2, 3); b.fillStyle = shade('#e3cf98', (R() - 0.5) * 0.12); b.fill(); }
        // ظل الحيطان على الممر
        b.fillStyle = 'rgba(40,60,20,.28)'; for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) if (G[y * TW + x] && y + 1 < TH && !G[(y + 1) * TW + x]) b.fillRect(ox + x * ts, oy + (y + 1) * ts, ts + 0.5, ts * 0.35);
        for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) if (G[y * TW + x]) { const X = ox + x * ts, Y = oy + y * ts; b.fillStyle = '#2f6a2b'; b.fillRect(X, Y, ts + 0.5, ts + 0.5); b.fillStyle = '#4c9a3f'; b.fillRect(X, Y - ts * 0.18, ts + 0.5, ts * 0.85);
          for (let k = 0; k < 2; k++) circle(b, X + R() * ts, Y - ts * 0.1 + R() * ts * 0.6, ts * (0.14 + R() * 0.1), R() < 0.5 ? '#6cc25a' : '#3f8a3a'); }
      }); });
    { // باب الخروج بالحيط اليمين
      const dx = ox + (this.TW - 1) * ts + ts / 2, dy = oy + (this.goal[1] + 1) * ts, dw = ts * 1.5, dh = ts * 2.1, op = Math.min(1, this.fin * 0.5 + 0.15 + Math.sin(this.t * 3) * 0.05), o = INK_ON;
      const gl = c.createRadialGradient(dx, dy - dh / 2, 4, dx, dy - dh / 2, dh * 1.4); gl.addColorStop(0, 'rgba(255,230,120,.55)'); gl.addColorStop(1, 'rgba(255,230,120,0)'); c.fillStyle = gl; c.fillRect(dx - dh * 1.4, dy - dh / 2 - dh * 1.4, dh * 2.8, dh * 2.8);
      const arch = (x, y, w, h) => { c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x - w / 2, y - h + w / 2); c.arc(x, y - h + w / 2, w / 2, Math.PI, 0); c.lineTo(x + w / 2, y); c.closePath(); };
      arch(dx, dy + 2, dw + 8, dh + 6); c.fillStyle = '#8d93a6'; c.fill(); arch(dx, dy, dw, dh); c.fillStyle = '#ffe9a8'; c.fill();
      INK_ON = false; c.save(); arch(dx, dy, dw, dh); c.clip(); c.translate(dx - dw / 2, 0); c.scale(1 - op * 0.75, 1);
      c.fillStyle = '#9a5a2a'; c.fillRect(0, dy - dh, dw, dh); c.strokeStyle = 'rgba(60,30,10,.5)'; c.lineWidth = 1.5; for (let k = 1; k < 3; k++) { c.beginPath(); c.moveTo((dw * k) / 3, dy - dh); c.lineTo((dw * k) / 3, dy); c.stroke(); }
      c.fillStyle = '#5a3416'; c.fillRect(0, dy - dh * 0.7, dw, 3); c.fillRect(0, dy - dh * 0.3, dw, 3); circle(c, dw * 0.8, dy - dh * 0.45, 2.5, '#ffd23f'); c.restore(); INK_ON = o;
      emo(c, '🚪', dx, dy - dh - 12 + Math.sin(this.t * 4) * 3, ts * 0.9);
    }
    for (const b of this.bs) blob(c, b.x, b.y, b.r * 1.3, b.p.color, { noShadow: true, lx: clamp(b.p.in.x || 0, -1, 1), walk: b.done ? 0 : Math.hypot(b.p.in.x || 0, b.p.in.y || 0), alpha: b.done ? 0.5 : 1, happy: !!b.done });
    this.bs.forEach((b, i) => { const x = 70 + i * 110; blob(c, x - 22, 31, 10, b.p.color, { noShadow: true }); txt(c, b.done ? '🚪✅' : b.p.name, x + 14, 31, 13, '#fff'); });
  },
};

// ============ لوح رسم مشترك (للبوتات ولعبة الرسّامين) ============
function makeBoard(w, h) { const cv = document.createElement('canvas'); cv.width = w * 1.25; cv.height = h * 1.25; const b = { cv, ctx: cv.getContext('2d'), w, h, last: -1, pen: { c: 0, w: 1, x: 0, y: 0 }, n: 0 }; boardClear(b); return b; }
function boardClear(b) { b.ctx.fillStyle = '#fff'; b.ctx.fillRect(0, 0, b.cv.width, b.cv.height); }
function boardApply(b, dw) {
  const s = dw.s | 0, e = dw.e; if (!Array.isArray(e)) return; const c = b.ctx, k = b.cv.width / 1000, n = Math.floor(e.length / 3); c.lineCap = 'round'; c.lineJoin = 'round';
  for (let i = 0; i < n; i++) { const idx = s + i; if (idx <= b.last) continue; b.last = idx; b.n++; const op = e[i * 3], a = +e[i * 3 + 1] || 0, q = +e[i * 3 + 2] || 0;
    if (op === 0) { b.pen.x = a; b.pen.y = q; c.fillStyle = DRAW_COLORS[b.pen.c] || '#000'; c.beginPath(); c.arc(a * k, q * k, (DRAW_W[b.pen.w] || 7) * k / 2, 0, TAU); c.fill(); }
    else if (op === 1) { c.strokeStyle = DRAW_COLORS[b.pen.c] || '#000'; c.lineWidth = (DRAW_W[b.pen.w] || 7) * k; c.beginPath(); c.moveTo(b.pen.x * k, b.pen.y * k); c.lineTo(a * k, q * k); c.stroke(); b.pen.x = a; b.pen.y = q; }
    else if (op === 2) { b.pen.c = clamp(a | 0, 0, DRAW_COLORS.length - 1); b.pen.w = clamp(q | 0, 0, 2); }
    else if (op === 3) boardClear(b); }
}

// ============ مين أحسن رسّام؟ ============
const Artist = {
  id: 'artist', controls: 'draw',
  desc: TR('الكل بيرسم نفس الإيموجي بنفس الوقت! بعدين بتطلع كل الرسمات على الشاشة، وكل واحد بيصوّت لأحلى رسمة (مش رسمته). كل صوت بـ300 نقطة. جولتين.'),
  hint: TR('ارسم الإيموجي اللي على جوالك، وبعدين صوّت لأحلى رسمة'),
  ui() { return { layout: 'info', title: '🖌️', text: TR('جهّز حالك ترسم!'), big: true }; },
  init(ps) { this.ps = ps; this.R = 2; this.r = -1; this.tot = {}; ps.forEach((p) => (this.tot[p.pid] = 0)); this.ph = 'ready'; this.t = 0; this.boards = {}; this.target = '🖌️'; },
  start() { this.next(); },
  next() {
    this.r++; if (this.r >= this.R) { this.over = true; this.ranking = rankBy(this.ps, (p) => this.tot[p.pid]); return; }
    this.target = pick(ALL_EMO); this.ph = 'draw'; this.t = 0; this.votes = {}; this.boards = {}; this.bot$ = {};
    for (const p of this.ps) { this.boards[p.pid] = makeBoard(200, 150); if (p.bot) this.bot$[p.pid] = { ops: sketchOps(this.target), k: 0, acc: 0, rate: 0 }; setUI(p, { layout: 'draw', target: this.target, title: TR('ارسم!') }); }
    for (const k in this.bot$) { const b = this.bot$[k]; b.rate = b.ops.length / 3 / rand(18, 30); }
    sfx('go');
  },
  update(dt) {
    this.t += dt;
    if (this.ph === 'draw') {
      for (const k in this.bot$) { const b = this.bot$[k]; b.acc += dt * b.rate; while (b.acc >= 1 && b.k * 3 < b.ops.length) { b.acc -= 1; boardApply(this.boards[k], { s: b.k, e: b.ops.slice(b.k * 3, b.k * 3 + 3) }); b.k++; } }
      if (this.t > 40) { this.ph = 'vote'; this.t = 0; sfx('whoosh'); for (const p of this.ps) setUI(p, { layout: 'pick', cols: 4, title: TR('صوّت لأحلى رسمة!'), options: this.ps.map((q) => ({ text: '', color: q.color, av: q.av, sub: q.name, dis: q === p })) }); }
    } else if (this.ph === 'vote') {
      if (this.t > 15 || this.ps.every((p) => this.votes[p.pid] != null || !p.online)) {
        this.ph = 'reveal'; this.t = 0; this.cnt = {}; for (const p of this.ps) this.cnt[p.pid] = 0;
        for (const k in this.votes) { const q = this.ps[this.votes[k]]; if (q) this.cnt[q.pid]++; }
        for (const p of this.ps) { const v = this.cnt[p.pid]; this.tot[p.pid] += v * 300; setUI(p, { layout: 'info', title: v ? '🏆 ' + v : '🖌️', text: '+' + v * 300, big: true, mood: v ? 'good' : null }); }
        sfx('win');
      }
    } else if (this.ph === 'reveal' && this.t > 5) this.next();
  },
  input(p, d) {
    if (this.ph === 'draw' && d.dw && this.boards[p.pid]) boardApply(this.boards[p.pid], d.dw);
    if (this.ph === 'vote' && d.c != null && this.votes[p.pid] == null) { const i = Number(d.c); if (i >= 0 && i < this.ps.length && this.ps[i] !== p) { this.votes[p.pid] = i; sfx('tap'); } }
  },
  bot(p) { if (this.ph !== 'vote' || this.votes[p.pid] != null) return; const ai = p.ai; if (ai.r !== this.r) { ai.r = this.r; ai.at = rand(2, 9); } if (this.t > ai.at) { const others = this.ps.map((q, i) => i).filter((i) => this.ps[i] !== p); const sc = others.map((i) => this.boards[this.ps[i].pid].n + rand(0, 200)); this.input(p, { c: others[sc.indexOf(Math.max(...sc))] }); } },
  draw(c) {
    const n = this.ps.length, cols = n <= 2 ? n : n <= 4 ? 2 : 4, rows = Math.ceil(n / cols), bw = Math.min(200, 880 / cols - 16), bh = bw * 0.75, gy = Math.min(bh + 44, 420 / rows);
    if (this.ph !== 'ready') { rrect(c, 380, 8, 200, 56, 28); c.fillStyle = 'rgba(0,0,0,.45)'; c.fill(); emo(c, this.target, 440, 36, 40); txt(c, this.ph === 'draw' ? Math.max(0, Math.ceil(40 - this.t)) : this.ph === 'vote' ? '🗳️' : '🏆', 525, 37, 24, '#fff', 'center', null); }
    else { emo(c, '🖌️', 480, 260, 120); return; }
    this.ps.forEach((p, i) => {
      const col = i % cols, row = (i / cols) | 0, x = 480 + (col - (cols - 1) / 2) * (bw + 18) - bw / 2, y = 86 + row * gy;
      rrect(c, x - 4, y - 4, bw + 8, bh + 8, 12); c.fillStyle = p.color; c.fill(); c.save(); rrect(c, x, y, bw, bh, 9); c.clip(); c.drawImage(this.boards[p.pid].cv, x, y, bw, bh); c.restore();
      blob(c, x + 14, y + bh + 18, 11, p.color, { noShadow: true, bot: p.bot }); txt(c, p.name, x + bw / 2, y + bh + 18, 14, '#fff');
      if (this.ph === 'reveal' && this.cnt[p.pid]) txt(c, '🏆 ' + this.cnt[p.pid], x + bw - 26, y + 18, 20, '#ffd23f');
      if (this.ph === 'vote' && this.votes[p.pid] != null) circle(c, x + bw - 10, y + bh + 18, 7, '#3ee08f');
    });
  },
};

// ============ الكراسي الموسيقية ============
const Chairs = {
  id: 'chairs', controls: 'stick', label: TR('اقعد! 🪑'),
  desc: TR('لفّوا حوالين الكراسي وهي الموسيقى شغالة. لما توقف الموسيقى، الكل بيركض ليقعد! عدد الكراسي أقل منكم بواحد، واللي ما بيلاقي كرسي بيطلع.'),
  hint: TR('لما توقف الموسيقى، روح لأقرب كرسي فاضي بسرعة!'),
  init(ps) { this.t = 0; this.n = ps.length; this.endAt = null; this.rounds = 0; this.A = { x: 40, y: 70, w: 880, h: 450 }; this.bs = spawnRing(ps, 480, 295, 220, 170, 20); this.rot = 0; this.newRound(); },
  newRound() { const al = this.bs.filter((b) => b.alive); this.nc = Math.max(1, al.length - 1); this.chairs = []; for (let i = 0; i < this.nc; i++) this.chairs.push({ a: (i / this.nc) * TAU, b: null }); this.ph = 'music'; this.t2 = 0; this.dur = rand(4, 9); al.forEach((b) => (b.sit = null)); if (this.rounds) musicStart(); this.rounds++; },
  cpos(ch) { const r = this.nc > 1 ? 95 : 0; return [480 + Math.cos(ch.a + this.rot) * r, 295 + Math.sin(ch.a + this.rot) * r * 0.8]; },
  update(dt) {
    this.t += dt; this.t2 += dt;
    if (this.ph === 'music') this.rot += dt * 0.7;
    for (const b of this.bs) if (b.sit) { const [x, y] = this.cpos(b.sit); b.x = x; b.y = y - 6; b.vx = b.vy = 0; }
    stepBodies(this, dt, { acc: 900, fr: 0.07, dash: 380, A: this.A });
    if (this.ph === 'music') {
      for (const b of this.bs) if (b.alive) { const near = this.chairs.find((ch) => { const [x, y] = this.cpos(ch); return Math.hypot(x - b.x, y - b.y) < 40; }); if (near) { const [x, y] = this.cpos(near); const d = Math.hypot(b.x - x, b.y - y) || 1; b.vx += ((b.x - x) / d) * 40; b.vy += ((b.y - y) / d) * 40; } }
      if (this.t2 > this.dur) { this.ph = 'stop'; this.t2 = 0; musicStop(); sfx('go'); shake(4); for (const b of this.bs) if (b.alive) vibe(b.p, [80, 40, 80]); }
    } else if (this.ph === 'stop') {
      for (const b of this.bs) { if (!b.alive || b.sit) continue; for (const ch of this.chairs) { if (ch.b) continue; const [x, y] = this.cpos(ch); if (Math.hypot(x - b.x, y - b.y) < 30) { ch.b = b; b.sit = ch; sfx('coin'); break; } } }
      if (this.t2 > 4 || this.chairs.every((ch) => ch.b)) {
        for (const b of this.bs) if (b.alive && !b.sit) knock(this, b, TR('ما لقيت كرسي! 🪑'));
        this.ph = 'gap'; this.t2 = 0;
      }
    } else if (this.ph === 'gap' && this.t2 > 1.6) {
      const left = this.bs.filter((b) => b.alive).length;
      if ((this.n > 1 ? left <= 1 : left === 0 || this.rounds >= 2) || this.t > 120) { this.over = true; musicStop(); this.ranking = elimRank(this); } else this.newRound();
    }
  },
  bot(p) {
    const b = bodyOf(this, p); if (!b || !b.alive || b.sit) return; p.in.a = 0; const ai = p.ai;
    if (this.ph === 'music') { const a = Math.atan2(b.y - 295, b.x - 480) + 0.6; steer(p, 480 + Math.cos(a) * 180, 295 + Math.sin(a) * 140, b.x, b.y, 0.1); ai.re = rand(0.12, 0.5); }
    else if (this.ph === 'stop') { if (this.t2 < (ai.re || 0.3)) return; const free = this.chairs.filter((ch) => !ch.b); if (!free.length) return; const ch = free.reduce((m, q) => { const [x1, y1] = this.cpos(q), [x2, y2] = this.cpos(m); return Math.hypot(x1 - b.x, y1 - b.y) < Math.hypot(x2 - b.x, y2 - b.y) ? q : m; }); const [x, y] = this.cpos(ch); steer(p, x, y, b.x, b.y, 0.05); }
  },
  draw(c) {
    const A = this.A;
    drawLayer(c, 'chairs-st', (b) => {
      // غرفة كاملة: باركيه عالأرض كلها، وحيط بورق جدران فوق
      flNoINK(() => { const F = { x: 0, y: 0, w: W, h: H }, R0 = llRng(22); flPlanks(b, F, 34, '#c98a4b', R0);
        const wg = b.createLinearGradient(0, 0, 0, 58); wg.addColorStop(0, '#6d3b5e'); wg.addColorStop(1, '#8e4f7a'); b.fillStyle = wg; b.fillRect(0, 0, W, 58);
        b.fillStyle = 'rgba(255,255,255,.08)'; for (let x = 0; x < W; x += 28) b.fillRect(x, 0, 12, 58);
        b.fillStyle = '#4a2a18'; b.fillRect(0, 56, W, 10); b.fillStyle = '#7a4a2a'; b.fillRect(0, 56, W, 4); b.fillStyle = 'rgba(0,0,0,.25)'; b.fillRect(0, 66, W, 8);
        for (const x of [150, 480, 810]) { b.fillStyle = '#3b2412'; b.fillRect(x - 38, 8, 76, 42); b.fillStyle = '#fff2c6'; b.fillRect(x - 32, 13, 64, 32); b.fillStyle = '#ffd23f'; b.beginPath(); b.arc(x - 10, 26, 6, 0, TAU); b.fill(); b.fillStyle = '#5aa86a'; b.beginPath(); b.moveTo(x - 32, 45); b.lineTo(x - 6, 30); b.lineTo(x + 14, 40); b.lineTo(x + 32, 28); b.lineTo(x + 32, 45); b.fill(); }
        const vg = b.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, W * 0.7); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.35)'); b.fillStyle = vg; b.fillRect(0, 0, W, H); });
      flNoINK(() => { const R = llRng(21); flClip(b, A, 22);
        const cx = A.x + A.w / 2, cy = A.y + A.h / 2; b.fillStyle = 'rgba(0,0,0,.18)'; b.beginPath(); b.ellipse(cx, cy + 6, 250, 150, 0, 0, TAU); b.fill();
        for (const [rx, ry, col] of [[250, 150, '#8e2a4f'], [232, 134, '#c2416c'], [200, 110, '#8e2a4f'], [180, 96, '#f0b84a'], [168, 86, '#c2416c']]) { b.fillStyle = col; b.beginPath(); b.ellipse(cx, cy, rx, ry, 0, 0, TAU); b.fill(); }
        b.strokeStyle = 'rgba(255,230,150,.6)'; b.lineWidth = 3; b.setLineDash([10, 8]); b.beginPath(); b.ellipse(cx, cy, 214, 122, 0, 0, TAU); b.stroke(); b.setLineDash([]);
        b.restore(); });
    });
    if (this.ph === 'music') { const o = INK_ON; INK_ON = false; c.save(); rrect(c, A.x, A.y, A.w, A.h, 22); c.clip(); c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 4; i++) { const a = this.t * (0.9 + i * 0.25) + i * 1.6, x = A.x + A.w / 2 + Math.cos(a) * A.w * 0.32, y = A.y + A.h / 2 + Math.sin(a * 1.3) * A.h * 0.3, g = c.createRadialGradient(x, y, 0, x, y, 120); const col = ['255,80,160', '80,200,255', '255,210,60', '140,255,120'][i]; g.addColorStop(0, `rgba(${col},.28)`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x - 120, y - 120, 240, 240); }
      c.restore(); INK_ON = o; }
    else if (this.ph === 'stop') { c.save(); rrect(c, A.x, A.y, A.w, A.h, 22); c.lineWidth = 6; c.strokeStyle = 'rgba(239,68,68,.85)'; c.stroke(); c.restore(); }
    for (const ch of this.chairs) { const [x, y] = this.cpos(ch); rrect(c, x - 18, y - 30, 36, 18, 6); c.fillStyle = '#92400e'; c.fill(); rrect(c, x - 20, y - 10, 40, 14, 6); c.fillStyle = ch.b ? shade(ch.b.p.color, -0.2) : '#b45309'; c.fill(); c.fillStyle = '#78350f'; c.fillRect(x - 17, y + 4, 4, 14); c.fillRect(x + 13, y + 4, 4, 14); }
    // اللي لحق كرسي قاعد عليه، والباقي عم يمشوا حوالين الكراسي
    drawBodies(c, this.bs, { opt: (b) => (b.sit ? { pose: 'sit', lift: b.r * 1.05, noShadow: true, ring: false } : null) });
    if (this.ph === 'music') { for (let i = 0; i < 3; i++) emo(c, i % 2 ? '🎵' : '🎶', 380 + i * 100, 40 + Math.sin(this.t * 4 + i) * 8, 30); }
    else if (this.ph === 'stop') txt(hudC(c), TR('اقعدوا!!'), 480, 40, 40, '#ef4444', 'center', '#fff');
    txt(hudC(c), aliveText(this.bs.filter((b) => b.alive).length), 110, 32, 17, '#ffd23f');
  },
};

// ============ مين الكذّاب؟ ============
const Liar = {
  id: 'liar', controls: 'choice',
  desc: TR('الكل بياخد نفس الإيموجي على جواله… إلا واحد بياخد إيموجي مختلف! احكوا عنه بدون ما تقولوا اسمه، وبعدين صوّتوا مين الكذّاب. 3 جولات.'),
  hint: TR('شوف إيموجيك سرّاً، احكي عنه بكلمة، وصوّت للكذّاب'),
  ui() { return { layout: 'info', title: '🤫', text: TR('ما تفرجي جوالك لحدا!'), big: true }; },
  init(ps) { this.ps = ps; this.R = 3; this.r = -1; this.tot = {}; ps.forEach((p) => (this.tot[p.pid] = 0)); this.ph = 'ready'; this.t = 0; },
  start() { this.next(); },
  next() {
    this.r++; if (this.r >= this.R) { this.over = true; this.ranking = rankBy(this.ps, (p) => this.tot[p.pid]); return; }
    const set = pick(EMO_SETS); this.common = pick(set); this.fake = pick(set.filter((e) => e !== this.common)); this.liar = pick(this.ps); this.votes = {}; this.ph = 'look'; this.t = 0;
    for (const p of this.ps) setUI(p, { layout: 'info', title: p === this.liar ? this.fake : this.common, text: TR('هاد إيموجيك 🤫 لا تقول اسمه!'), big: true, btn: isVip(p) ? TR('خلصنا حكي، يلا نصوّت') : null });
  },
  startVote() { this.ph = 'vote'; this.t = 0; sfx('whoosh'); for (const p of this.ps) setUI(p, { layout: 'pick', cols: 4, title: TR('مين الكذّاب؟ 🕵️'), options: this.ps.map((q) => ({ text: '', color: q.color, av: q.av, sub: q.name, dis: q === p })) }); },
  update(dt) {
    this.t += dt;
    if (this.ph === 'look' && this.t > 40) this.startVote();
    else if (this.ph === 'vote' && (this.t > 15 || this.ps.every((p) => this.votes[p.pid] != null || !p.online))) {
      this.ph = 'reveal'; this.t = 0; this.cnt = {}; this.ps.forEach((p) => (this.cnt[p.pid] = 0)); for (const k in this.votes) { const q = this.ps[this.votes[k]]; if (q) this.cnt[q.pid]++; }
      const mx = Math.max(...Object.values(this.cnt)); const top = this.ps.filter((p) => this.cnt[p.pid] === mx); this.caught = mx > 0 && top.length === 1 && top[0] === this.liar;
      for (const p of this.ps) { let v = 0; if (p === this.liar) v = this.caught ? 0 : 800; else if (this.ps[this.votes[p.pid]] === this.liar) v = 500; this.tot[p.pid] += v; setUI(p, { layout: 'info', title: p === this.liar ? (this.caught ? '😱' : '😎') : v ? '🕵️ ✅' : '❌', text: '+' + v, big: true, mood: v ? 'good' : 'bad' }); }
      sfx(this.caught ? 'right' : 'win');
    } else if (this.ph === 'reveal' && this.t > 5.5) this.next();
  },
  input(p, d) {
    if (this.ph === 'look' && d.btn && isVip(p)) { this.startVote(); return; }
    if (this.ph === 'vote' && d.c != null && this.votes[p.pid] == null) { const i = Number(d.c); if (i >= 0 && i < this.ps.length && this.ps[i] !== p) { this.votes[p.pid] = i; sfx('tap'); } }
  },
  bot(p) { if (this.ph !== 'vote' || this.votes[p.pid] != null) return; const ai = p.ai; if (ai.r !== this.r) { ai.r = this.r; ai.at = rand(2, 10); } if (this.t > ai.at) { const others = this.ps.map((q, i) => i).filter((i) => this.ps[i] !== p); const li = this.ps.indexOf(this.liar); this.input(p, { c: p !== this.liar && Math.random() < 0.35 ? li : pick(others) }); } },
  draw(c) {
    if (this.ph === 'ready') { emo(c, '🕵️', 480, 250, 120); return; }
    const n = this.ps.length, gap = Math.min(110, 860 / n);
    if (this.ph === 'look') { txt(c, TR('🗣️ كل واحد يوصف إيموجيه بكلمة… بدون ما يقول اسمه!'), 480, 90, 24, '#fff'); txt(c, Math.max(0, Math.ceil(40 - this.t)), 480, 170, 70, '#ffd23f', 'center', null); emo(c, '🤫', 480, 260, 70); }
    if (this.ph === 'vote') { txt(c, TR('🗳️ مين الكذّاب؟'), 480, 100, 40, '#fff'); txt(c, Math.max(0, Math.ceil(15 - this.t)), 480, 170, 50, '#ffd23f', 'center', null); }
    if (this.ph === 'reveal') { emo(c, this.common, 330, 170, 110); txt(c, '≠', 480, 170, 70, '#fff', 'center', null); emo(c, this.fake, 630, 170, 110); txt(c, this.caught ? TR('انمسك الكذّاب! 🕵️') : TR('الكذّاب ضحك عليكم! 😎'), 480, 285, 30, this.caught ? '#3ee08f' : '#ffd23f'); }
    this.ps.forEach((p, i) => { const x = 480 + (i - (n - 1) / 2) * gap, y = 420; const L = this.ph === 'reveal' && p === this.liar; podium(c, x, y + 24, 24, p.color);
      blob(c, x, y, L ? 28 : 22, p.color, { name: p.name, nameSize: 13, bot: p.bot, crown: false, happy: L && !this.caught, dead: L && this.caught });
      if (L) emo(c, '🕵️', x + 22, y - 30, 24);
      if (this.ph === 'vote' && this.votes[p.pid] != null) circle(c, x + 18, y - 18, 7, '#3ee08f');
      if (this.ph === 'reveal') txt(c, '🗳️' + this.cnt[p.pid], x, y + 42, 15, '#fff', 'center', null); });
  },
};

// ============ تحدّي الفريق: احموا الكعكة ============
const Cake = {
  id: 'cake', controls: 'stick', label: TR('دفعة 💥'),
  desc: TR('كلنا فريق واحد! النمل جاي ياكل الكعكة 🎂 من كل الجهات. ادفشوه لبرّا قبل ما يوصل. كل نملة بتطلّعها بتاخد عليها نقطة. احموها 45 ثانية!'),
  hint: TR('ادفش النمل لبعيد عن الكعكة بالعصا والزر'),
  init(ps) { this.t = 0; this.D = 70; this.ps = ps; this.A = { x: 30, y: 66, w: 900, h: 456 }; this.bs = spawnRing(ps, 480, 294, 130, 100, 20); this.sc = {}; ps.forEach((p) => (this.sc[p.pid] = 0)); this.ants = []; this.sp = 1; this.hp = 20; this.endAt = null; },
  update(dt) {
    this.t += dt; this.sp -= dt;
    if (this.sp <= 0) { this.sp = Math.max(0.25, 0.9 - this.t * 0.014); const side = randi(0, 3), A = this.A; const [x, y] = side === 0 ? [A.x + 10, rand(A.y, A.y + A.h)] : side === 1 ? [A.x + A.w - 10, rand(A.y, A.y + A.h)] : side === 2 ? [rand(A.x, A.x + A.w), A.y + 10] : [rand(A.x, A.x + A.w), A.y + A.h - 10]; this.ants.push({ x, y, vx: 0, vy: 0, r: 12, m: 0.5, dash: 0, st: 0, last: null }); }
    stepBodies(this, dt, { acc: 900, fr: 0.07, dash: 500, A: this.A });
    for (let i = this.ants.length - 1; i >= 0; i--) {
      const a = this.ants[i]; a.st -= dt; const dx = 480 - a.x, dy = 294 - a.y, d = Math.hypot(dx, dy) || 1; const sp = 55 + this.t * 1.2;
      if (a.st <= 0) { a.vx = lerp(a.vx, (dx / d) * sp, Math.min(1, dt * 4)); a.vy = lerp(a.vy, (dy / d) * sp, Math.min(1, dt * 4)); } else { const f = Math.pow(0.2, dt); a.vx *= f; a.vy *= f; }
      a.x += a.vx * dt; a.y += a.vy * dt;
      for (const b of this.bs) { const h = collide(b, a); if (h > 40) { a.st = 0.9; a.last = b.p; } }
      if (d < 46) { this.ants.splice(i, 1); this.hp--; sfx('hit'); shake(5); burst(480, 294, '#fbcfe8', 10, 160, 0.4, 4); continue; }
      const A = this.A; if (a.x < A.x - 4 || a.x > A.x + A.w + 4 || a.y < A.y - 4 || a.y > A.y + A.h + 4) { this.ants.splice(i, 1); if (a.last) { this.sc[a.last.pid]++; sfx('coin'); } }
    }
    if (this.t >= this.D || this.hp <= 0) if (endSoon(this, 1.5)) { this.over = true; this.ranking = rankBy(this.ps, (p) => this.sc[p.pid]); }
  },
  bot(p) {
    const b = bodyOf(this, p); if (!b) return; p.in.a = 0; if (!this.ants.length) { steer(p, 480 + Math.cos(this.t + b.r) * 90, 294 + Math.sin(this.t + b.r) * 70, b.x, b.y, 0.2); return; }
    const a = this.ants.reduce((m, q) => (Math.hypot(q.x - 480, q.y - 294) + Math.hypot(q.x - b.x, q.y - b.y) * 0.5 < Math.hypot(m.x - 480, m.y - 294) + Math.hypot(m.x - b.x, m.y - b.y) * 0.5 ? q : m));
    const ox = a.x - 480, oy = a.y - 294, ol = Math.hypot(ox, oy) || 1; steer(p, a.x - (ox / ol) * 26, a.y - (oy / ol) * 26, b.x, b.y, 0.1);
    if (Math.hypot(a.x - b.x, a.y - b.y) < 50 && b.cd <= 0 && Math.random() < 0.2) { b.fx = ox / ol; b.fy = oy / ol; p.in.a = 1; }
  },
  draw(c) {
    rrect(c, this.A.x, this.A.y, this.A.w, this.A.h, 22); c.fillStyle = '#4d7c0f'; c.fill(); if (sprOK) { c.save(); rrect(c, this.A.x, this.A.y, this.A.w, this.A.h, 22); c.clip(); drawLayerRect(c, 'cake-grass', (b) => { texFill(b, 't_grass', 0, 0, W, H, 0, 52, 0.05); for (let i = 0; i < 10; i++) spr(b, i % 2 ? 'p_bush' : 'p_grass', 60 + ((i * 263) % 840), 80 + ((i * 151) % 420), 30); }, this.A.x, this.A.y, this.A.w, this.A.h); c.restore(); }
    for (let y = 0; y < 8; y++) for (let x = 0; x < 10; x++) if ((x + y) % 2 === 0) { c.fillStyle = 'rgba(239,68,68,.55)'; c.fillRect(230 + x * 50, 100 + y * 50, 50, 50); } else { c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(230 + x * 50, 100 + y * 50, 50, 50); }
    drawWatermelon(c, 272, 146, 0.95); drawJuice(c, 690, 446, 0.95); drawSandwich(c, 690, 146, 0.95); drawCake(c, 480, 292, 1, this.t, this.hp);
    for (const a of this.ants) { c.save(); c.translate(a.x, a.y); c.rotate(Math.atan2(a.vy, a.vx)); circle(c, -8, 0, 6, '#1c1917'); circle(c, 0, 0, 5, '#292524'); circle(c, 8, 0, 6, '#1c1917'); c.strokeStyle = '#1c1917'; c.lineWidth = 1.5; for (const s of [-1, 1]) for (const k of [-5, 0, 5]) { c.beginPath(); c.moveTo(k, 0); c.lineTo(k + 3, s * 9); c.stroke(); } c.restore(); }
    drawBodies(c, this.bs);
    rrect(c, 330, 14, 300, 18, 9); c.fillStyle = 'rgba(0,0,0,.45)'; c.fill(); rrect(c, 330, 14, 300 * Math.max(0, this.hp) / 20, 18, 9); c.fillStyle = this.hp > 8 ? '#f472b6' : '#ef4444'; c.fill(); emo(c, '🎂', 312, 23, 22);
    txt(c, Math.max(0, Math.ceil(this.D - this.t)), 660, 24, 20, '#fff'); scoreChips(c, this.ps, (p) => this.sc[p.pid], 52);
  },
};

// ============ الخشبة المتوازنة ============
const Balance = {
  id: 'balance', controls: 'stick', label: TR('نطّ! 🦘'),
  desc: TR('كلكم واقفين على خشبة فوق صخرة، وهي بتميل حسب وزنكم! والحجار بتنزل من السما على أطرافها وبتقلب الميلان. فيكم تنطّوا وتطلعوا فوق بعض! والخشبة عم تحترق من الطرفين… آخر واحد بيضل فوقها بيربح!'),
  hint: TR('امشي بالعصا، والزر لتنطّ فوق غيرك أو تهرب من الحجر'),
  init(ps) {
    this.t = 0; this.n = ps.length; this.endAt = null; this.L0 = 760; this.L = this.L0; this.th = 0; this.om = 0; this.px = 480; this.py = 330;
    this.bs = ps.map((p, i) => ({ p, s: ps.length > 1 ? -300 + (i * 600) / (ps.length - 1) : 0, v: 0, alive: true, r: 20, elim: 0, f: 1, h: 0, vh: 0, on: null, off: 0, pa: 0, cd: 0 }));
    this.wind = 0; this.wt = 6; this.rocks = []; this.rt = 4;
  },
  above(q, b) { for (let x = q.on, k = 0; x && k < 9; x = x.on, k++) if (x === b) return true; return false; },
  update(dt) {
    this.t += dt; this.L = Math.max(170, this.L0 - Math.max(0, this.t - 5) * 11);
    this.wt -= dt; if (this.wt <= 0) { this.wt = rand(5, 9); this.wind = rand(-1, 1) * 260; popEmo(this.wind > 0 ? 120 : 840, 140, '💨'); sfx('whoosh'); }
    this.wind *= Math.pow(0.4, dt);
    let tq = 0; for (const b of this.bs) if (b.alive) tq += b.s;
    this.om += (tq * 0.0000065 * 60 - this.om * 1.4 - this.th * 0.25) * dt;
    this.th = clamp(this.th + this.om * dt, -0.55, 0.55); if (Math.abs(this.th) >= 0.55) this.om *= 0.3;
    const cs = Math.cos(this.th), sn = Math.sin(this.th);
    // حجار من السما
    this.rt -= dt;
    if (this.rt <= 0) { this.rt = rand(3, 5.5) * (this.t > 30 ? 0.7 : 1); const side = Math.random() < 0.5 ? -1 : 1; this.rocks.push({ s: side * rand(0.28, 0.46) * this.L, x: 0, y: -50, vx: 0, vy: 0, r: 20, warn: 1.1, hit: 0, rot: 0 }); }
    for (const k of [...this.rocks]) {
      if (k.warn > 0) { k.warn -= dt; k.x = this.px + k.s * cs; continue; }
      k.vy += 1700 * dt; k.x += k.vx * dt; k.y += k.vy * dt; k.rot += dt * (k.hit ? 8 : 2);
      if (!k.hit) {
        const yp = this.py + Math.tan(this.th) * (k.x - this.px) - 6, ss = (k.x - this.px) / cs;
        if (k.y + k.r >= yp && Math.abs(ss) < this.L / 2) {
          k.hit = 1; const sg = Math.sign(ss) || 1; this.om += sg * (0.7 + 1.1 * Math.abs(ss) / (this.L / 2));
          k.vy = -380; k.vx = sg * 230; shake(6); sfx('boom'); puff(k.x, yp, 60, 0.6); burst(k.x, yp, ['#9ca3af', '#d6a26b', '#6b7280'], 14, 240, 0.5, 6);
          for (const b of this.bs) if (b.alive && Math.abs(b.s - ss) < b.r + k.r + 14 && b.h < 40) { b.on = null; b.v += (Math.sign(b.s - ss) || sg) * 650; b.vh = 380; b.h = Math.max(b.h, 1); const [x, y] = this.pos(b); popEmo(x, y - 40, '💫'); vibe(b.p, [80]); }
        }
      }
      if (k.y > H + 80) this.rocks.splice(this.rocks.indexOf(k), 1);
    }
    const al = this.bs.filter((b) => b.alive).sort((a, q) => a.h - q.h);
    for (const b of al) {
      const inp = clamp(b.p.in.x || 0, -1, 1); if (Math.abs(inp) > 0.15) b.f = Math.sign(inp);
      const a = b.p.in.a ? 1 : 0, jump = a && !b.pa; b.pa = a; b.cd -= dt;
      if (b.on && !b.on.alive) { b.on = null; b.vh = 0; }
      if (jump && (b.h <= 0 || b.on) && b.cd <= 0) { b.vh = 560; b.on = null; b.h = Math.max(b.h, 1); b.cd = 0.35; sfx('boing'); }
      if (b.on) {
        b.off += inp * 150 * dt; b.s = b.on.s + b.off; b.h = b.on.h + b.on.r * 2.8; b.v = b.on.v;
        if (Math.abs(b.off) > b.r * 1.15) { b.on = null; b.vh = 60; }
        continue;
      }
      const air = b.h > 0;
      b.v += (inp * 900 * (air ? 0.55 : 1) + (air ? 0 : sn * 900) + this.wind) * dt; b.v *= Math.pow(air ? 0.5 : 0.12, dt); b.s += b.v * dt;
      if (air) {
        const pv = b.h; b.vh -= 1500 * dt; b.h += b.vh * dt;
        if (b.vh < 0) for (const q of al) {
          if (q === b || this.above(q, b) || Math.abs(q.s - b.s) > q.r) continue;
          const top = q.h + q.r * 2.8; if (b.h <= top && pv >= top - 6) { b.on = q; b.off = b.s - q.s; b.h = top; b.vh = 0; sfx('plop'); if (this.t - (b.ec || -9) > 3) { b.ec = this.t; const [x, y] = this.pos(b); popEmo(x, y - 36, pick(['😆', '🤪', '😂'])); } break; }
        }
        if (!b.on && b.h <= 0) { b.h = 0; b.vh = 0; this.om += b.s * 0.0000035 * 60; }
      }
    }
    const gr = al.filter((b) => b.h <= 0 && !b.on).sort((a, q) => a.s - q.s);
    for (let i = 0; i + 1 < gr.length; i++) { const a = gr[i], q = gr[i + 1], d = q.s - a.s, m = a.r + q.r; if (d < m) { const o = (m - d) / 2; a.s -= o; q.s += o; const rv = a.v - q.v; if (rv > 0) { a.v -= rv * 0.9; q.v += rv * 0.9; if (rv > 200) sfx('tap'); } } }
    for (const b of al) if (b.h <= 0 && !b.on && Math.abs(b.s) > this.L / 2) { b.alive = false; b.elim = this.t; const [x, y] = this.pos(b); flyAway(x, y, b.r, b.p.color); burst(x, y, b.p.color, 14, 220, 0.6, 5); knockedOut(b.p, TR('وقعت! 🪵')); }
    const left = this.bs.filter((b) => b.alive).length;
    if ((this.n > 1 ? left <= 1 : left === 0 || this.t > 40) || this.t > 75) if (endSoon(this)) { this.over = true; this.ranking = rankBy(this.bs.map((b) => b.p), (p) => { const b = this.bs.find((q) => q.p === p); return b.alive ? 1e6 - Math.abs(b.s) : b.elim; }); }
  },
  pos(b) { const c = Math.cos(this.th), s = Math.sin(this.th), up = b.r + 8 + b.h; return [this.px + b.s * c + s * up, this.py + b.s * s - c * up]; },
  bot(p) {
    const b = this.bs.find((q) => q.p === p); if (!b || !b.alive) return; const ai = p.ai; ai.w = (ai.w || 0) - 1 / 60; if (ai.w > 0) return; ai.w = rand(0.1, 0.3);
    p.in.a = 0;
    let others = 0; for (const q of this.bs) if (q.alive && q !== b) others += q.s;
    let target = clamp(-others * 0.8 - this.th * 300, -this.L / 2 + 50, this.L / 2 - 50); if (Math.random() < 0.15) target += rand(-120, 120);
    const rk = this.rocks.find((k) => !k.hit && Math.abs(k.s - b.s) < 70);
    if (rk) { target = b.s + (b.s > rk.s ? 90 : -90); if (rk.warn <= 0.15 && Math.random() < 0.6) p.in.a = 1; }
    else if (Math.random() < 0.025) p.in.a = 1;
    const d = target - b.s; p.in.x = Math.abs(d) < 18 ? 0 : d > 0 ? 1 : -1; if (Math.abs(b.s) > this.L / 2 - 45) p.in.x = b.s > 0 ? -1 : 1;
  },
  draw(c) {
    drawLayer(c, 'balance-bg', (b) => {
      const g = b.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#ff9a5a'); g.addColorStop(0.5, '#f4628a'); g.addColorStop(1, '#5b2a86'); b.fillStyle = g; b.fillRect(0, 0, W, H);
      circle(b, 480, 210, 90, 'rgba(255,236,170,.55)'); circle(b, 480, 210, 64, '#ffe9a8');
      for (const [col, base, amp] of [['#7a3b8f', 400, 60], ['#4c2370', 450, 40]]) { b.fillStyle = col; b.beginPath(); b.moveTo(0, H); for (let x = 0; x <= W; x += 40) b.lineTo(x, base - Math.abs(Math.sin(x * 0.011 + amp)) * amp); b.lineTo(W, H); b.fill(); }
      b.fillStyle = '#2a1245'; b.fillRect(0, 470, W, 70);
      b.fillStyle = '#3d2a1e'; b.beginPath(); b.moveTo(480, 334); b.lineTo(420, 480); b.lineTo(540, 480); b.fill(); b.fillStyle = '#5a3d2b'; b.beginPath(); b.moveTo(480, 334); b.lineTo(452, 480); b.lineTo(500, 480); b.fill();
    });
    c.save(); c.translate(this.px, this.py); c.rotate(this.th);
    const L = this.L; rrect(c, -L / 2, 2, L, 18, 6); c.fillStyle = 'rgba(0,0,0,.3)'; c.fill();
    rrect(c, -L / 2, -6, L, 18, 6); c.fillStyle = '#b7793f'; c.fill(); c.fillStyle = '#d49a5c'; c.fillRect(-L / 2 + 4, -5, L - 8, 5);
    c.strokeStyle = 'rgba(90,50,20,.5)'; c.lineWidth = 2; for (let x = -L / 2 + 40; x < L / 2; x += 70) { c.beginPath(); c.moveTo(x, -4); c.lineTo(x + 18, 10); c.stroke(); }
    for (const sgn of [-1, 1]) { const ex = (sgn * L) / 2; c.fillStyle = '#2b1a10'; c.fillRect(ex - (sgn > 0 ? 10 : 0), -6, 10, 18); for (let k = 0; k < 4; k++) { const fx = ex + rand(-6, 6), fy = -8 - rand(0, 26); circle(c, fx, fy, rand(4, 10), pick(['#ffd23f', '#ff8c42', '#ff4d6d'])); } }
    // ظل الحجر قبل ما ينزل
    for (const k of this.rocks) if (!k.hit && Math.abs(k.s) < L / 2) { const a = k.warn > 0 ? 1 - k.warn / 1.1 : 1; c.globalAlpha = 0.35 + 0.4 * Math.abs(Math.sin(this.t * 12)); c.fillStyle = '#ef4444'; c.beginPath(); c.ellipse(k.s, -8, 10 + a * 16, 5 + a * 3, 0, 0, Math.PI * 2); c.fill(); c.globalAlpha = 1; }
    c.restore();
    circle(c, this.px, this.py + 4, 10, '#6b4a33');
    for (const k of this.rocks) {
      if (k.warn > 0) { txt(c, '⚠️', k.x, 40 + Math.sin(this.t * 14) * 3, 24, '#fff', 'center', null); continue; }
      c.save(); c.translate(k.x, k.y); c.rotate(k.rot); c.fillStyle = '#57534e'; c.beginPath(); for (let i = 0; i < 8; i++) { const an = (i / 8) * Math.PI * 2, rr = k.r * (0.82 + ((i * 37) % 5) * 0.06); c.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); } c.closePath(); c.fill();
      c.fillStyle = '#a8a29e'; c.beginPath(); c.arc(-k.r * 0.25, -k.r * 0.3, k.r * 0.38, 0, Math.PI * 2); c.fill(); c.restore();
    }
    const vis = this.bs.filter((b) => b.alive).sort((a, q) => a.h - q.h);
    for (const b of vis) { const [x, y] = this.pos(b); c.save(); c.translate(x, y); c.rotate(this.th); blob(c, 0, 0, b.r, b.p.color, { lx: clamp(b.v / 400, -1, 1), walk: b.on || b.h > 0 ? 0 : Math.abs(b.v) / 220, name: b.p.name, bot: b.p.bot, noShadow: true, pose: Math.abs(b.v) < 70 && !(b.h > 0) ? 'balance' : null }); c.restore(); }
    rrect(c, 380, 14, 200, 36, 18); c.fillStyle = 'rgba(14,6,40,.55)'; c.fill();
    txt(hudC(c), aliveText(this.bs.filter((b) => b.alive).length), 480, 32, 17, '#fff', 'center', null);
    const tilt = this.th / 0.55; rrect(c, 330, 58, 300, 10, 5); c.fillStyle = 'rgba(0,0,0,.35)'; c.fill(); circle(c, 480 + tilt * 145, 63, 9, Math.abs(tilt) > 0.6 ? '#f2545b' : '#6cc644');
  },
};

// ============ برج المكعبات ============
const Stack = {
  id: 'stack', controls: 'tap', label: TR('نزّل! ⬇️'),
  desc: TR('كل واحد عنده برج. المكعب عم يتحرك يمين ويسار، اضغط لتنزّله فوق البرج! اللي بيطلع برّا بينقص، وإذا نزّلته بالضبط بتاخد «ممتاز!». أعلى برج بيربح.'),
  hint: TR('اضغط لما المكعب يكون فوق البرج تماماً'),
  init(ps) {
    this.t = 0; this.D = 70; this.ps = ps; this.endAt = null; const n = ps.length; this.cw = Math.min(150, 920 / n); this.x0 = 480 - (this.cw * n) / 2; this.BH = 22;
    this.st = ps.map((p, i) => ({ p, i, blocks: [{ x: 0, w: this.cw * 0.7 }], cur: { x: 0, w: this.cw * 0.7 }, dir: 1, sp: rand(110, 130), done: 0, cam: 0, perf: 0, fall: [], msg: 0 }));
  },
  drop(s) {
    if (s.done) return; const top = s.blocks[s.blocks.length - 1], c = s.cur;
    const l = Math.max(top.x - top.w / 2, c.x - c.w / 2), r = Math.min(top.x + top.w / 2, c.x + c.w / 2), ov = r - l;
    if (ov <= 0) { s.done = this.t; s.fall.push({ x: c.x, w: c.w, y: s.blocks.length, vy: 0, rot: 0 }); sfx('fall'); vibe(s.p, [200]); setUI(s.p, { layout: 'info', title: '🧱 ' + (s.blocks.length - 1), text: TR('خلص برجك!'), big: true }); return; }
    if (Math.abs(c.x - top.x) < 4) { s.blocks.push({ x: top.x, w: top.w }); s.perf++; s.msg = 1; sfx('right'); vibe(s.p, [30, 30, 30]); }
    else { const nx = (l + r) / 2; if (c.w - ov > 1) s.fall.push({ x: c.x > top.x ? r + (c.w - ov) / 2 : l - (c.w - ov) / 2, w: c.w - ov, y: s.blocks.length, vy: 0, rot: 0 }); s.blocks.push({ x: nx, w: ov }); sfx('hit'); }
    const nb = s.blocks[s.blocks.length - 1]; s.cur = { x: (s.blocks.length % 2 ? -1 : 1) * this.cw * 0.45, w: nb.w }; s.dir = s.cur.x < 0 ? 1 : -1; s.sp *= 1.05;
  },
  input(p, d) { if (!d.tap) return; const s = this.st.find((q) => q.p === p); if (s) this.drop(s); },
  update(dt) {
    this.t += dt;
    for (const s of this.st) {
      s.msg = Math.max(0, s.msg - dt * 1.5);
      if (!s.done) { s.cur.x += s.dir * s.sp * dt; const lim = this.cw * 0.5; if (s.cur.x > lim) { s.cur.x = lim; s.dir = -1; } if (s.cur.x < -lim) { s.cur.x = -lim; s.dir = 1; } }
      for (const f of s.fall) { f.vy += 900 * dt; f.y -= (f.vy * dt) / this.BH; f.rot += dt * 3; }
      s.fall = s.fall.filter((f) => f.y > -20);
      const tgt = Math.max(0, s.blocks.length - 9); s.cam = lerp(s.cam, tgt, Math.min(1, dt * 4));
    }
    if (this.t >= this.D || this.st.every((s) => s.done || !s.p.online)) if (endSoon(this, 1.2)) { this.over = true; this.ranking = rankBy(this.ps, (p) => { const s = this.st.find((q) => q.p === p); return s.blocks.length * 100 + s.perf; }); }
  },
  bot(p) { const s = this.st.find((q) => q.p === p); if (!s || s.done) return; const top = s.blocks[s.blocks.length - 1], ai = p.ai; if (ai.n !== s.blocks.length) { ai.n = s.blocks.length; ai.err = rand(-1, 1) * (3 + s.blocks.length * 0.9); } if (Math.abs(s.cur.x - (top.x + ai.err)) < 3 + s.sp * 0.012) this.input(p, { tap: 1 }); },
  draw(c) {
    drawLayer(c, 'stack-bg', (b) => { const g = b.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1e3a8a'); g.addColorStop(1, '#7dd3fc'); b.fillStyle = g; b.fillRect(0, 0, W, H); if (scene(b, 'castles', 100, 'rgba(30,58,138,.25)', 505)) return; for (let i = 0; i < 6; i++) { b.globalAlpha = 0.6; const x = 80 + i * 160, y = 90 + (i % 3) * 60; circle(b, x, y, 22, '#fff'); circle(b, x + 24, y - 8, 26, '#fff'); circle(b, x + 50, y, 20, '#fff'); } b.globalAlpha = 1; b.fillStyle = '#365314'; b.fillRect(0, 500, W, 40); b.fillStyle = '#4d7c0f'; b.fillRect(0, 500, W, 6); });
    const BH = this.BH, gy = 500;
    for (const s of this.st) {
      const cx = this.x0 + this.cw * (s.i + 0.5);
      c.save(); rrect(c, cx - this.cw / 2 + 4, 60, this.cw - 8, 440, 12); c.clip();
      const col = s.p.color;
      const yOf = (k) => gy - (k - s.cam + 1) * BH;
      s.blocks.forEach((bk, k) => { const y = yOf(k); if (y < 40 || y > gy) return; rrect(c, cx + bk.x - bk.w / 2, y, bk.w, BH - 2, 5); c.fillStyle = k === 0 ? '#57534e' : shade(col, -0.25 + (k % 3) * 0.12); c.fill(); c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(cx + bk.x - bk.w / 2 + 3, y + 2, bk.w - 6, 4); });
      for (const f of s.fall) { const y = yOf(f.y); c.save(); c.translate(cx + f.x, y + BH / 2); c.rotate(f.rot); c.fillStyle = shade(col, -0.1); c.fillRect(-f.w / 2, -BH / 2, f.w, BH - 2); c.restore(); }
      if (!s.done) { const y = yOf(s.blocks.length) - 20; rrect(c, cx + s.cur.x - s.cur.w / 2, y, s.cur.w, BH - 2, 5); c.fillStyle = shade(col, 0.15); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke(); }
      c.restore();
      const top = s.blocks[s.blocks.length - 1], ty = yOf(s.blocks.length - 1);
      blob(c, cx + top.x, Math.max(76, ty - 16), 13, col, { noShadow: true, happy: s.msg > 0, dead: !!s.done });
      namePill(c, s.p.name, cx, 516, col, 12);
      txt(c, s.blocks.length - 1, cx, 76, 22, '#fff');
      if (s.msg > 0) txt(c, TR('ممتاز!'), cx, 110 - (1 - s.msg) * 20, 18, '#ffd23f');
    }
    rrect(c, 434, 8, 92, 40, 20); c.fillStyle = 'rgba(14,6,40,.6)'; c.fill(); txt(c, Math.max(0, Math.ceil(this.D - this.t)), 480, 28, 22, '#fff', 'center', null);
  },
};

// ============ حرب القنابل ============
const Bombs = {
  id: 'bombs', controls: 'stick', label: TR('قنبلة 💣'),
  desc: TR('كل واحد معه قنابل! حط قنبلة جنب الصناديق لتكسرها، أو جنب غيرك لتفجّره. ما فيك تمشي فوق القنابل. لمّ 🔥 ليوصل انفجارك أبعد، و💣 لتحط قنابل أكتر. وبعد شوي بتنزل حجار وبتصغر الخريطة! آخر واحد بيضل بيربح!'),
  hint: TR('امشي بالعصا، واضغط «قنبلة» لتحط قنبلة، وبعدين اهرب بسرعة!'),
  init(ps) {
    this.t = 0; this.n = ps.length; this.endAt = null; this.C = 15; this.R = 9; this.TS = 50; this.ox = 480 - (this.C * this.TS) / 2; this.oy = 74;
    const g = []; for (let y = 0; y < this.R; y++) for (let x = 0; x < this.C; x++) g.push(x === 0 || y === 0 || x === this.C - 1 || y === this.R - 1 || (x % 2 === 0 && y % 2 === 0) ? 1 : 0);
    const spawns = shuffle([[1, 1], [13, 1], [1, 7], [13, 7], [7, 1], [7, 7], [1, 4], [13, 4]]);
    const safe = new Set(); for (const [x, y] of spawns) for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0], [0, 2], [0, -2]]) safe.add((y + dy) * this.C + x + dx);
    for (let i = 0; i < g.length; i++) if (!g[i] && !safe.has(i) && Math.random() < 0.6) g[i] = 2;
    this.g = g; this.items = []; this.bombs = []; this.flames = []; this.pt = 6;
    this.SH = 40; this.drops = []; this.dt0 = 0; this.fallen = [];
    this.spiral = []; for (let r = 0; r < 4; r++) { const x0 = 1 + r, x1 = this.C - 2 - r, y0 = 1 + r, y1 = this.R - 2 - r; if (x0 > x1 || y0 > y1) break; const ring = []; for (let x = x0; x <= x1; x++) ring.push([x, y0]); for (let y = y0 + 1; y <= y1; y++) ring.push([x1, y]); if (y1 > y0) for (let x = x1 - 1; x >= x0; x--) ring.push([x, y1]); if (x1 > x0) for (let y = y1 - 1; y > y0; y--) ring.push([x0, y]); for (const q of ring) if (g[q[1] * this.C + q[0]] !== 1) this.spiral.push(q); }
    this.bs = ps.map((p, i) => { const [x, y] = spawns[i % spawns.length]; const b = mkBody(p, this.cx(x), this.cy(y), 16); Object.assign(b, { cap: 1, range: 2, cd: 0, lastA: 0 }); return b; });
    this.rebuild(); dropLayer('bombs');
  },
  cx(x) { return this.ox + (x + 0.5) * this.TS; }, cy(y) { return this.oy + (y + 0.5) * this.TS; },
  tile(b) { return [clamp(Math.floor((b.x - this.ox) / this.TS), 0, this.C - 1), clamp(Math.floor((b.y - this.oy) / this.TS), 0, this.R - 1)]; },
  rebuild() { this.obs = []; for (let y = 0; y < this.R; y++) for (let x = 0; x < this.C; x++) if (this.g[y * this.C + x]) this.obs.push({ t: 'r', x: this.ox + x * this.TS + 2, y: this.oy + y * this.TS + 2, w: this.TS - 4, h: this.TS - 4, k: 1 }); },
  onTile(b, tx, ty) { const X = this.ox + tx * this.TS + 4, Y = this.oy + ty * this.TS + 4, w = this.TS - 8; return Math.hypot(b.x - clamp(b.x, X, X + w), b.y - clamp(b.y, Y, Y + w)) < b.r - 1; },
  blast(tx, ty, range) { // المربعات اللي بيوصلها الانفجار
    const out = [[tx, ty]];
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (let k = 1; k <= range; k++) { const x = tx + dx * k, y = ty + dy * k, v = this.g[y * this.C + x]; if (v === 1 || v === 3) break; out.push([x, y]); if (v === 2) break; }
    return out;
  },
  danger() { const d = new Float32Array(this.C * this.R).fill(99); for (const bm of this.bombs) for (const [x, y] of this.blast(bm.tx, bm.ty, bm.range)) { const i = y * this.C + x; d[i] = Math.min(d[i], bm.fuse); } for (const f of this.flames) d[f.ty * this.C + f.tx] = 0; for (const q of this.drops) d[q.ty * this.C + q.tx] = 0; return d; },
  place(b) {
    const [tx, ty] = this.tile(b); const mine = this.bombs.filter((q) => q.owner === b).length;
    if (mine >= b.cap || b.cd > 0 || this.bombs.some((q) => q.tx === tx && q.ty === ty) || this.g[ty * this.C + tx]) return false;
    const bm = { tx, ty, owner: b, fuse: 2.4, range: b.range, pass: new Set() }; for (const q of this.bs) if (q.alive && this.onTile(q, tx, ty)) bm.pass.add(q); this.bombs.push(bm); b.cd = 0.8; sfx('poke'); return true;
  },
  explode(bm) {
    this.bombs.splice(this.bombs.indexOf(bm), 1); sfx('boom'); boomFx(this.cx(bm.tx), this.cy(bm.ty), 110); shake(7); let broke = false;
    for (const [x, y] of this.blast(bm.tx, bm.ty, bm.range)) {
      this.flames.push({ tx: x, ty: y, t: 0.5, c: x === bm.tx && y === bm.ty });
      const i = y * this.C + x;
      if (this.g[i] === 2) { this.g[i] = 0; broke = true; burst(this.cx(x), this.cy(y), ['#b45309', '#fcd34d'], 10, 200, 0.5, 5); if (Math.random() < 0.38) this.items.push({ tx: x, ty: y, k: Math.random() < 0.5 ? 'range' : 'cap', t: 0 }); }
      else this.items = this.items.filter((it) => !(it.tx === x && it.ty === y));
      for (const o of this.bombs) if (o.tx === x && o.ty === y) o.fuse = Math.min(o.fuse, 0.06);
    }
    if (broke) this.rebuild();
  },
  update(dt) {
    this.t += dt;
    for (const b of this.bs) {
      if (!b.alive) continue; b.cd -= dt; const inp = b.p.in, ax = Math.abs(inp.x || 0), ay = Math.abs(inp.y || 0);
      if (ax > ay && ax > 0.2) b.y += (this.cy(this.tile(b)[1]) - b.y) * Math.min(1, dt * 9); else if (ay > ax && ay > 0.2) b.x += (this.cx(this.tile(b)[0]) - b.x) * Math.min(1, dt * 9);
      if (inp.a && !b.lastA) this.place(b); b.lastA = inp.a;
    }
    for (const bm of this.bombs) for (const q of [...bm.pass]) if (!q.alive || !this.onTile(q, bm.tx, bm.ty)) bm.pass.delete(q);
    for (const b of this.bs) { if (!b.alive) continue; b.dash = 0; b.m = 1; b.stun = 0; moveBody(b, dt, 1100, 0.015); obsCollide(b, this.obs);
      const solid = []; for (const bm of this.bombs) if (!bm.pass.has(b)) solid.push({ t: 'r', x: this.ox + bm.tx * this.TS + 5, y: this.oy + bm.ty * this.TS + 5, w: this.TS - 10, h: this.TS - 10, k: 1 }); if (solid.length) obsCollide(b, solid); }
    // الخريطة بتصغر: حجار بتنزل لولبياً من الأطراف للنص
    if (this.t > this.SH && this.spiral.length) { this.dt0 -= dt; if (this.dt0 <= 0) { this.dt0 = 0.32; while (this.spiral.length) { const [x, y] = this.spiral.shift(); if (this.g[y * this.C + x] !== 1) { this.drops.push({ tx: x, ty: y, t: 0.9 }); break; } } } }
    for (const q of [...this.drops]) { q.t -= dt; if (q.t > 0) continue; this.drops.splice(this.drops.indexOf(q), 1); const i = q.ty * this.C + q.tx;
      this.g[i] = 3; this.fallen.push({ tx: q.tx, ty: q.ty, t: 0 }); this.items = this.items.filter((it) => !(it.tx === q.tx && it.ty === q.ty));
      for (const bm of [...this.bombs]) if (bm.tx === q.tx && bm.ty === q.ty) this.bombs.splice(this.bombs.indexOf(bm), 1);
      for (const b of this.bs) if (b.alive && this.tile(b)[0] === q.tx && this.tile(b)[1] === q.ty) knock(this, b, TR('انسحقت! 🪨'));
      burst(this.cx(q.tx), this.cy(q.ty), ['#9ca3af', '#6b7280'], 8, 160, 0.4, 5); sfx('plop'); shake(2); this.rebuild(); }
    for (const f of this.fallen) f.t += dt;
    for (const bm of [...this.bombs]) { bm.fuse -= dt; if (bm.fuse <= 0 && this.bombs.includes(bm)) this.explode(bm); }
    for (const f of this.flames) f.t -= dt; this.flames = this.flames.filter((f) => f.t > 0);
    for (const b of this.bs) {
      if (!b.alive) continue; const [tx, ty] = this.tile(b);
      if (this.flames.some((f) => f.tx === tx && f.ty === ty)) { knock(this, b, TR('انفجرت! 💥')); continue; }
      const it = this.items.find((q) => q.tx === tx && q.ty === ty);
      if (it) { this.items.splice(this.items.indexOf(it), 1); if (it.k === 'range') b.range = Math.min(4, b.range + 1); else b.cap = Math.min(3, b.cap + 1); sfx('coin'); popEmo(b.x, b.y - 40, it.k === 'range' ? '🔥' : '💣'); vibe(b.p, [40, 30, 40]); }
    }
    for (const it of this.items) it.t += dt;
    this.pt -= dt; if (this.pt <= 0) { this.pt = 7; const free = []; for (let y = 0; y < this.R; y++) for (let x = 0; x < this.C; x++) if (!this.g[y * this.C + x] && !this.items.some((q) => q.tx === x && q.ty === y)) free.push([x, y]); if (free.length) { const [x, y] = pick(free); this.items.push({ tx: x, ty: y, k: Math.random() < 0.5 ? 'range' : 'cap', t: 0 }); sfx('ding'); } }
    const left = this.bs.filter((b) => b.alive).length;
    if ((this.n > 1 ? left <= 1 : left === 0 || this.t > 60) || this.t > 150) if (endSoon(this, 1.2)) { this.over = true; this.ranking = elimRank(this); }
  },
  path(sx, sy, ok, goal) { // أقصر طريق بين المربعات
    const N = this.C * this.R, prev = new Int16Array(N).fill(-1), q = [sy * this.C + sx]; prev[q[0]] = q[0]; const bset = new Set(this.bombs.map((bm) => bm.ty * this.C + bm.tx));
    while (q.length) { const i = q.shift(), x = i % this.C, y = (i / this.C) | 0; if (goal(x, y, i)) { let k = i, step = i; while (prev[k] !== k) { step = k; k = prev[k]; } return { tx: step % this.C, ty: (step / this.C) | 0, dist: 0, end: i }; }
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const j = (y + dy) * this.C + x + dx; if (prev[j] >= 0 || this.g[j] || bset.has(j) || !ok(j)) continue; prev[j] = i; q.push(j); } }
    return null;
  },
  bot(p) {
    const b = bodyOf(this, p); if (!b || !b.alive) return; const ai = p.ai; p.in.a = 0;
    ai.wt = (ai.wt || 0) - 1 / 60; if (ai.wt > 0 && ai.go) { steer(p, this.cx(ai.go[0]), this.cy(ai.go[1]), b.x, b.y, 0.02); if (Math.hypot(this.cx(ai.go[0]) - b.x, this.cy(ai.go[1]) - b.y) < 6) { p.in.x = p.in.y = 0; } return; }
    ai.wt = rand(0.1, 0.2);
    const [tx, ty] = this.tile(b), D = this.danger(), here = ty * this.C + tx;
    const go = (r) => { ai.go = r ? [r.tx, r.ty] : null; if (!r) { p.in.x = p.in.y = 0; } };
    if (D[here] < 99) { go(this.path(tx, ty, (j) => D[j] > 0.35, (x, y, i) => D[i] >= 99)); return; }
    const enemyNear = this.bs.some((q) => q !== b && q.alive && this.blast(tx, ty, b.range).some(([x, y]) => this.tile(q)[0] === x && this.tile(q)[1] === y));
    const crateNear = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => this.g[(ty + dy) * this.C + tx + dx] === 2);
    if ((enemyNear || crateNear) && b.cd <= 0 && this.bombs.filter((q) => q.owner === b).length < b.cap && Math.random() < 0.6) {
      const hit = new Set(this.blast(tx, ty, b.range).map(([x, y]) => y * this.C + x));
      const esc = this.path(tx, ty, (j) => D[j] >= 99, (x, y, i) => !hit.has(i) && D[i] >= 99);
      if (esc && this.place(b)) { go(esc); ai.wt = 0.25; return; }
    }
    let r = this.items.length ? this.path(tx, ty, (j) => D[j] >= 99, (x, y) => this.items.some((it) => it.tx === x && it.ty === y)) : null;
    if (!r) r = this.path(tx, ty, (j) => D[j] >= 99, (x, y, i) => i !== here && ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => this.g[(y + dy) * this.C + x + dx] === 2) || this.bs.some((q) => q !== b && q.alive && Math.abs(this.tile(q)[0] - x) + Math.abs(this.tile(q)[1] - y) <= 1)));
    if (!r && Math.random() < 0.5) r = this.path(tx, ty, (j) => D[j] >= 99, () => Math.random() < 0.08);
    go(r);
  },
  draw(c) {
    const TS = this.TS;
    drawLayer(c, 'bombs', (b) => {
      b.fillStyle = '#1f3d1c'; b.fillRect(0, 0, W, H);
      for (let y = 0; y < this.R; y++) for (let x = 0; x < this.C; x++) {
        const X = this.ox + x * TS, Y = this.oy + y * TS, v = this.g[y * this.C + x];
        b.fillStyle = (x + y) % 2 ? '#5aa646' : '#64b34f'; b.fillRect(X, Y, TS, TS); if (sprOK) { texFill(b, 't_grass', X, Y, TS, TS, 0, TS, (x + y) % 2 ? 0.08 : 0); }
        if (v === 1) { b.fillStyle = 'rgba(0,0,0,.3)'; b.fillRect(X + 3, Y + 6, TS - 4, TS - 4); b.fillStyle = '#6b7280'; rrect(b, X + 1, Y + 1, TS - 2, TS - 2, 6); b.fill(); b.fillStyle = '#9ca3af'; rrect(b, X + 4, Y + 3, TS - 8, TS * 0.45, 5); b.fill(); b.fillStyle = '#4b5563'; b.fillRect(X + 1, Y + TS - 7, TS - 2, 6); }
      }
      for (let y = 0; y < this.R; y++) for (let x = 0; x < this.C; x++) if (this.g[y * this.C + x] === 1 && sprOK) { const X = this.ox + x * TS, Y = this.oy + y * TS; if (USE_LL && LLP.img) { const n = ['Stone_Gray1_01', 'Stone_Gray1_04', 'Stone_Gray2_01', 'Stone_Gray2_04'][(x * 3 + y * 5) % 4], r = LL_PROPS[n]; b.fillStyle = 'rgba(0,0,0,.28)'; b.beginPath(); b.ellipse(X + TS / 2, Y + TS * 0.82, TS * 0.48, TS * 0.2, 0, 0, TAU); b.fill(); llProp(b, n, X + TS / 2, Y + TS * 0.95, (TS * 1.12) / (r[2] / LL_PROP_SC)); continue; } b.fillStyle = 'rgba(0,0,0,.3)'; b.fillRect(X + 3, Y + 6, TS - 4, TS - 4); texFill(b, 't_stone', X + 1, Y + 1, TS - 2, TS - 2, 6, TS - 2); edgeShade(b, X + 1, Y + 1, TS - 2, TS - 2, 6, 0.3); }
      grain(b, this.ox, this.oy, this.C * TS, this.R * TS, 400, 'rgba(20,60,20,.18)', 4);
    });
    for (let y = 0; y < this.R; y++) for (let x = 0; x < this.C; x++) if (this.g[y * this.C + x] === 2) {
      const X = this.ox + x * TS, Y = this.oy + y * TS;
      c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(X + 5, Y + 8, TS - 8, TS - 8);
      if (spr(c, 'p_boxCrate', X + TS / 2, Y + TS / 2, TS - 4, TS - 4)) continue;
      rrect(c, X + 3, Y + 3, TS - 6, TS - 6, 6); c.fillStyle = '#b45309'; c.fill(); c.strokeStyle = '#78350f'; c.lineWidth = 3; c.stroke();
      c.beginPath(); c.moveTo(X + 7, Y + 7); c.lineTo(X + TS - 7, Y + TS - 7); c.moveTo(X + TS - 7, Y + 7); c.lineTo(X + 7, Y + TS - 7); c.stroke();
      c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(X + 6, Y + 6, TS - 12, 5);
    }
    for (const q of this.drops) { const X = this.ox + q.tx * TS, Y = this.oy + q.ty * TS, k = 1 - q.t / 0.9; c.globalAlpha = 0.35 + 0.35 * Math.abs(Math.sin(q.t * 14)); c.fillStyle = '#ef4444'; rrect(c, X + 2, Y + 2, TS - 4, TS - 4, 8); c.fill(); c.globalAlpha = 1; circle(c, X + TS / 2, Y + TS / 2, 6 + k * 12, 'rgba(0,0,0,.3)'); }
    for (const f of this.fallen) { const X = this.ox + f.tx * TS, Y0 = this.oy + f.ty * TS, a = Math.min(1, f.t / 0.15), Y = Y0 - (1 - a) * 60; c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(X + 3, Y0 + 6, TS - 4, TS - 4); c.fillStyle = '#57534e'; rrect(c, X + 1, Y + 1, TS - 2, TS - 2, 9); c.fill(); c.fillStyle = '#a8a29e'; rrect(c, X + 5, Y + 4, TS - 10, TS * 0.42, 7); c.fill(); c.fillStyle = '#44403c'; c.fillRect(X + 3, Y + TS - 8, TS - 6, 6); }
    for (const it of this.items) { const x = this.cx(it.tx), y = this.cy(it.ty) + Math.sin(it.t * 4) * 3; circle(c, x, y + 4, 16, 'rgba(0,0,0,.25)'); circle(c, x, y, 17, it.k === 'range' ? '#f97316' : '#3b82f6'); circle(c, x, y, 13, '#fff'); emo(c, it.k === 'range' ? '🔥' : '💣', x, y, 18); }
    for (const bm of this.bombs) {
      const x = this.cx(bm.tx), y = this.cy(bm.ty), pul = 1 + Math.sin(bm.fuse * (bm.fuse < 0.8 ? 30 : 10)) * 0.08;
      const fl = bm.fuse < 0.8 && ((bm.fuse * 12) | 0) % 2; if (fl) circle(c, x, y, 24 * pul, 'rgba(239,68,68,.45)'); drawBomb(c, x, y, 16 * pul, fl);
    }
    for (const f of this.flames) { const x = this.cx(f.tx), y = this.cy(f.ty), k = f.t / 0.5, s = TS * (0.55 + 0.45 * k); c.globalAlpha = Math.min(1, k * 1.6); rrect(c, x - s / 2, y - s / 2, s, s, s * 0.35); c.fillStyle = '#f97316'; c.fill(); rrect(c, x - s * 0.32, y - s * 0.32, s * 0.64, s * 0.64, s * 0.25); c.fillStyle = '#fde047'; c.fill(); c.globalAlpha = 1; }
    drawBodies(c, this.bs);
    { const h = hudC(c); rrect(h, 390, 12, 180, 38, 19); h.fillStyle = 'rgba(14,6,40,.6)'; h.fill(); } txt(hudC(c), aliveText(this.bs.filter((b) => b.alive).length), 480, 31, 17, '#fff', 'center', null);
    { const left = Math.ceil(this.SH - this.t); rrect(c, 40, 12, 110, 38, 19); c.fillStyle = left > 0 ? 'rgba(14,6,40,.6)' : 'rgba(185,28,28,' + (0.6 + 0.3 * Math.sin(this.t * 8)) + ')'; c.fill(); txt(hudC(c), left > 0 ? '🪨 ' + left : '🪨 ⚠️', 95, 31, 17, '#fff', 'center', null); }
    this.bs.forEach((b, i) => { if (!b.alive) return; const x = 30 + (i % 2) * 0 + 10, y = 100 + i * 52; blob(c, 40, y, 12, b.p.color, { noShadow: true, still: true }); txt(c, '🔥' + b.range, 72, y - 8, 12, '#fff', 'center', null); txt(c, '💣' + b.cap, 72, y + 10, 12, '#fff', 'center', null); });
  },
};

// ============ ربط كل الألعاب بقائمتها ============
const IMPL = {
  sumo: Sumo, meteor: Meteors, stars: Stars, race: Race, react: React, math: Quiz, draw: Draw, simon: Simon, count: Count, odd: Odd,
  soccer: Soccer, bumper: Bumper, golf: Golf, koth: Koth, potato: Potato, floor: Floor, balloons: Balloons, snake: Snake, monster: Monster, fishing: Fishing, skate: Skate, basket: Basket,
  stop10: Stop10, gauge: Gauge, colortap: ColorTap, tug: Tug,
  memory: Memory, missing: Missing, shells: Shells, pattern: Pattern, shadow: Shadow, sizes: Sizes, maze: Maze, puzzle: Puzzle,
  artist: Artist, chairs: Chairs, liar: Liar, cake: Cake, balance: Balance, stack: Stack, bombs: Bombs,
};
