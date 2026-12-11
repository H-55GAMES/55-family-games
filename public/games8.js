// دار 55 — 8 ألعاب جديدة: ضو أحمر، الجسر الزجاجي، الحطّاب، الحمم، هوكي الهوا، طابات التلج، المظلات، الليزر
'use strict';
const twoTeams = (ps) => isTeams() && ps.some((p) => p.team === 0) && ps.some((p) => p.team === 1);
const edge = (o, k, v) => { const was = o[k]; o[k] = v; return v && !was; };
// ترتيب الفرق: قيمة الفريق للكل، وبعدها الفردي
function teamOr(g, ps, val, tval) { return g.tm ? rankBy(ps, (p) => tval(p.team === 1 ? 1 : 0) * 1e4 + val(p)) : rankBy(ps, val); }

// ======================= 1) ضو أحمر ضو أخضر =======================
const RedLight = {
  id: 'redlight', controls: 'tap', label: TR('اركض! 🏃'), counter: false,
  desc: TR('الدمية الكبيرة بتغني وظهرها إلك: اكبس بسرعة لتركض لقدّام! بس لما تلتفت (الضو الأحمر) لا تتحرّك ولا كبسة، وإلا بترجع لأول الطريق. أول واحد بيوصل لخط النهاية بيربح.'),
  hint: TR('كبّس لتركض… ووقّف كبس لما يصير الضو أحمر 🚦'),
  init(ps) {
    this.ps = ps; this.t = 0; this.tm = twoTeams(ps); this.L = 1000; this.fin = [];
    this.bs = ps.map((p, i) => ({ p, d: 0, v: 0, back: 0, done: false, lane: i }));
    this.st = 'green'; this.stT = rand(2.5, 4.5); this.turn = 0; this.wait = 0;
  },
  start() { sfx('go'); },
  input(p, d) {
    if (!d.tap) return; const b = this.bs.find((q) => q.p === p); if (!b || b.done || b.back > 0) return;
    if (this.st === 'red' && this.turn >= 1 && this.wait > 0.25) { b.back = 1; b.d = 0; b.v = 0; sfx('wrong'); vibe(p, [250]); popEmo(this.x(b), this.y(b) - 50, '🚨'); shake(4); return; }
    b.v = Math.min(150, b.v + 24); vibe(p, [8]);
  },
  x(b) { return 100 + (b.d / this.L) * 760; }, y(b) { const n = this.bs.length; return 150 + (b.lane + 0.5) * (360 / n); },
  update(dt) {
    this.t += dt; this.stT -= dt;
    if (this.st === 'green' && this.stT <= 0) { this.st = 'red'; this.stT = rand(1.6, 3.2); this.wait = 0; sfx('tick'); }
    else if (this.st === 'red') { this.turn = Math.min(1, this.turn + dt * 5); this.wait += dt; if (this.stT <= 0) { this.st = 'green'; this.stT = rand(1.6, 4.2) - Math.min(1.2, this.t / 60); sfx('ding'); } }
    if (this.st === 'green') this.turn = Math.max(0, this.turn - dt * 5);
    for (const b of this.bs) { if (b.done) continue; b.back = Math.max(0, b.back - dt); b.v *= Math.pow(0.08, dt); b.d += b.v * dt;
      if (b.d >= this.L) { b.done = true; b.d = this.L; b.place = this.fin.length + 1; this.fin.push(b); sfx('win'); burst(this.x(b), this.y(b), ['#ffd23f', b.p.color], 20, 240, 0.7, 6); setUI(b.p, { layout: 'info', title: TR('وصلت! 🎉 مركز ') + b.place, text: TR('استنى الباقي') }); } }
    const allDone = this.tm ? [0, 1].some((k) => this.bs.filter((b) => (b.p.team === 1 ? 1 : 0) === k).every((b) => b.done)) : this.bs.filter((b) => !b.done).length <= (this.bs.length > 1 ? 1 : 0);
    if (allDone || this.t > 90) if (endSoon(this, 1)) { this.over = true;
      const val = (p) => { const b = this.bs.find((q) => q.p === p); return b.done ? 1e3 - b.place : b.d / this.L * 100; };
      this.ranking = teamOr(this, this.ps, val, (k) => { const m = this.bs.filter((b) => (b.p.team === 1 ? 1 : 0) === k); return m.every((b) => b.done) ? 2 : m.reduce((s, b) => s + b.d, 0) / m.length / this.L; }); }
  },
  bot(p) { const b = this.bs.find((q) => q.p === p); if (!b || b.done) return; const ai = p.ai; if (ai.r == null) ai.r = rand(0.15, 0.4);
    if (this.st === 'green' && this.stT > 0.25 && Math.random() < 0.11) this.input(p, { tap: 1 });
    else if (this.st === 'red' && this.wait < ai.r * 0.5 && Math.random() < 0.12) this.input(p, { tap: 1 }); },
  draw(c) {
    drawLayer(c, 'redlight', (b) => flNoINK(() => { const R = llRng(12); b.fillStyle = '#e9cf8f'; b.fillRect(0, 0, W, H); flSpeckle(b, { x: 0, y: 0, w: W, h: H }, ['rgba(120,80,30,.12)', 'rgba(255,255,255,.12)'], 2200, R, 2);
      b.fillStyle = '#7fb85a'; b.fillRect(0, 0, W, 120); flTufts(b, { x: 0, y: 60, w: W, h: 60 }, 40, R);
      b.fillStyle = '#fff'; b.fillRect(96, 140, 6, 380); for (let y = 140; y < 520; y += 20) { b.fillStyle = (y / 20) % 2 ? '#111' : '#fff'; b.fillRect(858, y, 10, 20); b.fillStyle = (y / 20) % 2 ? '#fff' : '#111'; b.fillRect(868, y, 10, 20); } }));
    // الدمية
    const dx = 905, dy = 300, tr = this.turn; c.save(); c.translate(dx, dy);
    c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(0, 120, 40, 10, 0, 0, TAU); c.fill();
    rrect(c, -26, 10, 52, 110, 18); c.fillStyle = '#f59e0b'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#7a4a00'; c.stroke();
    circle(c, 0, -20, 34, '#f6d7c0'); c.lineWidth = 3; c.strokeStyle = '#5a3a26'; c.stroke();
    c.fillStyle = '#2b2523'; c.beginPath(); c.arc(0, -26, 36, Math.PI, 0); c.fill(); c.fillRect(-36, -26, 10, 30); c.fillRect(26, -26, 10, 30);
    if (tr > 0.5) { circle(c, -12, -18, 5, '#111'); circle(c, 12, -18, 5, '#111'); c.strokeStyle = '#a3122e'; c.lineWidth = 3; c.beginPath(); c.arc(0, -4, 8, 0.2, Math.PI - 0.2); c.stroke(); } else { c.fillStyle = '#2b2523'; c.beginPath(); c.arc(0, -20, 34, 0, TAU); c.fill(); }
    c.restore();
    // الضو
    const red = this.st === 'red'; rrect(c, 410, 70, 140, 52, 26); c.fillStyle = 'rgba(0,0,0,.55)'; c.fill(); circle(c, 450, 96, 18, red ? '#ff3b5c' : '#3a1b22'); circle(c, 510, 96, 18, red ? '#1b3a22' : '#3ee08f');
    if (red) { c.fillStyle = 'rgba(255,40,70,.12)'; c.fillRect(0, 0, W, H); }
    for (const b of [...this.bs].sort((a, q) => this.y(a) - this.y(q))) { const x = this.x(b), y = this.y(b), r = Math.min(18, 300 / this.bs.length);
      c.fillStyle = 'rgba(0,0,0,.08)'; c.fillRect(100, y - 1, 760, 2);
      blob(c, x, y, r, b.p.color, { name: b.p.name, nameSize: 11, walk: b.v / 120, face: 1, mood: b.back > 0 ? 'scared' : null, happy: b.done, bot: b.p.bot }); }
    title(c, red ? TR('🔴 وقّف!') : TR('🟢 اركض!'), 480, 36, 30, red ? '#ff4d6d' : '#3ee08f', '#1b2a57');
    hudTime(c, Math.max(0, 90 - this.t), 140);
  },
};

// ======================= 2) الجسر الزجاجي =======================
const Bridge = {
  id: 'bridge', controls: 'lr',
  desc: TR('جسر من بلاطات زجاج، بكل خطوة في بلاطة قوية وبلاطة بتنكسر! اكبس فوق أو تحت لتنط. إذا كسرت بلاطة بتوقع وبترجع للأول، بس الكل بيشوف وين الكسر. بتغامر أول، ولا بتستنى غيرك يكشف الطريق؟ أول واحد بيقطع بيربح.'),
  hint: TR('▲ أو ▼ لتختار البلاطة اللي رح تنط عليها'),
  ui() { return { layout: 'lr', vert: true }; },
  init(ps) {
    this.ps = ps; this.t = 0; this.N = 12; this.tm = twoTeams(ps); this.good = Array.from({ length: this.N }, () => (Math.random() < 0.5 ? 0 : 1)); this.broke = this.good.map(() => [false, false]); this.fin = [];
    this.bs = ps.map((p, i) => ({ p, s: -1, side: 0, fall: 0, lane: i, hop: 0, done: false, lastX: 0 }));
    for (const p of ps) setUI(p, this.ui(p));
  },
  x(b) { return 90 + (b.s + 1) * 54; }, laneY(b) { const n = this.bs.length; return 130 + (b.lane + 0.5) * (380 / n); },
  update(dt) {
    this.t += dt;
    for (const b of this.bs) { if (b.done) continue; b.hop = Math.max(0, b.hop - dt * 4);
      if (b.fall > 0) { b.fall += dt; if (b.fall > 1.6) { b.fall = 0; b.s = -1; } continue; }
      const x = b.p.in.x || 0, d = x !== 0 && b.lastX === 0 ? x : 0; b.lastX = x;
      if (d && b.hop <= 0) { const side = d < 0 ? 0 : 1, k = b.s + 1; b.side = side; b.s = k; b.hop = 1; sfx('jump');
        if (k >= this.N) { b.done = true; b.place = this.fin.length + 1; this.fin.push(b); sfx('win'); setUI(b.p, { layout: 'info', title: TR('قطعت الجسر! 🎉'), text: TR('مركز ') + b.place }); continue; }
        if (this.good[k] !== side) { this.broke[k][side] = true; b.fall = 0.01; sfx('hit'); shake(4); vibe(b.p, [250]); burst(this.x(b), this.laneY(b) + (side ? 10 : -10), ['#bfe9ff', '#fff'], 18, 260, 0.6, 5); } }
    }
    const alld = this.bs.filter((b) => !b.done).length <= (this.bs.length > 1 ? 1 : 0) || (this.tm && [0, 1].some((k) => this.bs.filter((b) => (b.p.team === 1 ? 1 : 0) === k).every((b) => b.done)));
    if (alld || this.t > 90) if (endSoon(this, 1)) { this.over = true; const val = (p) => { const b = this.bs.find((q) => q.p === p); return b.done ? 1e3 - b.place : b.s; };
      this.ranking = teamOr(this, this.ps, val, (k) => this.bs.filter((b) => (b.p.team === 1 ? 1 : 0) === k && b.done).length); }
  },
  bot(p) { const b = this.bs.find((q) => q.p === p); if (!b || b.done || b.fall) { p.in.x = 0; return; } const ai = p.ai; ai.cd = (ai.cd || rand(0.6, 2)) - 1 / 60;
    if (p.in.x) { p.in.x = 0; return; } if (ai.cd > 0) return; ai.cd = rand(0.5, 1.6); const k = b.s + 1;
    let side = k < this.N && this.broke[k][0] ? 1 : k < this.N && this.broke[k][1] ? 0 : (Math.random() < 0.5 ? 0 : 1);
    if (k < this.N && !this.broke[k][0] && !this.broke[k][1] && Math.random() < 0.5) { ai.cd = rand(1, 3); return; } // بيستنى غيره
    p.in.x = side ? 1 : -1; },
  x(b) { return 120 + (b.s + 0.5) * this.cw(); }, cw() { return 720 / this.N; },
  geo(li) { const n = this.bs.length, blk = 452 / n, gap = Math.max(10, blk * 0.24), th = Math.min(40, (blk - gap - 6) / 2), y = 74 + (li + 0.5) * blk; return { y, th, top: y - th - 3, bot: y + 3 }; },
  draw(c) {
    const n = this.bs.length, cw = this.cw(), X0 = 120;
    drawLayer(c, 'bridge3', (b) => { const g = b.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1a2a5a'); g.addColorStop(0.55, '#0c1330'); g.addColorStop(1, '#04060f'); b.fillStyle = g; b.fillRect(0, 0, W, H);
      flNoINK(() => { const R = llRng(5); for (let i = 0; i < 70; i++) { b.globalAlpha = 0.2 + R() * 0.5; b.fillStyle = '#fff'; b.fillRect(R() * W, R() * 120, 1.5, 1.5); } b.globalAlpha = 1;
        for (let i = 0; i < 40; i++) { const x = R() * W, y = 300 + R() * 240, r = 2 + R() * 5; b.fillStyle = `rgba(${R() < 0.5 ? '255,200,120' : '140,200,255'},${0.12 + R() * 0.2})`; b.beginPath(); b.arc(x, y, r, 0, TAU); b.fill(); }
        for (const [x0, w, col, top] of [[14, 96, '#5b4a6e', '#8a78a0'], [850, 96, '#7a5a1e', '#ffd23f']]) { b.fillStyle = 'rgba(0,0,0,.4)'; b.fillRect(x0 + 6, 76, w, 460); b.fillStyle = col; b.fillRect(x0, 70, w, 460); b.fillStyle = top; b.fillRect(x0, 70, w, 8); }
        b.fillStyle = '#fff'; b.fillRect(900, 28, 4, 44); b.fillStyle = '#ff4d6d'; b.beginPath(); b.moveTo(904, 28); b.lineTo(934, 38); b.lineTo(904, 48); b.fill(); }); });
    for (let li = 0; li < n; li++) { const G = this.geo(li), y = G.y, th = G.th;
      c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(X0 - 4, G.top - 4 + 6, 728, th * 2 + 14);
      c.fillStyle = '#2b3550'; c.fillRect(X0 - 6, G.top - 6, 732, 5); c.fillRect(X0 - 6, G.bot + th + 1, 732, 5); c.fillRect(X0 - 6, y - 2, 732, 4);
      for (let k = 0; k <= this.N; k++) { c.fillStyle = '#3a4668'; c.fillRect(X0 + k * cw - 2, G.top - 6, 4, th * 2 + 18); }
      for (let k = 0; k < this.N; k++) for (const sd of [0, 1]) { const x = X0 + k * cw + 4, yy = sd ? G.bot : G.top, w = cw - 8;
        if (this.broke[k][sd]) { c.strokeStyle = 'rgba(200,230,255,.3)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, yy); c.lineTo(x + w * 0.4, yy + th * 0.6); c.lineTo(x + w * 0.2, yy + th); c.moveTo(x + w, yy); c.lineTo(x + w * 0.6, yy + th * 0.5); c.stroke(); continue; }
        const gg = c.createLinearGradient(x, yy, x + w, yy + th); gg.addColorStop(0, 'rgba(190,235,255,.6)'); gg.addColorStop(1, 'rgba(120,190,240,.35)'); c.fillStyle = gg; c.fillRect(x, yy, w, th);
        c.strokeStyle = 'rgba(230,248,255,.9)'; c.lineWidth = 1.4; c.strokeRect(x + 0.5, yy + 0.5, w - 1, th - 1); c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.moveTo(x + 3, yy + th - 4); c.lineTo(x + w * 0.45, yy + 3); c.lineTo(x + w * 0.6, yy + 3); c.lineTo(x + 12, yy + th - 4); c.fill(); } }
    for (const b of [...this.bs].sort((a, q) => a.lane - q.lane)) { const G = this.geo(b.lane), th = G.th, r = Math.max(9, Math.min(16, th * 0.62));
      // الرجلين بنص البلاطة بالضبط
      const tileC = b.s < 0 ? G.y + th * 0.4 : b.side ? G.bot + th * 0.55 : G.top + th * 0.55, feetToBody = r * 0.98;
      if (b.done) { blob(c, 898, G.y + th * 0.4 - feetToBody, r, b.p.color, { happy: true, face: 1, name: b.p.name, nameSize: 10 }); continue; }
      const x = b.s < 0 ? 62 : this.x(b), y = tileC - feetToBody - Math.sin(b.hop * Math.PI) * 16 + (b.fall > 0 ? b.fall * b.fall * 260 : 0);
      if (b.fall > 0) c.globalAlpha = Math.max(0, 1 - b.fall * 0.7);
      blob(c, x, y, r, b.p.color, { face: 1, noShadow: true, ring: false, mood: b.fall ? 'scared' : null, name: b.fall ? null : b.p.name, nameSize: 10, bot: b.p.bot }); c.globalAlpha = 1; }
    hudTime(c, Math.max(0, 90 - this.t));
  },
};

// ======================= 3) الحطّاب =======================
const Lumber = {
  id: 'lumber', controls: 'lr',
  desc: TR('كل واحد عند شجرته! اكبس يمين أو يسار لتقطع، والشجرة بتنزل لتحت. انتبه للأغصان: إذا نزل غصن على جهتك بيضربك وبتدوخ. كل قطعة بنقطة. 45 ثانية.'),
  hint: TR('◀ ▶ لتقطع من الجهة اللي ما فيها غصن'),
  init(ps) { this.ps = ps; this.t = 0; this.D = 45; this.tm = twoTeams(ps); this.sc = {}; ps.forEach((p) => (this.sc[p.pid] = 0));
    this.bs = ps.map((p) => ({ p, side: 0, br: Array.from({ length: 9 }, (_, i) => (i < 2 ? -1 : this.rb(-1))), stun: 0, chop: 0, lastX: 0, combo: 0 })); },
  rb(prev) { const r = Math.random(); return r < 0.42 ? -1 : prev >= 0 && Math.random() < 0.6 ? prev : r < 0.71 ? 0 : 1; },
  update(dt) {
    this.t += dt;
    for (const b of this.bs) { b.stun = Math.max(0, b.stun - dt); b.chop = Math.max(0, b.chop - dt * 6);
      const x = b.p.in.x || 0, d = x !== 0 && b.lastX === 0 ? x : 0; b.lastX = x; if (!d || b.stun > 0) continue;
      b.side = d < 0 ? 0 : 1; if (b.br[0] === b.side) { b.stun = 1.2; b.combo = 0; sfx('hit'); vibe(b.p, [200]); continue; }
      b.br.shift(); b.br.push(this.rb(b.br[b.br.length - 1])); b.chop = 1; b.combo++; this.sc[b.p.pid] += 1 + (b.combo >= 20 ? 1 : 0); sfx('tap');
      if (b.br[0] === b.side) { b.stun = 1.2; b.combo = 0; sfx('hit'); vibe(b.p, [200]); shake(3); } }
    if (this.t >= this.D) { this.over = true; this.ranking = teamOr(this, this.ps, (p) => this.sc[p.pid], (k) => this.ps.filter((p) => (p.team === 1 ? 1 : 0) === k).reduce((s, p) => s + this.sc[p.pid], 0)); }
  },
  bot(p) { const b = this.bs.find((q) => q.p === p); if (!b) return; const ai = p.ai; if (p.in.x) { p.in.x = 0; return; } ai.cd = (ai.cd || 0) - 1 / 60; if (ai.cd > 0 || b.stun > 0) return; ai.cd = rand(0.14, 0.3);
    let side = b.br[1] === 0 ? 1 : b.br[1] === 1 ? 0 : b.side; if (b.br[0] === side) side = 1 - side; if (Math.random() < 0.07) side = 1 - side; p.in.x = side ? 1 : -1; },
  draw(c) {
    drawLayer(c, 'lumber', (b) => flNoINK(() => { const g = b.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#8fd3ff'); g.addColorStop(0.7, '#d9f1ff'); g.addColorStop(0.71, '#7fb85a'); g.addColorStop(1, '#5d9a3e'); b.fillStyle = g; b.fillRect(0, 0, W, H);
      const R = llRng(9); for (let i = 0; i < 6; i++) { b.fillStyle = 'rgba(255,255,255,.8)'; const x = R() * W, y = 60 + R() * 120; b.beginPath(); b.ellipse(x, y, 60, 16, 0, 0, TAU); b.ellipse(x + 30, y - 10, 30, 16, 0, 0, TAU); b.fill(); }
      flTufts(b, { x: 0, y: 390, w: W, h: 150 }, 60, R); }));
    const n = this.bs.length, rows = n > 4 ? 2 : 1, per = Math.ceil(n / rows);
    this.bs.forEach((b, i) => { const row = rows === 2 && i >= per ? 1 : 0, k = row ? i - per : i, m = row ? n - per : per, gw = 900 / m, cx = 30 + (k + 0.5) * gw;
      const sc = rows === 2 ? 0.62 : 1, base = rows === 2 ? (row ? 515 : 290) : 470, seg = 44 * sc, tw = 40 * sc, segs = rows === 2 ? 6 : 8;
      c.fillStyle = '#6b4423'; rrect(c, cx - tw * 0.8, base - 6, tw * 1.6, 14 * sc + 4, 6); c.fill();
      for (let q = 0; q < segs; q++) { const y = base - (q + 1) * seg + (b.chop * 10 * sc); rrect(c, cx - tw / 2, y, tw, seg + 1, 4); c.fillStyle = q % 2 ? '#8b5a2b' : '#9c6631'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#4a2c12'; c.stroke();
        const sd = b.br[q]; if (sd >= 0) { const bx = sd ? cx + tw / 2 : cx - tw / 2, len = 58 * sc * (sd ? 1 : -1); c.lineCap = 'round'; c.lineWidth = 10 * sc; c.strokeStyle = '#4a2c12'; c.beginPath(); c.moveTo(bx, y + seg / 2); c.lineTo(bx + len, y + seg / 2 - 6 * sc); c.stroke(); c.lineWidth = 6 * sc; c.strokeStyle = '#8b5a2b'; c.stroke(); circle(c, bx + len, y + seg / 2 - 10 * sc, 11 * sc, '#3f8f3a'); } }
      const px = cx + (b.side ? 1 : -1) * (tw / 2 + 30 * sc); blob(c, px, base - 8 * sc, 18 * sc + 3, b.p.color, { name: b.p.name, nameSize: 11, face: b.side ? -1 : 1, stun: b.stun > 0, mood: b.stun ? 'scared' : b.chop > 0.5 ? 'angry' : null, bot: b.p.bot });
      emo(c, '🪓', px + (b.side ? -16 : 16) * sc, base - 30 * sc - b.chop * 8, 20 * sc + 4);
      const sy = base - segs * seg - 22; rrect(c, cx - 24, sy - 11, 48, 22, 11); c.fillStyle = 'rgba(0,0,0,.5)'; c.fill(); txt(c, this.sc[b.p.pid], cx, sy, 15, '#fff', 'center', null); });
    if (rows === 2) { c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(0, 318, W, 6); }
    hudTime(c, this.D - this.t);
  },
};

// ======================= 4) الحمم الطالعة =======================
const Lava = {
  id: 'lava', controls: 'stick', label: TR('نطّ 🦘'),
  desc: TR('الحمم عم تطلع من تحت والشاشة عم تطلع معها! نطّ من منصة لمنصة لتضل جوّا الشاشة، واللي بيضل تحت بيوقع بالحمم. كل شوي بتسرع. فيك تدفش غيرك. آخر واحد بيضل هو الرابح.'),
  hint: TR('العصا يمين ويسار، و«نطّ» لتطلع عالمنصة اللي فوق'),
  ui() { return { layout: 'stick', label: TR('نطّ 🦘') }; },
  init(ps) { this.ps = ps; this.t = 0; this.tm = twoTeams(ps); this.cam = 40; this.lava = 9999; this.plats = [];
    let px = 400; for (let y = 440; y > -5000; y -= rand(62, 82)) { px = clamp(px + rand(-200, 200), 40, 760); this.plats.push({ x: px, y, w: rand(140, 210) }); if (Math.random() < 0.55) { const ox = clamp(px + (px < 400 ? 1 : -1) * rand(300, 420), 40, 780); this.plats.push({ x: ox, y: y + rand(-15, 15), w: rand(120, 180) }); } }
    this.plats.push({ x: 0, y: 520, w: 960 });
    this.bs = ps.map((p, i) => ({ p, x: 120 + i * (720 / Math.max(1, ps.length - 1 || 1)), y: 500, vx: 0, vy: 0, ground: true, alive: true, r: 16, lastA: 0 }));
    for (const p of ps) setUI(p, this.ui(p)); },
  update(dt) {
    this.t += dt; const sp = this.t < 2 ? 0 : 22 + this.t * 0.9; this.cam -= sp * dt; this.lava = this.cam + H - 26; // الشاشة بتطلع لحالها، واللي بيضل تحت بيخسر
    for (const b of this.bs) { if (!b.alive) continue; const ix = b.p.in.x || 0; b.vx = lerp(b.vx, ix * 270, Math.min(1, dt * 10));
      if (edge(b, 'lastA', !!b.p.in.a) && b.ground) { b.vy = -560; b.ground = false; sfx('jump'); }
      b.vy += 1400 * dt; const oy = b.y; b.x = clamp(b.x + b.vx * dt, 20, 940); b.y += b.vy * dt; if (b.y < this.cam + 90) { b.y = this.cam + 90; if (b.vy < 0) b.vy = 0; } b.ground = false;
      if (b.vy > 0) for (const q of this.plats) if (b.x > q.x - 6 && b.x < q.x + q.w + 6 && oy <= q.y && b.y >= q.y) { b.y = q.y; b.vy = 0; b.ground = true; break; }
      if (b.y > this.lava - 4) { b.alive = false; b.elim = this.t; burst(b.x, b.y - this.cam, ['#ff7a1a', '#ffd23f'], 22, 260, 0.7, 6); sfx('fall'); knockedOut(b.p, TR('وقعت بالحمم! 🔥')); } }
    const al = this.bs.filter((b) => b.alive); for (let i = 0; i < al.length; i++) for (let j = i + 1; j < al.length; j++) { const a = al[i], q = al[j], dx = q.x - a.x, dy = q.y - a.y; if (Math.abs(dx) < 28 && Math.abs(dy) < 30) { const s = Math.sign(dx) || 1; a.vx -= s * 40; q.vx += s * 40; a.x -= s * 1.5; q.x += s * 1.5; } }
    const teamsLeft = new Set(al.map((b) => (this.tm ? (b.p.team === 1 ? 1 : 0) : b.p.pid)));
    if ((teamsLeft.size <= 1 && this.bs.length > 1) || !al.length || this.t > 150) if (endSoon(this, 1.2)) { this.over = true; this.ranking = rankBy(this.ps, (p) => { const b = this.bs.find((q) => q.p === p); return b.alive ? 1e5 - b.y : b.elim; }); }
  },
  bot(p) { const b = this.bs.find((q) => q.p === p); if (!b || !b.alive) return; const ai = p.ai;
    if (!ai.tg || ai.tg.y >= b.y - 5 || Math.random() < 0.01) { const up = this.plats.filter((q) => q.y < b.y - 20 && q.y > b.y - 130).sort((a, q) => Math.abs(a.x + a.w / 2 - b.x) - Math.abs(q.x + q.w / 2 - b.x)); ai.tg = up[0] || null; }
    const tx = ai.tg ? clamp(b.x, ai.tg.x + 20, ai.tg.x + ai.tg.w - 20) : b.x; p.in.x = Math.abs(tx - b.x) > 10 ? Math.sign(tx - b.x) : 0; p.in.a = b.ground && ai.tg && Math.abs(tx - b.x) < 60 && Math.random() < 0.3 ? 1 : 0; },
  draw(c) {
    const cam = this.cam, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2a0d22'); g.addColorStop(1, '#5a1a12'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 30; i++) { const x = (i * 137) % W, y = ((i * 211 - cam * 0.3) % H + H) % H; c.fillStyle = 'rgba(255,140,60,.18)'; c.beginPath(); c.arc(x, y, 2 + (i % 3), 0, TAU); c.fill(); }
    for (const q of this.plats) { const y = q.y - cam; if (y < -20 || y > H + 20) continue; rrect(c, q.x, y, q.w, 16, 6); c.fillStyle = '#5b4a3a'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = '#2a1c10'; c.stroke(); c.fillStyle = '#8a7a66'; rrect(c, q.x + 4, y + 2, q.w - 8, 5, 3); c.fill(); }
    const ly = this.lava - cam; if (ly < H) { const lg = c.createLinearGradient(0, ly, 0, H); lg.addColorStop(0, '#ffd23f'); lg.addColorStop(0.08, '#ff7a1a'); lg.addColorStop(1, '#b3200e'); c.fillStyle = lg; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 20) c.lineTo(x, ly + Math.sin(x / 40 + this.t * 3) * 5); c.lineTo(W, H); c.fill();
      c.fillStyle = 'rgba(255,200,80,.25)'; c.fillRect(0, ly - 30, W, 30); }
    for (const b of this.bs) { if (!b.alive) continue; blob(c, b.x, b.y - cam - 16, b.r, b.p.color, { name: b.p.name, nameSize: 11, walk: Math.abs(b.vx) / 150, mood: b.y > this.lava - 90 ? 'scared' : null, bot: b.p.bot }); }
    hudTime(c, Math.max(0, 150 - this.t));
  },
};

// ======================= 6) طابات التلج =======================
const Snowball = {
  id: 'snowball', controls: 'stick', label: TR('ارمي ❄️'),
  desc: TR('حرب طابات تلج! تخبّى ورا الجدران واضرب الباقيين. كل ما طوّلت الكبسة بتكبر الطابة (الكبيرة بتوجع ضعف). الجدران بتنكسر. معك 4 أرواح. آخر واحد (أو فريق) بيضل هو الرابح.'),
  hint: TR('العصا للحركة، كبّس طويل وفلّت لترمي ❄️'),
  ui() { return { layout: 'stick', label: TR('ارمي ❄️') }; },
  init(ps) { this.ps = ps; this.t = 0; this.tm = twoTeams(ps); this.A = { x: 20, y: 66, w: 920, h: 464 };
    this.walls = []; for (const [x, y, w, h] of [[300, 150, 26, 90], [634, 150, 26, 90], [300, 360, 26, 90], [634, 360, 26, 90], [440, 280, 80, 26], [160, 290, 70, 24], [730, 290, 70, 24], [455, 120, 50, 24], [455, 450, 50, 24]]) this.walls.push({ x, y, w, h, hp: 5 });
    this.obs = this.walls.map((w) => ({ t: 'r', x: w.x, y: w.y, w: w.w, h: w.h, ref: w }));
    const n = ps.length; this.bs = ps.map((p, i) => { let x, y; if (this.tm) { const k = p.team === 1 ? 1 : 0, m = ps.filter((q) => (q.team === 1 ? 1 : 0) === k), j = m.indexOf(p); x = k ? 880 : 80; y = 120 + (j + 0.5) * 380 / m.length; } else { const a = (i / n) * TAU; x = 480 + Math.cos(a) * 380; y = 300 + Math.sin(a) * 190; }
      const b = mkBody(p, x, y, 17); b.hp = 4; b.ch = 0; b.inv = 0; return b; });
    this.sh = []; for (const p of ps) setUI(p, this.ui(p)); },
  foe(a, b) { return a !== b && (!this.tm || (a.p.team === 1 ? 1 : 0) !== (b.p.team === 1 ? 1 : 0)); },
  update(dt) {
    this.t += dt; this.obs = this.walls.filter((w) => w.hp > 0).map((w) => ({ t: 'r', x: w.x, y: w.y, w: w.w, h: w.h }));
    stepBodies(this, dt, { acc: 900, fr: 0.04, A: this.A, obs: this.obs });
    for (const b of this.bs) { if (!b.alive) continue; b.inv -= dt; const a = !!b.p.in.a;
      if (a) b.ch = Math.min(1.2, b.ch + dt); else if (b.ch > 0) { const big = b.ch > 0.7, sp = big ? 380 : 470; this.sh.push({ x: b.x + b.fx * 22, y: b.y - 10 + b.fy * 22, vx: b.fx * sp, vy: b.fy * sp, o: b, big, life: 1.6 }); b.ch = 0; sfx('whoosh'); } }
    for (let i = this.sh.length - 1; i >= 0; i--) { const s = this.sh[i]; s.life -= dt; s.x += s.vx * dt; s.y += s.vy * dt; let dead = s.life <= 0 || s.x < 20 || s.x > 940 || s.y < 66 || s.y > 530;
      for (const w of this.walls) if (!dead && w.hp > 0 && s.x > w.x && s.x < w.x + w.w && s.y > w.y && s.y < w.y + w.h) { dead = true; w.hp -= s.big ? 2 : 1; }
      for (const b of this.bs) if (!dead && b.alive && b.inv <= 0 && this.foe(s.o, b) && Math.hypot(s.x - b.x, s.y - b.y) < b.r + (s.big ? 12 : 8)) { dead = true; b.hp -= s.big ? 2 : 1; b.inv = 0.6; b.stun = 0.4; b.vx += s.vx * 0.4; b.vy += s.vy * 0.4; sfx('hit'); vibe(b.p, [150]);
        if (b.hp <= 0) { knock(this, b, TR('انضربت بالتلج! ⛄')); s.o.kills = (s.o.kills || 0) + 1; } }
      if (dead) { burst(s.x, s.y, ['#fff', '#cfe9ff'], s.big ? 14 : 8, 160, 0.4, 4); this.sh.splice(i, 1); } }
    const left = new Set(this.bs.filter((b) => b.alive).map((b) => (this.tm ? (b.p.team === 1 ? 1 : 0) : b.p.pid)));
    if (left.size <= 1 || this.t > 150) if (endSoon(this, 1.2)) { this.over = true; this.ranking = rankBy(this.ps, (p) => { const b = bodyOf(this, p); return (b.alive ? 1e4 + b.hp * 10 : (b.elim || 0)) + (b.kills || 0); }); }
  },
  bot(p) { const b = bodyOf(this, p); if (!b || !b.alive) { p.in = { x: 0, y: 0, a: 0 }; return; } const fs = this.bs.filter((q) => q.alive && this.foe(b, q)); if (!fs.length) { p.in.x = p.in.y = 0; p.in.a = 0; return; }
    const f = fs.reduce((m, q) => (Math.hypot(q.x - b.x, q.y - b.y) < Math.hypot(m.x - b.x, m.y - b.y) ? q : m)), d = Math.hypot(f.x - b.x, f.y - b.y), ai = p.ai;
    if (d > 260) steer(p, f.x, f.y, b.x, b.y, 0.3); else { ai.w = (ai.w || 0) + 0.03; const a = Math.atan2(f.y - b.y, f.x - b.x) + Math.PI / 2; p.in.x = Math.cos(a) * Math.sin(ai.w) * 0.8 + (f.x - b.x) / d * 0.25; p.in.y = Math.sin(a) * Math.sin(ai.w) * 0.8 + (f.y - b.y) / d * 0.25; }
    if (b.ch > 0) { p.in.a = b.ch < (ai.want || 0.2) ? 1 : 0; if (!p.in.a) { b.fx = (f.x - b.x) / d; b.fy = (f.y - b.y) / d; } } else if (d < 420 && Math.random() < 0.04) { ai.want = Math.random() < 0.3 ? 0.8 : 0.15; p.in.a = 1; } },
  draw(c) {
    drawLayer(c, 'snowball', (b) => flNoINK(() => { const R = llRng(31); b.fillStyle = '#eef6ff'; b.fillRect(0, 0, W, H); flBlotches(b, { x: 0, y: 0, w: W, h: H }, ['#e2eefc', '#f7fbff', '#dbe9fb'], 40, R, 40, 130, 0.6); flSpeckle(b, { x: 0, y: 0, w: W, h: H }, ['rgba(140,170,220,.25)', 'rgba(255,255,255,.9)'], 1800, R, 2);
      for (let i = 0; i < 10; i++) { const x = R() < 0.5 ? R() * 120 : 840 + R() * 120, y = 80 + R() * 440; emo(b, '🌲', x, y, 34 + R() * 14); } }));
    for (const w of this.walls) { if (w.hp <= 0) continue; const k = w.hp / 5; c.fillStyle = 'rgba(80,110,160,.25)'; rrect(c, w.x + 3, w.y + 6, w.w, w.h, 10); c.fill(); rrect(c, w.x, w.y, w.w, w.h * (0.5 + 0.5 * k) + 2, 10); c.fillStyle = '#ffffff'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = '#9bb8e0'; c.stroke(); c.fillStyle = 'rgba(160,190,230,.5)'; c.fillRect(w.x + 4, w.y + w.h * 0.45, w.w - 8, 3); }
    for (const s of this.sh) { circle(c, s.x + 2, s.y + 8, s.big ? 9 : 6, 'rgba(80,110,160,.25)'); circle(c, s.x, s.y, s.big ? 11 : 7, '#fff'); c.lineWidth = 2; c.strokeStyle = '#9bb8e0'; c.stroke(); }
    drawBodies(c, this.bs, { opt: (b) => ({ alpha: b.inv > 0 && Math.floor(b.inv * 14) % 2 ? 0.5 : 1 }), over: (b) => { for (let k = 0; k < 4; k++) emo(c, k < b.hp ? '❤️' : '🖤', b.x - 24 + k * 16, b.y - 58, 11); if (b.ch > 0) circle(c, b.x + b.fx * 24, b.y - 12 + b.fy * 24, 5 + b.ch * 8, '#fff'); } });
    hudTime(c, Math.max(0, 150 - this.t));
  },
};

// ======================= 7) هبوط المظلات =======================
// ◀ ▶ للتوجيه، و«سكّر المظلة» (كبسة مطوّلة) لتنزل بسرعة وتهرب من الدفش. بس إذا وصلت الأرض والمظلة مسكّرة: بتطب وبتاخد صفر!
const Chute = {
  id: 'chute', controls: 'lr',
  desc: TR('كلكم نازلين بالمظلات والهوا عم يدفشكم! وجّه مظلتك يمين ويسار لتنزل بنص الهدف (100 نقطة). كبّس «سكّر» لتسكّر المظلة وتنزل بسرعة وتهرب من الدفش، بس لازم تفتحها قبل الأرض بشوي، وإلا بتطب وبتاخد صفر! 4 جولات.'),
  hint: TR('◀ ▶ للتوجيه، و«سكّر» مطوّلة لتنزل أسرع. افتح قبل الأرض!'),
  ui() { return { layout: 'lr', label: TR('سكّر ⬇') }; },
  init(ps) { this.ps = ps; this.t = 0; this.tm = twoTeams(ps); this.sc = {}; ps.forEach((p) => (this.sc[p.pid] = 0)); this.R = 4; this.r = 0; this.newRound(); for (const p of ps) setUI(p, this.ui(p)); },
  newRound() { this.rt = 0; this.tx = rand(220, 740); this.wind = rand(-60, 60); this.gust = 0; const n = this.ps.length;
    this.bs = this.ps.map((p, i) => ({ p, x: 80 + (i + 0.5) * (800 / n), y: 105 - rand(0, 25), vx: 0, vy: 60, open: 1, landed: false, crash: false, pts: 0 })); this.ph = 'fall'; },
  update(dt) {
    this.t += dt; this.rt += dt;
    if (this.ph === 'show') { if (this.rt > 2.6) { this.r++; if (this.r >= this.R) { this.over = true; this.ranking = teamOr(this, this.ps, (p) => this.sc[p.pid], (k) => this.ps.filter((p) => (p.team === 1 ? 1 : 0) === k).reduce((s, p) => s + this.sc[p.pid], 0)); } else this.newRound(); } return; }
    this.gust += dt; const w = this.wind + Math.sin(this.gust * 0.9) * 70 * (1 + this.r * 0.3);
    for (const b of this.bs) { if (b.landed) continue; const ix = b.p.in.x || 0, closed = !!b.p.in.a && this.rt > 0.6;
      b.open = clamp(b.open + (closed ? -dt * 4 : dt * 1.6), 0, 1); // الفتح أبطأ من التسكير
      const tv = lerp(330, 58 + this.r * 6, b.open); b.vy = lerp(b.vy, tv, Math.min(1, dt * (b.open > 0.5 ? 2.2 : 3)));
      const steerK = lerp(60, 170, b.open), windK = b.open; b.vx = lerp(b.vx, ix * steerK + w * windK, Math.min(1, dt * 2.5));
      b.x = clamp(b.x + b.vx * dt, 30, 930); b.y += b.vy * dt;
      if (b.y >= 470) { b.y = 470; b.landed = true; const d = Math.abs(b.x - this.tx);
        if (b.vy > 130) { b.crash = true; b.pts = 0; sfx('fall'); shake(5); burst(b.x, b.y, ['#8b5a2b', '#fff'], 18, 220, 0.6, 5); popEmo(b.x, b.y - 50, '💥'); vibe(b.p, [250]); }
        else { b.pts = d < 18 ? 100 : d < 50 ? 60 : d < 90 ? 30 : d < 140 ? 10 : 0; sfx(b.pts >= 60 ? 'win' : b.pts ? 'coin' : 'wrong'); popEmo(b.x, b.y - 50, b.pts ? '+' + b.pts : '😅'); if (b.pts === 100) burst(b.x, b.y, ['#ffd23f', '#fff'], 22, 240, 0.7, 6); }
        this.sc[b.p.pid] += b.pts; } }
    // الدفش بين المظلات المفتوحة بس (المسكّرة بتمرق)
    const fl = this.bs.filter((b) => !b.landed && b.open > 0.5); for (let i = 0; i < fl.length; i++) for (let j = i + 1; j < fl.length; j++) { const a = fl[i], q = fl[j]; if (Math.abs(a.x - q.x) < 52 && Math.abs(a.y - q.y) < 56) { const s = Math.sign(q.x - a.x) || 1; a.vx -= s * 90 * dt * 10; q.vx += s * 90 * dt * 10; } }
    if (!this.bs.some((b) => !b.landed)) { this.ph = 'show'; this.rt = 0; }
  },
  bot(p) { const b = this.bs.find((q) => q.p === p); if (!b || b.landed) { p.in.x = 0; p.in.a = 0; return; } const ai = p.ai; if (ai.err == null || this.rt < 0.1) { ai.err = rand(-45, 45); ai.dive = Math.random() < 0.6; ai.openAt = rand(250, 360); }
    const lead = b.x + b.vx * 0.5, tg = this.tx + ai.err * (1 - b.y / 470); p.in.x = Math.abs(tg - lead) < 12 ? 0 : Math.sign(tg - lead);
    p.in.a = ai.dive && b.y < ai.openAt && Math.abs(tg - b.x) < 120 ? 1 : 0; },
  draw(c) {
    drawLayer(c, 'chute', (b) => flNoINK(() => { const g = b.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5ab8ff'); g.addColorStop(0.8, '#cdeeff'); g.addColorStop(0.81, '#7fb85a'); g.addColorStop(1, '#5d9a3e'); b.fillStyle = g; b.fillRect(0, 0, W, H);
      const R = llRng(4); for (let i = 0; i < 7; i++) { b.fillStyle = 'rgba(255,255,255,.85)'; const x = R() * W, y = 90 + R() * 260; b.beginPath(); b.ellipse(x, y, 70, 18, 0, 0, TAU); b.ellipse(x + 34, y - 12, 34, 18, 0, 0, TAU); b.fill(); } flTufts(b, { x: 0, y: 440, w: W, h: 100 }, 50, R); }));
    const tx = this.tx; for (const [r, col] of [[140, '#ffffff'], [90, '#ff4d6d'], [50, '#ffffff'], [18, '#ffd23f']]) { c.fillStyle = col; c.beginPath(); c.ellipse(tx, 482, r, r * 0.22, 0, 0, TAU); c.fill(); }
    const w = this.wind + Math.sin(this.gust * 0.9) * 70; txt(c, (w > 0 ? '💨 ➜ ' : '⬅ 💨 ') + Math.abs(Math.round(w)), 860, 100, 16, '#fff', 'center', 'rgba(0,0,0,.35)');
    for (const b of this.bs) { const x = b.x, y = b.y, o = b.open, r = 15;
      if (b.landed) { if (b.crash) blob(c, x, y - 6, r, b.p.color, { dead: true, deadT: 0.6, name: b.p.name, nameSize: 10 }); else { c.fillStyle = b.p.color; c.globalAlpha = 0.8; c.beginPath(); c.ellipse(x - 30, y + 4, 26, 6, 0, 0, TAU); c.fill(); c.globalAlpha = 1; blob(c, x, y - 10, r, b.p.color, { name: b.p.name, nameSize: 10, happy: b.pts >= 60, sad: b.pts === 0 }); } continue; }
      // المظلة (بتنطوي لما تسكّرها)
      const cw = 12 + 30 * o, chh = 10 + 16 * o, cy = y - 64 - 10 * o;
      blob(c, x, y - 10, r, b.p.color, { pose: o > 0.4 ? 'chute' : 'dive', noShadow: true, name: b.p.name, nameSize: 10, bot: b.p.bot });
      const pt = typeof AM_PT !== 'undefined' ? AM_PT : null; const hl = pt ? pt.hl : { x: x - 8, y: y - 44 }, hr = pt ? pt.hr : { x: x + 8, y: y - 44 };
      c.strokeStyle = 'rgba(40,40,50,.75)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(hl.x, hl.y); c.lineTo(x - cw * 0.9, cy); c.moveTo(hl.x, hl.y); c.lineTo(x - cw * 0.3, cy - chh * 0.6); c.moveTo(hr.x, hr.y); c.lineTo(x + cw * 0.9, cy); c.moveTo(hr.x, hr.y); c.lineTo(x + cw * 0.3, cy - chh * 0.6); c.stroke();
      c.fillStyle = b.p.color; c.beginPath(); c.ellipse(x, cy, cw, chh, 0, Math.PI, 0); c.fill(); c.lineWidth = 3; c.strokeStyle = '#1b1b22'; c.stroke();
      c.fillStyle = 'rgba(255,255,255,.5)'; for (let k = -1; k <= 1; k++) { c.beginPath(); c.ellipse(x + k * cw * 0.62, cy, cw * 0.17, chh * 0.92, 0, Math.PI, 0); c.fill(); }
      if (o < 0.5 && y > 330) { txt(c, '⚠️', x + 26, y - 50, 18); } }
    txt(hudC(c), TR('جولة ') + (this.r + 1) + '/' + this.R, 480, 32, 18, '#fff');
    scoreChips(c, this.ps, (p) => this.sc[p.pid]);
  },
};

// ======================= 8) الليزر الدوّار =======================
const Laser = {
  id: 'laser', controls: 'stick', label: TR('نطّ 🦘'),
  desc: TR('خطوط ليزر عم تلف بالساحة! اهرب منها أو نطّ فوقها بالوقت المناسب. كل شوي بيزيد ليزر أو بيغيّر اتجاهه. إذا لمسك بتخسر روح (معك 3 أرواح). آخر واحد بيضل هو الرابح.'),
  hint: TR('العصا للهرب، و«نطّ» لتمرق فوق الليزر'),
  ui() { return { layout: 'stick', label: TR('نطّ 🦘') }; },
  init(ps) { this.ps = ps; this.t = 0; this.tm = twoTeams(ps); this.C = { x: 480, y: 300, r: 225 }; this.beams = [{ a: 0, sp: 0.55, len: 1 }]; this.next = 12; this.dir = 1;
    const n = ps.length; this.bs = ps.map((p, i) => { const a = (i / n) * TAU + 0.3, b = mkBody(p, 480 + Math.cos(a) * 150, 300 + Math.sin(a) * 110, 16); b.hp = 3; b.z = 0; b.vz = 0; b.inv = 0; b.lastJ = 0; return b; });
    for (const p of ps) setUI(p, this.ui(p)); },
  update(dt) {
    this.t += dt; this.next -= dt;
    if (this.next <= 0) { this.next = 10; if (this.beams.length < 4 && Math.random() < 0.65) this.beams.push({ a: this.beams[0].a + Math.PI / (this.beams.length + 1), sp: this.beams[0].sp, len: Math.random() < 0.5 ? 1 : 0.6 }); else { for (const q of this.beams) q.sp *= -1; } for (const q of this.beams) q.sp = Math.sign(q.sp) * Math.min(1.9, Math.abs(q.sp) * 1.1); sfx('whoosh'); }
    for (const q of this.beams) q.a += q.sp * dt;
    for (const b of this.bs) { if (!b.alive) { b.fall += dt; continue; } b.inv -= dt;
      if (edge(b, 'lastJ', !!b.p.in.a) && b.z <= 0) { b.vz = 380; b.z = 0.01; sfx('jump'); } if (b.z > 0) { b.z += b.vz * dt; b.vz -= 900 * dt; if (b.z <= 0) b.z = 0; }
      moveBody(b, dt, 950, 0.03); const dx = b.x - this.C.x, dy = (b.y - this.C.y) * 1.6, d = Math.hypot(dx, dy); if (d > this.C.r - b.r) { const k = (this.C.r - b.r) / d; b.x = this.C.x + dx * k; b.y = this.C.y + dy * k / 1.6; } }
    const al = this.bs.filter((b) => b.alive); for (let i = 0; i < al.length; i++) for (let j = i + 1; j < al.length; j++) collide(al[i], al[j]);
    for (const b of al) { if (b.z > 14 || b.inv > 0) continue; const dx = b.x - this.C.x, dy = (b.y - this.C.y) * 1.6, rr = Math.hypot(dx, dy), ang = Math.atan2(dy, dx); if (rr < 34) { const k = 34 / (rr || 1); b.x = this.C.x + dx * k; b.y = this.C.y + dy * k / 1.6; continue; }
      for (const q of this.beams) { if (rr > this.C.r * q.len + 6) continue; for (const a of [q.a, q.a + Math.PI]) { let dd = Math.abs(((ang - a) % TAU + TAU * 1.5) % TAU - Math.PI); if (dd * rr < 13) { b.hp--; b.inv = 1.2; sfx('hit'); vibe(b.p, [200]); shake(4); burst(b.x, b.y, ['#ff3b5c', '#fff'], 14, 220, 0.5, 5); if (b.hp <= 0) knock(this, b, TR('لمسك الليزر! 🔴')); break; } } } }
    const left = new Set(this.bs.filter((b) => b.alive).map((b) => (this.tm ? (b.p.team === 1 ? 1 : 0) : b.p.pid)));
    if (left.size <= 1 || this.t > 150) if (endSoon(this, 1.2)) { this.over = true; this.ranking = elimRank(this); }
  },
  bot(p) { const b = bodyOf(this, p); if (!b || !b.alive) { p.in = { x: 0, y: 0, a: 0 }; return; } const ai = p.ai; ai.skill = ai.skill || rand(0.5, 0.85);
    const dx = b.x - this.C.x, dy = (b.y - this.C.y) * 1.6, rr = Math.hypot(dx, dy), ang = Math.atan2(dy, dx); let danger = false;
    for (const q of this.beams) { if (rr > this.C.r * q.len + 10 || rr < 30) continue; for (const a of [q.a, q.a + Math.PI]) { let gap = ((ang - a) * Math.sign(q.sp) % TAU + TAU) % TAU; const th = gap / Math.abs(q.sp); void th; if (Math.min(gap, TAU - gap) * rr < 42) danger = true; } }
    p.in.a = danger && Math.random() < ai.skill ? 1 : 0; ai.w = (ai.w || rand(0, 6)) + 0.006; steer(p, this.C.x + Math.cos(ai.w * 0.5) * 150, this.C.y + Math.sin(ai.w * 0.5) * 92, b.x, b.y, 0.15); },
  draw(c) {
    const C = this.C;
    drawLayer(c, 'laser', (b) => flNoINK(() => { const g = b.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#120b2a'); g.addColorStop(1, '#05020f'); b.fillStyle = g; b.fillRect(0, 0, W, H);
      b.fillStyle = 'rgba(0,0,0,.5)'; b.beginPath(); b.ellipse(C.x, C.y + 14, C.r + 16, (C.r + 16) / 1.6, 0, 0, TAU); b.fill();
      const fg = b.createRadialGradient(C.x, C.y, 0, C.x, C.y, C.r); fg.addColorStop(0, '#2c2a4a'); fg.addColorStop(1, '#1a1833'); b.fillStyle = fg; b.beginPath(); b.ellipse(C.x, C.y, C.r, C.r / 1.6, 0, 0, TAU); b.fill();
      b.strokeStyle = 'rgba(120,110,200,.25)'; b.lineWidth = 1; for (let r = 40; r < C.r; r += 40) { b.beginPath(); b.ellipse(C.x, C.y, r, r / 1.6, 0, 0, TAU); b.stroke(); }
      b.lineWidth = 6; b.strokeStyle = '#6b5cff'; b.beginPath(); b.ellipse(C.x, C.y, C.r, C.r / 1.6, 0, 0, TAU); b.stroke(); }));
    for (const q of this.beams) { const L = C.r * q.len; for (const a of [q.a, q.a + Math.PI]) { const ex = C.x + Math.cos(a) * L, ey = C.y + Math.sin(a) * L / 1.6;
      c.lineCap = 'round'; c.strokeStyle = 'rgba(255,40,80,.25)'; c.lineWidth = 16; c.beginPath(); c.moveTo(C.x, C.y); c.lineTo(ex, ey); c.stroke(); c.strokeStyle = '#ff3b5c'; c.lineWidth = 6; c.stroke(); c.strokeStyle = '#ffd0da'; c.lineWidth = 2; c.stroke(); } }
    circle(c, C.x, C.y, 18, '#1b1b22'); circle(c, C.x, C.y, 12, '#ff3b5c');
    for (const b of [...this.bs].sort((a, q) => a.y - q.y)) { if (!b.alive) continue; c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(b.x, b.y + 14, 14, 5, 0, 0, TAU); c.fill();
      if (b.inv > 0 && Math.floor(b.inv * 14) % 2) c.globalAlpha = 0.5; blob(c, b.x, b.y - (b.z || 0), b.r, b.p.color, { name: b.p.name, nameSize: 10, noShadow: true, walk: Math.hypot(b.vx, b.vy) / 200, bot: b.p.bot }); c.globalAlpha = 1;
      for (let k = 0; k < 3; k++) emo(c, k < b.hp ? '❤️' : '🖤', b.x - 16 + k * 16, b.y - (b.z || 0) - 52, 11); }
    hudTime(c, Math.max(0, 150 - this.t)); txt(hudC(c), '🔴 x' + this.beams.length, 300, 32, 18, '#fff');
  },
};

Object.assign(IMPL, { redlight: RedLight, bridge: Bridge, lumber: Lumber, lava: Lava, snowball: Snowball, chute: Chute, laser: Laser });
