// لمّة - ألعاب الأكشن (الدفعة 2)
'use strict';
const TEAM_COL = ['#ff4d6d', '#4dabff'];
function teamSplit(ps) { const s = shuffle(ps.slice()), t = {}; s.forEach((p, i) => (t[p.pid] = i % 2)); return t; }
function rectWalls(b, A, k = 0.6) {
  let hit = 0;
  if (b.x < A.x + b.r) { b.x = A.x + b.r; hit = Math.abs(b.vx); b.vx = Math.abs(b.vx) * k; }
  if (b.x > A.x + A.w - b.r) { b.x = A.x + A.w - b.r; hit = Math.abs(b.vx); b.vx = -Math.abs(b.vx) * k; }
  if (b.y < A.y + b.r) { b.y = A.y + b.r; hit = Math.max(hit, Math.abs(b.vy)); b.vy = Math.abs(b.vy) * k; }
  if (b.y > A.y + A.h - b.r) { b.y = A.y + A.h - b.r; hit = Math.max(hit, Math.abs(b.vy)); b.vy = -Math.abs(b.vy) * k; }
  return hit;
}
// عوائق: دوائر (o.bump = نطّاط) ومستطيلات
function obsCollide(b, obs) {
  for (const o of obs) {
    if (o.t === 'c') {
      const dx = b.x - o.x, dy = b.y - o.y, d = Math.hypot(dx, dy) || 0.01, m = b.r + o.r;
      if (d < m) { const nx = dx / d, ny = dy / d; b.x = o.x + nx * m; b.y = o.y + ny * m; const vn = b.vx * nx + b.vy * ny; if (vn < 0) { const k = o.bump ? 1.9 : 1.3; b.vx -= k * vn * nx; b.vy -= k * vn * ny; if (o.bump) { b.vx += nx * 160; b.vy += ny * 160; o.hit = 0.3; sfx('boing'); } } }
    } else {
      const cx = clamp(b.x, o.x, o.x + o.w), cy = clamp(b.y, o.y, o.y + o.h), dx = b.x - cx, dy = b.y - cy, d = Math.hypot(dx, dy);
      if (d < b.r) {
        if (d > 0.001) { const nx = dx / d, ny = dy / d; b.x = cx + nx * b.r; b.y = cy + ny * b.r; const vn = b.vx * nx + b.vy * ny; if (vn < 0) { b.vx -= (o.k || 1.5) * vn * nx; b.vy -= (o.k || 1.5) * vn * ny; } }
        else { const l = b.x - o.x, r = o.x + o.w - b.x, t = b.y - o.y, bt = o.y + o.h - b.y, mn = Math.min(l, r, t, bt); if (mn === l) b.x = o.x - b.r; else if (mn === r) b.x = o.x + o.w + b.r; else if (mn === t) b.y = o.y - b.r; else b.y = o.y + o.h + b.r; }
      }
    }
  }
}
function spawnFree(ps, obs, A, r = 22) { // أماكن بداية بعيدة عن العوائق
  return ps.map((p, i) => { let x, y, k = 0; do { const a = (i / ps.length) * TAU + k * 0.3; x = 480 + Math.cos(a) * (220 + k * 6); y = 294 + Math.sin(a) * (130 + k * 3); k++; } while (k < 40 && obs.some((o) => (o.t === 'c' ? Math.hypot(o.x - x, o.y - y) < o.r + r + 6 : x > o.x - r - 6 && x < o.x + o.w + r + 6 && y > o.y - r - 6 && y < o.y + o.h + r + 6))); return mkBody(p, clamp(x, A.x + r, A.x + A.w - r), clamp(y, A.y + r, A.y + A.h - r), r); });
}
function spawnRing(ps, cx, cy, rx, ry, r = 22) { return ps.map((p, i) => { const a = (i / ps.length) * TAU - Math.PI / 2; const b = mkBody(p, cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, r); b.fx = -Math.cos(a); b.fy = -Math.sin(a); return b; }); }
function stepBodies(g, dt, o) {
  for (const b of g.bs) {
    if (!b.alive) { b.fall += dt; continue; }
    b.cd -= dt; b.dash -= dt; b.stun -= dt; b.sq = Math.max(0, (b.sq || 0) - dt * 2.5);
    if (o.dash) tryDash(b, o.dash); b.m = (b.dash > 0 ? 3 : 1) * (b.mass || 1);
    moveBody(b, dt, o.acc || 900, o.fr || 0.06);
    if (o.A) { const h = rectWalls(b, o.A, o.wallK || 0.6); if (h && o.onWall) o.onWall(b, h); }
    if (o.obs) obsCollide(b, o.obs);
  }
  const al = g.bs.filter((b) => b.alive);
  for (let i = 0; i < al.length; i++) for (let j = i + 1; j < al.length; j++) {
    const h = collide(al[i], al[j]);
    if (h > 150) { al[i].sq = al[j].sq = Math.min(0.32, h / 900); sparkle((al[i].x + al[j].x) / 2, (al[i].y + al[j].y) / 2 - 10, 36 + Math.min(40, h / 12)); sfx('hit'); shake(Math.min(8, h / 70)); burst((al[i].x + al[j].x) / 2, (al[i].y + al[j].y) / 2, '#fff', 5, 160, 0.3, 4); if (o.onHit) o.onHit(al[i], al[j], h); }
    else if (h > 0 && o.onTouch) o.onTouch(al[i], al[j]);
  }
}
function drawBodies(c, bs, deco) {
  for (const b of [...bs].sort((a, q) => a.y - q.y)) {
    if (!b.alive) { const s = Math.max(0, 1 - b.fall * 1.4); if (s > 0) blob(c, b.x, b.y + b.fall * 40, b.r * s, b.p.color, { dead: true, alpha: s, noShadow: true }); continue; }
    if (deco && deco.under) deco.under(b);
    if (b.dash > 0) { c.globalAlpha = 0.35; circle(c, b.x - b.vx * 0.05, b.y - b.vy * 0.05, b.r * 0.9, b.p.color); const v = Math.hypot(b.vx, b.vy) || 1, ux = b.vx / v, uy = b.vy / v; c.globalAlpha = 0.7; c.strokeStyle = '#fff'; c.lineCap = 'round'; c.lineWidth = 3; for (let k = -1; k <= 1; k++) { const ox = -uy * k * b.r * 0.6, oy = ux * k * b.r * 0.6, L = b.r * (1.6 + (k === 0 ? 0.8 : 0)); c.beginPath(); c.moveTo(b.x - ux * b.r * 1.1 + ox, b.y - uy * b.r * 1.1 + oy); c.lineTo(b.x - ux * (b.r * 1.1 + L) + ox, b.y - uy * (b.r * 1.1 + L) + oy); c.stroke(); } c.globalAlpha = 1; }
    const sp = Math.hypot(b.vx, b.vy); if (sp > 190 && Math.random() < 0.12) puff(b.x - b.vx * 0.04, b.y + b.r * 0.85, b.r * 0.9, 0.45);
    blob(c, b.x, b.y, b.r, b.p.color, Object.assign({ lx: clamp(b.vx / 300, -1, 1), name: b.p.name, bot: b.p.bot, stun: b.stun > 0.3, dead: false, walk: sp / 200, dir: Math.atan2(b.fy || 0, b.fx || 0.0001), sy: 1 - (b.sq || 0) * 0.9, mood: b.dash > 0 ? 'angry' : (b.sq || 0) > 0.1 ? 'scared' : null }, deco && deco.opt ? deco.opt(b) : null));
    if (b.stun > 0.3) { const t = performance.now() / 260, o = INK_ON; INK_ON = false; for (let i = 0; i < 3; i++) { const a = t + i * 2.094, sx = b.x + Math.cos(a) * b.r * 0.9, sy = b.y - b.r * 1.9 + Math.sin(a) * b.r * 0.28; c.globalAlpha = Math.sin(a) > -0.3 ? 1 : 0.5; starPath(c, sx, sy, b.r * 0.22, a); c.fillStyle = '#ffd23f'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#a86b00'; c.stroke(); } c.globalAlpha = 1; INK_ON = o; }
    if (deco && deco.over) deco.over(b);
  }
}
const LL_ROCK = ['Stone_Gray1_01', 'Stone_Gray1_04', 'Stone_Gray1_07', 'Stone_Gray2_01', 'Stone_Gray2_04'];
function drawRocks(c, obs, col = '#6b7280') { if (USE_LL && LLP.img) { for (const o of obs) { if (o.t !== 'c' || o.bump) continue; const n = LL_ROCK[o.k != null ? o.k % LL_ROCK.length : Math.abs((o.x * 3 + o.y * 7) | 0) % LL_ROCK.length], r = LL_PROPS[n], s = (o.r * 2.3) / (r[2] / LL_PROP_SC); c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(o.x, o.y + o.r * 0.55, o.r * 1.05, o.r * 0.4, 0, 0, TAU); c.fill(); llProp(c, n, o.x, o.y + o.r * 0.7, s); } return; } for (const o of obs) { if (o.t !== 'c' || o.bump) continue; circle(c, o.x, o.y + 5, o.r, 'rgba(0,0,0,.3)'); circle(c, o.x, o.y, o.r, shade(col, -0.2)); circle(c, o.x - o.r * 0.15, o.y - o.r * 0.2, o.r * 0.78, col); circle(c, o.x - o.r * 0.35, o.y - o.r * 0.4, o.r * 0.22, 'rgba(255,255,255,.25)'); } }
function arena(c, A, fill, edge) { rrect(c, A.x, A.y, A.w, A.h, 22); c.fillStyle = fill; c.fill(); c.lineWidth = 4; c.strokeStyle = edge; c.stroke(); }
function hudTime(c, left, x = 480, y = 31) { c = hudC(c); panel(hudC(c), x - 46, 8, 92, 46, 23, left <= 5 ? 'rgba(255,77,109,.9)' : 'rgba(0,0,0,.45)'); txt(c, Math.max(0, Math.ceil(left)), x, y, 26, '#fff', 'center', null); }
function scoreChips(c, list, val, y = 31) {
  c = hudC(c);
  const top = [...list].sort((a, b) => val(b) - val(a)).slice(0, 4);
  top.forEach((p, i) => { const x = 815 - i * 86; blob(c, x - 22, y, 11, p.color, { noShadow: true }); txt(c, Math.round(val(p)), x + 6, y, 19, '#ffd23f', 'center'); });
}
function bodyOf(g, p) { return g.bs.find((b) => b.p === p); }
function elimRank(g) { return rankBy(g.bs.map((b) => b.p), (p) => { const b = bodyOf(g, p); return b.alive ? 1e6 + (b.bonus || 0) : b.elim || 0; }); }
function knock(g, b, title) { b.alive = false; b.elim = g.t; b.fall = 99; sfx('fall'); burst(b.x, b.y, b.p.color, 18, 250, 0.7, 6); flyAway(b.x, b.y, b.r, b.p.color); knockedOut(b.p, title); }

// ============ كرة القدم / الهوكي ============
function makeBallGame(o) {
  return {
    id: o.id, controls: 'stick', label: o.label, desc: o.desc, hint: TR('حرّك بالعصا، واضغط الزر لتشوط بقوة'),
    init(ps) {
      this.t = 0; this.D = o.goals ? 300 : 60; this.A = { x: 50, y: 74, w: 860, h: 440 }; this.team = teamSplit(ps); this.score = [0, 0]; this.pause = 0; this.ps = ps;
      this.bs = ps.map((p) => mkBody(p, 0, 0, 20)); this.ball = { x: 480, y: 294, vx: 0, vy: 0, r: o.ballR, m: 0.5, dash: 0 }; this.reset();
    },
    reset() {
      const A = this.A, k = [0, 0];
      for (const b of this.bs) { const tm = this.team[b.p.pid], i = k[tm]++; b.x = tm === 0 ? A.x + A.w * 0.22 + (i % 2) * 60 : A.x + A.w * 0.78 - (i % 2) * 60; b.y = A.y + 70 + ((i * 97) % (A.h - 140)); b.vx = b.vy = 0; b.fx = tm === 0 ? 1 : -1; b.fy = 0; }
      Object.assign(this.ball, { x: 480, y: 294, vx: 0, vy: 0 });
    },
    update(dt) {
      this.t += dt; const A = this.A, ball = this.ball;
      if (this.pause > 0) { this.pause -= dt; if (this.pause <= 0) this.reset(); }
      stepBodies(this, dt, { acc: o.acc, fr: o.fr, dash: 520, A });
      for (const b of this.bs) { const h = collide(b, ball); if (h > 60) { sfx(b.dash > 0 ? 'hit' : 'tap'); ball.last = b; } }
      ball.x += ball.vx * dt; ball.y += ball.vy * dt; const f = Math.pow(o.ballFr, dt); ball.vx *= f; ball.vy *= f;
      const sp = Math.hypot(ball.vx, ball.vy); if (sp > 900) { ball.vx *= 900 / sp; ball.vy *= 900 / sp; }
      if (ball.y < A.y + ball.r) { ball.y = A.y + ball.r; ball.vy = Math.abs(ball.vy) * 0.85; }
      if (ball.y > A.y + A.h - ball.r) { ball.y = A.y + A.h - ball.r; ball.vy = -Math.abs(ball.vy) * 0.85; }
      const inMouth = Math.abs(ball.y - (A.y + A.h / 2)) < o.goalH / 2;
      if (this.pause <= 0 && inMouth && (ball.x < A.x - 4 || ball.x > A.x + A.w + 4)) {
        const tm = ball.x < A.x ? 1 : 0; this.score[tm]++; this.pause = 1.6; sfx('win'); shake(10);
        burst(ball.x, ball.y, [TEAM_COL[tm], '#fff', '#ffd23f'], 40, 380, 1, 7);
        for (const p of this.ps) vibe(p, this.team[p.pid] === tm ? [60, 40, 60] : 200);
      } else if (!inMouth || this.pause > 0) {
        if (ball.x < A.x + ball.r && !inMouth) { ball.x = A.x + ball.r; ball.vx = Math.abs(ball.vx) * 0.85; }
        if (ball.x > A.x + A.w - ball.r && !inMouth) { ball.x = A.x + A.w - ball.r; ball.vx = -Math.abs(ball.vx) * 0.85; }
        ball.x = clamp(ball.x, A.x - 40, A.x + A.w + 40);
      }
      if (this.t >= this.D || (o.goals && Math.max(...this.score) >= o.goals && this.pause <= 0.2)) { this.over = true; this.ranking = rankBy(this.ps, (p) => this.score[this.team[p.pid]]); }
    },
    bot(p) {
      const b = bodyOf(this, p); if (!b) return; const ball = this.ball, A = this.A, tm = this.team[p.pid];
      const gx = tm === 0 ? A.x + A.w + 30 : A.x - 30, gy = A.y + A.h / 2;
      let dx = gx - ball.x, dy = gy - ball.y; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
      const ax = ball.x - dx * 30, ay = ball.y - dy * 30;
      const mates = this.bs.filter((q) => this.team[q.p.pid] === tm); const near = mates.reduce((m, q) => (Math.hypot(q.x - ball.x, q.y - ball.y) < Math.hypot(m.x - ball.x, m.y - ball.y) ? q : m), b);
      if (near === b || mates.length === 1) steer(p, ax, ay, b.x, b.y, 0.15);
      else steer(p, (tm === 0 ? A.x + 140 : A.x + A.w - 140), gy + Math.sin(this.t + b.r) * 80, b.x, b.y, 0.2);
      p.in.a = Math.hypot(ball.x - b.x, ball.y - b.y) < 52 && b.cd <= 0 && Math.random() < 0.25 ? 1 : 0;
    },
    draw(c) {
      const A = this.A, mid = A.y + A.h / 2;
      if (USE_LL && LLP.img) drawLayer(c, 'field-ll-' + o.id, (b) => {
        llGround(b, 'forest', 21);
        llBorder(b, 'forest', (x, y) => x > A.x - 46 && x < A.x + A.w + 46 && y > A.y - 30 && y < A.y + A.h + 40, 9);
        rrect(b, A.x - 10, A.y - 4, A.w + 20, A.h + 22, 24); b.fillStyle = 'rgba(0,0,0,.18)'; b.fill();
        rrect(b, A.x - 10, A.y - 10, A.w + 20, A.h + 20, 24); b.fillStyle = '#f4ead2'; b.fill(); b.lineWidth = 4; b.strokeStyle = '#4a3423'; b.stroke();
        rrect(b, A.x, A.y, A.w, A.h, 16); b.fillStyle = o.id === 'soccer' ? '#79ad5f' : o.field; b.fill();
        if (o.stripes) for (let i = 0; i < 12; i++) if (i % 2) { b.fillStyle = 'rgba(255,255,255,.08)'; b.fillRect(A.x + (i * A.w) / 12, A.y, A.w / 12, A.h); }
        b.strokeStyle = 'rgba(255,255,255,.8)'; b.lineWidth = 4; rrect(b, A.x + 8, A.y + 8, A.w - 16, A.h - 16, 12); b.stroke();
        b.beginPath(); b.moveTo(480, A.y + 8); b.lineTo(480, A.y + A.h - 8); b.stroke(); b.beginPath(); b.arc(480, mid, 62, 0, TAU); b.stroke(); circle(b, 480, mid, 6, '#fff');
        for (const s2 of [0, 1]) { const x = s2 ? A.x + A.w - 8 : A.x + 8, d = s2 ? -1 : 1; b.strokeRect(Math.min(x, x + d * 110), mid - 110, 110, 220); b.strokeRect(Math.min(x, x + d * 44), mid - 60, 44, 120); }
        [0, 1].forEach((s2) => { const x = s2 ? A.x + A.w : A.x - 30; rrect(b, x, mid - o.goalH / 2, 30, o.goalH, 8); b.fillStyle = TEAM_COL[s2 ? 0 : 1]; b.fill(); b.lineWidth = 3; b.strokeStyle = '#4a3423'; b.stroke(); b.strokeStyle = 'rgba(255,255,255,.6)'; b.lineWidth = 1.5; for (let k = 8; k < o.goalH; k += 12) { b.beginPath(); b.moveTo(x + 3, mid - o.goalH / 2 + k); b.lineTo(x + 27, mid - o.goalH / 2 + k); b.stroke(); } });
      });
      else drawLayer(c, 'field-' + o.id, (b) => {
        b.fillStyle = '#14532d'; b.fillRect(0, 0, W, H); if (scene(b, 'forest', 260, 'rgba(10,40,20,.35)')) {} for (let i = 0; i < 24; i++) { b.fillStyle = 'rgba(0,0,0,.12)'; b.beginPath(); b.arc((i * 97) % W, i % 2 ? 20 : 525, 40, 0, TAU); b.fill(); }
        rrect(b, A.x - 12, A.y - 12, A.w + 24, A.h + 24, 26); b.fillStyle = '#e5e7eb'; b.fill();
        rrect(b, A.x, A.y, A.w, A.h, 18); b.fillStyle = o.field; b.fill(); texFill(b, 't_grass', A.x, A.y, A.w, A.h, 18, 56, 0.12);
        if (o.stripes) for (let i = 0; i < 12; i++) if (i % 2) { b.fillStyle = 'rgba(255,255,255,.06)'; b.fillRect(A.x + (i * A.w) / 12, A.y, A.w / 12, A.h); }
        grain(b, A.x, A.y, A.w, A.h, 500, 'rgba(0,0,0,.06)', 3);
        b.strokeStyle = o.lines; b.lineWidth = 3; rrect(b, A.x + 6, A.y + 6, A.w - 12, A.h - 12, 14); b.stroke();
        b.beginPath(); b.moveTo(480, A.y + 6); b.lineTo(480, A.y + A.h - 6); b.stroke(); b.beginPath(); b.arc(480, mid, 62, 0, TAU); b.stroke(); circle(b, 480, mid, 5, o.lines);
        for (const s2 of [0, 1]) { const x = s2 ? A.x + A.w - 6 : A.x + 6, d = s2 ? -1 : 1; b.strokeRect(Math.min(x, x + d * 110), mid - 110, 110, 220); b.strokeRect(Math.min(x, x + d * 44), mid - 60, 44, 120); }
        [0, 1].forEach((s2) => { const x = s2 ? A.x + A.w : A.x - 30; rrect(b, x, mid - o.goalH / 2, 30, o.goalH, 6); b.fillStyle = TEAM_COL[s2 ? 0 : 1]; b.fill(); b.strokeStyle = 'rgba(255,255,255,.55)'; b.lineWidth = 1; for (let k = 6; k < o.goalH; k += 10) { b.beginPath(); b.moveTo(x, mid - o.goalH / 2 + k); b.lineTo(x + 30, mid - o.goalH / 2 + k); b.stroke(); } for (let k = 6; k < 30; k += 8) { b.beginPath(); b.moveTo(x + k, mid - o.goalH / 2); b.lineTo(x + k, mid + o.goalH / 2); b.stroke(); } });
      });
      drawBodies(c, this.bs, { opt: (b) => (b.dash > 0 ? { pose: { k: 'kick', ph: 1 - b.dash / 0.28 }, mood: null, face: this.ball.x - b.x } : null), under: (b) => { c.lineWidth = 5; c.strokeStyle = TEAM_COL[this.team[b.p.pid]]; c.beginPath(); c.ellipse(b.x, b.y + b.r * 0.85, b.r, b.r * 0.35, 0, 0, TAU); c.stroke(); } });
      const ball = this.ball; circle(c, ball.x, ball.y + ball.r * 0.8, ball.r * 0.9, 'rgba(0,0,0,.25)');
      circle(c, ball.x, ball.y, ball.r, o.ballCol); if (o.id === 'soccer') { circle(c, ball.x, ball.y, ball.r * 0.4, '#222'); }
      else { c.lineWidth = 3; c.strokeStyle = '#555'; c.beginPath(); c.arc(ball.x, ball.y, ball.r * 0.6, 0, TAU); c.stroke(); }
      panel(hudC(c), 360, 8, 240, 50, 25, 'rgba(0,0,0,.5)');
      txt(hudC(c), this.score[0], 410, 33, 30, TEAM_COL[0], 'center', null); txt(hudC(c), this.score[1], 550, 33, 30, TEAM_COL[1], 'center', null);
      txt(hudC(c), o.goals ? TR('أول فريق بيجيب ') + o.goals : Math.max(0, Math.ceil(this.D - this.t)), 480, 33, o.goals ? 15 : 20, '#fff', 'center', null);
      if (this.pause > 0) txt(c, TR('جوووول!'), 480, 290, 80 * back((1.6 - this.pause) * 3), '#ffd23f', 'center', '#2a1660');
    },
  };
}
const Soccer = makeBallGame({ id: 'soccer', label: TR('شوط ⚽'), acc: 900, fr: 0.06, ballFr: 0.4, ballR: 15, goalH: 150, field: '#1f7a3e', lines: 'rgba(255,255,255,.55)', stripes: true, ballCol: '#fff', goals: 5,
  desc: TR('فريقين: الأحمر ضد الأزرق. دفّشوا الطابة لجوّا مرمى الفريق التاني! أول فريق بيجيب 5 أجوال بيربح. الزر بيعطيك اندفاعة قوية للشوط.') });
// ============ أنا طابة جولف ============
const GOLF_HOLES = [
  { tee: [120, 300], hole: [850, 300], walls: [[400, 70, 26, 200], [560, 330, 26, 190]], bumps: [[480, 300, 26]], sand: [[640, 110, 140, 90]], water: [] },
  { tee: [110, 470], hole: [860, 130], walls: [[300, 70, 26, 250], [620, 260, 26, 260]], bumps: [[460, 420, 22], [760, 330, 22]], sand: [[400, 150, 170, 110]], water: [[680, 70, 120, 140]] },
  { tee: [480, 480], hole: [480, 125], walls: [[250, 230, 170, 24], [540, 230, 170, 24]], bumps: [], sand: [[390, 330, 180, 60]], water: [[60, 90, 170, 190], [730, 90, 170, 190]], mover: true },
];
const Golf = {
  id: 'golf', controls: 'stick', label: TR('اضرب ⛳'),
  desc: TR('أنت طابة جولف! وجّه حالك بالعصا (كل ما تبعدها أكتر الضربة أقوى) واضغط «اضرب» لتنزت حالك. أول واحد بيفوت بالحفرة بياخد نقاط أكتر. 3 حفر، وانتبه من المي والرمل!'),
  hint: TR('وجّه بالعصا واضغط «اضرب». كل ما تبعد العصا أكتر، الضربة أقوى'),
  init(ps) { this.ps = ps; this.t = 0; this.hi = -1; this.tot = {}; ps.forEach((p) => (this.tot[p.pid] = 0)); this.A = { x: 40, y: 70, w: 880, h: 450 }; this.nextHole(); },
  nextHole() {
    this.hi++;
    if (this.hi >= GOLF_HOLES.length) { this.over = true; this.ranking = rankBy(this.ps, (p) => this.tot[p.pid]); return; }
    const H = (this.H = GOLF_HOLES[this.hi]); this.ht = 0; this.order = 0; this.mv = null;
    this.obs = H.walls.map(([x, y, w, h]) => ({ t: 'r', x, y, w, h, k: 1.7 })).concat(H.bumps.map(([x, y, r]) => ({ t: 'c', x, y, r, bump: true, hit: 0 })));
    if (H.mover) { this.mv = { t: 'c', x: 480, y: 300, r: 24, bump: true, hit: 0 }; this.obs.push(this.mv); }
    this.bs = this.ps.map((p, i) => { const b = mkBody(p, H.tee[0] + ((i % 4) - 1.5) * 28, H.tee[1] + (Math.floor(i / 4) - 0.5) * 28, 13); Object.assign(b, { strokes: 0, done: 0, lastA: 0, safe: [b.x, b.y], sink: 0, pow: 0 }); return b; });
    this.ph = 'play'; this.pt = 0; sfx('whoosh');
    if (this.hi > 0) for (const p of this.ps) setUI(p, { layout: 'stick', label: this.label, title: TR('حفرة ') + (this.hi + 1) + '/3' });
  },
  inRect(b, r) { return b.x > r[0] && b.x < r[0] + r[2] && b.y > r[1] && b.y < r[1] + r[3]; },
  update(dt) {
    this.t += dt;
    if (this.ph === 'between') { this.pt += dt; if (this.pt > 2.5) this.nextHole(); return; }
    this.ht += dt; const H = this.H; if (this.mv) this.mv.x = 480 + Math.sin(this.ht * 1.3) * 230;
    for (const o of this.obs) if (o.hit) o.hit = Math.max(0, o.hit - dt);
    for (const b of this.bs) {
      if (b.done) { b.sink = Math.min(1, b.sink + dt * 3); continue; }
      const inp = b.p.in, sp = Math.hypot(b.vx, b.vy), still = sp < 22;
      if (Math.hypot(inp.x || 0, inp.y || 0) > 0.15) { b.fx = inp.x; b.fy = inp.y; b.pow = Math.min(1, Math.hypot(inp.x, inp.y)); }
      if (inp.a && !b.lastA && still && b.pow > 0.1) { const v = 180 + b.pow * 780, l = Math.hypot(b.fx, b.fy) || 1; b.vx = (b.fx / l) * v; b.vy = (b.fy / l) * v; b.strokes++; b.safe = [b.x, b.y]; sfx('hit'); }
      b.lastA = inp.a;
      const sand = H.sand.some((r) => this.inRect(b, r)), f = Math.pow(sand ? 0.02 : 0.32, dt); b.vx *= f; b.vy *= f; if (Math.hypot(b.vx, b.vy) < 8) { b.vx = 0; b.vy = 0; }
      b.x += b.vx * dt; b.y += b.vy * dt; rectWalls(b, this.A, 0.75); obsCollide(b, this.obs);
      if (H.water.some((r) => this.inRect(b, r))) { sfx('plop'); burst(b.x, b.y, '#7dd3fc', 14, 200, 0.5, 5); popEmo(b.x, b.y - 30, '💦'); b.x = b.safe[0]; b.y = b.safe[1]; b.vx = b.vy = 0; b.strokes++; }
      const dh = Math.hypot(b.x - H.hole[0], b.y - H.hole[1]), s2 = Math.hypot(b.vx, b.vy);
      if (dh < 15 && s2 < 480) {
        b.done = this.ht; this.order++; b.place = this.order; const pts = Math.max(2, 10 - (this.order - 1) * 2) + Math.max(0, 4 - b.strokes); this.tot[b.p.pid] += pts; b.pts = pts;
        sfx('ding'); burst(H.hole[0], H.hole[1], COLORS, 20, 240, 0.7, 5); popEmo(H.hole[0], H.hole[1] - 50, this.order === 1 ? '🏆' : '⛳');
        setUI(b.p, { layout: 'info', title: '⛳', text: TR('دخلت! +') + pts, big: true, mood: 'good' });
      } else if (dh < 28 && s2 > 0) { b.vx += ((H.hole[0] - b.x) / dh) * 600 * dt; b.vy += ((H.hole[1] - b.y) / dh) * 600 * dt; }
    }
    for (let i = 0; i < this.bs.length; i++) for (let j = i + 1; j < this.bs.length; j++) { const a = this.bs[i], q = this.bs[j]; if (a.done || q.done) continue; if (collide(a, q) > 120) sfx('tap'); }
    if (this.bs.every((b) => b.done || !b.p.online) || this.ht > 45) {
      this.ph = 'between'; this.pt = 0; sfx('win');
      for (const b of this.bs) if (!b.done) setUI(b.p, { layout: 'info', title: '⏰', text: TR('خلص وقت الحفرة'), big: true });
    }
  },
  clear(x0, y0, x1, y1) {
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 12);
    for (let k = 1; k <= n; k++) {
      const x = lerp(x0, x1, k / n), y = lerp(y0, y1, k / n);
      for (const o of this.obs) { if (o.t === 'r') { if (x > o.x - 14 && x < o.x + o.w + 14 && y > o.y - 14 && y < o.y + o.h + 14) return false; } else if (!o.bump || o === this.mv ? false : Math.hypot(x - o.x, y - o.y) < o.r + 14) return false; }
      if (this.H.water.some((r) => x > r[0] - 12 && x < r[0] + r[2] + 12 && y > r[1] - 12 && y < r[1] + r[3] + 12)) return false;
    }
    return true;
  },
  bot(p) {
    const b = this.bs && this.bs.find((q) => q.p === p); p.in.a = 0; if (!b || b.done || this.ph !== 'play') return;
    const ai = p.ai; if (Math.hypot(b.vx, b.vy) > 22) { ai.w = rand(0.5, 1.4); return; }
    ai.w = (ai.w || 0) - 1 / 60; if (ai.w > 0) return;
    const H = this.H; let tx = H.hole[0], ty = H.hole[1];
    if (!this.clear(b.x, b.y, tx, ty)) { let best = null, bd = 1e9; for (let k = 0; k < 60; k++) { const x = rand(70, 890), y = rand(100, 500); if (!this.clear(b.x, b.y, x, y) || !this.clear(x, y, tx, ty)) continue; const d = Math.hypot(x - b.x, y - b.y) + Math.hypot(tx - x, ty - y); if (d < bd) { bd = d; best = [x, y]; } } if (best) { tx = best[0]; ty = best[1]; } }
    const d = Math.hypot(tx - b.x, ty - b.y), ang = Math.atan2(ty - b.y, tx - b.x) + rand(-0.1, 0.1), pow = clamp((d * 1.15 - 180) / 780 + rand(-0.06, 0.08), 0.12, 1);
    p.in.x = Math.cos(ang) * pow; p.in.y = Math.sin(ang) * pow; p.in.a = 1; ai.w = rand(0.8, 1.8);
  },
  draw(c) {
    const A = this.A, H = this.H;
    drawLayer(c, 'golf-' + this.hi, (b) => { b.fillStyle = '#14532d'; b.fillRect(0, 0, W, H); scene(b, 'grass', 260, 'rgba(0,30,10,.25)'); rrect(b, A.x - 10, A.y - 10, A.w + 20, A.h + 20, 22); b.fillStyle = '#7c4a1e'; b.fill(); texFill(b, 't_wood', A.x - 10, A.y - 10, A.w + 20, A.h + 20, 22, 90, 0.1); rrect(b, A.x, A.y, A.w, A.h, 16); b.fillStyle = '#3fa34d'; b.fill(); texFill(b, 't_grass', A.x, A.y, A.w, A.h, 16, 52, -0.05);
      for (let i = 1; i < 11; i += 2) { b.fillStyle = 'rgba(255,255,255,.07)'; b.fillRect(A.x + i * 80, A.y, 80, A.h); } edgeShade(b, A.x, A.y, A.w, A.h, 16, 0.3);
      for (const r of H.sand) { rrect(b, r[0], r[1], r[2], r[3], 30); b.fillStyle = '#f3d98b'; b.fill(); texFill(b, 'g_sand', r[0], r[1], r[2], r[3], 30, 40); } });
    for (const r of H.water) { rrect(c, r[0], r[1], r[2], r[3], 24); c.fillStyle = '#38bdf8'; c.fill(); c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 2; for (let k = 0; k < 3; k++) { const yy = r[1] + (r[3] * (k + 1)) / 4; c.beginPath(); for (let x = r[0] + 12; x < r[0] + r[2] - 12; x += 10) c.lineTo(x, yy + Math.sin(x * 0.1 + this.t * 3) * 3); c.stroke(); } }
    for (const o of this.obs) {
      if (o.t === 'r') { rrect(c, o.x, o.y + 5, o.w, o.h, 6); c.fillStyle = 'rgba(0,0,0,.3)'; c.fill(); rrect(c, o.x, o.y, o.w, o.h, 6); c.fillStyle = '#8b5a2b'; c.fill(); c.fillStyle = '#a16b3a'; c.fillRect(o.x + 3, o.y + 3, o.w - 6, Math.min(8, o.h - 6)); }
      else { const s2 = 1 + (o.hit || 0); circle(c, o.x, o.y + 4, o.r * s2, 'rgba(0,0,0,.25)'); circle(c, o.x, o.y, o.r * s2, '#ef4444'); circle(c, o.x, o.y, o.r * 0.62 * s2, '#fecaca'); circle(c, o.x, o.y, o.r * 0.3 * s2, '#ef4444'); }
    }
    const [hx, hy] = H.hole;
    circle(c, hx, hy + 2, 16, 'rgba(0,0,0,.3)'); circle(c, hx, hy, 15, '#111');
    c.strokeStyle = '#eee'; c.lineWidth = 3; c.beginPath(); c.moveTo(hx, hy); c.lineTo(hx, hy - 62); c.stroke();
    c.fillStyle = '#ef4444'; c.beginPath(); c.moveTo(hx, hy - 62); c.lineTo(hx + 32 + Math.sin(this.t * 5) * 3, hy - 52); c.lineTo(hx, hy - 42); c.fill();
    circle(c, H.tee[0], H.tee[1], 24, 'rgba(255,255,255,.15)');
    for (const b of this.bs) {
      if (b.done || Math.hypot(b.vx, b.vy) >= 22 || b.pow <= 0.1) continue;
      const L = 30 + b.pow * 110, l = Math.hypot(b.fx, b.fy) || 1, ex = b.x + (b.fx / l) * L, ey = b.y + (b.fy / l) * L;
      c.strokeStyle = b.p.color; c.lineWidth = 4; c.setLineDash([8, 6]); c.beginPath(); c.moveTo(b.x, b.y); c.lineTo(ex, ey); c.stroke(); c.setLineDash([]); circle(c, ex, ey, 6, b.p.color);
    }
    for (const b of [...this.bs].sort((a, q) => a.y - q.y)) {
      if (b.done) { const s2 = 1 - b.sink; if (s2 > 0.05) blob(c, lerp(b.x, hx, b.sink), lerp(b.y, hy, b.sink), b.r * 1.5 * s2, b.p.color, { headOnly: true }); continue; }
      // اللاعب جوّا طابة جولف بيضا، وراسه طالع من فوق
      { const o = INK_ON; INK_ON = false; circle(c, b.x + 2, b.y + 5, b.r * 1.15, 'rgba(0,0,0,.25)'); c.save(); c.translate(b.x, b.y + 2); c.rotate(b.roll = (b.roll || 0) + b.vx * 0.0006); circle(c, 0, 0, b.r * 1.05, '#1e1e28'); circle(c, 0, 0, b.r * 0.95, '#f8fafc'); for (let k = 0; k < 7; k++) { const a = k * 0.9, rr = (k % 3) * 0.25 + 0.3; circle(c, Math.cos(a) * b.r * rr, Math.sin(a) * b.r * rr, b.r * 0.1, 'rgba(148,163,184,.55)'); } c.restore(); c.lineWidth = 3; c.strokeStyle = b.p.color; c.beginPath(); c.arc(b.x, b.y + 2, b.r * 1.15, 0, TAU); c.stroke(); INK_ON = o; }
      blob(c, b.x, b.y - b.r * 0.7, b.r * 1.15, b.p.color, { headOnly: true, noShadow: true, lx: clamp(b.vx / 400, -1, 1) });
      txt(c, b.p.name + (b.strokes ? ' • ' + b.strokes : ''), b.x, b.y - 28, 12, '#fff');
    }
    panel(hudC(c), 400, 8, 160, 46, 23, 'rgba(0,0,0,.5)'); txt(hudC(c), '⛳ ' + (this.hi + 1) + '/3   ' + Math.max(0, Math.ceil(45 - this.ht)), 480, 32, 18, '#fff', 'center', null);
    scoreChips(c, this.ps, (p) => this.tot[p.pid]);
    if (this.ph === 'between') txt(c, this.hi + 1 < GOLF_HOLES.length ? TR('الحفرة الجاية!') : TR('خلصت الحفر!'), 480, 290, 56, '#ffd23f', 'center', '#14532d');
  },
};

// ============ سيارات التصادم ============
const Bumper = {
  id: 'bumper', controls: 'stick', label: TR('تيربو 🔥'),
  desc: TR('كل واحد عنده 3 قلوب. الحيطان مكهربة، والحلبة عم تصغر وتصغر مع الوقت! ادفش غيرك عالحيط لتنقّص قلوبه. آخر سيارة بتضل شغّالة بتربح.'),
  hint: TR('سوق بالعصا، والزر للتيربو. لا تخبط بالحيط!'),
  init(ps) { this.t = 0; this.A0 = { x: 40, y: 70, w: 880, h: 450 }; this.A = Object.assign({}, this.A0); this.n = ps.length; this.endAt = null; this.bs = spawnRing(ps, 480, 295, 300, 150, 22); this.bs.forEach((b) => { b.lives = 3; b.inv = 1; }); },
  update(dt) {
    this.t += dt;
    const m = Math.min(300, Math.max(0, this.t - 4) * 7), A0 = this.A0; this.A = { x: A0.x + m, y: A0.y + m * 0.45, w: A0.w - 2 * m, h: A0.h - m * 0.9 };
    for (const b of this.bs) b.inv -= dt;
    stepBodies(this, dt, { acc: 820, fr: 0.12, dash: 520, A: this.A, wallK: 0.9, onHit: () => { if (Math.random() < 0.4) sfx('honk'); }, onWall: (b, h) => {
      if (h < 170 || b.inv > 0) return; b.lives--; b.inv = 1; sfx('boom'); shake(7); burst(b.x, b.y, ['#ffd23f', '#fff', '#60a5fa'], 18, 300, 0.5, 5); vibe(b.p, 220);
      if (b.lives <= 0) knock(this, b, TR('خلصت قلوبك! 💔'));
    } });
    const left = this.bs.filter((b) => b.alive).length;
    if ((this.n > 1 ? left <= 1 : left === 0 || this.t > 45) || this.t > 75) if (endSoon(this)) { this.bs.forEach((b) => (b.bonus = b.lives)); this.over = true; this.ranking = elimRank(this); }
  },
  bot(p) {
    const b = bodyOf(this, p); if (!b || !b.alive) return; const A = this.A, ai = p.ai; p.in.a = 0;
    const mg = Math.min(80, A.w * 0.18); if (b.x < A.x + mg || b.x > A.x + A.w - mg || b.y < A.y + mg * 0.8 || b.y > A.y + A.h - mg * 0.8) { steer(p, A.x + A.w / 2, A.y + A.h / 2, b.x, b.y, 0.1); return; }
    ai.t = (ai.t || 0) - 1 / 60; if (ai.t <= 0 || !ai.tg || !ai.tg.alive) { const o2 = this.bs.filter((q) => q.alive && q !== b); ai.tg = o2.length ? pick(o2) : null; ai.t = rand(1.5, 3); }
    if (ai.tg) { steer(p, ai.tg.x, ai.tg.y, b.x, b.y, 0.2); if (Math.hypot(ai.tg.x - b.x, ai.tg.y - b.y) < 120 && b.cd <= 0 && Math.random() < 0.03) p.in.a = 1; }
  },
  draw(c) {
    const A = this.A, A0 = this.A0;
    c.fillStyle = '#120a24'; c.fillRect(A0.x - 10, A0.y - 10, A0.w + 20, A0.h + 20);
    for (let x = A0.x - 10; x < A0.x + A0.w + 10; x += 40) { c.fillStyle = 'rgba(250,204,21,.12)'; c.beginPath(); c.moveTo(x, A0.y - 10); c.lineTo(x + 20, A0.y - 10); c.lineTo(x - 10, A0.y + A0.h + 10); c.lineTo(x - 30, A0.y + A0.h + 10); c.fill(); }
    // أرضية لامعة بمربعات، ودائرة بالنص، وآثار دواليب
    c.save(); rrect(c, A.x, A.y, A.w, A.h, 18); c.clip();
    drawLayer(c, 'bump-floor2', (q) => { const o = INK_ON; INK_ON = false;
      for (let y = A0.y; y < A0.y + A0.h; y += 46) for (let x = A0.x; x < A0.x + A0.w; x += 46) { q.fillStyle = ((x - A0.x) / 46 + (y - A0.y) / 46) % 2 ? '#3d4396' : '#353b88'; q.fillRect(x, y, 46.5, 46.5); }
      const gl = q.createLinearGradient(A0.x, A0.y, A0.x + A0.w, A0.y + A0.h); gl.addColorStop(0, 'rgba(255,255,255,0)'); gl.addColorStop(0.45, 'rgba(255,255,255,.08)'); gl.addColorStop(0.5, 'rgba(255,255,255,.14)'); gl.addColorStop(0.55, 'rgba(255,255,255,.08)'); gl.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = gl; q.fillRect(A0.x, A0.y, A0.w, A0.h);
      const cx = A0.x + A0.w / 2, cy = A0.y + A0.h / 2; q.lineWidth = 8; q.strokeStyle = 'rgba(250,204,21,.55)'; q.beginPath(); q.arc(cx, cy, 92, 0, TAU); q.stroke(); q.lineWidth = 3; q.strokeStyle = 'rgba(255,255,255,.25)'; q.beginPath(); q.arc(cx, cy, 70, 0, TAU); q.stroke();
      starPath(q, cx, cy, 46, 0); q.fillStyle = 'rgba(250,204,21,.35)'; q.fill();
      const R = llRng(55); q.lineCap = 'round'; for (let i = 0; i < 16; i++) { const x = A0.x + R() * A0.w, y = A0.y + R() * A0.h, r = 40 + R() * 90, a0 = R() * TAU; q.strokeStyle = 'rgba(10,10,30,.22)'; q.lineWidth = 5; for (const d of [-9, 9]) { q.beginPath(); q.arc(x, y, r + d, a0, a0 + 0.8 + R()); q.stroke(); } }
      INK_ON = o; });
    c.restore();
    // حواجز دواليب حوالين الحلبة (بتضيق معها)
    { const o = INK_ON; INK_ON = false; const tire = (x, y, k) => { circle(c, x, y + 3, 12, 'rgba(0,0,0,.35)'); circle(c, x, y, 12, '#24242c'); circle(c, x, y, 12 * 0.62, k % 2 ? '#ff4d6d' : '#f4f4f6'); circle(c, x, y, 12 * 0.34, '#24242c'); };
      let k = 0; for (let x = A.x + 12; x <= A.x + A.w - 12; x += 24) { tire(x, A.y, k++); tire(x, A.y + A.h, k); }
      for (let y = A.y + 24; y <= A.y + A.h - 24; y += 24) { tire(A.x, y, k++); tire(A.x + A.w, y, k); } INK_ON = o; }
    for (const b of [...this.bs].sort((a, q) => a.y - q.y)) {
      if (!b.alive) continue;
      drawCar5(c, b, { alpha: b.inv > 0 && ((b.inv * 10) | 0) % 2 ? 0.45 : null });
      for (let k = 0; k < b.lives; k++) txt(c, '♥', b.x - (b.lives - 1) * 7 + k * 14, b.y + 34, 14, '#ff4d6d', 'center', null);
    }
    txt(hudC(c), aliveText(this.bs.filter((b) => b.alive).length), 480, 32, 20, '#fff');
  },
};

// ============ ملك التلة ============
const Koth = {
  id: 'koth', controls: 'stick', label: TR('دفعة 💥'),
  desc: TR('في تلّة عليها علم ذهبي، والعلم بينتقل كل شوي لتلة تانية. كل ما تضل فوق التلة بتجمع نقاط، وإذا كنت لحالك فوقها بتجمع أسرع. ادفش الباقي لتحت وكون ملك التلة!'),
  hint: TR('اطلع عالتلة اللي عليها العلم وضل فوقها، وادفش اللي بيطلع عليك'),
  init(ps) {
    this.t = 0; this.D = 70; this.A = { x: 40, y: 70, w: 880, h: 450 }; this.sc = {}; ps.forEach((p) => (this.sc[p.pid] = 0)); this.ps = ps;
    dropLayer('koth'); this.hills = [[230, 190], [730, 190], [230, 410], [730, 410], [480, 300]]; this.hi = 4; this.z = { x: 480, y: 300, r: 100 }; this.zt = 12; this.HR = 104;
    this.obs = [[360, 150], [600, 150], [360, 450], [600, 450], [120, 300], [840, 300]].map(([x, y]) => ({ t: 'c', x, y, r: rand(20, 28) }));
    this.bs = spawnFree(ps, this.obs, this.A, 22);
  },
  update(dt) {
    this.t += dt; this.zt -= dt;
    if (this.zt <= 0) { this.zt = 11; let k; do { k = randi(0, this.hills.length - 1); } while (k === this.hi); this.hi = k; this.z.x = this.hills[k][0]; this.z.y = this.hills[k][1]; sfx('whoosh'); }
    stepBodies(this, dt, { acc: 900, fr: 0.07, dash: 540, A: this.A, obs: this.obs });
    const inside = this.bs.filter((b) => Math.hypot(b.x - this.z.x, (b.y - this.z.y) * 1.3) < this.z.r);
    // فوق التلة الأرض أثبت: الدفشة بتزحلقك أقل، فبتقدر تضل
    const k = Math.pow(0.04, dt); for (const b of inside) { b.vx *= k; b.vy *= k; }
    for (const b of inside) this.sc[b.p.pid] += dt * (inside.length === 1 ? 1 : 0.5);
    this.king = inside.length === 1 ? inside[0] : null;
    if (inside.length === 1 && Math.random() < dt * 6) burst(inside[0].x, inside[0].y - 20, '#ffd23f', 1, 60, 0.6, 4);
    if (this.t >= this.D) { this.over = true; this.ranking = rankBy(this.ps, (p) => this.sc[p.pid]); }
  },
  bot(p) {
    const b = bodyOf(this, p); if (!b) return; p.in.a = 0;
    steer(p, this.z.x + Math.sin(this.t * 2 + b.r) * 30, this.z.y, b.x, b.y, 0.25);
    const o2 = this.bs.find((q) => q !== b && Math.hypot(q.x - b.x, q.y - b.y) < 70);
    if (o2 && b.cd <= 0 && Math.random() < 0.02) { b.fx = (o2.x - b.x) / 70; b.fy = (o2.y - b.y) / 70; p.in.a = 1; }
  },
  draw(c) {
    drawLayer(c, 'koth', (b) => {
      b.fillStyle = '#1e3a8a'; b.fillRect(0, 0, W, H); texFill(b, 't_water', 0, 0, W, H, 0, 64, 0.35); b.fillStyle = '#38bdf8'; for (let i = 0; i < 6; i++) { b.globalAlpha = 0.25; b.fillRect(0, 20 + i * 90, W, 3); } b.globalAlpha = 1;
      rrect(b, this.A.x - 6, this.A.y + 4, this.A.w + 12, this.A.h + 12, 40); b.fillStyle = '#c2a36b'; b.fill();
      rrect(b, this.A.x, this.A.y, this.A.w, this.A.h, 34); b.fillStyle = '#3f8a3a'; b.fill(); texFill(b, 't_grass', this.A.x, this.A.y, this.A.w, this.A.h, 34, 54, 0.12); edgeShade(b, this.A.x, this.A.y, this.A.w, this.A.h, 34, 0.3);
      for (const [hx, hy] of this.hills) kothHill(b, hx, hy, this.HR);
      grain(b, this.A.x, this.A.y, this.A.w, this.A.h, 400, 'rgba(20,60,20,.3)', 5);
      for (let i = 0; i < 40; i++) { const x = 60 + ((i * 197) % 840), y = 90 + ((i * 131) % 410); b.fillStyle = 'rgba(20,70,25,.55)'; b.fillRect(x, y, 3, 8); b.fillRect(x + 4, y + 2, 3, 6); if (i % 7 === 0) emo(b, pick(['🌼', '🌷', '🍄']), x + 20, y, 14); }
      drawRocks(b, this.obs, '#8b8f98');
    });
    const z = this.z, R = this.HR;
    // التلة الفعّالة: إطار ذهبي على حافتها، وعلم فوقها
    const pulse = 0.55 + 0.45 * Math.sin(this.t * 5);
    c.save(); c.globalAlpha = 0.5 + pulse * 0.4; c.setLineDash([14, 10]); c.lineDashOffset = -this.t * 30; c.lineWidth = 5; c.strokeStyle = '#ffd23f';
    c.beginPath(); c.ellipse(z.x, z.y + 4, R + 6, R * 0.74 + 6, 0, 0, TAU); c.stroke(); c.restore();
    if (this.zt < 2.5 && ((this.t * 6) | 0) % 2) { c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(z.x, z.y + 4, R + 16, R * 0.74 + 16, 0, 0, TAU); c.stroke(); }
    drawBodies(c, this.bs, { over: (b) => { if (b === this.king) crown(c, b.x, b.y - b.r - 30, 13); } });
    { const fx = z.x + 26, fy = z.y - 20, wv = Math.sin(this.t * 6) * 4;
      c.fillStyle = '#6b4423'; c.fillRect(fx - 2, fy - 64, 5, 66);
      c.fillStyle = '#ffd23f'; c.beginPath(); c.moveTo(fx + 3, fy - 64); c.quadraticCurveTo(fx + 22, fy - 60 + wv, fx + 40, fy - 54); c.quadraticCurveTo(fx + 22, fy - 48 + wv, fx + 3, fy - 42); c.closePath(); c.fill();
      crown(c, fx + 18, fy - 53, 7); }
    hudTime(c, this.D - this.t); scoreChips(c, this.ps, (p) => this.sc[p.pid]);
  },
};

// تلة بارزة (من فوق): ظل، وطبقات عشب بتفتح كل ما طلعت، وخصل وورود
function kothHill(b, x, y, R) {
  b.fillStyle = 'rgba(0,0,0,.2)'; b.beginPath(); b.ellipse(x + 10, y + 16, R * 1.02, R * 0.72, 0, 0, TAU); b.fill();
  const L = [['#3f7d36', 1, 8], ['#4f9a43', 0.8, 0], ['#63b24c', 0.58, -8], ['#7cc95a', 0.36, -15]];
  for (const [col, k, dy] of L) { b.fillStyle = col; b.beginPath(); b.ellipse(x, y + dy, R * k, R * 0.72 * k, 0, 0, TAU); b.fill(); }
  b.fillStyle = 'rgba(255,255,255,.18)'; b.beginPath(); b.ellipse(x - R * 0.12, y - 22, R * 0.2, R * 0.08, -0.3, 0, TAU); b.fill();
  if (typeof llProp === 'function' && USE_LL && LLP.img) { const o = INK_ON; INK_ON = false; llProp(b, 'Forest_Grass', x - R * 0.55, y + R * 0.3, 0.22); llProp(b, 'Forest_Flower_01', x + R * 0.5, y + R * 0.25, 0.2); llProp(b, 'Forest_Grass', x + R * 0.2, y - R * 0.35, 0.18); INK_ON = o; }
}
// ============ القنبلة الساخنة ============
const Potato = {
  id: 'potato', controls: 'stick', label: TR('اندفاع ⚡'),
  desc: TR('متاهة وفيها قنبلة مع واحد منكم! اللي معه القنبلة لازم يلحق حدا ويلمسه ليعطيه ياها قبل ما تنفجر. الباقي يهربوا بين الحيطان. آخر واحد بيضل بيربح.'),
  hint: TR('إذا معك القنبلة: الحق غيرك والمسه. إذا لا: اهرب بالمتاهة!'),
  init(ps) {
    this.t = 0; this.n = ps.length; this.endAt = null; this.TS = 56; this.C = 15; this.R = 8; this.ox = 480 - (this.C * this.TS) / 2; this.oy = 72;
    const g = []; for (let y = 0; y < this.R; y++) for (let x = 0; x < this.C; x++) g.push(x % 2 === 1 && y % 2 === 1 ? 1 : 0);
    for (let k = 0; k < 16; k++) { const x = randi(0, this.C - 1), y = randi(0, this.R - 1); if ((x % 2) + (y % 2) === 1 && Math.abs(x - 7) + Math.abs(y - 3.5) > 2.5) g[y * this.C + x] = 1; }
    dropLayer('potato'); this.g = g; this.obs = []; for (let y = 0; y < this.R; y++) for (let x = 0; x < this.C; x++) if (g[y * this.C + x]) this.obs.push({ t: 'r', x: this.ox + x * this.TS + 3, y: this.oy + y * this.TS + 3, w: this.TS - 6, h: this.TS - 6, k: 1.2 });
    this.A = { x: this.ox, y: this.oy, w: this.C * this.TS, h: this.R * this.TS };
    const spots = []; for (let y = 0; y < this.R; y += 2) for (let x = 0; x < this.C; x += 2) if (!g[y * this.C + x]) spots.push([x, y]);
    const sp = shuffle(spots); this.bs = ps.map((p, i) => { const [x, y] = sp[i % sp.length]; return mkBody(p, this.ox + (x + 0.5) * this.TS, this.oy + (y + 0.5) * this.TS, 18); });
    this.newRound();
  },
  tileOf(b) { return [clamp(Math.floor((b.x - this.ox) / this.TS), 0, this.C - 1), clamp(Math.floor((b.y - this.oy) / this.TS), 0, this.R - 1)]; },
  field(tx, ty) { const d = new Int16Array(this.C * this.R).fill(-1), q = [[tx, ty]]; d[ty * this.C + tx] = 0; while (q.length) { const [x, y] = q.shift(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy, i = ny * this.C + nx; if (nx < 0 || ny < 0 || nx >= this.C || ny >= this.R || this.g[i] || d[i] >= 0) continue; d[i] = d[y * this.C + x] + 1; q.push([nx, ny]); } } return d; },
  newRound() {
    const al = this.bs.filter((b) => b.alive); this.holder = al.length ? pick(al) : null; this.fuse = rand(9, 14); this.fuse0 = this.fuse; this.pass = 0.8; this.wait = 0; this.fld = null; this.fldT = 0;
    if (this.holder) { vibe(this.holder.p, [100, 50, 100]); sfx('tick'); popEmo(this.holder.x, this.holder.y - 40, '💣'); }
  },
  update(dt) {
    this.t += dt;
    if (this.wait > 0) { this.wait -= dt; if (this.wait <= 0) this.newRound(); }
    stepBodies(this, dt, { acc: 900, fr: 0.04, dash: 420, A: this.A, obs: this.obs, onTouch: (a, b) => this.touch(a, b), onHit: (a, b) => this.touch(a, b) });
    if (this.holder) {
      this.pass -= dt; this.fuse -= dt; this.fldT -= dt;
      if (this.fldT <= 0) { this.fldT = 0.3; const [hx, hy] = this.tileOf(this.holder); this.fld = this.field(hx, hy); }
      if (this.fuse <= 0) { const h = this.holder; this.holder = null; sfx('boom'); boomFx(h.x, h.y, 150); shake(12); burst(h.x, h.y, ['#ff8c42', '#ffd23f', '#fff'], 34, 380, 0.8, 7); knock(this, h, TR('انفجرت فيك! 💥')); this.wait = 1.6; }
      else { const step = this.fuse < 2 ? 0.12 : this.fuse < 5 ? 0.35 : 0.8; this.tk = (this.tk || 0) - dt; if (this.tk <= 0) { this.tk = step; tone(this.fuse < 2 ? 900 : 600, 0.04, 'square', 0.12); } }
    }
    const left = this.bs.filter((b) => b.alive).length;
    if ((this.n > 1 ? left <= 1 : left === 0 || this.t > 30) && !this.holder) if (endSoon(this, 0.8)) { this.over = true; this.ranking = elimRank(this); }
    if (this.t > 150) { this.over = true; this.ranking = elimRank(this); }
  },
  touch(a, b) {
    if (!this.holder || this.pass > 0) return;
    if (this.holder === a || this.holder === b) { this.holder = this.holder === a ? b : a; this.pass = 0.7; sfx('poke'); vibe(this.holder.p, [100, 50, 100]); popEmo(this.holder.x, this.holder.y - 40, '😱'); this.fldT = 0; }
  },
  moveTo(p, b, d, better) {
    const [tx, ty] = this.tileOf(b); let best = null, bv = d[ty * this.C + tx];
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = tx + dx, ny = ty + dy; if (nx < 0 || ny < 0 || nx >= this.C || ny >= this.R) continue; const v = d[ny * this.C + nx]; if (v < 0) continue; if (better(v, bv)) { bv = v; best = [nx, ny]; } }
    const [gx, gy] = best || [tx, ty]; steer(p, this.ox + (gx + 0.5) * this.TS, this.oy + (gy + 0.5) * this.TS, b.x, b.y, 0.05);
  },
  bot(p) {
    const b = bodyOf(this, p); if (!b || !b.alive) return; p.in.a = 0; const ai = p.ai;
    if (b === this.holder) {
      ai.t = (ai.t || 0) - 1 / 60; if (ai.t <= 0) { ai.t = 0.35; const o2 = this.bs.filter((q) => q.alive && q !== b); if (!o2.length) return; const t2 = o2.reduce((m, q) => (Math.hypot(q.x - b.x, q.y - b.y) < Math.hypot(m.x - b.x, m.y - b.y) ? q : m)); const [x, y] = this.tileOf(t2); ai.f = this.field(x, y); ai.tg = t2; }
      if (ai.f) this.moveTo(p, b, ai.f, (v, bv) => v < bv); if (ai.tg && Math.hypot(ai.tg.x - b.x, ai.tg.y - b.y) < 90 && b.cd <= 0 && Math.random() < 0.08) p.in.a = 1;
    } else if (this.holder && this.fld) { this.moveTo(p, b, this.fld, (v, bv) => v > bv); if (Math.hypot(this.holder.x - b.x, this.holder.y - b.y) < 80 && b.cd <= 0 && Math.random() < 0.05) p.in.a = 1; }
  },
  draw(c) {
    drawLayer(c, 'potato', (b) => {
      const A = this.A; rrect(b, A.x - 12, A.y - 12, A.w + 24, A.h + 24, 18); b.fillStyle = '#2a1407'; b.fill();
      for (let y = 0; y < this.R; y++) for (let x = 0; x < this.C; x++) { b.fillStyle = (x + y) % 2 ? '#e7c9a0' : '#d9b88a'; b.fillRect(this.ox + x * this.TS, this.oy + y * this.TS, this.TS, this.TS); }
      if (texFill(b, 'g_sand', this.ox, this.oy, this.C * this.TS, this.R * this.TS, 0, this.TS)) for (let y = 0; y < this.R; y++) for (let x = 0; x < this.C; x++) if ((x + y) % 2) { b.fillStyle = 'rgba(120,70,20,.08)'; b.fillRect(this.ox + x * this.TS, this.oy + y * this.TS, this.TS, this.TS); }
      grain(b, A.x, A.y, A.w, A.h, 500, 'rgba(120,80,40,.15)', 11);
      for (const o of this.obs) {
        rrect(b, o.x + 3, o.y + 8, o.w, o.h, 8); b.fillStyle = 'rgba(0,0,0,.35)'; b.fill();
        rrect(b, o.x, o.y, o.w, o.h, 8); b.fillStyle = '#b45309'; b.fill(); if (texFill(b, 't_brickb', o.x, o.y, o.w, o.h, 8, 40)) { edgeShade(b, o.x, o.y, o.w, o.h, 8, 0.35); continue; }
        b.strokeStyle = 'rgba(60,25,5,.45)'; b.lineWidth = 2; b.beginPath(); b.moveTo(o.x, o.y + o.h / 2); b.lineTo(o.x + o.w, o.y + o.h / 2); b.moveTo(o.x + o.w / 2, o.y); b.lineTo(o.x + o.w / 2, o.y + o.h / 2); b.moveTo(o.x + o.w / 4, o.y + o.h / 2); b.lineTo(o.x + o.w / 4, o.y + o.h); b.moveTo(o.x + (3 * o.w) / 4, o.y + o.h / 2); b.lineTo(o.x + (3 * o.w) / 4, o.y + o.h); b.stroke();
        rrect(b, o.x + 4, o.y + 3, o.w - 8, 7, 4); b.fillStyle = 'rgba(255,255,255,.25)'; b.fill();
      }
    });
    // اللي معه القنبلة ماسكها بإيديه قدّامه
    drawBodies(c, this.bs, { opt: (b) => (b === this.holder ? { pose: 'push', mood: null, front: (q, P) => {
      const k = this.fuse / this.fuse0, sh = this.fuse < 2 ? rand(-2, 2) : 0, x = (P.hl.x + P.hr.x) / 2 + P.fwd * 4 + sh, y = (P.hl.y + P.hr.y) / 2 - 8;
      drawBomb(q, x, y, 13, k < 0.3 && ((this.t * 10) | 0) % 2);
    } } : null) });
    txt(hudC(c), aliveText(this.bs.filter((b) => b.alive).length), 480, 34, 20, '#fff');
  },
};

// ============ الأرض اللي بتختفي ============
const Floor = {
  id: 'floor', controls: 'stick', label: TR('قفزة 🦘'),
  desc: TR('البلاط بيتشقق وبيوقع إذا وقفت عليه كتير، وكل شوي بتوقع بلاطات لحالها! ضل تتحرك ودوّر على بلاط سليم. الزر بيخليك تنط فوق الفراغ. آخر واحد بيضل فوق بيربح.'),
  hint: TR('ما توقف عالبلاطة! ونط بالزر فوق الفراغات'),
  init(ps) {
    this.t = 0; this.n = ps.length; this.endAt = null; this.C = 14; this.R = 8; this.ts = 54; this.ox = 480 - (this.C * this.ts) / 2; this.oy = 300 - (this.R * this.ts) / 2 + 10;
    this.tiles = []; for (let i = 0; i < this.C * this.R; i++) this.tiles.push({ s: 0, k: 0, w: 0 }); this.rt = 2;
    this.bs = spawnRing(ps, 480, 310, 220, 120, 18);
  },
  tileAt(x, y) { const cx = Math.floor((x - this.ox) / this.ts), cy = Math.floor((y - this.oy) / this.ts); if (cx < 0 || cy < 0 || cx >= this.C || cy >= this.R) return null; return this.tiles[cy * this.C + cx]; },
  update(dt) {
    this.t += dt;
    for (const tl of this.tiles) if (tl.s === 1) { tl.k -= dt; if (tl.k <= 0) tl.s = 2; }
    this.rt -= dt; if (this.rt <= 0) { this.rt = Math.max(0.18, 0.7 - this.t * 0.012); const ok = this.tiles.filter((q) => q.s === 0); if (ok.length) { const q = pick(ok); q.s = 1; q.k = 1.2; } }
    stepBodies(this, dt, { acc: 1150, fr: 0.008, dash: 300 });
    for (const b of this.bs) {
      if (!b.alive) continue; const tl = this.tileAt(b.x, b.y);
      if (b.dash > 0) continue;
      if (!tl || tl.s === 2) { knock(this, b, TR('وقعت! 😵')); continue; }
      if (tl.s === 0) { tl.w += dt; if (tl.w >= 0.9) { tl.s = 1; tl.k = 0.8; } }
    }
    const left = this.bs.filter((b) => b.alive).length;
    if ((this.n > 1 ? left <= 1 : left === 0 || this.t > 40) || this.t > 90) if (endSoon(this)) { this.over = true; this.ranking = elimRank(this); }
  },
  clearPath(x0, y0, x1, y1) { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 18); for (let k = 1; k <= n; k++) { const tl = this.tileAt(lerp(x0, x1, k / n), lerp(y0, y1, k / n)); if (!tl || tl.s === 2) return false; } return true; },
  bot(p) {
    const b = bodyOf(this, p); if (!b || !b.alive) return; const ai = p.ai; ai.t = (ai.t || 0) - 1 / 60; p.in.a = 0;
    const bad = !ai.tg || ai.tg.tile.s !== 0 || !this.clearPath(b.x, b.y, ai.tg.x, ai.tg.y);
    if (ai.t <= 0 || bad) {
      let best = null, bd = -1e9;
      for (let i = 0; i < 40; i++) { const k = randi(0, this.tiles.length - 1), tl = this.tiles[k]; if (tl.s !== 0) continue; const x = this.ox + ((k % this.C) + 0.5) * this.ts, y = this.oy + (((k / this.C) | 0) + 0.5) * this.ts; const dd = Math.hypot(x - b.x, y - b.y); if (dd < 40 || !this.clearPath(b.x, b.y, x, y)) continue; const sc = -Math.abs(dd - 130) + rand(0, 60); if (sc > bd) { bd = sc; best = { x, y, tile: tl }; } }
      if (!best) for (let i = 0; i < 40; i++) { const k = randi(0, this.tiles.length - 1), tl = this.tiles[k]; if (tl.s !== 0) continue; const x = this.ox + ((k % this.C) + 0.5) * this.ts, y = this.oy + (((k / this.C) | 0) + 0.5) * this.ts; if (!best || Math.hypot(x - b.x, y - b.y) < Math.hypot(best.x - b.x, best.y - b.y)) best = { x, y, tile: tl, jump: true }; }
      ai.tg = best; ai.t = rand(0.5, 1.1);
    }
    if (!ai.tg) return;
    steer(p, ai.tg.x, ai.tg.y, b.x, b.y, 0.05);
    const sp = Math.hypot(b.vx, b.vy) || 1, nxt = this.tileAt(b.x + (b.vx / sp) * 40, b.y + (b.vy / sp) * 40);
    if ((!nxt || nxt.s === 2) && sp > 60) { p.in.x = -b.vx / sp; p.in.y = -b.vy / sp; ai.t = 0; }
    const ahead = this.tileAt(b.x + b.fx * 26, b.y + b.fy * 26), land = this.tileAt(b.x + b.fx * 90, b.y + b.fy * 90);
    if ((!ahead || ahead.s === 2) && land && land.s === 0 && b.cd <= 0) p.in.a = 1;
  },
  draw(c) {
    // بحر حمم تحت البلاطات، وصخر بركاني عالأطراف
    drawLayer(c, 'floor-lava', (b) => flNoINK(() => {
      const g = b.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#ff7a1a'); g.addColorStop(0.5, '#e2410f'); g.addColorStop(1, '#a3220a'); b.fillStyle = g; b.fillRect(0, 0, W, H);
      const R = llRng(91); for (let i = 0; i < 40; i++) { b.fillStyle = R() < 0.5 ? 'rgba(120,20,5,.35)' : 'rgba(255,210,80,.28)'; b.beginPath(); b.ellipse(R() * W, R() * H, 30 + R() * 90, 10 + R() * 26, R() * 3, 0, TAU); b.fill(); }
      b.strokeStyle = 'rgba(255,235,140,.55)'; b.lineWidth = 3; b.lineCap = 'round'; for (let i = 0; i < 26; i++) { let x = R() * W, y = R() * H; b.beginPath(); b.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (R() - 0.5) * 70; y += (R() - 0.5) * 40; b.lineTo(x, y); } b.stroke(); }
      const rock = (x, y, r) => { b.fillStyle = 'rgba(0,0,0,.35)'; b.beginPath(); b.ellipse(x + 4, y + 8, r, r * 0.55, 0, 0, TAU); b.fill(); b.fillStyle = '#3a302c'; b.beginPath(); for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU, q = r * (0.75 + R() * 0.3); b.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q * 0.62); } b.closePath(); b.fill(); b.lineWidth = 3; b.strokeStyle = '#1b1512'; b.stroke(); b.fillStyle = '#5a4b43'; b.beginPath(); b.ellipse(x - r * 0.2, y - r * 0.2, r * 0.45, r * 0.22, -0.3, 0, TAU); b.fill(); };
      const ax = this.ox, ay = this.oy, aw = this.C * this.ts, ah = this.R * this.ts;
      for (let x = -20; x < W + 40; x += 46) { rock(x + R() * 20, 14 + R() * 18, 30 + R() * 16); rock(x + R() * 20, H - 10 - R() * 16, 30 + R() * 16); }
      for (let y = 40; y < H - 30; y += 50) { if (ax > 60) rock(14 + R() * 20, y, 26 + R() * 12); if (ax + aw < W - 60) rock(W - 14 - R() * 20, y, 26 + R() * 12); }
      b.fillStyle = 'rgba(0,0,0,.25)'; rrect(b, ax - 4, ay + 6, aw + 8, ah + 8, 12); b.fill();
    }));
    { const o = INK_ON; INK_ON = false; for (let i = 0; i < 4; i++) { const x = 480 + Math.sin(this.t * 0.4 + i * 1.7) * 380, y = 270 + Math.cos(this.t * 0.33 + i) * 200, gl = c.createRadialGradient(x, y, 0, x, y, 160); gl.addColorStop(0, 'rgba(255,220,120,.22)'); gl.addColorStop(1, 'rgba(255,220,120,0)'); c.fillStyle = gl; c.fillRect(x - 160, y - 160, 320, 320); } INK_ON = o; }
    for (let i = 0; i < this.tiles.length; i++) {
      const tl = this.tiles[i]; if (tl.s === 2) continue;
      const x = this.ox + (i % this.C) * this.ts, y = this.oy + ((i / this.C) | 0) * this.ts;
      const sh = tl.s === 1 ? rand(-1.5, 1.5) * (1 - tl.k) : 0;
      const base = tl.s === 1 ? (tl.k < 0.3 ? '#ff6b3d' : '#c98a52') : ((i + ((i / this.C) | 0)) % 2 ? '#9c8f80' : '#8a7d6f'), ts = this.ts;
      rrect(c, x + 3 + sh, y + 9, ts - 6, ts - 6, 9); c.fillStyle = 'rgba(0,0,0,.3)'; c.fill();
      rrect(c, x + 3 + sh, y + 6, ts - 6, ts - 6, 9); c.fillStyle = shade(base, -0.38); c.fill();
      const tg = c.createLinearGradient(x, y, x + ts, y + ts); tg.addColorStop(0, shade(base, 0.28)); tg.addColorStop(1, shade(base, -0.06));
      rrect(c, x + 3 + sh, y + 2, ts - 6, ts - 8, 9); c.fillStyle = tg; c.fill();
      { const o = INK_ON; INK_ON = false; rrect(c, x + 8 + sh, y + 6, ts - 22, 6, 3); c.fillStyle = 'rgba(255,255,255,.45)'; c.fill(); circle(c, x + ts - 13 + sh, y + 10, 2.5, 'rgba(255,255,255,.7)'); INK_ON = o; }
      if (tl.s === 1) { c.strokeStyle = tl.k < 0.4 ? 'rgba(255,220,120,.95)' : 'rgba(40,20,10,.55)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x + 12, y + 14); c.lineTo(x + 30, y + 30); c.lineTo(x + 22, y + 46); c.moveTo(x + 30, y + 30); c.lineTo(x + ts - 12, y + 22); c.stroke(); }
    }
    drawBodies(c, this.bs, { under: (b) => { if (b.dash > 0) circle(c, b.x, b.y + b.r + 6, b.r * 0.8, 'rgba(0,0,0,.3)'); } });
    txt(hudC(c), aliveText(this.bs.filter((b) => b.alive).length), 480, 32, 20, '#fff');
  },
};

// ============ فقّع البالونات ============
const Balloons = {
  id: 'balloons', controls: 'stick', label: TR('اندفاع ⚡'),
  desc: TR('البالونات طالعة من تحت! المسها لتفقعها: العادي بنقطة، الذهبي بـ3 نقاط، والشوكي بيوجعك وبينقص نقطتين. 40 ثانية.'),
  hint: TR('روح عالبالونات وفقّعها، وابعد عن الشوكي'),
  init(ps) { this.t = 0; this.D = 60; this.A = { x: 30, y: 66, w: 900, h: 456 }; this.bs = spawnRing(ps, 480, 300, 280, 140, 21); this.sc = {}; ps.forEach((p) => (this.sc[p.pid] = 0)); this.bl = []; this.sp = 0; this.ps = ps; },
  update(dt) {
    this.t += dt; this.sp -= dt;
    if (this.sp <= 0) { this.sp = rand(0.18, 0.4); const r = Math.random(); const type = r < 0.12 ? 2 : r < 0.27 ? 1 : 0; this.bl.push({ x: rand(60, 900), y: 540, vy: type === 1 ? rand(120, 170) : rand(55, 110), r: type === 1 ? 15 : 22, type, ph: rand(0, 6), col: pick(COLORS) }); }
    stepBodies(this, dt, { acc: 900, fr: 0.06, dash: 500, A: this.A });
    for (let i = this.bl.length - 1; i >= 0; i--) {
      const o = this.bl[i]; o.y -= o.vy * dt; o.x += Math.sin(this.t * 2 + o.ph) * 20 * dt;
      if (o.y < 40) { this.bl.splice(i, 1); continue; }
      for (const b of this.bs) if (b.stun <= 0 && Math.hypot(b.x - o.x, b.y - o.y) < b.r + o.r) {
        this.bl.splice(i, 1);
        if (o.type === 2) { this.sc[b.p.pid] = Math.max(0, this.sc[b.p.pid] - 2); b.stun = 0.8; sfx('wrong'); vibe(b.p, 200); burst(o.x, o.y, '#94a3b8', 12, 200, 0.4, 4); }
        else { this.sc[b.p.pid] += o.type === 1 ? 3 : 1; sfx(o.type === 1 ? 'right' : 'coin'); burst(o.x, o.y, o.type === 1 ? '#ffd23f' : o.col, 12, 220, 0.4, 5); }
        break;
      }
    }
    if (this.t >= this.D) { this.over = true; this.ranking = rankBy(this.ps, (p) => this.sc[p.pid]); }
  },
  bot(p) {
    const b = bodyOf(this, p); if (!b) return; p.in.a = 0; let best = null, bd = 1e9;
    for (const o of this.bl) { const d = Math.hypot(o.x - b.x, o.y - b.y) - (o.type === 1 ? 120 : 0) + (o.type === 2 ? 1e6 : 0); if (d < bd) { bd = d; best = o; } }
    const spike = this.bl.find((o) => o.type === 2 && Math.hypot(o.x - b.x, o.y - b.y) < 70);
    if (spike) steer(p, b.x * 2 - spike.x, b.y * 2 - spike.y, b.x, b.y, 0.1);
    else if (best) { steer(p, best.x, best.y - 20, b.x, b.y, 0.25); if (bd > 160 && b.cd <= 0 && Math.random() < 0.02) p.in.a = 1; }
  },
  draw(c) {
    // السما كاملة عالشاشة (ما في إطار): اللاعبين طايرين فوق الغابة
    const sky = c.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#60a5fa'); sky.addColorStop(1, '#fbcfe8'); c.fillStyle = sky; c.fillRect(0, 0, W, H);
    if (sprOK) drawLayer(c, 'balloons-full', (b) => scene(b, 'grass', 120));
    for (let i = 0; i < 5; i++) { const x = ((i * 230 + this.t * (12 + i * 4)) % 1100) - 80, y = 110 + i * 85; c.fillStyle = 'rgba(255,255,255,.75)'; circle(c, x, y, 26, 'rgba(255,255,255,.8)'); circle(c, x + 26, y - 10, 30, 'rgba(255,255,255,.8)'); circle(c, x + 56, y, 24, 'rgba(255,255,255,.8)'); }
    for (const o of this.bl) {
      c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(o.x, o.y + o.r); c.quadraticCurveTo(o.x + 6, o.y + o.r + 14, o.x, o.y + o.r + 28); c.stroke();
      if (o.type === 2) { circle(c, o.x, o.y, o.r, '#64748b'); for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU + this.t; c.fillStyle = '#334155'; c.beginPath(); c.moveTo(o.x + Math.cos(a) * (o.r + 8), o.y + Math.sin(a) * (o.r + 8)); c.lineTo(o.x + Math.cos(a + 0.25) * o.r, o.y + Math.sin(a + 0.25) * o.r); c.lineTo(o.x + Math.cos(a - 0.25) * o.r, o.y + Math.sin(a - 0.25) * o.r); c.fill(); } }
      else { c.fillStyle = o.type === 1 ? '#facc15' : o.col; c.beginPath(); c.ellipse(o.x, o.y, o.r * 0.88, o.r, 0, 0, TAU); c.fill(); circle(c, o.x - o.r * 0.3, o.y - o.r * 0.35, o.r * 0.22, 'rgba(255,255,255,.55)'); if (o.type === 1) txt(c, '3', o.x, o.y + 1, 14, '#7c2d12', 'center', null); }
    }
    const tt = this.t; drawBodies(c, this.bs, { opt: (b) => ({ pose: 'fly', noShadow: true, ring: false, lift: b.r * 0.3, behind: (q, P) => amWings(q, P, tt + b.r, b.p.color) }) });
    hudTime(c, this.D - this.t); scoreChips(c, this.ps, (p) => this.sc[p.pid]);
  },
};

// ============ الأفاعي ============
const Snake = {
  id: 'snake', controls: 'stick', label: TR('سرعة ⚡'),
  desc: TR('كل واحد أفعى ما بتوقف! وجّهها بالعصا، كول التفاح لتطول، وما تخبط بذيل حدا أو بالحيط. آخر أفعى عايشة بتربح.'),
  hint: TR('وجّه أفعتك بالعصا، والزر بيسرّعها شوي'),
  init(ps) {
    this.t = 0; this.n = ps.length; this.endAt = null; this.A = { x: 30, y: 66, w: 900, h: 456 }; this.ps = ps;
    this.sn = ps.map((p, i) => { const a = (i / ps.length) * TAU; return { p, x: 480 + Math.cos(a) * 170, y: 294 + Math.sin(a) * 140, ang: a + Math.PI, tr: [], len: 40, alive: true, elim: 0, boost: 0, lastA: 0 }; });
    this.apples = []; for (let i = 0; i < 6; i++) this.addApple();
  },
  addApple() { this.apples.push({ x: rand(80, 880), y: rand(110, 480) }); },
  update(dt) {
    this.t += dt; const A = this.A;
    for (const s of this.sn) {
      if (!s.alive) continue; const inp = s.p.in;
      if (Math.hypot(inp.x, inp.y) > 0.3) { const ta = Math.atan2(inp.y, inp.x); let d = ta - s.ang; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; s.ang += clamp(d, -4.2 * dt, 4.2 * dt); }
      if (inp.a && !s.lastA && s.boost <= -1.5) s.boost = 0.6; s.lastA = inp.a; s.boost -= dt;
      const sp = (s.boost > 0 ? 260 : 150) + this.t * 0.8; s.x += Math.cos(s.ang) * sp * dt; s.y += Math.sin(s.ang) * sp * dt;
      s.tr.push(s.x, s.y); while (s.tr.length / 2 > s.len) s.tr.splice(0, 2);
      for (let i = this.apples.length - 1; i >= 0; i--) if (Math.hypot(this.apples[i].x - s.x, this.apples[i].y - s.y) < 18) { this.apples.splice(i, 1); s.len += 14; sfx('coin'); this.addApple(); }
    }
    for (const s of this.sn) {
      if (!s.alive) continue; let dead = s.x < A.x || s.x > A.x + A.w || s.y < A.y || s.y > A.y + A.h;
      for (const o of this.sn) { if (dead) break; const n = o.tr.length / 2 - (o === s ? 12 : 0); for (let i = 0; i < n; i += 2) if (Math.abs(o.tr[i * 2] - s.x) < 9 && Math.abs(o.tr[i * 2 + 1] - s.y) < 9) { dead = true; break; } }
      if (dead) { s.alive = false; s.elim = this.t; sfx('boom'); boomFx(s.x, s.y, 70); shake(6); flyAway(s.x, s.y, 14, s.p.color); burst(s.x, s.y, s.p.color, 22, 260, 0.7, 6); knockedOut(s.p, TR('خبطت! 🐍')); }
    }
    const left = this.sn.filter((s) => s.alive).length;
    if ((this.n > 1 ? left <= 1 : left === 0 || this.t > 45) || this.t > 90) if (endSoon(this)) { this.over = true; this.ranking = rankBy(this.ps, (p) => { const s = this.sn.find((q) => q.p === p); return (s.alive ? 1e6 : s.elim * 100) + s.len; }); }
  },
  bot(p) {
    const s = this.sn.find((q) => q.p === p); if (!s || !s.alive) return; const A = this.A;
    let best = s.ang, bs = -1e9;
    for (let k = -3; k <= 3; k++) {
      const a = s.ang + k * 0.4; let free = 0;
      for (let d = 15; d <= 150; d += 15) { const x = s.x + Math.cos(a) * d, y = s.y + Math.sin(a) * d; let blocked = x < A.x + 8 || x > A.x + A.w - 8 || y < A.y + 8 || y > A.y + A.h - 8;
        for (const o of this.sn) { if (blocked) break; for (let i = 0; i < o.tr.length; i += 6) if (Math.abs(o.tr[i] - x) < 12 && Math.abs(o.tr[i + 1] - y) < 12) { blocked = true; break; } }
        if (blocked) break; free = d; }
      let sc = free * 2 - Math.abs(k) * 4;
      const ap = this.apples.reduce((m, q) => (Math.hypot(q.x - s.x, q.y - s.y) < Math.hypot(m.x - s.x, m.y - s.y) ? q : m), this.apples[0]);
      if (ap) { const aa = Math.atan2(ap.y - s.y, ap.x - s.x); let d2 = aa - a; while (d2 > Math.PI) d2 -= TAU; while (d2 < -Math.PI) d2 += TAU; sc -= Math.abs(d2) * 30; }
      if (sc > bs) { bs = sc; best = a; }
    }
    p.in.x = Math.cos(best); p.in.y = Math.sin(best); p.in.a = 0;
  },
  draw(c) {
    const A = this.A;
    drawLayer(c, 'snake-m', (b) => { llGround(b, 'forest', 51, 0, 0, W, H); flFrame(b, A, 22, 'hedge', 14);
      flNoINK(() => { const R = llRng(51); flClip(b, A, 22); b.fillStyle = '#7fbf57'; b.fillRect(A.x, A.y, A.w, A.h);
        for (let x = A.x; x < A.x + A.w; x += 64) { b.fillStyle = ((x - A.x) / 64) % 2 ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.03)'; b.fillRect(x, A.y, 64, A.h); }
        flBlotches(b, A, ['rgba(100,170,70,1)', 'rgba(160,215,110,1)'], 20, R, 50, 140, 0.4); flTufts(b, A, 110, R, '#5f9a3e', '#b4e384'); flFlowers(b, A, 40, R);
        b.restore(); flInnerShadow(b, A, 22, 30, 0.32); flSheen(b, A, 0.08); }); });
    for (const a of this.apples) emo(c, '🍎', a.x, a.y, 24);
    for (const s of this.sn) {
      const tr = s.tr; c.globalAlpha = s.alive ? 1 : 0.35;
      c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = shade(s.p.color, -0.25); c.lineWidth = 16; c.beginPath();
      for (let i = 0; i < tr.length; i += 2) i ? c.lineTo(tr[i], tr[i + 1]) : c.moveTo(tr[i], tr[i + 1]); c.stroke();
      c.strokeStyle = s.p.color; c.lineWidth = 11; c.stroke();
      blob(c, s.x, s.y, 17, s.p.color, { noShadow: true, headOnly: true, lx: Math.cos(s.ang) * 0.5, dead: !s.alive });
      if (s.alive) txt(c, s.p.name, s.x, s.y - 22, 13, '#fff');
      c.globalAlpha = 1;
    }
    txt(hudC(c), aliveText(this.sn.filter((s) => s.alive).length), 480, 32, 20, '#fff');
  },
};

// ============ اهرب من الوحش ============
const Monster = {
  id: 'monster', controls: 'stick', label: TR('هروب ⚡'),
  desc: TR('وحش جوعان عم يلحق أقرب واحد عليه! اهرب منه، والزر بيعطيك اندفاعة للهروب. كل شوي بيطلع وحش زيادة. آخر واحد بيضل بيربح.'),
  hint: TR('اهرب من الوحوش! والزر للهروب السريع'),
  init(ps) {
    this.t = 0; this.n = ps.length; this.endAt = null; this.A = { x: 30, y: 66, w: 900, h: 456 };
    dropLayer('monster'); this.obs = [[190, 170], [330, 400], [480, 160], [640, 410], [780, 180], [300, 260], [680, 280], [840, 420], [130, 420]].map(([x, y]) => ({ t: 'r', x: x - 18, y: y - 24, w: 36, h: 44, k: 1.2 }));
    this.bs = spawnFree(ps, this.obs, this.A, 20); this.ms = [{ x: 480, y: 294, vx: 0, vy: 0, r: 30 }]; this.next = 14;
  },
  update(dt) {
    this.t += dt; this.next -= dt;
    if (this.next <= 0) { this.next = 14; this.ms.push({ x: pick([60, 900]), y: rand(100, 480), vx: 0, vy: 0, r: 26 }); sfx('whoosh'); }
    stepBodies(this, dt, { acc: 880, fr: 0.07, dash: 520, A: this.A, obs: this.obs });
    for (const m of this.ms) {
      const al = this.bs.filter((b) => b.alive); if (!al.length) break;
      const tg = al.reduce((a, b) => (Math.hypot(b.x - m.x, b.y - m.y) < Math.hypot(a.x - m.x, a.y - m.y) ? b : a));
      const sp = 150 + this.t * 2.2; const dx = tg.x - m.x, dy = tg.y - m.y, d = Math.hypot(dx, dy) || 1;
      m.vx = lerp(m.vx, (dx / d) * sp, Math.min(1, dt * 3)); m.vy = lerp(m.vy, (dy / d) * sp, Math.min(1, dt * 3));
      m.x += m.vx * dt; m.y += m.vy * dt; m.lx = dx / d; m.ly = dy / d; obsCollide(m, this.obs);
      for (const b of al) if (Math.hypot(b.x - m.x, b.y - m.y) < b.r + m.r - 6) { knock(this, b, TR('الوحش أكلك! 👹')); shake(8); }
    }
    const left = this.bs.filter((b) => b.alive).length;
    if ((this.n > 1 ? left <= 1 : left === 0 || this.t > 40) || this.t > 80) if (endSoon(this)) { this.over = true; this.ranking = elimRank(this); }
  },
  bot(p) {
    const b = bodyOf(this, p); if (!b || !b.alive) return; p.in.a = 0; let fx = 0, fy = 0;
    for (const m of this.ms) { const dx = b.x - m.x, dy = b.y - m.y, d = Math.hypot(dx, dy) || 1; fx += (dx / d) * (300 / d); fy += (dy / d) * (300 / d); if (d < 90 && b.cd <= 0 && Math.random() < 0.1) p.in.a = 1; }
    fx += (480 - b.x) / 500; fy += (294 - b.y) / 400;
    const l = Math.hypot(fx, fy) || 1; p.in.x = fx / l; p.in.y = fy / l; b.fx = p.in.x; b.fy = p.in.y;
  },
  draw(c) {
    drawLayer(c, 'monster', (b) => {
      const g = b.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0f172a'); g.addColorStop(1, '#1e1b4b'); b.fillStyle = g; b.fillRect(0, 0, W, H);
      rrect(b, this.A.x, this.A.y, this.A.w, this.A.h, 22); b.fillStyle = '#243b24'; b.fill(); texFill(b, 't_grass', this.A.x, this.A.y, this.A.w, this.A.h, 22, 50, 0.62); grain(b, this.A.x, this.A.y, this.A.w, this.A.h, 600, 'rgba(120,160,90,.18)', 9); flNoINK(() => { const A = this.A, R = llRng(66); flClip(b, A, 22); flBlotches(b, A, ['rgba(20,40,25,1)', 'rgba(70,100,60,1)', 'rgba(60,50,80,1)'], 24, R, 50, 150, 0.45);
        b.strokeStyle = 'rgba(150,140,120,.35)'; b.lineWidth = 34; b.lineCap = 'round'; b.beginPath(); b.moveTo(A.x - 20, A.y + A.h * 0.7); b.bezierCurveTo(A.x + A.w * 0.3, A.y + A.h * 0.4, A.x + A.w * 0.6, A.y + A.h * 0.95, A.x + A.w + 20, A.y + A.h * 0.5); b.stroke();
        for (let i = 0; i < 70; i++) { const x = A.x + R() * A.w, y = A.y + A.h * 0.5 + (R() - 0.5) * A.h; circle(b, x, y, 2 + R() * 3, 'rgba(170,160,140,.25)'); }
        flTufts(b, A, 60, R, '#2f4a2c', '#5d7d4a');
        for (let i = 0; i < 7; i++) { const x = A.x + R() * A.w, y = A.y + R() * A.h, g = b.createRadialGradient(x, y, 0, x, y, 130); g.addColorStop(0, 'rgba(200,210,255,.14)'); g.addColorStop(1, 'rgba(200,210,255,0)'); b.fillStyle = g; b.fillRect(x - 130, y - 130, 260, 260); }
        b.restore(); flInnerShadow(b, A, 22, 40, 0.5); });
      const mg = b.createRadialGradient(850, 112, 10, 850, 112, 120); mg.addColorStop(0, 'rgba(254,249,195,.35)'); mg.addColorStop(1, 'rgba(254,249,195,0)'); b.fillStyle = mg; b.fillRect(700, 0, 260, 260);
      circle(b, 850, 112, 40, '#fef9c3'); circle(b, 866, 102, 36, '#243b24');
      for (let i = 0; i < 6; i++) { const x = 70 + i * 170, y = 85; b.strokeStyle = '#3f2a1d'; b.lineWidth = 6; b.beginPath(); b.moveTo(x, y + 40); b.lineTo(x, y); b.lineTo(x - 14, y - 16); b.moveTo(x, y + 10); b.lineTo(x + 16, y - 6); b.stroke(); }
      for (const o of this.obs) { rrect(b, o.x + 4, o.y + 8, o.w, o.h, 14); b.fillStyle = 'rgba(0,0,0,.45)'; b.fill(); b.fillStyle = '#9ca3af'; b.beginPath(); b.moveTo(o.x, o.y + o.h); b.lineTo(o.x, o.y + 16); b.arc(o.x + o.w / 2, o.y + 16, o.w / 2, Math.PI, 0); b.lineTo(o.x + o.w, o.y + o.h); b.fill(); b.fillStyle = '#d1d5db'; b.fillRect(o.x + 3, o.y + 12, 4, o.h - 14); b.fillStyle = '#6b7280'; b.fillRect(o.x + o.w / 2 - 2, o.y + 12, 4, 18); b.fillRect(o.x + o.w / 2 - 8, o.y + 17, 16, 4); b.fillStyle = '#3f6212'; b.fillRect(o.x - 4, o.y + o.h - 4, o.w + 8, 5); }
    });
    drawBodies(c, this.bs);
    for (const m of this.ms) {
      drawMonster(c, m.x, m.y, m.r * 1.15, this.t, this.ms.indexOf(m), m.lx || 0, m.ly || 0, Math.hypot(m.vx, m.vy) / 200);
    }
    txt(hudC(c), aliveText(this.bs.filter((b) => b.alive).length), 480, 32, 20, '#fff');
  },
};

// ============ صيد السمك ============
const FISH = [{ e: '🐟', v: 1, sp: 90 }, { e: '🐠', v: 2, sp: 130 }, { e: '🐡', v: 3, sp: 170 }, { e: '🦈', v: 5, sp: 220 }, { e: '👢', v: -2, sp: 50 }];
const Fishing = {
  id: 'fishing', controls: 'stick', label: TR('اصطاد 🎣'),
  desc: TR('حرّك صنارتك تحت المي، ولما تكون فوق سمكة اضغط «اصطاد»! كل سمكة إلها نقاط، والقرش أغلاها. انتبه من الجزمة القديمة 👢'),
  hint: TR('حرّك الصنارة بالعصا، واضغط الزر لما تكون فوق السمكة'),
  init(ps) { this.t = 0; this.D = 70; this.ps = ps; this.sc = {}; ps.forEach((p) => (this.sc[p.pid] = 0)); this.bs = spawnRing(ps, 480, 300, 300, 120, 12); this.bs.forEach((b) => { b.lastA = 0; b.cd = 0; }); this.fish = []; for (let i = 0; i < 9; i++) this.addFish(); this.A = { x: 40, y: 120, w: 880, h: 400 }; },
  addFish() { const r = Math.random(); const f = r < 0.4 ? FISH[0] : r < 0.65 ? FISH[1] : r < 0.8 ? FISH[2] : r < 0.88 ? FISH[3] : FISH[4]; const dir = Math.random() < 0.5 ? 1 : -1; this.fish.push({ f, x: dir > 0 ? -30 : 990, y: rand(150, 500), dir, ph: rand(0, 6) }); },
  update(dt) {
    this.t += dt;
    for (const b of this.bs) {
      moveBody(b, dt, 1100, 0.04); rectWalls(b, this.A, 0.3); b.cd -= dt;
      if (b.p.in.a && !b.lastA && b.cd <= 0) {
        b.cd = 0.6; let hit = -1;
        for (let i = 0; i < this.fish.length; i++) if (Math.hypot(this.fish[i].x - b.x, this.fish[i].y - b.y) < 34) { hit = i; break; }
        if (hit >= 0) { const f = this.fish[hit].f; this.sc[b.p.pid] = Math.max(0, this.sc[b.p.pid] + f.v); this.fish.splice(hit, 1); this.addFish(); sfx(f.v > 0 ? (f.v >= 3 ? 'right' : 'coin') : 'wrong'); burst(b.x, b.y, f.v > 0 ? '#67e8f9' : '#64748b', 14, 200, 0.5, 5); if (f.v >= 3) vibe(b.p, [60, 40, 60]); }
        else { burst(b.x, b.y, 'rgba(255,255,255,.6)', 6, 90, 0.3, 3); }
      }
      b.lastA = b.p.in.a;
    }
    for (let i = this.fish.length - 1; i >= 0; i--) { const o = this.fish[i]; o.x += o.dir * o.f.sp * dt * (0.6 + 0.4 * Math.sin(this.t * 2 + o.ph)); o.y += Math.sin(this.t * 3 + o.ph) * 15 * dt; if (o.x < -60 || o.x > 1020) { this.fish.splice(i, 1); this.addFish(); } }
    if (this.t >= this.D) { this.over = true; this.ranking = rankBy(this.ps, (p) => this.sc[p.pid]); }
  },
  bot(p) {
    const b = bodyOf(this, p); if (!b) return; p.in.a = 0; let best = null, bv = -1e9;
    for (const o of this.fish) { if (o.f.v < 0) continue; const v = o.f.v * 120 - Math.hypot(o.x + o.dir * 40 - b.x, o.y - b.y); if (v > bv) { bv = v; best = o; } }
    if (best) { steer(p, best.x + best.dir * 30, best.y, b.x, b.y, 0.1); if (Math.hypot(best.x - b.x, best.y - b.y) < 30 && b.cd <= 0 && Math.random() < 0.3) p.in.a = 1; }
  },
  draw(c) {
    drawLayer(c, 'fish-bg', (b) => { b.fillStyle = '#0e7490'; b.fillRect(0, 0, W, H); scene(b, 'grass', 80); const g = b.createLinearGradient(0, 108, 0, H); g.addColorStop(0, 'rgba(14,116,144,.92)'); g.addColorStop(1, 'rgba(8,47,73,.97)'); b.fillStyle = g; b.fillRect(0, 108, W, H - 108); for (let i = 0; i < 16; i++) sprB(b, ['f_seaweed_green_a', 'f_seaweed_pink_a', 'f_seaweed_green_b', 'f_seaweed_orange_a'][i % 4], 30 + i * 62, H + 4, 50 + ((i * 37) % 40)); for (let i = 0; i < 6; i++) sprB(b, i % 2 ? 'f_rock_a' : 'f_rock_b', 80 + i * 170, H + 2, 34); });
    c.fillStyle = 'rgba(255,255,255,.08)'; for (let i = 0; i < 6; i++) { c.beginPath(); for (let x = 0; x <= W; x += 20) c.lineTo(x, 140 + i * 70 + Math.sin(x * 0.03 + this.t * 2 + i) * 6); c.lineTo(W, 150 + i * 70); c.lineTo(0, 150 + i * 70); c.fill(); }
    c.fillStyle = '#7dd3fc'; c.fillRect(0, 104, W, 8);
    for (const o of this.fish) { c.save(); c.translate(o.x, o.y); if (o.dir > 0) c.scale(-1, 1); emo(c, o.f.e, 0, 0, o.f.v >= 5 ? 48 : 32); c.restore(); }
    for (const b of this.bs) {
      c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(b.x, 60); c.lineTo(b.x, b.y); c.stroke();
      blob(c, b.x, 60, 18, b.p.color, { noShadow: true, name: b.p.name, bot: b.p.bot, ly: 1 });
      c.strokeStyle = b.p.color; c.lineWidth = 4; c.beginPath(); c.arc(b.x, b.y, 12, 0, Math.PI); c.stroke(); circle(c, b.x, b.y - 4, 5, b.cd > 0 ? '#94a3b8' : '#fff');
    }
    hudTime(c, this.D - this.t, 480, 31); scoreChips(c, this.ps, (p) => this.sc[p.pid]);
  },
};

// ============ سباق الجليد ============
const Skate = {
  id: 'skate', controls: 'stick', label: TR('دفشة ⚡'),
  desc: TR('سباق تزلج على الجليد! مرّ على الأعلام بالترتيب (1، 2، 3…) ولف 3 لفات. الجليد بيزحلق، فخفف قبل اللفّات!'),
  hint: TR('روح عالعلم اللي عليه رقمك، ولف 3 لفات'),
  init(ps) {
    this.t = 0; this.ps = ps; this.LAPS = 3; this.N = 8; this.endAt = null; this.fin = 0;
    this.cps = []; for (let i = 0; i < this.N; i++) { const a = (i / this.N) * TAU - Math.PI / 2; this.cps.push({ x: 480 + Math.cos(a) * 340, y: 300 + Math.sin(a) * 170 }); }
    this.bs = ps.map((p, i) => { const b = mkBody(p, 480 - 60 + (i % 4) * 34, 130 + ((i / 4) | 0) * 34 - 20, 16); b.cp = 1; b.done = 0; b.fx = 1; b.fy = 0; return b; });
    this.A = { x: 30, y: 66, w: 900, h: 456 };
  },
  update(dt) {
    this.t += dt;
    stepBodies(this, dt, { acc: 620, fr: 0.45, dash: 380, A: this.A, wallK: 0.5 });
    for (const b of this.bs) {
      if (b.done) continue; const cp = this.cps[b.cp % this.N];
      if (Math.hypot(cp.x - b.x, cp.y - b.y) < 46) { b.cp++; sfx('tick'); if (b.cp >= this.N * this.LAPS + 1) { b.done = this.t; this.fin++; sfx('ding'); burst(b.x, b.y, COLORS, 20, 250, 0.7, 6); setUI(b.p, { layout: 'info', title: '🏁', text: TR('المركز ') + ORD[this.fin - 1], big: true, mood: this.fin === 1 ? 'good' : null }); } }
    }
    if (this.bs.every((b) => b.done || !b.p.online) || this.t > 100) if (endSoon(this, 1)) { this.over = true; this.ranking = rankBy(this.ps, (p) => { const b = bodyOf(this, p); return b.done ? 1e6 - b.done : b.cp * 1000 - Math.hypot(this.cps[b.cp % this.N].x - b.x, this.cps[b.cp % this.N].y - b.y); }); }
  },
  bot(p) { const b = bodyOf(this, p); if (!b || b.done) return; const cp = this.cps[b.cp % this.N], nx = this.cps[(b.cp + 1) % this.N]; const tx = cp.x + (nx.x - cp.x) * 0.15, ty = cp.y + (nx.y - cp.y) * 0.15; const sp = Math.hypot(b.vx, b.vy), d = Math.hypot(tx - b.x, ty - b.y); steer(p, tx - b.vx * 0.35, ty - b.vy * 0.35, b.x, b.y, 0.08); if (sp > 280 && d < 140) { p.in.x *= 0.3; p.in.y *= 0.3; } p.in.a = d > 220 && b.cd <= 0 && Math.random() < 0.02 ? 1 : 0; },
  draw(c) {
    drawLayer(c, 'skate-bg', (b) => { b.fillStyle = '#bae6fd'; b.fillRect(0, 0, W, H); texFill(b, 't_snow', 0, 0, W, H, 0, 56, -0.45); for (const [x, y] of [[60, 120], [900, 110], [80, 470], [890, 480], [480, 40]]) sprB(b, 'treePineSnow', x, y + 40, 80); });
    drawLayer(c, 'skate-rink', (b) => { flNoINK(() => { const R = llRng(4);
      b.fillStyle = 'rgba(0,0,0,.18)'; b.beginPath(); b.ellipse(480, 310, 446, 244, 0, 0, TAU); b.fill();
      b.fillStyle = '#c9504f'; b.beginPath(); b.ellipse(480, 302, 444, 242, 0, 0, TAU); b.fill(); b.fillStyle = '#f3f4f6'; b.beginPath(); b.ellipse(480, 300, 436, 236, 0, 0, TAU); b.fill();
      const g = b.createRadialGradient(400, 220, 40, 480, 300, 440); g.addColorStop(0, '#f4fbff'); g.addColorStop(1, '#cfe9fb'); b.fillStyle = g; b.beginPath(); b.ellipse(480, 300, 428, 228, 0, 0, TAU); b.fill();
      b.save(); b.beginPath(); b.ellipse(480, 300, 428, 228, 0, 0, TAU); b.clip(); b.strokeStyle = 'rgba(120,170,210,.35)'; b.lineWidth = 1.2; for (let i = 0; i < 60; i++) { const a = R() * TAU, rx = 280 + R() * 140, ry = rx * 0.53; b.beginPath(); b.ellipse(480, 300, rx, ry, 0, a, a + 0.4 + R() * 0.8); b.stroke(); }
      for (let i = 0; i < 6; i++) { b.fillStyle = 'rgba(255,255,255,.35)'; b.beginPath(); b.ellipse(300 + R() * 360, 160 + R() * 280, 60 + R() * 60, 6, -0.3, 0, TAU); b.fill(); } b.restore();
      const wg = b.createRadialGradient(480, 300, 20, 480, 300, 250); wg.addColorStop(0, '#9bd8fb'); wg.addColorStop(1, '#5fb6ea'); b.fillStyle = '#e9f6ff'; b.beginPath(); b.ellipse(480, 300, 262, 96, 0, 0, TAU); b.fill(); b.fillStyle = wg; b.beginPath(); b.ellipse(480, 300, 250, 85, 0, 0, TAU); b.fill();
      b.fillStyle = 'rgba(255,255,255,.4)'; b.beginPath(); b.ellipse(420, 270, 120, 14, -0.1, 0, TAU); b.fill(); }); });
    c.strokeStyle = 'rgba(14,116,144,.25)'; c.lineWidth = 2; c.setLineDash([10, 12]); c.beginPath(); c.ellipse(480, 300, 340, 170, 0, 0, TAU); c.stroke(); c.setLineDash([]);
    this.cps.forEach((cp, i) => { c.strokeStyle = '#334155'; c.lineWidth = 3; c.beginPath(); c.moveTo(cp.x, cp.y + 14); c.lineTo(cp.x, cp.y - 30); c.stroke(); c.fillStyle = i === 0 ? '#22c55e' : '#ef4444'; c.beginPath(); c.moveTo(cp.x, cp.y - 30); c.lineTo(cp.x + 26, cp.y - 22); c.lineTo(cp.x, cp.y - 14); c.fill(); txt(c, i === 0 ? '🏁' : i, cp.x + 10, cp.y - 22, 11, '#fff', 'center', null); });
    drawBodies(c, this.bs, { opt: () => ({ pose: 'skate', mood: null, lift: 3, front: (q, P) => amSkates(q, P) }), over: (b) => { if (!b.done) { const cp = this.cps[b.cp % this.N]; c.strokeStyle = b.p.color; c.globalAlpha = 0.35; c.lineWidth = 2; c.beginPath(); c.moveTo(b.x, b.y); c.lineTo(cp.x, cp.y); c.stroke(); c.globalAlpha = 1; } } });
    this.bs.forEach((b, i) => { const lap = Math.min(this.LAPS, Math.floor((b.cp - 1) / this.N) + 1); const x = 70 + i * 110; blob(c, x - 22, 31, 10, b.p.color, { noShadow: true }); txt(c, b.done ? '🏁' : lap + '/' + this.LAPS, x + 8, 31, 16, '#1e293b', 'center', null); });
  },
};

// ============ لمّ الفواكه ============
const FRUITS = ['🍎', '🍌', '🍇', '🍓', '🍊', '🍉', '🍒'];
const Basket = {
  id: 'basket', controls: 'lr',
  desc: TR('الفواكه عم تنزل من الشجرة! شيل السلة فوق راسك، وتحرّك يمين ويسار لتلمّها. النجمة الذهبية بـ3 نقاط، والحجر بيوجّع وبينقّص. 40 ثانية.'),
  hint: TR('استعمل ◀ ▶ لتلم الفواكه بسلتك'),
  init(ps) { this.t = 0; this.D = 60; this.G = 488; this.CY = this.G - 86; this.ps = ps; this.sc = {}; ps.forEach((p) => (this.sc[p.pid] = 0)); this.it = []; this.sp = 0; this.bs = ps.map((p, i) => ({ p, x: ps.length > 1 ? 110 + (i * 740) / (ps.length - 1) : 480, vx: 0, stun: 0 })); },
  update(dt) {
    this.t += dt; this.sp -= dt;
    if (this.sp <= 0) { this.sp = Math.max(0.12, 0.45 - this.t * 0.006) * rand(0.6, 1.3); const r = Math.random(); this.it.push({ x: rand(30, 930), y: 70, vy: rand(150, 230) + this.t * 3, type: r < 0.1 ? 1 : r < 0.25 ? 2 : 0, e: pick(FRUITS), rot: rand(-1, 1) }); }
    for (const b of this.bs) { b.stun -= dt; const tv = b.stun > 0 ? 0 : (b.p.in.x || 0) * 460; b.vx = lerp(b.vx, tv, Math.min(1, dt * 14)); b.x = clamp(b.x + b.vx * dt, 35, 925); }
    for (let i = this.it.length - 1; i >= 0; i--) {
      const o = this.it[i]; o.y += o.vy * dt;
      if (o.y > this.CY - 14 && o.y < this.CY + 14) {
        let b = null; for (const q of this.bs) if (Math.abs(q.x - o.x) < 40 && (!b || Math.abs(q.x - o.x) < Math.abs(b.x - o.x))) b = q;
        if (b) { this.it.splice(i, 1); if (o.type === 2) { this.sc[b.p.pid] = Math.max(0, this.sc[b.p.pid] - 2); b.stun = 0.7; sfx('hit'); vibe(b.p, 200); shake(4); } else { this.sc[b.p.pid] += o.type === 1 ? 3 : 1; sfx(o.type === 1 ? 'right' : 'coin'); burst(o.x, o.y, o.type === 1 ? '#ffd23f' : '#86efac', 8, 150, 0.4, 4); } continue; }
      }
      if (o.y > H + 20) this.it.splice(i, 1);
    }
    if (this.t >= this.D) { this.over = true; this.ranking = rankBy(this.ps, (p) => this.sc[p.pid]); }
  },
  bot(p) {
    const b = this.bs.find((q) => q.p === p); if (!b) return; let best = null, bv = -1e9;
    for (const o of this.it) { const tt = (this.CY - o.y) / o.vy; if (tt < 0 || o.type === 2) continue; const need = Math.abs(o.x - b.x) / 460; if (need > tt) continue; const rival = this.bs.some((q) => q !== b && Math.abs(q.x - o.x) < Math.abs(b.x - o.x)); const v = (o.type === 1 ? 30 : 10) - Math.abs(o.x - b.x) / 25 - tt * 4 - (rival ? 12 : 0); if (v > bv) { bv = v; best = o; } }
    const rock = this.it.find((o) => o.type === 2 && Math.abs(o.x - b.x) < 45 && o.y > this.CY - 140);
    let tx = best ? best.x : b.x; if (rock) tx = b.x + (b.x > rock.x ? 90 : -90);
    p.in.x = Math.abs(tx - b.x) < 12 ? 0 : tx > b.x ? 1 : -1;
  },
  draw(c) {
    const G = this.G; drawLayer(c, 'basket-bg', (b) => { b.fillStyle = '#7dd3fc'; b.fillRect(0, 0, W, H); if (scene(b, 'forest', 220, null, G + 4) === 'll') return; for (let x = -24; x < W + 48; x += 48) spr(b, 'grassTop', x, G + 11, 48, 48); texFill(b, 'pf_dirt', 0, G + 34, W, H, 0, 48); for (let i = 0; i < 14; i++) circle(b, i * 75 + 20, 30, 46, i % 2 ? '#166534' : '#15803d'); for (let i = 0; i < 14; i++) circle(b, i * 75 + 50, 10, 40, '#15803d'); });
    for (const o of this.it) { if (o.type === 2) { circle(c, o.x, o.y, 15, '#57534e'); circle(c, o.x - 4, o.y - 5, 5, '#78716c'); } else emo(c, o.type === 1 ? '⭐' : o.e, o.x, o.y, o.type === 1 ? 34 : 30); }
    for (const b of this.bs) {
      const wob = Math.sin(this.t * 14 + b.x * 0.05) * Math.min(1, Math.abs(b.vx) / 300) * 3, Y = this.CY - 12 + wob;
      c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(b.x, this.G - 2, 26, 7, 0, 0, TAU); c.fill();
      // الشخصية رافعة إيديها وماسكة السلة فوق راسها
      blob(c, b.x, this.G - 30, 19, b.p.color, { noShadow: true, lx: clamp(b.vx / 460, -1, 1), walk: Math.abs(b.vx) / 300, stun: b.stun > 0, bot: b.p.bot, pose: b.stun > 0 ? null : 'hold' });
      c.fillStyle = '#c98a3c'; c.beginPath(); c.moveTo(b.x - 40, Y); c.lineTo(b.x + 40, Y); c.lineTo(b.x + 30, Y + 30); c.lineTo(b.x - 30, Y + 30); c.closePath(); c.fill();
      c.strokeStyle = '#7a4a1c'; c.lineWidth = 2; for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(b.x + k * 14, Y + 2); c.lineTo(b.x + k * 10.5, Y + 29); c.stroke(); }
      for (let k = 0; k < 2; k++) { c.beginPath(); c.moveTo(b.x - 37 + k * 3, Y + 10 + k * 10); c.lineTo(b.x + 37 - k * 3, Y + 10 + k * 10); c.stroke(); }
      rrect(c, b.x - 44, Y - 5, 88, 10, 5); c.fillStyle = '#e0a458'; c.fill();
      circle(c, b.x - 32, Y + 20, 6, b.p.color); circle(c, b.x + 32, Y + 20, 6, b.p.color);
      const ov = this.bs.some((q) => q !== b && Math.abs(q.x - b.x) < 70 && this.bs.indexOf(q) < this.bs.indexOf(b));
      txt(c, b.p.name + ' ' + this.sc[b.p.pid], b.x, this.G + (ov ? 40 : 22), 13, '#fff');
    }
    hudTime(c, this.D - this.t, 480, 31);
  },
};
