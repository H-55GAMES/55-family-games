// دار 55 — 4 ألعاب جديدة: الدويرة، اهرب من الطابة، حرب الدبابات، العقدة
'use strict';
const isTeams = () => typeof teamMode !== 'undefined' && teamMode;
// ترتيب حسب نقاط الفريق (الكل بالفريق الرابح بياخد نفس المركز)
function teamRank(ps, teamVal) { return rankBy(ps, (p) => teamVal(p)); }
// خلفية مسرح ليلي ناعم (للعبة الدويرة)
function stageBG(b, c1, c2) {
  const g = b.createLinearGradient(0, 0, 0, H); g.addColorStop(0, c1); g.addColorStop(1, c2); b.fillStyle = g; b.fillRect(0, 0, W, H);
  flNoINK(() => { for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i - 4.5) * 0.17; b.fillStyle = 'rgba(255,255,255,.035)'; b.beginPath(); b.moveTo(480, -40); b.arc(480, -40, 900, a - 0.05, a + 0.05); b.fill(); }
    const R = llRng(7); for (let i = 0; i < 60; i++) { b.globalAlpha = 0.15 + R() * 0.4; b.fillStyle = '#fff'; b.beginPath(); b.arc(R() * W, R() * H, 0.6 + R() * 1.6, 0, TAU); b.fill(); } b.globalAlpha = 1; });
}

// ======================= 1) الدويرة =======================
// كل لاعب إله دويرة، والنقطة البيضا عم تلف. اكبس لما توصل عالقطعة الدهبية!
const Spin = {
  id: 'spin', controls: 'tap', label: TR('اكبس! 👆'),
  desc: TR('كل واحد إله دويرة والنقطة عم تلف حواليها. اكبس بالضبط لما توصل النقطة عالقطعة الدهبية! كل ما ضربت صح بتكبر الكومبو وبتصير أسرع وأصعب. إذا غلطت بيرجع الكومبو لصفر. 60 ثانية.'),
  hint: TR('اكبس لما النقطة تكون جوّا القطعة الدهبية'),
  init(ps) {
    this.ps = ps; this.t = 0; this.D = 60; this.sc = {}; ps.forEach((p) => (this.sc[p.pid] = 0)); this.ph = 'ready';
    const tm = isTeams() && ps.some((p) => p.team === 0) && ps.some((p) => p.team === 1);
    this.tm = tm; this.rings = [];
    const mkRing = (x, y, R, team) => ({ x, y, R, team, arc: rand(0, TAU), w: 0.8, combo: 0, best: 0, flash: 0, bad: 0, pts: 0, pop: 0, dots: [] });
    if (tm) {
      for (const k of [0, 1]) { const r = mkRing(k ? 700 : 260, 300, 150, k); this.rings.push(r); }
      ps.forEach((p) => { const r = this.rings[p.team === 1 ? 1 : 0]; r.dots.push({ p, a: rand(0, TAU), sp: (2.6 + rand(-0.2, 0.2)) * (r.dots.length % 2 ? -1 : 1), cd: 0, hit: 0, miss: 0 }); });
      for (const r of this.rings) r.w = 0.8;
    } else {
      const n = ps.length, rows = n > 4 ? 2 : 1, per = Math.ceil(n / rows), R = rows === 1 ? Math.min(118, 380 / per) : Math.min(80, 400 / per);
      ps.forEach((p, i) => { const row = rows === 1 ? 0 : (i < per ? 0 : 1), k = rows === 1 ? i : (i < per ? i : i - per), m = rows === 1 ? n : (row ? n - per : per);
        const x = 480 + (k - (m - 1) / 2) * (900 / Math.max(m, 1)), y = rows === 1 ? 300 : (row ? 405 : 180);
        const r = mkRing(x, y, R, null); r.dots.push({ p, a: rand(0, TAU), sp: 2.7 * (i % 2 ? -1 : 1), cd: 0, hit: 0, miss: 0 }); r.own = p; this.rings.push(r); });
    }
  },
  start() { this.ph = 'play'; sfx('go'); },
  ringOf(p) { return this.rings.find((r) => r.dots.some((d) => d.p === p)); },
  inArc(r, a) { let d = ((a - r.arc) % TAU + TAU) % TAU; if (d > Math.PI) d -= TAU; return Math.abs(d) <= r.w / 2; },
  input(p, d) {
    if (!d.tap || this.ph !== 'play' || this.over) return; const r = this.ringOf(p); if (!r) return; const dt = r.dots.find((q) => q.p === p);
    if (dt.cd > 0) return; dt.cd = 0.12;
    if (this.inArc(r, dt.a)) {
      r.combo++; r.best = Math.max(r.best, r.combo); const pts = 1 + Math.floor(r.combo / 3); r.pts += pts; r.pop = 1; dt.hit = 1;
      this.sc[p.pid] += pts; if (this.tm) for (const q of r.dots) if (q.p !== p) this.sc[q.p.pid] += 0;
      r.arc = dt.a + rand(1.4, 4.6) * (Math.random() < 0.5 ? 1 : -1); r.w = Math.max(this.tm ? 0.4 : 0.3, r.w * 0.95);
      for (const q of r.dots) { q.sp = Math.sign(q.sp) * Math.min(5.6, Math.abs(q.sp) * 1.035); if (Math.random() < 0.3) q.sp *= -1; }
      const x = r.x + Math.cos(dt.a) * r.R, y = r.y + Math.sin(dt.a) * r.R; burst(x, y, ['#ffd23f', '#fff', p.color], 14, 220, 0.5, 5); sfx(r.combo > 2 ? 'right' : 'coin'); vibe(p, [30]);
    } else { r.combo = 0; r.bad = 1; dt.miss = 1; dt.cd = 0.45; r.w = Math.min(0.95, r.w * 1.08); sfx('wrong'); vibe(p, [120]); }
  },
  update(dt) {
    this.t += dt; if (this.ph !== 'play') return;
    for (const r of this.rings) { r.pop = Math.max(0, r.pop - dt * 3); r.bad = Math.max(0, r.bad - dt * 2.5); for (const d of r.dots) { d.a += d.sp * dt; d.cd -= dt; d.hit = Math.max(0, d.hit - dt * 3); d.miss = Math.max(0, d.miss - dt * 3); } }
    if (this.t >= this.D) { this.over = true; this.ranking = this.tm ? teamRank(this.ps, (p) => this.ringOf(p).pts * 1000 + this.sc[p.pid]) : rankBy(this.ps, (p) => this.sc[p.pid]); }
  },
  bot(p) {
    const r = this.ringOf(p); if (!r) return; const d = r.dots.find((q) => q.p === p), ai = p.ai;
    if (ai.skill == null) ai.skill = rand(0.55, 0.85);
    const inside = this.inArc(r, d.a + d.sp * 0.03);
    if (inside && !ai.was && d.cd <= 0) { ai.go = Math.random() < ai.skill; ai.at = rand(0.05, 0.6); }
    if (inside && ai.go) { ai.at -= 1 / 60; if (ai.at <= 0) { ai.go = false; this.input(p, { tap: 1 }); } }
    if (!inside && ai.go && Math.random() < 0.5) { ai.go = false; this.input(p, { tap: 1 }); }
    ai.was = inside;
  },
  draw(c) {
    drawLayer(c, 'spin', (b) => stageBG(b, '#2b1d5c', '#120a2e'));
    const hc = hudC(c);
    for (const r of this.rings) {
      const R = r.R, th = Math.max(16, R * 0.3), col = this.tm ? TEAMS[r.team].c : r.own.color, k = 1 + r.pop * 0.05;
      c.save(); c.translate(r.x, r.y); c.scale(k, k);
      // ظل + حلقة
      c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(0, R + th * 0.9, R * 0.9, R * 0.16, 0, 0, TAU); c.fill();
      c.lineWidth = th + 8; c.strokeStyle = '#140b30'; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.stroke();
      c.lineWidth = th; c.strokeStyle = r.bad ? `rgba(255,77,109,${0.6 + r.bad * 0.4})` : shade(col, -0.05); c.beginPath(); c.arc(0, 0, R, 0, TAU); c.stroke();
      c.lineWidth = th * 0.35; c.strokeStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.arc(0, 0, R + th * 0.22, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
      // القطعة الدهبية
      c.lineWidth = th - 2; c.strokeStyle = '#ffd23f'; c.shadowColor = '#ffd23f'; c.shadowBlur = 14; c.beginPath(); c.arc(0, 0, R, r.arc - r.w / 2, r.arc + r.w / 2); c.stroke(); c.shadowBlur = 0;
      c.lineWidth = 3; c.strokeStyle = '#fff6c8'; c.beginPath(); c.arc(0, 0, R - th / 2 + 2, r.arc - r.w / 2, r.arc + r.w / 2); c.stroke();
      // جوّا الدويرة
      const g = c.createRadialGradient(0, -R * 0.2, 0, 0, 0, R - th / 2); g.addColorStop(0, '#3a2a78'); g.addColorStop(1, '#1a1040'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, R - th / 2 - 3, 0, TAU); c.fill();
      c.restore();
      // الشخصية بالنص (أو العدد للفرق)
      if (this.tm) { txt(c, r.pts, r.x, r.y - 14, 54, '#fff', 'center', 'rgba(0,0,0,.35)'); txt(c, TR(TEAMS[r.team].n), r.x, r.y + 30, 16, TEAMS[r.team].c, 'center', null); }
      else { blob(c, r.x, r.y + R * 0.14, R * 0.2, r.own.color, { noShadow: true, happy: r.pop > 0.3, mood: r.bad > 0.3 ? 'scared' : null }); txt(c, this.sc[r.own.pid], r.x, r.y - R * 0.5, Math.max(16, R * 0.22), '#ffd23f', 'center', 'rgba(0,0,0,.4)'); namePill(c, r.own.name, r.x, r.y + R * 0.58, r.own.color, Math.max(10, Math.min(13, R * 0.13))); }
      // النقاط اللي عم تلف
      for (const d of r.dots) { const x = r.x + Math.cos(d.a) * R, y = r.y + Math.sin(d.a) * R, s = th * 0.46 * (1 + d.hit * 0.4);
        c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.arc(x + 2, y + 3, s, 0, TAU); c.fill();
        c.fillStyle = this.tm ? d.p.color : '#fff'; c.beginPath(); c.arc(x, y, s, 0, TAU); c.fill(); c.lineWidth = 3; c.strokeStyle = d.miss ? '#ff4d6d' : this.tm ? '#fff' : '#1a1040'; c.stroke();
        if (this.tm) txt(c, (d.p.name || '?').slice(0, 1), x, y + 1, s * 1.1, '#fff', 'center', null); }
      if (r.combo >= 2) txt(c, '🔥 x' + r.combo, r.x, r.y - R - th - 8, 16, '#ffb020', 'center', 'rgba(0,0,0,.4)');
    }
    hudTime(c, this.D - this.t);
    if (this.tm) { txt(hc, TEAMS[0].e + ' ' + this.rings[0].pts, 330, 32, 22, '#fff'); txt(hc, TEAMS[1].e + ' ' + this.rings[1].pts, 630, 32, 22, '#fff'); }
    else scoreChips(c, this.ps, (p) => this.sc[p.pid]);
  },
};

// ======================= 2) اهرب من الطابة =======================
// ساحة مربّعة، كل لاعب (أو فريق) على ضلع. الطابة بتطلع من النص وبتطقطق بالحيطان. إذا ضربتك مرتين: طلعت!
const Dodge = {
  id: 'dodge', controls: 'lr',
  desc: TR('ساحة مربعة وكل واحد واقف على ضلع. الطابات بتطلع من النص وبتطقطق بكل مكان، وكل ما طوّلت بتصير أسرع وبتكتر. تحرّك يمين ويسار لتهرب منها! معك قلبين: ضربتين وبتطلع. آخر واحد بيضل هو الرابح.'),
  hint: TR('◀ ▶ لتهرب من الطابة. ضربتين وبتطلع!'),
  init(ps) {
    this.ps = ps; this.t = 0; const S = 400; this.A = { x: 480 - S / 2, y: 300 - S / 2, w: S, h: S }; this.spin = 0;
    // توزيع الأضلاع: 0 تحت، 1 فوق، 2 يسار، 3 يمين
    let groups;
    if (isTeams() && ps.some((p) => p.team === 0) && ps.some((p) => p.team === 1)) groups = [ps.filter((p) => p.team !== 1), ps.filter((p) => p.team === 1)];
    else if (ps.length <= 4) groups = ps.map((p) => [p]);
    else { const n = ps.length, sides = n <= 6 ? 3 : 4; groups = Array.from({ length: sides }, () => []); ps.forEach((p, i) => groups[i % sides].push(p)); }
    const order = groups.length === 2 ? [0, 1] : [0, 1, 2, 3];
    this.sides = groups.map((g, i) => ({ s: order[i], ps: g, alive: true }));
    this.bs = []; for (const sd of this.sides) sd.ps.forEach((p, k) => { const u = sd.ps.length === 1 ? 0.5 : (k + 1) / (sd.ps.length + 1); this.bs.push({ p, side: sd.s, u, v: 0, hp: 2, inv: 0, alive: true, hitT: 0, r: 17 }); });
    this.balls = []; this.nextBall = 1.2; this.place = 0;
  },
  pos(b) { const A = this.A, o = 2; if (b.side === 0) return [A.x + b.u * A.w, A.y + A.h - o]; if (b.side === 1) return [A.x + b.u * A.w, A.y + o]; if (b.side === 2) return [A.x + o, A.y + b.u * A.h]; return [A.x + A.w - o, A.y + b.u * A.h]; },
  addBall() { const a = rand(0, TAU), sp = 210 + this.t * 4; this.balls.push({ x: 480, y: 300, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 11, tr: [] }); sfx('whoosh'); },
  update(dt) {
    this.t += dt; this.spin += dt * 1.4;
    this.nextBall -= dt; const want = 1 + Math.floor(this.t / 18); if (this.nextBall <= 0 && this.balls.length < Math.min(5, want)) { this.addBall(); this.nextBall = 1.5; }
    for (const b of this.bs) { if (!b.alive) continue; b.inv -= dt; const ix = b.p.in.x || 0, dir = b.side === 1 || b.side === 3 ? -1 : 1; // يمين الشاشة = يمين اللاعب
      const tv = (b.side >= 2 ? (b.side === 2 ? -ix : ix) : ix * (b.side === 1 ? 1 : 1)) * 1.25; void dir;
      b.v = lerp(b.v, tv, Math.min(1, dt * 12)); b.u = clamp(b.u + b.v * dt, 0.07, 0.93); }
    // ما يدخلوا ببعض على نفس الضلع
    for (const s of this.sides) { const L = this.bs.filter((b) => b.alive && b.side === s.s).sort((a, q) => a.u - q.u); for (let i = 1; i < L.length; i++) if (L[i].u - L[i - 1].u < 0.1) { const m = (L[i].u + L[i - 1].u) / 2; L[i - 1].u = m - 0.05; L[i].u = m + 0.05; } }
    const A = this.A, sideOpen = (s) => this.sides.some((q) => q.s === s && q.alive);
    for (const o of this.balls) {
      const sp = Math.hypot(o.vx, o.vy), tgt = 210 + this.t * 4.5; if (sp < tgt) { o.vx *= 1 + dt * 0.3; o.vy *= 1 + dt * 0.3; }
      o.x += o.vx * dt; o.y += o.vy * dt; o.tr.push([o.x, o.y]); if (o.tr.length > 8) o.tr.shift();
      const L = A.x + o.r, R = A.x + A.w - o.r, T = A.y + o.r, B = A.y + A.h - o.r;
      if (o.x < L) { o.x = L; o.vx = Math.abs(o.vx); sfx('tick'); } if (o.x > R) { o.x = R; o.vx = -Math.abs(o.vx); sfx('tick'); }
      if (o.y < T) { o.y = T; o.vy = Math.abs(o.vy); sfx('tick'); } if (o.y > B) { o.y = B; o.vy = -Math.abs(o.vy); sfx('tick'); }
      // الدولاب اللي بالنص (X) بيرد الطابة
      for (let k = 0; k < 4; k++) { const a = this.spin + k * Math.PI / 2, ex = 480 + Math.cos(a) * 52, ey = 300 + Math.sin(a) * 52, d = Math.hypot(o.x - ex, o.y - ey); if (d < o.r + 10) { const nx = (o.x - ex) / d, ny = (o.y - ey) / d, vn = o.vx * nx + o.vy * ny; if (vn < 0) { o.vx -= 2 * vn * nx; o.vy -= 2 * vn * ny; o.vx += -Math.sin(a) * 60; o.vy += Math.cos(a) * 60; sfx('boing'); } } }
      for (const b of this.bs) { if (!b.alive || b.inv > 0) continue; const [x, y] = this.pos(b); if (Math.hypot(o.x - x, o.y - (y - 14)) < o.r + b.r + 4) {
        b.hp--; b.inv = 1.3; b.hitT = 1; shake(5); sfx('hit'); burst(x, y - 14, ['#ff4d6d', '#fff'], 16, 240, 0.5, 6); vibe(b.p, [200]);
        const nx = 480 - x, ny = 300 - y, l = Math.hypot(nx, ny), sp2 = Math.hypot(o.vx, o.vy); o.vx = nx / l * sp2; o.vy = ny / l * sp2;
        if (b.hp <= 0) { b.alive = false; b.elim = this.t; popEmo(x, y - 40, '💥'); knockedOut(b.p, TR('ضربتين! طلعت 💥')); sfx('fall'); } else popEmo(x, y - 46, '💔');
      } }
    }
    for (const s of this.sides) if (s.alive && !this.bs.some((b) => b.alive && b.side === s.s)) { s.alive = false; s.out = this.t; }
    const left = this.sides.filter((s) => s.alive);
    if ((left.length <= 1 && this.sides.length > 1) || (this.sides.length === 1 && !left.length) || this.t > 150) {
      if (endSoon(this, 1.2)) { this.over = true; this.ranking = rankBy(this.ps, (p) => { const b = this.bs.find((q) => q.p === p), s = this.sides.find((q) => q.s === b.side); return (s.alive ? 1e6 : s.out * 1000) + (b.alive ? 500 + b.hp : b.elim || 0); }); }
    }
  },
  bot(p) {
    const b = this.bs.find((q) => q.p === p); if (!b || !b.alive) { p.in.x = 0; return; }
    const [x, y] = this.pos(b); let thr = null, best = 1e9;
    for (const o of this.balls) { // وين رح توصل الطابة على ضلعي؟
      const toward = b.side === 0 ? o.vy > 0 : b.side === 1 ? o.vy < 0 : b.side === 2 ? o.vx < 0 : o.vx > 0; if (!toward) continue;
      const dist = b.side < 2 ? Math.abs(y - o.y) / Math.abs(o.vy) : Math.abs(x - o.x) / Math.abs(o.vx); if (dist > 1.4 || dist >= best) continue;
      best = dist; thr = b.side < 2 ? o.x + o.vx * dist : o.y + o.vy * dist; }
    const ai = p.ai; if (ai.lag == null) ai.lag = rand(0.04, 0.16);
    const me = b.side < 2 ? x : y;
    let want = 0; if (thr != null && Math.abs(thr - me) < 60) want = thr > me ? -1 : 1; else { const mid = b.side < 2 ? 480 : 300; want = Math.abs(me - mid) > 60 ? (mid > me ? 1 : -1) * 0.4 : 0; }
    // تحويل لاتجاه زر اللاعب
    let ix = want; if (b.side === 2) ix = -want; p.in.x = Math.random() < ai.lag ? p.in.x || 0 : clamp(ix, -1, 1);
  },
  draw(c) {
    const A = this.A;
    drawLayer(c, 'dodge', (b) => flNoINK(() => {
      const R = llRng(23); b.fillStyle = '#7b5a3a'; b.fillRect(0, 0, W, H); flSpeckle(b, { x: 0, y: 0, w: W, h: H }, ['rgba(255,255,255,.06)', 'rgba(0,0,0,.12)'], 1800, R, 2);
      b.fillStyle = 'rgba(0,0,0,.3)'; b.fillRect(A.x - 14, A.y - 6, A.w + 28, A.h + 34);
      b.fillStyle = '#d9b06a'; b.fillRect(A.x, A.y, A.w, A.h);
      for (let y = A.y, k = 0; y < A.y + A.h; y += 40, k++) { b.fillStyle = k % 2 ? 'rgba(120,70,20,.08)' : 'rgba(255,255,255,.06)'; b.fillRect(A.x, y, A.w, 40); b.fillStyle = 'rgba(90,55,20,.35)'; b.fillRect(A.x, y, A.w, 2);
        for (let x = A.x + ((k * 97) % 160); x < A.x + A.w; x += 160 + (k % 3) * 30) b.fillRect(x, y, 2, 40); }
      flInnerShadow(b, A, 6, 30, 0.3);
      b.strokeStyle = 'rgba(120,80,40,.35)'; b.lineWidth = 3; b.beginPath(); b.arc(480, 300, 92, 0, TAU); b.stroke();
      for (const [x, y] of [[A.x, A.y], [A.x + A.w, A.y], [A.x, A.y + A.h], [A.x + A.w, A.y + A.h]]) { b.fillStyle = '#3b2a1a'; b.beginPath(); b.arc(x, y, 16, 0, TAU); b.fill(); b.fillStyle = '#f3e2c0'; b.beginPath(); b.arc(x, y, 11, 0, TAU); b.fill(); }
    }));
    // الحيطان: لون كل ضلع حسب صاحبه، والضلع اللي طلع بيصير حيط رمادي
    const sideCol = (s) => { const sd = this.sides.find((q) => q.s === s); if (!sd) return '#6b5a48'; if (!sd.alive) return '#5b5b66'; return sd.ps.length > 1 || this.sides.length === 2 ? (this.sides.length === 2 ? TEAMS[this.sides.indexOf(sd)].c : sd.ps[0].color) : sd.ps[0].color; };
    const wl = [[A.x, A.y + A.h, A.x + A.w, A.y + A.h, 0], [A.x, A.y, A.x + A.w, A.y, 1], [A.x, A.y, A.x, A.y + A.h, 2], [A.x + A.w, A.y, A.x + A.w, A.y + A.h, 3]];
    for (const [x1, y1, x2, y2, s] of wl) { c.lineCap = 'round'; c.lineWidth = 14; c.strokeStyle = '#2a1c10'; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.lineWidth = 8; c.strokeStyle = sideCol(s); c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }
    // الدولاب بالنص
    c.save(); c.translate(480, 300); c.rotate(this.spin); for (let k = 0; k < 2; k++) { c.rotate(Math.PI / 2 * k); c.lineCap = 'round'; c.lineWidth = 18; c.strokeStyle = '#2a1c10'; c.beginPath(); c.moveTo(-56, 0); c.lineTo(56, 0); c.stroke(); c.lineWidth = 11; c.strokeStyle = '#8fb5b0'; c.beginPath(); c.moveTo(-56, 0); c.lineTo(56, 0); c.stroke(); } c.restore();
    circle(c, 480, 300, 14, '#2a1c10'); circle(c, 480, 300, 9, '#cfe3df');
    // الطابات
    for (const o of this.balls) { o.tr.forEach(([x, y], i) => { c.globalAlpha = i / o.tr.length * 0.35; circle(c, x, y, o.r * (0.5 + i / o.tr.length * 0.5), '#ffb020'); }); c.globalAlpha = 1;
      circle(c, o.x + 2, o.y + 3, o.r, 'rgba(0,0,0,.3)'); circle(c, o.x, o.y, o.r + 2.5, '#2a1c10'); circle(c, o.x, o.y, o.r, '#ffb020'); c.lineWidth = 2.2; c.strokeStyle = '#2a1c10'; c.beginPath(); c.arc(o.x, o.y, o.r * 0.45, 0.3, 5.2); c.stroke(); }
    // اللاعبين
    for (const b of [...this.bs].sort((a, q) => this.pos(a)[1] - this.pos(q)[1])) {
      const [x, y] = this.pos(b); if (!b.alive) { blob(c, x, y - 12, 14, b.p.color, { dead: true, alpha: 0.45, noShadow: true }); continue; }
      if (b.inv > 0 && Math.floor(b.inv * 12) % 2) c.globalAlpha = 0.45;
      blob(c, x, y - 14, 17, b.p.color, { name: b.p.name, nameSize: 11, walk: Math.abs(b.v) * 1.5, mood: b.inv > 0.6 ? 'scared' : null, bot: b.p.bot });
      c.globalAlpha = 1;
    }
    hudTime(c, Math.max(0, 150 - this.t));
  },
};

// ======================= 3) حرب الدبابات =======================
const TANK_SIDES = [{ x: 480, y: 505, a: -Math.PI / 2 }, { x: 480, y: 95, a: Math.PI / 2 }, { x: 60, y: 300, a: 0 }, { x: 900, y: 300, a: Math.PI }];
const Tanks = {
  id: 'tanks', controls: 'stick', label: TR('اضرب 💥'),
  desc: TR('كل واحد (أو فريق) إله قاعدة بجهة، وحواليها سياج بيحميها وفيه فتحات. سوق دبابتك بالعصا واضرب بالزر! كل دبابة إلها 3 ضربات. السياج بيتكسّر إذا ضربته كتير. آخر دبابة (أو آخر فريق) بتضل هي الرابحة.'),
  hint: TR('العصا للسواقة، و«اضرب» للقذيفة 💥'),
  ui() { return { layout: 'stick', label: TR('اضرب 💥') }; },
  init(ps) {
    this.ps = ps; this.t = 0; this.A = { x: 20, y: 66, w: 920, h: 464 };
    let groups; const two = isTeams() && ps.some((p) => p.team === 0) && ps.some((p) => p.team === 1);
    if (two) groups = [ps.filter((p) => p.team !== 1), ps.filter((p) => p.team === 1)];
    else if (ps.length <= 4) groups = ps.map((p) => [p]);
    else { groups = [[], [], [], []]; ps.forEach((p, i) => groups[i % 4].push(p)); }
    const sideIdx = groups.length === 2 ? [2, 3] : [2, 3, 0, 1];
    this.walls = []; this.bases = [];
    groups.forEach((g, gi) => { const S = TANK_SIDES[sideIdx[gi]], si = sideIdx[gi]; this.bases.push({ si, S, ps: g, col: groups.length === 2 ? TEAMS[gi].c : g.length > 1 ? TEAMS[gi % 2].c : g[0].color, team: gi }); });
    // سياج حوالي كل قاعدة مع فتحات + كم صخرة بالنص
    const fence = (x, y, w, h) => this.walls.push({ x, y, w, h, hp: 4, k: 'f' });
    for (const B of this.bases) { const { x, y } = B.S, si = B.si;
      if (si === 2 || si === 3) { const fx = si === 2 ? x + 62 : x - 62 - 14; fence(fx, y - 120, 14, 70); fence(fx, y + 50, 14, 70); fence(si === 2 ? x - 30 : x - 10, y - 134, 70, 14); fence(si === 2 ? x - 30 : x - 10, y + 120, 70, 14); }
      else { const fy = si === 0 ? y - 62 - 14 : y + 62; fence(x - 150, fy, 90, 14); fence(x + 60, fy, 90, 14); } }
    for (const [x, y] of [[330, 200], [630, 200], [330, 400], [630, 400], [480, 300]]) this.walls.push({ x: x - 26, y: y - 26, w: 52, h: 52, hp: 99, k: 'r' });
    this.tk = []; this.bases.forEach((B) => B.ps.forEach((p, k) => { const off = (k - (B.ps.length - 1) / 2) * 46, vert = B.si >= 2;
      this.tk.push({ p, team: B.team, x: B.S.x + (vert ? 0 : off), y: B.S.y + (vert ? off : 0), a: B.S.a, ta: B.S.a, vx: 0, vy: 0, hp: 3, cd: 0.5, alive: true, r: 18, flash: 0, tr: 0 }); }));
    this.sh = []; this.fx = [];
    for (const p of ps) setUI(p, this.ui(p));
  },
  solid(x, y, r) { for (const w of this.walls) { if (w.hp <= 0) continue; const cx = clamp(x, w.x, w.x + w.w), cy = clamp(y, w.y, w.y + w.h); if (Math.hypot(x - cx, y - cy) < r) return w; } return null; },
  update(dt) {
    this.t += dt; const A = this.A;
    for (const t of this.tk) {
      if (!t.alive) continue; t.cd -= dt; t.flash = Math.max(0, t.flash - dt * 3);
      const ix = t.p.in.x || 0, iy = t.p.in.y || 0, m = Math.hypot(ix, iy);
      if (m > 0.25) { const want = Math.atan2(iy, ix); let d = ((want - t.a + Math.PI * 3) % TAU) - Math.PI; t.a += clamp(d, -dt * 6, dt * 6); t.ta = t.a; const sp = 150 * Math.min(1, m) * (Math.abs(d) > 1.2 ? 0.3 : 1); t.vx = Math.cos(t.a) * sp; t.vy = Math.sin(t.a) * sp; t.tr += sp * dt; } else { t.vx *= 0.8; t.vy *= 0.8; }
      const nx = clamp(t.x + t.vx * dt, A.x + t.r, A.x + A.w - t.r), ny = clamp(t.y + t.vy * dt, A.y + t.r, A.y + A.h - t.r);
      if (!this.solid(nx, t.y, t.r)) t.x = nx; if (!this.solid(t.x, ny, t.r)) t.y = ny;
      for (const q of this.tk) if (q !== t && q.alive) { const dx = t.x - q.x, dy = t.y - q.y, d = Math.hypot(dx, dy) || 1; if (d < t.r + q.r) { const k = (t.r + q.r - d) / 2; t.x += dx / d * k; t.y += dy / d * k; q.x -= dx / d * k; q.y -= dy / d * k; } }
      if (t.p.in.a && !t.lastA && t.cd <= 0) { t.cd = 0.65; const bx = t.x + Math.cos(t.ta) * 30, by = t.y + Math.sin(t.ta) * 30; this.sh.push({ x: bx, y: by, vx: Math.cos(t.ta) * 430, vy: Math.sin(t.ta) * 430, o: t, life: 2.2, b: 1 }); sfx('dash'); puff(bx, by, 14, 0.3); t.kick = 1; }
      t.lastA = t.p.in.a; t.kick = Math.max(0, (t.kick || 0) - dt * 5);
    }
    for (let i = this.sh.length - 1; i >= 0; i--) {
      const s = this.sh[i]; s.life -= dt; s.x += s.vx * dt; s.y += s.vy * dt; let dead = s.life <= 0;
      if (s.x < A.x || s.x > A.x + A.w) { if (s.b-- > 0) { s.vx *= -1; s.x = clamp(s.x, A.x, A.x + A.w); } else dead = true; }
      if (s.y < A.y || s.y > A.y + A.h) { if (s.b-- > 0) { s.vy *= -1; s.y = clamp(s.y, A.y, A.y + A.h); } else dead = true; }
      const w = this.solid(s.x, s.y, 5); if (w) { dead = true; if (w.k === 'f') { w.hp--; if (w.hp <= 0) { burst(w.x + w.w / 2, w.y + w.h / 2, ['#a0703f', '#6b4423'], 18, 220, 0.6, 6); sfx('hit'); } } }
      for (const t of this.tk) if (!dead && t.alive && t !== s.o && (t.team !== s.o.team || this.bases.length > 2 && this.bases[t.team].ps.length === 1) && Math.hypot(s.x - t.x, s.y - t.y) < t.r + 5) {
        dead = true; t.hp--; t.flash = 1; shake(6); sfx('hit'); vibe(t.p, [180]); t.x += s.vx * 0.03; t.y += s.vy * 0.03;
        if (t.hp <= 0) { t.alive = false; t.elim = this.t; s.o.kills = (s.o.kills || 0) + 1; burst(t.x, t.y, ['#ff8c42', '#ffd23f', '#333'], 30, 300, 0.9, 8); shake(10); sfx('fall'); popEmo(t.x, t.y - 30, '💥'); knockedOut(t.p, TR('دبابتك انضربت! 💥')); }
      }
      if (dead) { burst(s.x, s.y, ['#ffd23f', '#fff'], 6, 140, 0.3, 4); this.sh.splice(i, 1); }
    }
    const teamsAlive = new Set(this.tk.filter((t) => t.alive).map((t) => t.team));
    if (teamsAlive.size <= 1 || this.t > 150) if (endSoon(this, 1.4)) { this.over = true; this.ranking = rankBy(this.ps, (p) => { const t = this.tk.find((q) => q.p === p); return (teamsAlive.has(t.team) ? 1e6 : 0) + (t.alive ? 1000 + t.hp * 10 : t.elim * 10) + (t.kills || 0); }); }
  },
  bot(p) {
    const t = this.tk.find((q) => q.p === p); if (!t || !t.alive) { p.in = { x: 0, y: 0, a: 0 }; return; }
    const foes = this.tk.filter((q) => q.alive && q.team !== t.team); if (!foes.length) { p.in.x = p.in.y = 0; return; }
    const f = foes.reduce((m, q) => (Math.hypot(q.x - t.x, q.y - t.y) < Math.hypot(m.x - t.x, m.y - t.y) ? q : m));
    const ai = p.ai; ai.w = (ai.w || rand(0, 6)) + 0.02; const d = Math.hypot(f.x - t.x, f.y - t.y), want = Math.atan2(f.y - t.y, f.x - t.x);
    if (!this.nav) this.nav = navGrid(this.A, this.walls.filter((w) => w.k === 'r'));
    if (d > 220) { const [nx, ny] = navNext(this.nav, t.x, t.y, f.x, f.y); steer(p, nx, ny, t.x, t.y, 0.2); }
    else { p.in.x = Math.cos(want + Math.sin(ai.w) * 0.6) * 0.6; p.in.y = Math.sin(want + Math.sin(ai.w) * 0.6) * 0.6; }
    let dd = ((want - t.ta + Math.PI * 3) % TAU) - Math.PI; p.in.a = Math.abs(dd) < 0.22 && d < 520 && Math.random() < 0.5 ? 1 : 0;
  },
  draw(c) {
    const A = this.A;
    drawLayer(c, 'tanks', (b) => flNoINK(() => {
      const R = llRng(44); b.fillStyle = '#6f8a4a'; b.fillRect(0, 0, W, H); flBlotches(b, { x: 0, y: 0, w: W, h: H }, ['#7d9a54', '#64803f', '#86a35c'], 40, R, 40, 120, 0.5);
      flSpeckle(b, { x: 0, y: 0, w: W, h: H }, ['rgba(255,255,255,.08)', 'rgba(0,0,0,.12)'], 2400, R, 2); flTufts(b, { x: 0, y: 0, w: W, h: H }, 70, R, '#4f7a32', '#9bc46a');
      for (const B of this.bases) { const { x, y } = B.S; b.fillStyle = 'rgba(80,60,30,.35)'; b.beginPath(); b.ellipse(x, y, 74, 74, 0, 0, TAU); b.fill(); b.strokeStyle = B.col; b.globalAlpha = 0.7; b.lineWidth = 5; b.setLineDash([12, 8]); b.beginPath(); b.arc(x, y, 64, 0, TAU); b.stroke(); b.setLineDash([]); b.globalAlpha = 1; }
    }));
    for (const w of this.walls) { if (w.hp <= 0) continue;
      if (w.k === 'r') { c.fillStyle = 'rgba(0,0,0,.25)'; rrect(c, w.x + 4, w.y + 6, w.w, w.h, 12); c.fill(); rrect(c, w.x, w.y, w.w, w.h, 12); c.fillStyle = '#8a8f9c'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#3d414c'; c.stroke(); c.fillStyle = 'rgba(255,255,255,.25)'; rrect(c, w.x + 6, w.y + 6, w.w - 20, 10, 5); c.fill(); continue; }
      const vert = w.h > w.w, n = Math.max(2, Math.round((vert ? w.h : w.w) / 16)), crack = 1 - w.hp / 4;
      c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(w.x + 3, w.y + 5, w.w, w.h);
      c.fillStyle = '#8b5a2b'; if (vert) c.fillRect(w.x + w.w / 2 - 2, w.y, 4, w.h); else c.fillRect(w.x, w.y + w.h / 2 - 2, w.w, 4);
      for (let i = 0; i < n; i++) { const px = vert ? w.x : w.x + (i + 0.5) * w.w / n - 6, py = vert ? w.y + (i + 0.5) * w.h / n - 6 : w.y; rrect(c, px, py, vert ? w.w : 12, vert ? 12 : w.h, 3); c.fillStyle = crack > 0.5 && i % 2 ? '#7a4b22' : '#c08a4e'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#4a2c12'; c.stroke(); }
    }
    for (const s of this.sh) { c.fillStyle = 'rgba(255,200,80,.35)'; c.beginPath(); c.arc(s.x - s.vx * 0.02, s.y - s.vy * 0.02, 7, 0, TAU); c.fill(); circle(c, s.x, s.y, 6, '#2a1c10'); circle(c, s.x, s.y, 4, '#ffd23f'); }
    for (const t of [...this.tk].sort((a, q) => a.y - q.y)) {
      if (!t.alive) { c.globalAlpha = 0.6; c.fillStyle = '#2b2b2b'; c.beginPath(); c.ellipse(t.x, t.y, 22, 16, 0, 0, TAU); c.fill(); c.globalAlpha = 1; emo(c, '💨', t.x, t.y - 14, 18); continue; }
      const col = t.p.color; c.save(); c.translate(t.x, t.y);
      c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(3, 8, 26, 18, 0, 0, TAU); c.fill();
      c.save(); c.rotate(t.a);
      for (const sy of [-1, 1]) { rrect(c, -22, sy * 15 - 6, 44, 12, 5); c.fillStyle = '#2b2b33'; c.fill(); c.fillStyle = '#55555f'; for (let k = 0; k < 6; k++) { const xx = -20 + ((k * 8 + t.tr) % 44); c.fillRect(xx, sy * 15 - 6, 3, 12); } }
      rrect(c, -18, -12, 36, 24, 7); c.fillStyle = t.flash ? '#fff' : shade(col, -0.1); c.fill(); c.lineWidth = 3; c.strokeStyle = '#1b1b22'; c.stroke();
      c.restore();
      c.save(); c.rotate(t.ta); const kk = (t.kick || 0) * 6; rrect(c, 4 - kk, -4, 28, 8, 3); c.fillStyle = '#3a3a44'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = '#1b1b22'; c.stroke(); c.restore();
      circle(c, 0, 0, 12, '#1b1b22'); circle(c, 0, 0, 9.5, col); c.restore();
      blob(c, t.x, t.y - 8, 10, col, { noShadow: true, mood: t.flash > 0.5 ? 'scared' : 'angry' });
      namePill(c, t.p.name, t.x, t.y + 30, col, 11);
      for (let k = 0; k < 3; k++) { rrect(c, t.x - 16 + k * 11, t.y - 40, 9, 5, 2); c.fillStyle = k < t.hp ? '#3ee08f' : 'rgba(0,0,0,.35)'; c.fill(); }
    }
    hudTime(c, Math.max(0, 150 - this.t));
  },
};

// ======================= 4) العقدة (العمود) =======================
// كل واحد مربوط بحبل ملفوف حوالي عمود. لف حوالي العمود بعكس اللفّة لتفك الحبل! وإذا نطّيت على رفيقك بتزيد لفّة عليه.
const Knot = {
  id: 'knot', controls: 'stick', label: TR('نطّ 🦘'),
  desc: TR('كل واحد مربوط بحبل ملفوف حوالي عمود! لف حوالي العمود بعكس اتجاه اللفّة لتفك حبلك، والسهم بيقلّك لوين. فيك تنط فوق رفقاتك، وإذا نزلت على حدا بتلف حبله لفّة زيادة. أول واحد بيفك حاله هو الرابح.'),
  hint: TR('لف حوالي العمود باتجاه السهم لتفك الحبل، و«نطّ» لتلفّ غيرك 🦘'),
  ui() { return { layout: 'stick', label: TR('نطّ 🦘') }; },
  init(ps) {
    this.ps = ps; this.t = 0; this.fin = []; const n = ps.length, two = twoTeamsK(ps); this.two = two;
    let groups; if (two) groups = [ps.filter((p) => p.team !== 1), ps.filter((p) => p.team === 1)]; else if (n <= 4) groups = [ps]; else { const a = Math.ceil(n / 2); groups = [ps.slice(0, a), ps.slice(a)]; }
    this.poles = groups.map((g, gi) => ({ x: groups.length === 1 ? 480 : gi ? 710 : 250, y: 310, g, gi }));
    this.bs = []; for (const P of this.poles) P.g.forEach((p, k) => { const a = (k / P.g.length) * TAU + 0.4, b = mkBody(p, P.x + Math.cos(a) * 70, P.y + Math.sin(a) * 50, 16);
      b.pole = P; b.ang = Math.atan2(b.y - P.y, b.x - P.x); b.W = (Math.random() < 0.5 ? -1 : 1) * (1.6 + Math.random() * 0.9); b.z = 0; b.vz = 0; b.jcd = 0; b.free = false; b.done = false; b.flash = 0; this.bs.push(b); });
    for (const p of ps) setUI(p, this.ui(p));
  },
  len(b) { return 46 + Math.max(0, 4.5 - Math.abs(b.W)) * 34; },
  update(dt) {
    this.t += dt; const A = { x: 20, y: 66, w: 920, h: 464 };
    for (const b of this.bs) { if (b.done) continue; b.jcd -= dt; b.flash = Math.max(0, b.flash - dt * 2);
      const jump = !!b.p.in.a; if (jump && !b.lastJ && b.jcd <= 0 && b.z <= 0) { b.vz = 360; b.z = 0.01; b.jcd = 0.9; sfx('jump'); } b.lastJ = jump;
      if (b.z > 0) { b.z += b.vz * dt; b.vz -= 1000 * dt; if (b.z <= 0) { b.z = 0; puff(b.x, b.y + 14, 16, 0.35);
        // نزلت على حدا؟ بتلف حبله لفّة زيادة
        for (const q of this.bs) if (q !== b && !q.done && !q.free && q.z <= 0 && Math.hypot(q.x - b.x, q.y - b.y) < 30) { q.W += Math.sign(q.W || 1); q.flash = 1; q.stun = 0.6; sfx('hit'); popEmo(q.x, q.y - 50, '🔄+1'); vibe(q.p, [150]); } } }
      moveBody(b, dt, 760, 0.05); rectWalls(b, A, 0.4);
      if (b.free) { continue; }
      const P = b.pole, dx = b.x - P.x, dy = b.y - P.y, d = Math.hypot(dx, dy) || 1, L = this.len(b);
      if (d > L) { b.x = P.x + dx / d * L; b.y = P.y + dy / d * L; const vr = (b.vx * dx + b.vy * dy) / d; if (vr > 0) { b.vx -= vr * dx / d; b.vy -= vr * dy / d; } }
      if (d < 26) { b.x = P.x + dx / d * 26; b.y = P.y + dy / d * 26; }
      const a = Math.atan2(b.y - P.y, b.x - P.x); let da = a - b.ang; if (da > Math.PI) da -= TAU; if (da < -Math.PI) da += TAU; b.ang = a; b.W += da / TAU;
      if (Math.abs(b.W) < 0.12) { b.free = true; b.W = 0; sfx('pop'); burst(P.x, P.y, ['#d9a35c', '#fff', b.p.color], 18, 220, 0.6, 5); popEmo(b.x, b.y - 46, '🎉'); vibe(b.p, [60, 40, 60]);
        b.done = true; b.place = this.fin.length + 1; this.fin.push(b); sfx('win'); setUI(b.p, { layout: 'info', title: TR('فكّيت حالك! 🎉 مركز ') + b.place, text: TR('استنى الباقي يخلصوا') }); }
    }
    const on = this.bs.filter((b) => !b.done); for (let i = 0; i < on.length; i++) for (let j = i + 1; j < on.length; j++) if (on[i].z <= 0 && on[j].z <= 0) collide(on[i], on[j]);
    const doneAll = this.two ? [0, 1].some((gi) => this.bs.filter((b) => b.pole.gi === gi).every((b) => b.done)) : this.bs.filter((b) => !b.done).length <= (this.bs.length > 1 ? 1 : 0);
    if (doneAll || this.t > 90) if (endSoon(this, 1)) { this.over = true;
      if (this.two) { const win = [0, 1].map((gi) => { const m = this.bs.filter((b) => b.pole.gi === gi); return m.filter((b) => b.done).length / m.length; }); this.ranking = rankBy(this.ps, (p) => { const b = this.bs.find((q) => q.p === p); return win[b.pole.gi] * 100 - Math.abs(b.W); }); }
      else this.ranking = rankBy(this.ps, (p) => { const b = this.bs.find((q) => q.p === p); return b.done ? 1000 - b.place : -Math.abs(b.W); }); }
  },
  bot(p) {
    const b = this.bs.find((q) => q.p === p); if (!b || b.done) { p.in = { x: 0, y: 0, a: 0 }; return; } const P = b.pole, ai = p.ai; ai.sk = ai.sk || rand(0.6, 1);
    const dir = -Math.sign(b.W), a = b.ang + dir * 0.6, R = this.len(b) - 4, tx = P.x + Math.cos(a) * R, ty = P.y + Math.sin(a) * R; steer(p, tx, ty, b.x, b.y, 0.05); p.in.x *= ai.sk; p.in.y *= ai.sk;
    const near = this.bs.find((q) => q !== b && !q.done && Math.hypot(q.x - b.x, q.y - b.y) < 46); p.in.a = near && Math.random() < 0.06 ? 1 : 0;
  },
  draw(c) {
    drawLayer(c, 'knot2', (b) => flNoINK(() => {
      const R = llRng(66); b.fillStyle = '#7fb85a'; b.fillRect(0, 0, W, H); flBlotches(b, { x: 0, y: 0, w: W, h: H }, ['#8cc566', '#74ab50', '#93cc6e'], 30, R, 40, 130, 0.5);
      flTufts(b, { x: 0, y: 0, w: W, h: H }, 90, R, '#5a9a3c', '#b6e08a'); flFlowers(b, { x: 0, y: 0, w: W, h: H }, 40, R);
      for (const P of this.poles) { b.fillStyle = 'rgba(90,60,30,.25)'; b.beginPath(); b.ellipse(P.x, P.y + 8, 210, 150, 0, 0, TAU); b.fill(); b.strokeStyle = 'rgba(255,255,255,.35)'; b.lineWidth = 3; b.setLineDash([10, 10]); b.beginPath(); b.ellipse(P.x, P.y + 8, 200, 142, 0, 0, TAU); b.stroke(); b.setLineDash([]); }
      if (this.poles.length === 2) { b.strokeStyle = 'rgba(255,255,255,.4)'; b.lineWidth = 4; b.setLineDash([14, 10]); b.beginPath(); b.moveTo(480, 70); b.lineTo(480, 530); b.stroke(); b.setLineDash([]); }
    }));
    const items = [...this.poles.map((P) => ({ y: P.y, P })), ...this.bs.filter((b) => !b.done).map((b) => ({ y: b.y, b }))].sort((a, q) => a.y - q.y);
    // الحبال تحت كل شي
    for (const b of this.bs) { if (b.done) continue; const P = b.pole, k = Math.min(1, Math.abs(b.W) / 4); c.lineCap = 'round'; c.lineWidth = 7; c.strokeStyle = '#4a2c12'; c.beginPath(); c.moveTo(P.x, P.y - 30); c.quadraticCurveTo((P.x + b.x) / 2, (P.y + b.y) / 2 + 10, b.x, b.y - b.z - 10); c.stroke(); c.lineWidth = 4; c.strokeStyle = shade(b.p.color, 0.15); c.stroke(); void k; }
    for (const it of items) {
      if (it.P) { const P = it.P, nw = this.bs.filter((b) => b.pole === P && !b.done);
        c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(P.x + 4, P.y + 10, 24, 8, 0, 0, TAU); c.fill();
        rrect(c, P.x - 12, P.y - 110, 24, 120, 8); const g = c.createLinearGradient(P.x - 12, 0, P.x + 12, 0); g.addColorStop(0, '#6b4423'); g.addColorStop(0.5, '#a5713c'); g.addColorStop(1, '#5a3a1e'); c.fillStyle = g; c.fill(); c.lineWidth = 2.5; c.strokeStyle = '#3a2410'; c.stroke();
        circle(c, P.x, P.y - 112, 15, '#ffd23f'); c.lineWidth = 2.5; c.strokeStyle = '#7a5a00'; c.stroke();
        // لفّات الحبال على العمود
        let yy = P.y - 24; for (const b of nw) { const turns = Math.min(5, Math.ceil(Math.abs(b.W))); for (let q = 0; q < turns; q++) { c.lineWidth = 5; c.strokeStyle = shade(b.p.color, -0.1); c.beginPath(); c.ellipse(P.x, yy, 15, 5, 0, 0, Math.PI); c.stroke(); yy -= 7; } }
        continue; }
      const b = it.b; if (b.z > 0) { c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(b.x, b.y + 15, 16 * (1 - b.z / 160), 5, 0, 0, TAU); c.fill(); }
      blob(c, b.x, b.y - b.z, b.r, b.p.color, { name: b.p.name, nameSize: 11, walk: Math.hypot(b.vx, b.vy) / 200, mood: b.flash > 0.3 ? 'angry' : 'scared', stun: b.stun > 0, bot: b.p.bot, noShadow: b.z > 0 });
      // كم لفّة باقي، ولأي جهة لازم يلف
      const left = Math.max(0, Math.abs(b.W)), dir = -Math.sign(b.W); txt(c, (dir > 0 ? '↻ ' : '↺ ') + left.toFixed(1), b.x, b.y - b.z - 58, 14, '#fff', 'center', 'rgba(0,0,0,.45)');
    }
    hudTime(c, Math.max(0, 90 - this.t));
    this.fin.slice(0, 4).forEach((b, i) => { blob(hudC(c), 640 + i * 70, 32, 11, b.p.color, { noShadow: true }); txt(hudC(c), '#' + b.place, 662 + i * 70, 32, 15, '#ffd23f'); });
  },
};
function twoTeamsK(ps) { return isTeams() && ps.some((p) => p.team === 0) && ps.some((p) => p.team === 1); }

Object.assign(IMPL, { spin: Spin, dodge: Dodge, tanks: Tanks, knot: Knot });
