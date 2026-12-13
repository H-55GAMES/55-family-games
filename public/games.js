// لمّة - الميني جيمز
// كل لعبة كائن فيه: init(ps) / update(dt) / draw(ctx) / input(p,d) / over / ranking
'use strict';

function rankBy(ps, val) { // القيمة الأعلى = مركز أفضل، والتعادل بياخد نفس المركز
  const s = ps.map((p) => ({ p, v: val(p) })).sort((a, b) => b.v - a.v);
  let r = 0, prev = null;
  return s.map((o, i) => { if (o.v !== prev) { r = i + 1; prev = o.v; } return { pid: o.p.pid, rank: r }; });
}
function endSoon(g, delay = 1.3) { if (g.endAt == null) g.endAt = g.t; if (g.t - g.endAt >= delay) return true; return false; }

// أجسام بتتحرك بعصا التحكم
function mkBody(p, x, y, r = 22) { return { p, x, y, vx: 0, vy: 0, r, fx: 0, fy: 1, alive: true, cd: 0, dash: 0, lastA: 0, m: 1, stun: 0, fall: 0 }; }
function moveBody(b, dt, acc, fr) {
  let ix = b.p.in.x || 0, iy = b.p.in.y || 0; if (b.stun > 0) { ix = 0; iy = 0; }
  b.vx += ix * acc * dt; b.vy += iy * acc * dt;
  const f = Math.pow(fr, dt); b.vx *= f; b.vy *= f;
  b.x += b.vx * dt; b.y += b.vy * dt;
  const l = Math.hypot(ix, iy); if (l > 0.2) { b.fx = ix / l; b.fy = iy / l; }
}
function tryDash(b, power) {
  const a = b.p.in.a; let did = false;
  if (a && !b.lastA && b.cd <= 0 && b.stun <= 0) {
    b.vx += b.fx * power; b.vy += b.fy * power; b.cd = 1.1; b.dash = 0.28; did = true;
    sfx('dash'); burst(b.x, b.y, b.p.color, 8, 160, 0.35, 5); puff(b.x, b.y + b.r * 0.7, b.r * 1.6, 0.5);
  }
  b.lastA = a; return did;
}
function collide(a, b) {
  const dx = b.x - a.x, dy = b.y - a.y; const d = Math.hypot(dx, dy) || 0.01; const min = a.r + b.r;
  if (d >= min) return 0;
  const nx = dx / d, ny = dy / d, ma = a.m, mb = b.m, ov = min - d;
  a.x -= nx * ov * (mb / (ma + mb)); a.y -= ny * ov * (mb / (ma + mb));
  b.x += nx * ov * (ma / (ma + mb)); b.y += ny * ov * (ma / (ma + mb));
  const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
  if (rv < -330 && typeof hitFx === 'function') { const now = performance.now(); if (!(a._imp > now - 250) && !(b._imp > now - 250)) { a._imp = b._imp = now; hitFx(a.x + nx * a.r, a.y + ny * a.r, Math.min(70, 26 + -rv * 0.05)); } }
  if (rv < 0) {
    const j = (-(1 + 0.8) * rv) / (1 / ma + 1 / mb);
    a.vx -= (j * nx) / ma; a.vy -= (j * ny) / ma; b.vx += (j * nx) / mb; b.vy += (j * ny) / mb;
  }
  return -rv;
}
function knockedOut(p, title) { vibe(p, [200, 80, 200]); setUI(p, { layout: 'info', title, text: TR('استنى نهاية الجولة وشجّع الباقيين 📣'), mood: 'bad', avatar: true }); }
function aliveText(n) { return n === 1 ? TR('باقي لاعب واحد!') : L3('باقي ' + n + ' لاعبين', n + ' players left', n + ' oyuncu kaldı'); }

// ============ 1) حلبة الدفع ============
const Sumo = {
  id: 'sumo', title: TR('حلبة الدفع'), color: '#b8456b', controls: 'stick', label: TR('دفعة 💥'),
  desc: TR('ادفعوا بعض برّا الحلبة! الحلبة عم تصغر مع الوقت، وآخر واحد بيضل فوقها هو الفائز.'),
  hint: TR('حرّك بالعصا، واضغط "دفعة" لتندفع وتضرب غيرك برّا'),
  init(ps) {
    this.cx = 480; this.cy = 295; this.R0 = 225; this.R = this.R0; this.t = 0; this.n = ps.length; this.endAt = null; this.elimT = {};
    this.bs = ps.map((p, i) => { const a = (i / ps.length) * TAU - Math.PI / 2; const b = mkBody(p, this.cx + Math.cos(a) * 140, this.cy + Math.sin(a) * 140, 24); b.fx = -Math.cos(a); b.fy = -Math.sin(a); return b; });
  },
  update(dt) {
    this.t += dt; this.R = Math.max(85, this.R0 - Math.max(0, this.t - 6) * 4.2);
    for (const b of this.bs) {
      if (!b.alive) { b.fall += dt; continue; }
      b.cd -= dt; b.dash -= dt; tryDash(b, 560); b.m = b.dash > 0 ? 3.5 : 1; moveBody(b, dt, 950, 0.07);
    }
    const al = this.bs.filter((b) => b.alive);
    for (let i = 0; i < al.length; i++) for (let j = i + 1; j < al.length; j++) {
      const h = collide(al[i], al[j]);
      if (h > 140) { sfx('hit'); shake(Math.min(10, h / 60)); burst((al[i].x + al[j].x) / 2, (al[i].y + al[j].y) / 2, '#fff', 6, 180, 0.3, 4); }
    }
    for (const b of al) {
      if (Math.hypot(b.x - this.cx, b.y - this.cy) > this.R + b.r * 0.25) {
        b.alive = false; this.elimT[b.p.pid] = this.t; sfx('fall'); burst(b.x, b.y, b.p.color, 18, 250, 0.7, 6); flyAway(b.x, b.y, b.r, b.p.color); b.fall = 99;
        knockedOut(b.p, TR('وقعت! 😵'));
      }
    }
    const left = this.bs.filter((b) => b.alive).length;
    if ((this.n > 1 ? left <= 1 : left === 0 || this.t > 40) || this.t > 80) {
      if (endSoon(this)) {
        this.over = true;
        this.ranking = rankBy(this.bs.map((b) => b.p), (p) => { const b = this.bs.find((q) => q.p === p); return b.alive ? 1e6 - Math.hypot(b.x - this.cx, b.y - this.cy) : this.elimT[p.pid]; });
      }
    }
  },
  draw(c) {
    const { cx, cy, R } = this;
    if (USE_LL && LLP.img) {
      // ستايل LayerLab: حلبة رملية مرفوعة وسط بحيرة، وحواليها غابة
      const R0 = this.R0;
      drawLayer(c, 'sumo-ll', (b) => {
        llGround(b, 'forest', 11);
        b.fillStyle = '#4fa7d6'; b.beginPath(); b.arc(cx, cy + 10, R0 + 46, 0, TAU); b.fill();
        b.lineWidth = 5; b.strokeStyle = '#2f6f8f'; b.stroke();
        b.strokeStyle = 'rgba(255,255,255,.35)'; b.lineWidth = 3; for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU, rr = R0 + 24; b.beginPath(); b.arc(cx + Math.cos(a) * rr, cy + 10 + Math.sin(a) * rr, 9, Math.PI * 1.1, Math.PI * 1.9); b.stroke(); }
        llBorder(b, 'forest', (x, y) => Math.hypot(x - cx, y - cy - 10) < R0 + 64 || y < 52, 5);
      });
      c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(cx, cy + 26, R + 6, R + 2, 0, 0, TAU); c.fill();
      c.lineWidth = 5; c.strokeStyle = '#4a3423';
      c.fillStyle = '#a77b4d'; c.beginPath(); c.arc(cx, cy + 16, R, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = '#ecd59a'; c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.fill();
      c.lineWidth = 3; c.strokeStyle = 'rgba(160,120,70,.35)'; c.beginPath(); c.arc(cx, cy, R * 0.62, 0, TAU); c.stroke(); c.beginPath(); c.arc(cx, cy, R * 0.2, 0, TAU); c.stroke();
      c.lineWidth = 6; c.strokeStyle = this.t > 6 && R > 85 && ((this.t * 4) | 0) % 2 ? '#ffb020' : '#4a3423'; c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.stroke();
    } else {
    drawLayer(c, 'sumo-bg', (b) => { b.fillStyle = '#7c2d12'; b.fillRect(0, 0, W, H); texFill(b, 't_lava', 0, 0, W, H, 0, 64, 0.15); });
    const lv = c.createRadialGradient(cx, cy, R, cx, cy, R + 260); lv.addColorStop(0, 'rgba(255,170,60,.65)'); lv.addColorStop(0.35, 'rgba(194,65,12,.25)'); lv.addColorStop(1, 'rgba(40,5,5,.55)');
    c.fillStyle = lv; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 6; i++) { const a = this.t * 0.4 + i, rr = R + 40 + ((this.t * 30 + i * 37) % 120); circle(c, cx + Math.cos(a * 1.7) * rr, cy + Math.sin(a * 1.3) * rr * 0.7, 6 + (i % 3) * 3, 'rgba(255,220,120,.35)'); }
    circle(c, cx, cy, R + 14, 'rgba(0,0,0,.35)');
    const g = c.createRadialGradient(cx, cy - R * 0.3, R * 0.1, cx, cy, R); g.addColorStop(0, '#7656d0'); g.addColorStop(1, '#3b2683');
    circle(c, cx, cy, R, g);
    if (sprOK) { c.save(); c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.clip(); drawLayerRect(c, 'sumo-ring', (b) => texFill(b, 't_stone', 0, 0, W, H, 0, 60), cx - R, cy - R, R * 2, R * 2); c.globalAlpha = 0.45; c.fillStyle = g; c.fillRect(cx - R, cy - R, R * 2, R * 2); c.globalAlpha = 1; edgeShade(c, cx - R, cy - R, R * 2, R * 2, R, 0.3); c.restore(); }
    c.lineWidth = 8; c.strokeStyle = this.t > 6 && R > 85 && ((this.t * 4) | 0) % 2 ? '#ffd23f' : '#ff4d6d';
    c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.stroke();
    c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,.12)';
    c.beginPath(); c.arc(cx, cy, R * 0.55, 0, TAU); c.stroke(); c.beginPath(); c.arc(cx, cy, R * 0.15, 0, TAU); c.stroke();
    }
    const list = [...this.bs].sort((a, b) => a.y - b.y);
    for (const b of list) {
      if (!b.alive) { const s = Math.max(0, 1 - b.fall * 1.4); if (s > 0) blob(c, b.x, b.y + b.fall * 50, b.r * s, b.p.color, { dead: true, alpha: s, noShadow: true }); continue; }
      if (b.cd > 0) { c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 4; c.beginPath(); c.arc(b.x, b.y, b.r + 7, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - b.cd / 1.1)); c.stroke(); }
      if (b.dash > 0) { c.globalAlpha = 0.35; circle(c, b.x - b.vx * 0.05, b.y - b.vy * 0.05, b.r * 0.9, b.p.color); c.globalAlpha = 1; }
      blob(c, b.x, b.y, b.r, b.p.color, { lx: clamp(b.vx / 300, -1, 1), name: b.p.name, walk: Math.hypot(b.vx, b.vy) / 200, dir: Math.atan2(b.fy || 0, b.fx || 0.0001), mood: b.dash > 0 ? 'angry' : Math.hypot(b.x - cx, b.y - cy) > R - 30 ? 'scared' : null });
    }
    txt(hudC(c), TR('ادفعهم برّا الحلبة!'), 480, 28, 22, '#fff');
    txt(hudC(c), aliveText(this.bs.filter((b) => b.alive).length), 90, 28, 17, '#ffd23f');
  },
};

// ============ 2) مطر النيازك ============
const Meteors = {
  id: 'meteor', title: TR('مطر النيازك'), color: '#ff8c42', controls: 'lr',
  desc: TR('النيازك عم تنزل من السما! تحرّك يمين ويسار وتجنّبها. آخر واحد بيضل عايش بيربح.'),
  hint: TR('استعمل الزرّين ◀ ▶ لتتحرك وتهرب من النيازك'),
  init(ps) {
    this.t = 0; this.G = 478; this.ms = []; this.spawn = 1; this.wave = 10; this.n = ps.length; this.endAt = null;
    this.bs = ps.map((p, i) => ({ p, x: ps.length > 1 ? 110 + (i * 740) / (ps.length - 1) : 480, vx: 0, alive: true, r: 22, elim: 0 }));
    this.sky = []; for (let i = 0; i < 60; i++) this.sky.push([rand(0, W), rand(0, this.G - 40), rand(1, 2.5)]);
  },
  add(x, y = -30, vy, r) { this.ms.push({ x, y, vx: rand(-25, 25), vy: vy || rand(250, 370) + this.t * 7, r: r || rand(14, 24) }); },
  kill(b) {
    b.alive = false; b.elim = this.t; sfx('boom'); shake(8); flyAway(b.x, this.G - b.r, b.r, b.p.color);
    burst(b.x, this.G - b.r, [b.p.color, '#ffb35c', '#fff'], 24, 320, 0.8, 6); knockedOut(b.p, TR('انضربت! 💥'));
  },
  update(dt) {
    this.t += dt;
    for (const b of this.bs) { if (!b.alive) continue; b.vx = lerp(b.vx, (b.p.in.x || 0) * 410, Math.min(1, dt * 14)); b.x = clamp(b.x + b.vx * dt, 25, 935); }
    this.spawn -= dt;
    if (this.spawn <= 0) {
      this.spawn = Math.max(0.15, 0.85 - this.t * 0.018) * rand(0.7, 1.2);
      const al = this.bs.filter((b) => b.alive);
      this.add(al.length && Math.random() < 0.35 ? pick(al).x + rand(-40, 40) : rand(20, 940));
    }
    this.wave -= dt;
    if (this.wave <= 0) { this.wave = 11; const gap = randi(0, 10); for (let k = 0; k < 12; k++) if (k !== gap && k !== gap + 1) this.add(40 + k * 80, -40, 220 + this.t * 3, 21); sfx('whoosh'); }
    for (let i = this.ms.length - 1; i >= 0; i--) {
      const m = this.ms[i]; m.x += m.vx * dt; m.y += m.vy * dt;
      for (const b of this.bs) if (b.alive && Math.hypot(m.x - b.x, m.y - (this.G - b.r)) < m.r + b.r * 0.78) this.kill(b);
      if (m.y >= this.G - m.r * 0.3) { burst(m.x, this.G, ['#ffb35c', '#ff6b3d'], 8, 190, 0.4, 5); shake(2); this.ms.splice(i, 1); }
    }
    const left = this.bs.filter((b) => b.alive).length;
    if ((this.n > 1 ? left <= 1 : left === 0 || this.t > 45) || this.t > 85) {
      if (endSoon(this)) { this.over = true; this.ranking = rankBy(this.bs.map((b) => b.p), (p) => { const b = this.bs.find((q) => q.p === p); return b.alive ? 1e6 : b.elim; }); }
    }
  },
  draw(c) {
    const G = this.G; let dl = false;
    drawLayer(c, 'meteor-bg', (b) => { const sc = scene(b, 'desert', 300, 'rgba(70,20,90,.5)', G + 10); if (sc === 'll') dl = true; else if (sc) { for (let x = -24; x < W + 48; x += 48) spr(b, 'sandTop', x, G + 24, 48, 48); texFill(b, 't_sand', 0, G + 46, W, H - G, 0, 48, 0.1); dl = true; } else { b.fillStyle = '#2a1648'; b.fillRect(0, 0, W, H); b.fillStyle = '#3a1f5c'; b.fillRect(0, G, W, H - G); } });
    c.fillStyle = 'rgba(255,255,255,.5)'; for (const s of this.sky) c.fillRect(s[0], s[1] * 0.6, s[2], s[2]);
    for (const m of this.ms) {
      const k = clamp(1 - (this.G - m.y) / 520, 0, 1);
      c.fillStyle = `rgba(255,90,40,${0.12 + k * 0.5})`; c.beginPath(); c.ellipse(m.x, this.G + 5, m.r * (0.5 + k), 5, 0, 0, TAU); c.fill();
    }
    for (const b of this.bs) {
      if (b.alive) blob(c, b.x, this.G - b.r, b.r, b.p.color, { lx: clamp(b.vx / 410, -1, 1), walk: Math.abs(b.vx) / 250, name: b.p.name });
      else blob(c, b.x, this.G - 8, b.r, b.p.color, { dead: true, sy: 0.45, alpha: 0.5, noShadow: true });
    }
    for (const m of this.ms) {
      for (let k = 3; k >= 1; k--) circle(c, m.x - m.vx * 0.03 * k, m.y - m.vy * 0.03 * k, m.r * (1 - k * 0.2), `rgba(255,${120 + k * 30},60,${0.42 - k * 0.1})`);
      circle(c, m.x, m.y, m.r * 1.45, 'rgba(255,120,40,.18)');
      circle(c, m.x, m.y, m.r, '#5a3a2a'); circle(c, m.x - m.r * 0.25, m.y - m.r * 0.25, m.r * 0.55, '#7d5139');
    }
    txt(hudC(c), TR('تجنّب النيازك!'), 480, 28, 22, '#fff');
    txt(hudC(c), aliveText(this.bs.filter((b) => b.alive).length), 90, 28, 17, '#ffd23f');
    txt(c, Math.floor(this.t) + TR(' ث'), 480, 58, 16, 'rgba(255,255,255,.6)', 'center', null);
  },
};

// ============ 3) صيد النجوم ============
const Stars = {
  id: 'stars', title: TR('صيد النجوم'), color: '#d49a00', controls: 'stick', label: TR('اندفاع ⚡'),
  desc: TR('لمّوا أكبر عدد من النجوم خلال 45 ثانية! إذا انفجرت قنبلة جنبك أو حدا اندفع عليك، بتوقع منك نجوم.'),
  hint: TR('حرّك بالعصا لتلم النجوم، والزر للاندفاع وخطف النجوم من غيرك'),
  init(ps) {
    this.t = 0; this.D = 70; this.A = { x: 30, y: 66, w: 900, h: 452 }; this.endAt = null;
    this.bs = ps.map((p, i) => { const a = (i / ps.length) * TAU; return mkBody(p, 480 + Math.cos(a) * 130, 292 + Math.sin(a) * 110, 22); });
    this.score = {}; ps.forEach((p) => (this.score[p.pid] = 0));
    this.st = []; this.bombs = []; this.booms = []; this.bt = 5; this.target = 4 + ps.length;
    this.obs = [[250, 200, 34], [710, 200, 30], [300, 420, 28], [680, 420, 36]].map(([x, y, r]) => ({ t: 'c', x, y, r, bump: true, hit: 0, col: pick(['#f472b6', '#60a5fa', '#a78bfa', '#f59e0b']) }));
    for (let k = 0; k < this.target; k++) this.addStar();
  },
  addStar(x, y, vx = 0, vy = 0) {
    const A = this.A; if (this.st.length > 45) return;
    if (x == null) { x = rand(A.x + 30, A.x + A.w - 30); y = rand(A.y + 30, A.y + A.h - 30); }
    this.st.push({ x, y, vx, vy, ph: rand(0, 6), born: this.t });
  },
  drop(b, n) {
    n = Math.min(n, this.score[b.p.pid]); if (n <= 0) return;
    this.score[b.p.pid] -= n;
    for (let k = 0; k < n; k++) { const a = rand(0, TAU); this.addStar(b.x, b.y, Math.cos(a) * 280, Math.sin(a) * 280); }
  },
  update(dt) {
    this.t += dt; const A = this.A;
    for (const b of this.bs) {
      b.cd -= dt; b.dash -= dt; b.stun -= dt; tryDash(b, 500); b.m = b.dash > 0 ? 3 : 1; moveBody(b, dt, 900, 0.06);
      if (b.x < A.x + b.r) { b.x = A.x + b.r; b.vx = Math.abs(b.vx) * 0.6; } if (b.x > A.x + A.w - b.r) { b.x = A.x + A.w - b.r; b.vx = -Math.abs(b.vx) * 0.6; }
      if (b.y < A.y + b.r) { b.y = A.y + b.r; b.vy = Math.abs(b.vy) * 0.6; } if (b.y > A.y + A.h - b.r) { b.y = A.y + A.h - b.r; b.vy = -Math.abs(b.vy) * 0.6; }
      obsCollide(b, this.obs);
    }
    for (const o of this.obs) o.hit = Math.max(0, o.hit - dt);
    for (let i = 0; i < this.bs.length; i++) for (let j = i + 1; j < this.bs.length; j++) {
      const a = this.bs[i], b = this.bs[j]; const h = collide(a, b);
      if (h > 150) {
        sfx('hit'); shake(4); burst((a.x + b.x) / 2, (a.y + b.y) / 2, '#fff', 6, 160, 0.3, 4);
        if (a.dash > 0 && b.dash <= 0 && b.stun <= 0) { this.drop(b, 1); b.stun = 0.4; vibe(b.p, 120); }
        else if (b.dash > 0 && a.dash <= 0 && a.stun <= 0) { this.drop(a, 1); a.stun = 0.4; vibe(a.p, 120); }
      }
    }
    for (let i = this.st.length - 1; i >= 0; i--) {
      const s = this.st[i]; s.x += s.vx * dt; s.y += s.vy * dt; const f = Math.pow(0.04, dt); s.vx *= f; s.vy *= f;
      s.x = clamp(s.x, A.x + 14, A.x + A.w - 14); s.y = clamp(s.y, A.y + 14, A.y + A.h - 14);
      if (this.t - s.born < 0.45) continue;
      for (const b of this.bs) {
        if (b.stun > 0) continue;
        if (Math.hypot(b.x - s.x, b.y - s.y) < b.r + 14) {
          this.score[b.p.pid]++; sfx('coin'); burst(s.x, s.y, '#ffd23f', 8, 150, 0.4, 4);
          this.st.splice(i, 1); break;
        }
      }
    }
    while (this.st.length < this.target) this.addStar();
    this.bt -= dt;
    if (this.bt <= 0) { this.bt = rand(2.5, 4.5) - Math.min(1.5, this.t / 30); this.bombs.push({ x: rand(A.x + 60, A.x + A.w - 60), y: rand(A.y + 60, A.y + A.h - 60), fuse: 2.6 }); }
    for (let i = this.bombs.length - 1; i >= 0; i--) {
      const o = this.bombs[i]; o.fuse -= dt;
      if (o.fuse <= 0) {
        this.bombs.splice(i, 1); this.booms.push({ x: o.x, y: o.y, t: 0 }); boomFx(o.x, o.y, 130); sfx('boom'); shake(9);
        burst(o.x, o.y, ['#ff8c42', '#ffd23f', '#fff'], 22, 330, 0.6, 6);
        for (const b of this.bs) {
          const dx = b.x - o.x, dy = b.y - o.y, d = Math.hypot(dx, dy) || 1;
          if (d < 115) { this.drop(b, 3); b.vx += (dx / d) * 650; b.vy += (dy / d) * 650; b.stun = 0.9; vibe(b.p, [250]); }
        }
      }
    }
    for (let i = this.booms.length - 1; i >= 0; i--) { this.booms[i].t += dt; if (this.booms[i].t > 0.4) this.booms.splice(i, 1); }
    if (this.t >= this.D) { this.t = this.D; this.over = true; this.ranking = rankBy(this.bs.map((b) => b.p), (p) => this.score[p.pid]); }
  },
  draw(c) {
    const A = this.A;
    // الفضاء كامل عالشاشة: سدم ملونة ونجوم بعيدة
    drawLayer(c, 'stars-space', (b) => { flNoINK(() => { const g = b.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#0a0e2a'); g.addColorStop(0.5, '#141038'); g.addColorStop(1, '#070a1f'); b.fillStyle = g; b.fillRect(0, 0, W, H);
      for (const [x, y, r, col] of [[180, 140, 260, 'rgba(140,80,255,.22)'], [760, 420, 300, 'rgba(40,160,255,.18)'], [620, 90, 200, 'rgba(255,80,160,.14)'], [120, 470, 220, 'rgba(60,220,200,.12)']]) { const n = b.createRadialGradient(x, y, 0, x, y, r); n.addColorStop(0, col); n.addColorStop(1, 'rgba(0,0,0,0)'); b.fillStyle = n; b.fillRect(x - r, y - r, r * 2, r * 2); }
      const R = llRng(77); for (let i = 0; i < 260; i++) { const z = R(); b.fillStyle = `rgba(255,255,255,${0.25 + z * 0.6})`; b.fillRect(R() * W, R() * H, 1 + z * 1.6, 1 + z * 1.6); }
      circle(b, 880, 470, 70, '#3b2f6b'); circle(b, 862, 456, 70, '#5a4a9e'); b.fillStyle = 'rgba(255,255,255,.08)'; for (let i = 0; i < 6; i++) circle(b, 840 + R() * 60, 430 + R() * 60, 6 + R() * 10, 'rgba(30,20,60,.5)'); }); });
    for (let i = 0; i < 70; i++) { const x = 40 + ((i * 263) % 880), y = 75 + ((i * 151) % 440), tw = 0.4 + 0.6 * Math.abs(Math.sin(this.t * 2 + i)); c.globalAlpha = tw; c.fillStyle = '#fff'; c.fillRect(x, y, 2, 2); } c.globalAlpha = 1;
    for (const o of this.obs) { const s2 = 1 + o.hit * 0.5; circle(c, o.x, o.y, o.r * s2 + 6, 'rgba(255,255,255,.08)'); circle(c, o.x, o.y, o.r * s2, o.col); circle(c, o.x - o.r * 0.3, o.y - o.r * 0.3, o.r * 0.35 * s2, 'rgba(255,255,255,.3)'); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 3; c.beginPath(); c.ellipse(o.x, o.y, o.r * 1.6 * s2, o.r * 0.45 * s2, -0.3, 0, TAU); c.stroke(); }
    for (const o of this.bombs) {
      if (o.fuse < 1.2 && ((o.fuse * 8) | 0) % 2) { c.setLineDash([10, 8]); c.lineWidth = 3; c.strokeStyle = 'rgba(255,77,109,.8)'; c.beginPath(); c.arc(o.x, o.y, 115, 0, TAU); c.stroke(); c.setLineDash([]); }
      drawBomb(c, o.x, o.y, 17, o.fuse < 1 && ((o.fuse * 10) | 0) % 2); continue;
      c.strokeStyle = '#c9a36b'; c.lineWidth = 3; c.beginPath(); c.moveTo(o.x + 8, o.y - 13); c.lineTo(o.x + 14, o.y - 22); c.stroke();
      circle(c, o.x + 14, o.y - 23, 3 + Math.random() * 3, '#ffd23f');
    }
    for (const s of this.st) {
      const sc = 1 + Math.sin(this.t * 5 + s.ph) * 0.12;
      starPath(c, s.x, s.y, 14 * sc, Math.sin(this.t * 2 + s.ph) * 0.3);
      c.fillStyle = '#ffd23f'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#c47f00'; c.stroke();
    }
    for (const o of this.booms) { const k = o.t / 0.4; c.globalAlpha = 1 - k; circle(c, o.x, o.y, 115 * ease(k), 'rgba(255,200,80,.5)'); c.globalAlpha = 1; }
    const list = [...this.bs].sort((a, b) => a.y - b.y);
    for (const b of list) {
      if (b.dash > 0) { c.globalAlpha = 0.35; circle(c, b.x - b.vx * 0.05, b.y - b.vy * 0.05, b.r * 0.9, b.p.color); c.globalAlpha = 1; }
      blob(c, b.x, b.y, b.r, b.p.color, { pose: 'float', noShadow: true, behind: (q, P) => amJet(q, P, this.t, Math.min(1, Math.hypot(b.vx, b.vy) / 200)), front: (q, P) => amBubble(q, P), lx: clamp(b.vx / 300, -1, 1), name: b.p.name + ' ' + this.score[b.p.pid], stun: b.stun > 0.3, walk: Math.hypot(b.vx, b.vy) / 200, mood: b.dash > 0 ? 'angry' : null });
    }
    const left = Math.max(0, Math.ceil(this.D - this.t));
    panel(hudC(c), 430, 8, 100, 46, 23, left <= 5 ? 'rgba(255,77,109,.9)' : 'rgba(0,0,0,.45)');
    txt(hudC(c), left, 480, 31, 28, '#fff', 'center', null);
    const top = [...this.bs].sort((a, b) => this.score[b.p.pid] - this.score[a.p.pid]).slice(0, 4);
    top.forEach((b, i) => { const x = 900 - i * 90; blob(c, x - 22, 31, 11, b.p.color, { noShadow: true }); txt(c, this.score[b.p.pid], x + 6, 31, 20, '#ffd23f', 'center'); });
  },
};

// ============ 4) سباق الأصابع ============
const Race = {
  id: 'race', title: TR('سباق الأصابع'), color: '#1f9e62', controls: 'lr', label: TR('يمين، يسار!'), counter: true,
  desc: TR('اركض بإصبعين: اضغط يمين، بعدين يسار، يمين، يسار… كل ضغطة صح بتقدّمك خطوة. إذا ضغطت نفس الزر مرتين ورا بعض، أو الزرّين سوا، بتوقع ثانية وبعدين بتكمّل. أول واحد بيوصل بيربح!'),
  hint: TR('يمين ← يسار ← يمين ← يسار… لا تضغط نفس الزر مرتين!'),
  init(ps) {
    this.t = 0; this.GOAL = 46; this.endAt = null; this.fin = 0;
    const top = 78, bot = 512; this.lh = Math.min(82, (bot - top) / ps.length); this.y0 = top + (bot - top - this.lh * ps.length) / 2;
    this.rs = ps.map((p, i) => ({ p, taps: 0, disp: 0, hop: 0, done: 0, place: 0, i, last: 0, down: 0, foot: 0 }));
    this.SX = 880; this.FX = 110;
  },
  step(r, side, both) {
    if (r.done || r.down > 0) return;
    if (both || side === r.last) { // غلطة: وقعة لثانية
      r.down = 1; r.last = 0; r.hop = 0; sfx('wrong'); vibe(r.p, [150, 60, 150]); const y = this.y0 + r.i * this.lh + this.lh / 2; puff(this.SX - r.disp * (this.SX - this.FX), y + 10, 30, 0.5); return;
    }
    r.last = side; r.taps++; r.hop = 1; r.foot = side; sfx('tap');
    if (r.taps >= this.GOAL) {
      r.done = this.t; r.place = ++this.fin; sfx('ding');
      burst(this.FX, this.y0 + r.i * this.lh + this.lh / 2, COLORS, 18, 260, 0.8, 6); vibe(r.p, [80, 50, 80]);
      setUI(r.p, { layout: 'info', title: r.place === 1 ? TR('وصلت الأول! 🏁') : TR('وصلت! 🏁'), text: TR('المركز ') + ORD[r.place - 1], mood: r.place === 1 ? 'good' : null, avatar: true });
    }
  },
  input(p, d) {
    const r = this.rs.find((q) => q.p === p); if (!r) return;
    if (d.lrt === 'l' || d.lrt === 'r') this.step(r, d.lrt === 'l' ? -1 : 1, !!d.both);
    else if (d.tap) this.step(r, r.last === 1 ? -1 : 1, false);
  },
  update(dt) {
    this.t += dt;
    for (const r of this.rs) { r.disp = lerp(r.disp, Math.min(1, r.taps / this.GOAL), Math.min(1, dt * 10)); r.hop = Math.max(0, r.hop - dt * 6); r.down = Math.max(0, r.down - dt); }
    if (this.rs.every((r) => r.done || !r.p.online) || this.t > 40) {
      if (endSoon(this, 1.2)) { this.over = true; this.ranking = rankBy(this.rs.map((r) => r.p), (p) => { const r = this.rs.find((q) => q.p === p); return r.done ? 1e6 - r.done : r.taps; }); }
    }
  },
  draw(c) {
    const { lh, y0, SX, FX } = this;
    drawLayer(c, 'race-bg' + this.rs.length, (b) => { const n = this.rs.length, T0 = { x: 40, y: y0, w: 880, h: lh * n };
      llGround(b, 'forest', 41, 0, 0, W, H); llBorder(b, 'forest', (x, yy) => yy > y0 - 50 && yy < y0 + lh * n + 40, 17, 0.9);
      flFrame(b, T0, 10, 'stone', 10);
      flNoINK(() => { const R = llRng(5); flClip(b, T0, 10);
        b.fillStyle = '#d6553b'; b.fillRect(T0.x, T0.y, T0.w, T0.h); flSpeckle(b, T0, ['rgba(120,30,20,.35)', 'rgba(255,170,140,.3)'], 1600, R, 1.8);
        for (let i = 0; i < n; i++) { const g = b.createLinearGradient(0, y0 + i * lh, 0, y0 + (i + 1) * lh); g.addColorStop(0, 'rgba(255,255,255,.08)'); g.addColorStop(1, 'rgba(0,0,0,.08)'); b.fillStyle = g; b.fillRect(T0.x, y0 + i * lh, T0.w, lh);
          b.fillStyle = 'rgba(255,255,255,.85)'; b.fillRect(T0.x, y0 + i * lh - 1.5, T0.w, 3); b.font = 'bold ' + Math.min(26, lh * 0.5) + 'px sans-serif'; b.fillStyle = 'rgba(255,255,255,.35)'; b.textAlign = 'center'; b.textBaseline = 'middle'; b.fillText(String(i + 1), T0.x + T0.w - 70, y0 + i * lh + lh / 2); }
        b.restore(); flInnerShadow(b, T0, 10, 20, 0.3); });
    });
    this.rs.forEach((r, i) => {
      const y = y0 + i * lh;
      c.fillStyle = i % 2 ? 'rgba(0,0,0,.04)' : 'rgba(255,255,255,.06)'; c.fillRect(40, y, 880, lh);
      const sq = Math.max(6, Math.min(12, lh / 5));
      for (let yy = 0; yy * sq < lh; yy++) for (let xx = 0; xx < 2; xx++) { c.fillStyle = (xx + yy) % 2 ? '#fff' : '#222'; c.fillRect(FX - sq + xx * sq, y + yy * sq, sq, Math.min(sq, lh - yy * sq)); }
      c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(SX + 18, y + 4, 3, lh - 8);
      const rr = Math.min(22, lh * 0.32); const x = SX - r.disp * (SX - FX);
      if (r.down > 0) { blob(c, x, y + lh / 2 + rr * 0.3, rr, r.p.color, { lx: -1, stun: true, noShadow: lh < 50 }); const t = performance.now() / 200; for (let k = 0; k < 3; k++) { const a = t + k * 2.09; emo(c, '⭐', x + Math.cos(a) * rr, y + lh / 2 - rr * 1.2 + Math.sin(a) * rr * 0.3, rr * 0.5); } }
      else blob(c, x, y + lh / 2 + rr * 0.15 - Math.sin(r.hop * Math.PI) * rr * 0.5, rr, r.p.color, { lx: -1, ly: 0, sy: 1 + r.hop * 0.12, happy: !!r.done, walk: r.hop > 0 ? 1 : 0, noShadow: lh < 50 });
      if (!r.done && r.down <= 0) { const nx = r.last === 1 ? '◀' : '▶'; txt(c, nx, x - rr - 16, y + lh / 2, Math.min(18, lh * 0.32), 'rgba(255,255,255,.8)', 'center', null); }
      txt(c, r.p.name, x, y + lh / 2 - rr - 10, Math.min(15, lh * 0.28), '#fff');
      if (r.place) { circle(c, 70, y + lh / 2, Math.min(16, lh * 0.3), r.place === 1 ? '#ffd23f' : '#fff'); txt(c, r.place, 70, y + lh / 2 + 1, Math.min(18, lh * 0.33), '#2a1660', 'center', null); }
    });
    txt(hudC(c), TR('يمين، يسار، يمين، يسار! 👈👉'), 480, 36, 24, '#fff');
  },
};

// ============ 5) لا تستعجل! ============
const React = {
  id: 'react', title: TR('لا تستعجل!'), color: '#178c8f', controls: 'tap', label: TR('اضغط!'),
  desc: TR('استنوا لحد ما الدائرة تصير خضرا وتكتب "اضغط!" وبعدين اضغطوا بأسرع ما يمكن. اللي بيضغط بكّير بيخسر الجولة… وانتبهوا من الخدع 😈'),
  hint: TR('استنى اللون الأخضر، وبعدها اضغط بسرعة!'),
  init(ps) { this.ps = ps; this.N = 7; this.round = 0; this.wins = {}; this.times = {}; ps.forEach((p) => { this.wins[p.pid] = 0; this.times[p.pid] = []; }); this.newRound(); this.t = 0; },
  newRound() { this.ph = 'wait'; this.t = 0; this.dur = rand(1.8, 4.6); this.decoy = Math.random() < 0.5 ? rand(0.7, this.dur - 0.7) : -1; this.dsfx = false; this.press = {}; this.foul = {}; this.winner = null; },
  update(dt) {
    this.t += dt;
    if (this.ph === 'wait') {
      if (this.decoy > 0 && !this.dsfx && this.t > this.decoy) { this.dsfx = true; sfx('tick'); }
      if (this.t >= this.dur) { this.ph = 'go'; this.t = 0; sfx('go'); }
    } else if (this.ph === 'go') {
      const el = this.ps.filter((p) => p.online && !this.foul[p.pid]);
      if (this.t > 2.5 || el.every((p) => this.press[p.pid] != null)) {
        let best = null; for (const p of el) if (this.press[p.pid] != null && (!best || this.press[p.pid] < this.press[best.pid])) best = p;
        this.winner = best;
        if (best) { this.wins[best.pid]++; sfx('right'); burst(480, 235, best.color, 26, 320, 0.8, 7); vibe(best, [60, 40, 60]); } else sfx('wrong');
        this.ph = 'show'; this.t = 0;
      }
    } else if (this.ph === 'show' && this.t > 2.4) {
      this.round++;
      if (this.round >= this.N) {
        this.over = true;
        const avg = (p) => { const a = this.times[p.pid]; return a.length ? a.reduce((s, v) => s + v, 0) / a.length : 3; };
        this.ranking = rankBy(this.ps, (p) => this.wins[p.pid] * 100 - avg(p));
      } else this.newRound();
    }
  },
  input(p, d) {
    if (!d.tap) return;
    if (this.ph === 'wait') { if (!this.foul[p.pid]) { this.foul[p.pid] = true; sfx('wrong'); vibe(p, [250]); } }
    else if (this.ph === 'go' && this.press[p.pid] == null && !this.foul[p.pid]) { this.press[p.pid] = this.t; this.times[p.pid].push(this.t); sfx('tap'); }
  },
  draw(c) {
    const decoyOn = this.ph === 'wait' && this.decoy > 0 && this.t > this.decoy && this.t < this.decoy + 0.65;
    let col = USE_GUI ? '#1d3f7a' : '#3a2f6b', label = TR('استعد…'), r = 135 + Math.sin(this.t * 3) * 4;
    if (decoyOn) { col = '#ff8c42'; label = TR('مش هلق!'); r = 145; }
    else if (this.ph === 'go') { col = '#2fc97f'; label = TR('اضغط!'); r = 150 + Math.sin(this.t * 30) * 3; }
    else if (this.ph === 'show') { col = this.winner ? this.winner.color : '#555'; label = ''; }
    circle(c, 480, 245, r + 12, 'rgba(0,0,0,.25)'); circle(c, 480, 235, r, col);
    c.lineWidth = 8; c.strokeStyle = 'rgba(255,255,255,.2)'; c.beginPath(); c.arc(480, 235, r - 14, 0, TAU); c.stroke();
    if (label) txt(c, label, 480, 235, this.ph === 'go' ? 72 : 52, '#fff', 'center', 'rgba(0,0,0,.4)');
    if (this.ph === 'show') {
      if (this.winner) { blob(c, 480, 215, 52, shade(this.winner.color, 0.25), { happy: true, crown: true, noShadow: true }); txt(c, this.winner.name + TR(' الأسرع!'), 480, 300, 30, '#fff'); txt(c, Math.round(this.press[this.winner.pid] * 1000) + ' ms', 480, 336, 20, '#fff', 'center'); }
      else txt(c, TR('ولا حدا! 😅'), 480, 235, 40, '#fff');
    }
    txt(hudC(c), TR('الجولة ') + Math.min(this.round + 1, this.N) + TR(' من ') + this.N, 480, 30, 20, '#fff');
    const n = this.ps.length, gap = Math.min(110, 860 / n);
    this.ps.forEach((p, i) => {
      const x = 480 + (i - (n - 1) / 2) * gap, y = 452;
      const foul = this.foul[p.pid], pr = this.press[p.pid]; podium(c, x, y + 22, 22, p.color);
      blob(c, x, y, 22, p.color, { dead: foul, happy: this.winner === p, name: p.name, ly: -1, alpha: p.online ? 1 : 0.4 });
      if (foul) txt(c, TR('بكّير!'), x, y + 40, 15, '#ff4d6d');
      else if (pr != null) txt(c, (pr).toFixed(2) + 's', x, y + 40, 15, '#3ee08f');
      for (let k = 0; k < this.wins[p.pid]; k++) circle(c, x - (this.wins[p.pid] - 1) * 6 + k * 12, y + 62, 5, '#ffd23f');
    });
  },
};

// ============ 6) حسبة سريعة ============
function genQ(level) {
  const ops = level < 0.3 ? ['+', '-'] : ['+', '-', '×', '×'];
  const op = pick(ops); let a, b, ans;
  if (op === '+') { a = randi(2, 9 + ((level * 40) | 0)); b = randi(2, 9 + ((level * 40) | 0)); ans = a + b; }
  else if (op === '-') { a = randi(6, 15 + ((level * 50) | 0)); b = randi(1, a - 1); ans = a - b; }
  else { a = randi(2, 4 + ((level * 6) | 0)); b = randi(2, 9); ans = a * b; }
  const opts = new Set([ans]);
  while (opts.size < 4) { const v = ans + randi(1, op === '×' ? Math.max(3, a) : 6) * (Math.random() < 0.5 ? -1 : 1); if (v >= 0) opts.add(v); }
  const list = shuffle([...opts]);
  return { text: `${a} ${op === '-' ? '−' : op} ${b} = ?`, ans, opts: list, ci: list.indexOf(ans) };
}
const Quiz = {
  id: 'math', title: TR('حسبة سريعة'), color: '#2a6fc9', controls: 'choice',
  desc: TR('سؤال حساب بيطلع على الشاشة، والأجوبة بتطلع على جوالك. الأسرع بالجواب الصح بياخد نقاط أكتر!'),
  hint: TR('شوف السؤال على الشاشة الكبيرة واختار الجواب الصح من جوالك'),
  TL: 10,
  ui() { return { layout: 'info', title: TR('استعد! 🧠'), text: TR('الأجوبة رح تطلع هون على جوالك') }; },
  init(ps) { this.ps = ps; this.N = 9; this.q = -1; this.tot = {}; ps.forEach((p) => (this.tot[p.pid] = 0)); this.ph = 'ready'; this.t = 0; this.cur = genQ(0); this.ans = {}; },
  start() { this.next(); },
  next() {
    this.q++;
    if (this.q >= this.N) { this.over = true; this.ranking = rankBy(this.ps, (p) => this.tot[p.pid]); return; }
    this.cur = genQ(this.q / (this.N - 1)); this.ph = 'ask'; this.t = 0; this.ans = {};
    sfx('ding');
    for (const p of this.ps) setUI(p, { layout: 'choice', title: TR('سؤال ') + (this.q + 1) + '/' + this.N, options: this.cur.opts.map((v) => ({ text: String(v) })) });
  },
  reveal() {
    this.ph = 'reveal'; this.t = 0; let any = false;
    for (const p of this.ps) {
      const a = this.ans[p.pid];
      if (a && a.i === this.cur.ci) { a.pts = Math.round(500 + 500 * (1 - a.time / this.TL)); this.tot[p.pid] += a.pts; any = true; setUI(p, { layout: 'info', title: TR('صح! ✅'), text: '+' + a.pts + TR(' نقطة'), mood: 'good' }); }
      else setUI(p, { layout: 'info', title: a ? TR('غلط ❌') : TR('خلص الوقت ⏰'), text: TR('الجواب الصح: ') + this.cur.ans, mood: 'bad' });
    }
    sfx(any ? 'right' : 'wrong');
  },
  update(dt) {
    this.t += dt;
    if (this.ph === 'ask') { const el = this.ps.filter((p) => p.online); if (this.t >= this.TL || el.every((p) => this.ans[p.pid])) this.reveal(); }
    else if (this.ph === 'reveal' && this.t > 2.8) this.next();
  },
  input(p, d) {
    if (this.ph !== 'ask' || d.c == null || this.ans[p.pid]) return;
    const i = Number(d.c); if (!(i >= 0 && i < 4)) return;
    this.ans[p.pid] = { i, time: this.t }; sfx('tap');
  },
  draw(c) {
    const q = this.cur, rev = this.ph === 'reveal';
    txt(hudC(c), this.ph === 'ready' ? TR('جاهزين؟') : TR('سؤال ') + (this.q + 1) + TR(' من ') + this.N, 480, 30, 20, '#fff');
    panel(c, 150, 58, 660, 130, 26);
    txt(c, this.ph === 'ready' ? '? + ? = ?' : q.text, 480, 124, 72, '#fff', 'center', null);
    if (this.ph === 'ask') { const k = 1 - this.t / this.TL; rrect(c, 170, 196, 620, 10, 5); c.fillStyle = 'rgba(255,255,255,.12)'; c.fill(); rrect(c, 170, 196, 620 * k, 10, 5); c.fillStyle = k < 0.3 ? '#ff4d6d' : '#ffd23f'; c.fill(); }
    for (let i = 0; i < 4; i++) {
      const x = i % 2 ? 490 : 150, y = i < 2 ? 222 : 324, w = 320, h = 88;
      const good = i === q.ci; c.globalAlpha = rev && !good ? 0.28 : 1;
      chBox(c, i, x, y, w, h, 20);
      if (rev && good) { c.lineWidth = 6; c.strokeStyle = '#fff'; c.stroke(); }
      shapeIcon(c, i, x + w - 34, y + h / 2, 15, 'rgba(255,255,255,.85)');
      txt(c, this.ph === 'ready' ? '?' : q.opts[i], x + w / 2, y + h / 2 + 2, 46, '#fff', 'center', 'rgba(0,0,0,.25)');
      if (rev) { let k = 0; for (const p of this.ps) { const a = this.ans[p.pid]; if (a && a.i === i) { blob(c, x + 26 + k * 24, y + h - 20, 11, p.color, { noShadow: true }); k++; } } }
      c.globalAlpha = 1;
    }
    const n = this.ps.length, gap = Math.min(110, 860 / n);
    this.ps.forEach((p, i) => {
      const x = 480 + (i - (n - 1) / 2) * gap, y = 468; const a = this.ans[p.pid]; podium(c, x, y + 18, 18, p.color);
      blob(c, x, y, 18, p.color, { name: p.name, nameSize: 13, happy: rev && a && a.i === q.ci, dead: rev && (!a || a.i !== q.ci), alpha: p.online ? 1 : 0.4 });
      if (this.ph === 'ask' && a) txt(c, '✓', x, y + 34, 18, '#3ee08f');
      if (rev && a && a.pts) txt(c, '+' + a.pts, x, y + 34, 15, '#3ee08f');
      txt(c, this.tot[p.pid], x, y + 54, 13, 'rgba(255,255,255,.6)', 'center', null);
    });
  },
};

// ============ ذكاء البوتات ============
// كل بوت بيكتب على p.in متل اللاعب الحقيقي، أو بيستدعي input()
function steer(p, tx, ty, x, y, wob = 0.25) {
  let dx = tx - x, dy = ty - y; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
  p.ai.w = (p.ai.w || rand(0, 6)) + 0.05;
  p.in.x = clamp(dx + Math.sin(p.ai.w) * wob, -1, 1); p.in.y = clamp(dy + Math.cos(p.ai.w * 1.3) * wob, -1, 1);
}
Sumo.bot = function (p, dt) {
  const me = this.bs.find((b) => b.p === p); if (!me || !me.alive) { p.in = { x: 0, y: 0, a: 0 }; return; }
  const ai = p.ai; ai.t = (ai.t || 0) - dt; p.in.a = 0;
  const dc = Math.hypot(me.x - this.cx, me.y - this.cy);
  if (dc > this.R * (ai.edge || (ai.edge = rand(0.45, 0.6)))) { steer(p, this.cx, this.cy, me.x, me.y, 0.1); return; }
  if (ai.t <= 0 || !ai.tg || !ai.tg.alive) { const o = this.bs.filter((b) => b.alive && b !== me); ai.tg = o.length ? pick(o) : null; ai.t = rand(1.5, 3.5); }
  if (!ai.tg) { steer(p, this.cx, this.cy, me.x, me.y); return; }
  steer(p, ai.tg.x, ai.tg.y, me.x, me.y); p.in.x *= 0.7; p.in.y *= 0.7;
  if (dc < this.R * 0.4 && Math.hypot(ai.tg.x - me.x, ai.tg.y - me.y) < 100 && me.cd <= 0 && Math.random() < dt * 1.5) p.in.a = 1;
};
Meteors.bot = function (p, dt) {
  const me = this.bs.find((b) => b.p === p); if (!me || !me.alive) { p.in.x = 0; return; }
  const ai = p.ai; ai.t = (ai.t || 0) - dt; if (ai.t > 0) return; ai.t = rand(0.08, 0.2);
  let danger = 0, best = null;
  for (const m of this.ms) {
    const eta = (this.G - me.r - m.y) / m.vy; if (eta < 0 || eta > 1.1) continue;
    const fx = m.x + m.vx * eta, d = fx - me.x;
    if (Math.abs(d) < m.r + me.r + 22 && (!best || eta < best.eta)) best = { d, eta };
  }
  if (best && Math.random() > 0.08) danger = best.d > 0 ? -1 : 1;
  if (me.x < 60) danger = danger || 1; if (me.x > 900) danger = danger || -1;
  p.in.x = danger || (Math.random() < 0.3 ? (Math.random() < 0.5 ? -1 : 1) * (me.x < 480 ? 1 : 0.6) : 0);
};
Stars.bot = function (p, dt) {
  const me = this.bs.find((b) => b.p === p); if (!me) return;
  p.in.a = 0;
  for (const o of this.bombs) if (o.fuse < 1.6 && Math.hypot(o.x - me.x, o.y - me.y) < 140) { steer(p, me.x * 2 - o.x, me.y * 2 - o.y, me.x, me.y, 0.1); return; }
  const ai = p.ai; ai.t = (ai.t || 0) - dt;
  if (ai.t <= 0 || !this.st.includes(ai.tg)) {
    let bestS = null, bd = 1e9;
    for (const s of this.st) { const d = Math.hypot(s.x - me.x, s.y - me.y) + rand(0, 120); if (d < bd) { bd = d; bestS = s; } }
    ai.tg = bestS; ai.t = rand(0.6, 1.4);
  }
  if (ai.tg) { steer(p, ai.tg.x, ai.tg.y, me.x, me.y, 0.3); if (Math.hypot(ai.tg.x - me.x, ai.tg.y - me.y) > 200 && me.cd <= 0 && Math.random() < dt * 0.8) p.in.a = 1; }
};
Race.bot = function (p, dt) {
  const ai = p.ai, r = this.rs.find((q) => q.p === p); if (!r || r.down > 0) return; if (!ai.rate) ai.rate = rand(4, 5.8);
  ai.acc = (ai.acc || 0) + dt * ai.rate * rand(0.6, 1.4);
  while (ai.acc >= 1) { ai.acc -= 1; const side = Math.random() < 0.035 ? r.last || 1 : r.last === 1 ? -1 : 1; this.input(p, { lrt: side < 0 ? 'l' : 'r' }); }
};
React.bot = function (p, dt) {
  const ai = p.ai;
  if (ai.round !== this.round + this.ph) { ai.round = this.round + this.ph; ai.delay = rand(0.24, 0.6); ai.jump = this.ph === 'wait' && Math.random() < 0.1 ? rand(0.3, this.dur) : -1; }
  if (this.ph === 'wait' && ai.jump > 0 && this.t > ai.jump) { ai.jump = -1; this.input(p, { tap: 1 }); }
  if (this.ph === 'go' && this.t > ai.delay && this.press[p.pid] == null) this.input(p, { tap: 1 });
};
Quiz.bot = function (p, dt) {
  if (this.ph !== 'ask' || this.ans[p.pid]) return;
  const ai = p.ai;
  if (ai.q !== this.q) { ai.q = this.q; ai.at = rand(2, 7); }
  if (this.t > ai.at) this.input(p, { c: Math.random() < 0.62 ? this.cur.ci : randi(0, 3) });
};

// ============ أدوات مشتركة لألعاب الأسئلة ============
function playersRow(c, g, y, fn, noPod) {
  const n = g.ps.length, gap = Math.min(110, 860 / n);
  g.ps.forEach((p, i) => { const x = 480 + (i - (n - 1) / 2) * gap; if (!noPod) podium(c, x, y + 18, 18, p.color); fn(p, x, y); });
}
function choiceBoxes(c, opts, ci, rev, y0, labels) {
  for (let i = 0; i < 4; i++) {
    const x = i % 2 ? 490 : 150, y = i < 2 ? y0 : y0 + 96, w = 320, h = 84;
    c.globalAlpha = rev && i !== ci ? 0.28 : 1;
    chBox(c, i, x, y, w, h, 20);
    if (rev && i === ci) { c.lineWidth = 6; c.strokeStyle = '#fff'; c.stroke(); }
    shapeIcon(c, i, x + w - 34, y + h / 2, 15, 'rgba(255,255,255,.85)');
    txt(c, opts[i], x + w / 2, y + h / 2 + 2, 44, '#fff', 'center', 'rgba(0,0,0,.25)');
    c.globalAlpha = 1;
  }
}
// لعبة أسئلة عامة: جواب واحد من أربعة، الأسرع بياخد أكتر
function makeChoiceGame(cfg) {
  return Object.assign({
    controls: 'choice', TL: 10, N: 8, memo: 0,
    ui() { return { layout: 'info', title: TR('استعد! 👀'), text: TR('الأجوبة رح تطلع هون على جوالك') }; },
    init(ps) { this.ps = ps; this.q = -1; this.tot = {}; ps.forEach((p) => (this.tot[p.pid] = 0)); this.ph = 'ready'; this.t = 0; this.cur = null; this.ans = {}; },
    start() { this.next(); },
    next() {
      this.q++;
      if (this.q >= this.N) { this.over = true; this.ranking = rankBy(this.ps, (p) => this.tot[p.pid]); return; }
      this.cur = this.gen(this.q / Math.max(1, this.N - 1)); this.ans = {}; this.t = 0;
      if (this.memo) { this.ph = 'memo'; for (const p of this.ps) setUI(p, { layout: 'info', title: '👀', text: TR('ركّز على الشاشة!') }); }
      else this.ask();
    },
    ask() {
      this.ph = 'ask'; this.t = 0; sfx('ding');
      const opts = this.cur.optObjs || this.cur.opts.map((v) => ({ text: String(v) }));
      for (const p of this.ps) setUI(p, { layout: this.cur.layout || this.layout || 'choice', cols: this.cur.cols || this.cols, title: (this.q + 1) + '/' + this.N, options: opts, plain: this.cur.plain });
    },
    reveal() {
      this.ph = 'reveal'; this.t = 0; let any = false;
      for (const p of this.ps) {
        const a = this.ans[p.pid];
        if (a && a.i === this.cur.ci) { a.pts = Math.round(500 + 500 * (1 - a.time / this.TL)); this.tot[p.pid] += a.pts; any = true; setUI(p, { layout: 'info', title: '✅', text: '+' + a.pts, mood: 'good', big: true }); }
        else setUI(p, { layout: 'info', title: a ? '❌' : '⏰', text: String(this.cur.opts[this.cur.ci] || ''), mood: 'bad', big: true });
      }
      sfx(any ? 'right' : 'wrong'); if (this.onReveal) this.onReveal();
    },
    update(dt) {
      this.t += dt;
      if (this.ph === 'memo' && this.t >= this.memoTime()) this.ask();
      else if (this.ph === 'ask') { const el = this.ps.filter((p) => p.online); if (this.t >= this.TL || el.every((p) => this.ans[p.pid])) this.reveal(); }
      else if (this.ph === 'reveal' && this.t > 2.8) this.next();
    },
    memoTime() { return this.memo; },
    input(p, d) {
      if (this.ph !== 'ask' || d.c == null || this.ans[p.pid]) return;
      const i = Number(d.c); const n = (this.cur.optObjs || this.cur.opts).length; if (!(i >= 0 && i < n)) return;
      if (this.cur.optObjs && this.cur.optObjs[i] && this.cur.optObjs[i].dis) return;
      this.ans[p.pid] = { i, time: this.t }; sfx('tap');
    },
    bot(p) {
      if (this.ph !== 'ask' || this.ans[p.pid]) return; const ai = p.ai;
      if (ai.q !== this.q) { ai.q = this.q; ai.at = rand(1.8, 6.5); }
      if (this.t > ai.at) { const n = (this.cur.optObjs || this.cur.opts).length; let c = Math.random() < (this.botAcc || 0.62) ? this.cur.ci : randi(0, n - 1); if (this.cur.optObjs && this.cur.optObjs[c] && this.cur.optObjs[c].dis) c = this.cur.ci; this.input(p, { c }); }
    },
    footer(c) {
      const rev = this.ph === 'reveal';
      playersRow(c, this, 470, (p, x, y) => {
        const a = this.ans[p.pid];
        blob(c, x, y, 18, p.color, { name: p.name, nameSize: 13, bot: p.bot, happy: rev && a && a.i === this.cur.ci, dead: rev && (!a || a.i !== this.cur.ci), alpha: p.online ? 1 : 0.4 });
        if (this.ph === 'ask' && a) txt(c, '✓', x, y + 33, 18, '#3ee08f');
        if (rev && a && a.pts) txt(c, '+' + a.pts, x, y + 33, 15, '#3ee08f');
        txt(c, this.tot[p.pid], x, y + 52, 13, 'rgba(255,255,255,.6)', 'center', null);
      });
    },
    timer(c, y) {
      if (this.ph !== 'ask') return; const k = 1 - this.t / this.TL;
      rrect(c, 170, y, 620, 10, 5); c.fillStyle = 'rgba(255,255,255,.12)'; c.fill();
      rrect(c, 170, y, 620 * clamp(k, 0, 1), 10, 5); c.fillStyle = k < 0.3 ? '#ff4d6d' : '#ffd23f'; c.fill();
    },
  }, cfg);
}

// ============ 7) ارسم وخمّن (بالإيموجي، بدون قراءة) ============
const EMO_SETS = [
  ['🐶', '🐱', '🐭', '🐰', '🦊', '🐻', '🐼', '🐯', '🦁', '🐮', '🐷', '🐸', '🐵', '🐔', '🐧', '🐟', '🐢', '🦒', '🐘', '🐍'],
  ['🍎', '🍌', '🍇', '🍉', '🍓', '🍒', '🍍', '🥕', '🌽', '🍕', '🍔', '🍟', '🌭', '🍩', '🍪', '🎂', '🍦', '🥚', '🧀', '🍞'],
  ['🏠', '🚗', '🚲', '✈️', '🚀', '⛵', '🚂', '⏰', '💡', '📱', '💻', '🔑', '✂️', '🎈', '🎁', '👓', '👑', '☂️', '🪑', '🔨'],
  ['☀️', '🌙', '⭐', '☁️', '🌈', '❄️', '🔥', '💧', '🌊', '🌳', '🌵', '🌸', '🌻', '🍄', '🍁', '⛰️', '⚡', '🌍', '🪐', '🌋'],
  ['⚽', '🏀', '🎸', '🥁', '📚', '✏️', '🧸', '🪁', '⛄', '🎃', '👻', '🤖', '👽', '❤️', '🎩', '👟', '🕶️', '⚓', '🔔', '🎯'],
];
const DRAW_COLORS = ['#1a1a1a', '#ff4d6d', '#4dabff', '#2fc97f', '#f5b700', '#8b5a3c', '#b86bff', '#ffffff'];
const DRAW_RGB = DRAW_COLORS.map((h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]);
function nearestDC(r, g, b) { let bi = 0, bd = 1e9; DRAW_RGB.forEach((c, i) => { const d = (c[0] - r) ** 2 + (c[1] - g) ** 2 + (c[2] - b) ** 2; if (d < bd) { bd = d; bi = i; } }); return bi; }
// البوت بيرسم: بيطلّع حدود الإيموجي وبعدين بيلوّنه، متل الإنسان
function sketchOps(emoji) {
  const W0 = 96, H0 = 72, S = 1000 / W0, ops = [];
  const cv = document.createElement('canvas'); cv.width = W0; cv.height = H0;
  const c = cv.getContext('2d', { willReadFrequently: true });
  c.font = `60px ${EMOJI_FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(emoji, W0 / 2, H0 / 2 + 4);
  let d = null; try { d = c.getImageData(0, 0, W0, H0).data; } catch (e) {}
  const A = (x, y) => (d && x >= 0 && y >= 0 && x < W0 && y < H0 ? d[(y * W0 + x) * 4 + 3] : 0);
  const j = () => randi(-3, 3);
  const edges = [];
  for (let y = 0; y < H0; y++) for (let x = 0; x < W0; x++) if (A(x, y) > 140 && (A(x - 1, y) <= 140 || A(x + 1, y) <= 140 || A(x, y - 1) <= 140 || A(x, y + 1) <= 140)) edges.push([x, y]);
  if (!edges.length) { // ما في خط إيموجي: خربشة دائرية
    ops.push(2, 0, 1, 0, 500 + 220, 375);
    for (let a = 0; a <= TAU + 0.2; a += 0.25) ops.push(1, 500 + Math.cos(a) * 220 + j(), 375 + Math.sin(a) * 200 + j());
    return ops;
  }
  // تلوين بخطوط أفقية
  const fills = [];
  for (let y = 1; y < H0; y += 2) {
    let x = 0;
    while (x < W0) {
      if (A(x, y) <= 140) { x++; continue; }
      const i0 = (y * W0 + x) * 4; const ci = nearestDC(d[i0], d[i0 + 1], d[i0 + 2]); let x2 = x;
      while (x2 + 1 < W0 && A(x2 + 1, y) > 140) { const i = (y * W0 + x2 + 1) * 4; if (nearestDC(d[i], d[i + 1], d[i + 2]) !== ci) break; x2++; }
      if (ci !== 7 && x2 - x >= 1) fills.push([ci, y, x, x2]); x = x2 + 1;
    }
  }
  // الحدود أولاً
  ops.push(2, 0, 0);
  const used = new Uint8Array(edges.length);
  for (let s = 0; s < edges.length; s++) {
    if (used[s]) continue; used[s] = 1; let cur = edges[s]; ops.push(0, cur[0] * S + j(), cur[1] * S + j()); let n = 0;
    for (;;) {
      let bi = -1, bd = 7;
      for (let k = 0; k < edges.length; k++) { if (used[k]) continue; const dd = (edges[k][0] - cur[0]) ** 2 + (edges[k][1] - cur[1]) ** 2; if (dd < bd) { bd = dd; bi = k; if (dd <= 1) break; } }
      if (bi < 0) break; used[bi] = 1; cur = edges[bi]; if (++n % 2 === 0) ops.push(1, cur[0] * S + j(), cur[1] * S + j());
    }
  }
  fills.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  let lc = -1;
  for (const [ci, y, x0, x1] of fills) { if (ci !== lc) { ops.push(2, ci, 1); lc = ci; } ops.push(0, x0 * S + j(), y * S + j(), 1, x1 * S + j(), y * S + j()); }
  return ops.map((v, i) => (i % 3 === 0 ? v : Math.round(v)));
}
const DRAW_W = [7, 16, 34];
const Draw = {
  id: 'draw', controls: 'draw', TL: 60,
  desc: TR('كل جولة لاعب بيطلعله إيموجي على جواله وبيرسمه. الباقي بيشوفوا الرسمة على الشاشة وبيختاروا الإيموجي الصح من جوالاتهم. الأسرع بياخد نقاط أكتر، والرسّام بياخد نقاط عن كل واحد عرف!'),
  hint: TR('إذا دورك: ارسم الإيموجي اللي على جوالك. إذا مش دورك: اختار شو عم يرسم'),
  ui() { return { layout: 'info', title: '🎨', text: TR('جهّز حالك!'), big: true }; },
  init(ps) {
    this.ps = ps; this.order = shuffle(ps.slice()).slice(0, 8);
    this.ri = -1; this.tot = {}; ps.forEach((p) => (this.tot[p.pid] = 0));
    this.ph = 'ready'; this.t = 0; this.drawer = null; this.target = '❓'; this.grid = [];
    this.bw = 560; this.bh = 420; this.BS = 1.5;
    this.board = document.createElement('canvas'); this.board.width = this.bw * this.BS; this.board.height = this.bh * this.BS;
    this.bctx = this.board.getContext('2d'); this.clearBoard(); this.guesses = {};
  },
  clearBoard() { const b = this.bctx; b.fillStyle = '#fff'; b.fillRect(0, 0, this.board.width, this.board.height); },
  start() { this.nextRound(); },
  nextRound() {
    this.ri++;
    while (this.ri < this.order.length && !this.order[this.ri].online) this.ri++;
    if (this.ri >= this.order.length) { this.over = true; this.ranking = rankBy(this.ps, (p) => this.tot[p.pid]); return; }
    this.drawer = this.order[this.ri]; const set = pick(EMO_SETS); this.target = pick(set); this.grid = shuffle(set.slice());
    this.ph = 'show'; this.t = 0; this.guesses = {}; this.last = -1; this.pen = { c: 0, w: 1, x: 0, y: 0 }; this.clearBoard();
    this.botOps = this.drawer.bot ? sketchOps(this.target) : null; this.botK = 0; this.botAcc = 0; this.botRate = this.botOps ? (this.botOps.length / 3) / rand(14, 22) : 0;
    for (const p of this.ps) {
      if (p === this.drawer) setUI(p, { layout: 'info', title: this.target, text: TR('دورك ترسم هاد! 🎨'), big: true, mood: 'good' });
      else setUI(p, { layout: 'info', title: '👀', text: TR('دور ') + this.drawer.name + TR(' يرسم… جهّز حالك تخمّن'), big: true });
    }
    sfx('whoosh');
  },
  beginDraw() {
    this.ph = 'draw'; this.t = 0; sfx('go');
    for (const p of this.ps) {
      if (p === this.drawer) setUI(p, { layout: 'draw', target: this.target, title: TR('ارسم!') });
      else setUI(p, { layout: 'pick', title: TR('شو عم يرسم؟'), options: this.grid.map((e) => ({ text: e })) });
    }
  },
  reveal() {
    this.ph = 'reveal'; this.t = 0; let ok = 0;
    for (const p of this.ps) {
      if (p === this.drawer) continue; const g = this.guesses[p.pid];
      if (g && g.ok) { g.pts = Math.round(1000 - 700 * (g.time / this.TL)); this.tot[p.pid] += g.pts; ok++; setUI(p, { layout: 'info', title: '✅ ' + this.target, text: '+' + g.pts, mood: 'good', big: true }); }
      else setUI(p, { layout: 'info', title: (g ? '❌ ' : '⏰ ') + this.target, text: '', mood: 'bad', big: true });
    }
    const dp = ok * 250; this.tot[this.drawer.pid] += dp; this.dp = dp;
    setUI(this.drawer, { layout: 'info', title: ok ? '🎉' : '😅', text: '+' + dp + ' (' + ok + TR(' عرفوا)'), mood: ok ? 'good' : null, big: true });
    sfx(ok ? 'win' : 'wrong'); if (ok) burst(480, 260, COLORS, 30, 340, 0.9, 7);
  },
  update(dt) {
    this.t += dt;
    if (this.ph === 'show' && this.t > 3.2) this.beginDraw();
    else if (this.ph === 'draw') {
      if (this.botOps) {
        this.botAcc += dt * this.botRate; const e = this.botOps;
        while (this.botAcc >= 1 && this.botK * 3 < e.length) { this.botAcc -= 1; this.applyDw({ s: this.botK, e: [e[this.botK * 3], e[this.botK * 3 + 1], e[this.botK * 3 + 2]] }); this.botK++; }
      }
      const gs = this.ps.filter((p) => p !== this.drawer && p.online);
      if (this.t >= this.TL || !this.drawer.online || (gs.length && gs.every((p) => this.guesses[p.pid]))) this.reveal();
    } else if (this.ph === 'reveal' && this.t > 4.2) this.nextRound();
  },
  input(p, d) {
    if (this.ph !== 'draw') return;
    if (p === this.drawer) { if (d.dw) this.applyDw(d.dw); return; }
    if (d.c == null || this.guesses[p.pid]) return;
    const i = Number(d.c); if (!(i >= 0 && i < this.grid.length)) return;
    this.guesses[p.pid] = { i, time: this.t, ok: this.grid[i] === this.target }; sfx('tap');
  },
  applyDw(dw) {
    const s = dw.s | 0, e = dw.e; if (!Array.isArray(e)) return;
    const b = this.bctx, k = (this.bw * this.BS) / 1000, n = Math.floor(e.length / 3);
    b.lineCap = 'round'; b.lineJoin = 'round';
    for (let i = 0; i < n; i++) {
      const idx = s + i; if (idx <= this.last) continue; this.last = idx;
      const op = e[i * 3], a = +e[i * 3 + 1] || 0, c2 = +e[i * 3 + 2] || 0;
      if (op === 0) { this.pen.x = a; this.pen.y = c2; b.fillStyle = DRAW_COLORS[this.pen.c] || '#000'; b.beginPath(); b.arc(a * k, c2 * k, (DRAW_W[this.pen.w] || 7) * k / 2, 0, TAU); b.fill(); }
      else if (op === 1) { b.strokeStyle = DRAW_COLORS[this.pen.c] || '#000'; b.lineWidth = (DRAW_W[this.pen.w] || 7) * k; b.beginPath(); b.moveTo(this.pen.x * k, this.pen.y * k); b.lineTo(a * k, c2 * k); b.stroke(); this.pen.x = a; this.pen.y = c2; }
      else if (op === 2) { this.pen.c = clamp(a | 0, 0, DRAW_COLORS.length - 1); this.pen.w = clamp(c2 | 0, 0, 2); }
      else if (op === 3) this.clearBoard();
    }
  },
  bot(p) {
    if (this.ph !== 'draw' || p === this.drawer || this.guesses[p.pid]) return; const ai = p.ai;
    if (ai.r !== this.ri) { ai.r = this.ri; ai.at = rand(8, 40); }
    if (this.t > ai.at) { const ok = Math.random() < 0.4 + this.t / 110; this.input(p, { c: ok ? this.grid.indexOf(this.target) : randi(0, this.grid.length - 1) }); }
  },
  draw(c) {
    const bx = 200, by = 62, bw = this.bw, bh = this.bh;
    rrect(c, bx - 8, by - 2, bw + 16, bh + 16, 22); c.fillStyle = 'rgba(0,0,0,.3)'; c.fill();
    rrect(c, bx, by, bw, bh, 16); c.save(); c.clip(); c.drawImage(this.board, bx, by, bw, bh); c.restore();
    if (this.drawer) { blob(c, 110, 120, 34, this.drawer.color, { bot: this.drawer.bot, ly: 0.5 }); txt(c, this.drawer.name, 110, 172, 18, '#fff'); emo(c, '✏️', 150, 92, 30); }
    if (this.ph === 'draw') {
      const left = Math.max(0, Math.ceil(this.TL - this.t));
      circle(c, 850, 110, 42, left <= 10 ? '#ff4d6d' : 'rgba(0,0,0,.45)'); txt(c, left, 850, 112, 32, '#fff', 'center', null);
    }
    if (this.ph === 'show' || this.ph === 'ready') {
      c.fillStyle = USE_GUI ? 'rgba(10,30,75,.88)' : 'rgba(20,10,50,.85)'; rrect(c, bx, by, bw, bh, 16); c.fill();
      if (this.drawer) { blob(c, 480, 240, 60, this.drawer.color, { happy: true }); txt(c, this.drawer.name, 480, 330, 34, '#fff'); emo(c, '🎨', 480, 395, 52); }
      else emo(c, '🎨', 480, 270, 90);
    }
    if (this.ph === 'reveal') {
      c.fillStyle = 'rgba(255,255,255,.7)'; rrect(c, bx, by, bw, bh, 16); c.fill();
      const s = back(this.t * 2.5); emo(c, this.target, 480, 250, 150 * s);
    }
    playersRow(c, this, 505, (p, x, y) => {
      if (p === this.drawer) return; const g = this.guesses[p.pid]; const rev = this.ph === 'reveal';
      blob(c, x, y, 17, p.color, { bot: p.bot, happy: rev && g && g.ok, dead: rev && (!g || !g.ok), alpha: p.online ? 1 : 0.4, noShadow: true });
      if (g && !rev) circle(c, x + 14, y - 14, 8, '#3ee08f');
      if (rev && g && g.ok) txt(c, '+' + g.pts, x, y - 28, 13, '#3ee08f');
    });
  },
};

// ============ 8) ذاكرة الألوان ============
const SIMON_F = [330, 392, 523, 659];
const Simon = {
  id: 'simon', controls: 'choice',
  desc: TR('الشاشة بتضوّي الألوان بترتيب معيّن، وأنتو بتكرروه من جوالاتكم. كل جولة بيزيد لون. اللي بيغلط بيطلع، وآخر واحد بيضل هو البطل!'),
  hint: TR('احفظ ترتيب الألوان اللي بتضوي، وبعدين كرّره من جوالك'),
  ui() { return { layout: 'info', title: '🧠', text: TR('ركّز على الشاشة واحفظ الترتيب'), big: true }; },
  init(ps) { this.ps = ps; this.seq = [randi(0, 3), randi(0, 3)]; this.ph = 'ready'; this.t = 0; this.alive = {}; this.best = {}; ps.forEach((p) => { this.alive[p.pid] = true; this.best[p.pid] = 0; }); this.flash = -1; this.prog = {}; this.fail = {}; this.done = {}; this.n = ps.length; this.lit = {}; },
  start() { this.round(); },
  round() {
    this.seq.push(randi(0, 3)); this.ph = 'show'; this.t = 0; this.prog = {}; this.fail = {}; this.done = {}; this.lastIdx = -1;
    for (const p of this.ps) if (this.alive[p.pid]) setUI(p, { layout: 'info', title: '👀', text: TR('احفظ الترتيب'), big: true });
  },
  step() { return Math.max(0.38, 0.72 - this.seq.length * 0.025); },
  update(dt) {
    this.t += dt; for (const k in this.lit) this.lit[k] = Math.max(0, this.lit[k] - dt * 4);
    if (this.ph === 'show') {
      const st = this.step(), idx = Math.floor((this.t - 0.6) / st);
      if (this.t < 0.6) { this.flash = -1; return; }
      if (idx < this.seq.length) {
        const on = (this.t - 0.6) % st < st * 0.7; this.flash = on ? this.seq[idx] : -1;
        if (on && idx !== this.lastIdx) { this.lastIdx = idx; tone(SIMON_F[this.seq[idx]], st * 0.6, 'triangle', 0.3); }
      } else {
        this.ph = 'input'; this.t = 0; this.flash = -1; this.TL = 3 + this.seq.length * 0.9;
        for (const p of this.ps) if (this.alive[p.pid]) setUI(p, { layout: 'choice', multi: true, title: TR('كرّر! ') + this.seq.length, options: [{ text: '' }, { text: '' }, { text: '' }, { text: '' }] });
      }
    } else if (this.ph === 'input') {
      const al = this.ps.filter((p) => this.alive[p.pid] && p.online);
      if (this.t > this.TL || al.every((p) => this.done[p.pid] || this.fail[p.pid])) {
        for (const p of this.ps) {
          if (!this.alive[p.pid]) continue;
          if (this.done[p.pid]) { this.best[p.pid] = this.seq.length; setUI(p, { layout: 'info', title: '✅', text: TR('صح! استعد للجولة الجاية'), mood: 'good', big: true }); }
          else { this.alive[p.pid] = false; this.best[p.pid] = this.seq.length - 1; knockedOut(p, '❌'); }
        }
        this.ph = 'result'; this.t = 0; sfx(this.ps.some((p) => this.alive[p.pid]) ? 'right' : 'wrong');
      }
    } else if (this.ph === 'result' && this.t > 1.8) {
      const left = this.ps.filter((p) => this.alive[p.pid]).length;
      if ((this.n > 1 ? left <= 1 : left === 0) || this.seq.length >= 16) { this.over = true; this.ranking = rankBy(this.ps, (p) => this.best[p.pid] * 10 + (this.alive[p.pid] ? 1 : 0)); }
      else this.round();
    }
  },
  input(p, d) {
    if (this.ph !== 'input' || !this.alive[p.pid] || this.done[p.pid] || this.fail[p.pid] || d.c == null) return;
    const i = Number(d.c), k = this.prog[p.pid] || 0;
    if (i === this.seq[k]) { this.prog[p.pid] = k + 1; this.lit[p.pid] = 1; if (k + 1 === this.seq.length) { this.done[p.pid] = this.t; sfx('coin'); } }
    else { this.fail[p.pid] = true; sfx('wrong'); vibe(p, [250]); }
  },
  bot(p, dt) {
    if (this.ph !== 'input' || !this.alive[p.pid] || this.done[p.pid] || this.fail[p.pid]) return; const ai = p.ai;
    ai.w = (ai.w || 0) - dt; if (ai.w > 0) return; ai.w = rand(0.3, 0.7);
    const k = this.prog[p.pid] || 0; const ok = Math.random() < 0.985 - this.seq.length * 0.012;
    this.input(p, { c: ok ? this.seq[k] : (this.seq[k] + randi(1, 3)) % 4 });
  },
  draw(c) {
    const pads = [[300, 150], [660, 150], [300, 330], [660, 330]];
    pads.forEach(([x, y], i) => {
      const on = this.flash === i; const s = on ? 1.06 : 1;
      c.save(); c.translate(x, y); c.scale(s, s);
      rrect(c, -150, -76, 300, 160, 28); c.fillStyle = 'rgba(0,0,0,.3)'; c.fill();
      rrect(c, -150, -84, 300, 160, 28); c.fillStyle = on ? shade(CH_COLORS[i], 0.45) : shade(CH_COLORS[i], -0.25); c.fill();
      if (on) { c.lineWidth = 8; c.strokeStyle = '#fff'; c.stroke(); }
      shapeIcon(c, i, 0, -4, 38, on ? '#fff' : 'rgba(255,255,255,.55)');
      c.restore();
    });
    const msg = this.ph === 'show' ? TR('👀 احفظ…') : this.ph === 'input' ? TR('👆 كرّروا من الجوال!') : this.ph === 'result' ? '✓' : '';
    txt(hudC(c), msg, 480, 34, 24, '#fff'); txt(hudC(c), String(this.seq.length), 900, 34, 30, '#ffd23f');
    if (this.ph === 'input') { const k = 1 - this.t / this.TL; rrect(c, 170, 52, 620, 8, 4); c.fillStyle = 'rgba(255,255,255,.12)'; c.fill(); rrect(c, 170, 52, 620 * clamp(k, 0, 1), 8, 4); c.fillStyle = '#ffd23f'; c.fill(); }
    playersRow(c, this, 470, (p, x, y) => {
      const al = this.alive[p.pid]; const pr = this.prog[p.pid] || 0;
      blob(c, x, y - (this.lit[p.pid] || 0) * 10, 18, p.color, { name: p.name, nameSize: 13, bot: p.bot, dead: !al, happy: !!this.done[p.pid], alpha: al ? 1 : 0.4 });
      if (this.ph === 'input' && al) txt(c, pr + '/' + this.seq.length, x, y + 32, 14, this.fail[p.pid] ? '#ff4d6d' : '#fff', 'center', null);
    });
  },
};

// ============ 9) عدّ بسرعة ============
const COUNT_SETS = [['🍎', '🍌', '🍇'], ['🐶', '🐱', '🐭'], ['⭐', '🌙', '☁️'], ['🚗', '🚲', '✈️'], ['⚽', '🏀', '🎈'], ['🐟', '🐢', '🐸'], ['🍓', '🍒', '🍋']];
const Count = makeChoiceGame({
  id: 'count', N: 8, TL: 9, memo: 1,
  desc: TR('شوية أشكال بتطلع على الشاشة لثواني قليلة وبعدين بتختفي. عدّوا الشكل المطلوب بسرعة واختاروا العدد الصح من جوالاتكم!'),
  hint: TR('عدّ الشكل اللي فوق، وبعدين اختار الرقم الصح'),
  memoTime() { return Math.max(2.4, 4.2 - this.q * 0.3); },
  gen(level) {
    const set = pick(COUNT_SETS), target = set[0 + randi(0, 2)];
    const ans = randi(3, 6 + Math.round(level * 7)); const items = [];
    for (let i = 0; i < ans; i++) items.push(target);
    for (const e of set) if (e !== target) { const k = randi(2, 4 + Math.round(level * 4)); for (let i = 0; i < k; i++) items.push(e); }
    const pos = []; for (const e of shuffle(items)) { let x, y, tries = 0; do { x = rand(150, 810); y = rand(130, 430); tries++; } while (tries < 60 && pos.some((q) => Math.hypot(q.x - x, q.y - y) < 58)); pos.push({ x, y, e, r: rand(-0.3, 0.3) }); }
    const opts = new Set([ans]); while (opts.size < 4) { const v = ans + randi(-3, 3); if (v > 0) opts.add(v); }
    const list = shuffle([...opts]); return { target, ans, pos, opts: list, ci: list.indexOf(ans) };
  },
  botAcc: 0.6,
  draw(c) {
    const q = this.cur;
    if (!q) { emo(c, '🍎', 480, 260, 120); txt(c, '?', 600, 260, 90, '#ffd23f'); return; }
    rrect(c, 380, 14, 200, 70, 35); c.fillStyle = 'rgba(0,0,0,.4)'; c.fill();
    emo(c, q.target, 445, 50, 46); txt(c, '= ?', 520, 50, 40, '#ffd23f', 'center', null);
    if (this.ph === 'memo') {
      for (const it of q.pos) { c.save(); c.translate(it.x, it.y); c.rotate(it.r); emo(c, it.e, 0, 0, 50); c.restore(); }
      const k = 1 - this.t / this.memoTime(); rrect(c, 330, 96, 300, 8, 4); c.fillStyle = '#ffd23f'; c.fill(); rrect(c, 330 + 300 * k, 96, 300 * (1 - k), 8, 4); c.fillStyle = 'rgba(0,0,0,.4)'; c.fill();
    } else {
      this.timer(c, 100);
      choiceBoxes(c, q.opts, q.ci, this.ph === 'reveal', 150);
      if (this.ph === 'reveal') { c.globalAlpha = 0.9; for (const it of q.pos) if (it.e === q.target) emo(c, it.e, it.x, it.y, 24); c.globalAlpha = 1; }
    }
    this.footer(c);
  },
});

// ============ 10) وين المختلف؟ ============
const ODD_EASY = [['🐶', '🐱'], ['🍎', '🍌'], ['⚽', '🏀'], ['🚗', '✈️'], ['🌞', '🌧️'], ['🐟', '🐸']];
const ODD_MED = [['🐱', '🐯'], ['🍏', '🍎'], ['⭐', '🌟'], ['🚗', '🚙'], ['🌸', '🌺'], ['🍊', '🍑'], ['🐳', '🐋'], ['🌲', '🌳'], ['⚽', '🏐'], ['🍋', '🍌']];
const ODD_HARD = [['😀', '😃'], ['😺', '😸'], ['🐶', '🐕'], ['🌕', '🌝'], ['😄', '😁'], ['🕐', '🕑'], ['🙂', '🙃'], ['😐', '😑'], ['🌑', '🌚'], ['🐞', '🪲'], ['😮', '😯'], ['💚', '💙']];
const Odd = makeChoiceGame({
  id: 'odd', N: 8, TL: 12,
  desc: TR('الشاشة مقسومة لأربع مربعات، وكلها نفس الشكل… إلا واحد مختلف! لاقيه واختار لون المربع اللي فيه من جوالك.'),
  hint: TR('دوّر على الشكل المختلف، واختار لون مربعه'),
  gen(level) {
    this.TL = Math.round(12 - level * 5);
    const pool = level < 0.25 ? ODD_EASY : level < 0.6 ? ODD_MED : ODD_HARD;
    const pr = shuffle(pick(pool).slice()); const cols = 3 + Math.round(level * 4), rows = 2 + Math.round(level * 2.2);
    const ci = randi(0, 3), cell = randi(0, cols * rows - 1);
    return { a: pr[0], b: pr[1], cols, rows, ci, cell, opts: ['', '', '', ''] };
  },
  botAcc: 0.55,
  draw(c) {
    const q = this.cur; const rev = this.ph === 'reveal';
    if (!q) { emo(c, '🔍', 480, 260, 120); return; }
    this.timer(c, 14);
    const Q = [[120, 36], [490, 36], [120, 236], [490, 236]];
    Q.forEach(([x, y], i) => {
      const w = 350, h = 186;
      c.globalAlpha = rev && i !== q.ci ? 0.3 : 1;
      rrect(c, x, y, w, h, 18); c.fillStyle = shade(CH_COLORS[i], -0.45); c.fill(); c.lineWidth = 6; c.strokeStyle = CH_COLORS[i]; c.stroke();
      shapeIcon(c, i, x + w - 6, y + 6, 16, CH_COLORS[i]);
      const cw = (w - 30) / q.cols, ch = (h - 24) / q.rows, sz = Math.min(cw, ch) * 0.7;
      for (let r = 0; r < q.rows; r++) for (let k = 0; k < q.cols; k++) {
        const odd = i === q.ci && r * q.cols + k === q.cell; const ex = x + 15 + cw * (k + 0.5), ey = y + 12 + ch * (r + 0.5);
        emo(c, odd ? q.b : q.a, ex, ey, sz);
        if (odd && rev) { c.lineWidth = 5; c.strokeStyle = '#fff'; c.beginPath(); c.arc(ex, ey, sz * 0.75, 0, TAU); c.stroke(); }
      }
      c.globalAlpha = 1;
    });
    this.footer(c);
  },
});

