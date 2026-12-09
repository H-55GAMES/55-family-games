// دار 55 - الدفعة 6: حرب المخدّات، كنز الشط، شرطة وحرامية، الأجوبة المضحكة، أسئلة ومعلومات
'use strict';

// ============ حرب المخدّات ============
const Pillow = {
  id: 'pillow', controls: 'stick', label: TR('طاخ! 🛏️'),
  desc: TR('كلكم واقفين على تخت كبير ومعكم مخدّات! اضرب غيرك بالمخدّة ليطير ويوقع عن التخت. التخت بيصغر مع الوقت. آخر واحد بيضل فوق التخت بيربح.'),
  hint: TR('قرّب من حدا واضغط الزر لتضربه بالمخدّة 🛏️ وانتبه لا توقع عن الحافة!'),
  init(ps) {
    this.ps = ps; this.n = ps.length; this.t = 0; this.endAt = null; this.fx = [];
    this.B0 = { x: 170, y: 110, w: 620, h: 380 }; this.B = Object.assign({}, this.B0);
    this.bs = spawnRing(ps, 480, 300, 200, 110, 20); this.bs.forEach((b) => { b.sw = 0; b.cd = 0.6; b.off = 0; });
    dropLayer('pillow');
  },
  swing(b) {
    b.sw = 0.3; b.cd = 0.75; sfx('whoosh'); const fx = b.fx || 1, fy = b.fy || 0, l = Math.hypot(fx, fy) || 1;
    for (const q of this.bs) {
      if (q === b || !q.alive) continue; const dx = q.x - b.x, dy = q.y - b.y, d = Math.hypot(dx, dy); if (d > 78) continue;
      if ((dx * fx + dy * fy) / (l * (d || 1)) < 0.1) continue;
      const k = 640 + this.t * 6; q.vx += (dx / (d || 1)) * k; q.vy += (dy / (d || 1)) * k; q.stun = 0.35; q.sq = 0.3;
      sfx('poke'); shake(4); vibe(q.p, 120); hitFx((b.x + q.x) / 2, (b.y + q.y) / 2, 46);
      for (let i = 0; i < 6; i++) this.fx.push({ x: q.x, y: q.y - 10, vx: rand(-120, 120), vy: rand(-160, -40), a: rand(0, 6), t: 0 });
    }
  },
  update(dt) {
    this.t += dt;
    const k = Math.min(1, Math.max(0, (this.t - 15) / 50)); // التخت بيصغر بعد 15 ثانية
    const w = this.B0.w * (1 - 0.45 * k), h = this.B0.h * (1 - 0.45 * k); this.B = { x: 480 - w / 2, y: 300 - h / 2, w, h };
    stepBodies(this, dt, { acc: 820, fr: 0.1, A: { x: 60, y: 70, w: 840, h: 460 }, wallK: 0.3 });
    for (const b of this.bs) {
      if (!b.alive) continue; b.sw = Math.max(0, b.sw - dt);
      if (b.p.in.a && !b.lastA && b.cd <= 0) this.swing(b); b.lastA = b.p.in.a;
      const B = this.B, out = b.x < B.x || b.x > B.x + B.w || b.y < B.y || b.y > B.y + B.h;
      b.off = out ? b.off + dt : 0; if (b.off > 0.18) { knock(this, b, TR('وقعت عن التخت! 🛏️')); puff(b.x, b.y + 10, 40, 0.6); }
    }
    for (const f of this.fx) { f.t += dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 160 * dt; f.vx *= 0.97; f.a += dt * 4; }
    this.fx = this.fx.filter((f) => f.t < 1.4);
    const left = this.bs.filter((b) => b.alive).length;
    if ((this.n > 1 ? left <= 1 : left === 0 || this.t > 35) || this.t > 90) if (endSoon(this)) { this.over = true; this.ranking = elimRank(this); }
  },
  bot(p) {
    const b = bodyOf(this, p); if (!b || !b.alive) return; p.in.a = 0; const B = this.B, cx = B.x + B.w / 2, cy = B.y + B.h / 2;
    if (b.x < B.x + 50 || b.x > B.x + B.w - 50 || b.y < B.y + 45 || b.y > B.y + B.h - 45) { steer(p, cx, cy, b.x, b.y, 0.05); return; }
    const o = this.bs.filter((q) => q.alive && q !== b); if (!o.length) return;
    const tg = o.reduce((m, q) => (Math.hypot(q.x - b.x, q.y - b.y) < Math.hypot(m.x - b.x, m.y - b.y) ? q : m));
    steer(p, tg.x, tg.y, b.x, b.y, 0.15); if (Math.hypot(tg.x - b.x, tg.y - b.y) < 70 && b.cd <= 0 && Math.random() < 0.08) p.in.a = 1;
  },
  draw(c) {
    const B0 = this.B0, B = this.B;
    drawLayer(c, 'pillow', (b) => { flNoINK(() => { const R = llRng(8), F = { x: 0, y: 0, w: W, h: H };
      flPlanks(b, F, 40, '#b07a4a', R);
      b.fillStyle = 'rgba(0,0,0,.22)'; b.beginPath(); b.ellipse(480, 310, 400, 235, 0, 0, TAU); b.fill();
      b.fillStyle = '#5b8fd6'; b.beginPath(); b.ellipse(480, 300, 392, 228, 0, 0, TAU); b.fill(); b.strokeStyle = '#3c6fb8'; b.lineWidth = 6; b.setLineDash([14, 10]); b.beginPath(); b.ellipse(480, 300, 372, 212, 0, 0, TAU); b.stroke(); b.setLineDash([]);
      // راس التخت
      rrect(b, B0.x - 30, B0.y - 62, B0.w + 60, 70, 26); b.fillStyle = '#7a4a26'; b.fill(); rrect(b, B0.x - 20, B0.y - 54, B0.w + 40, 18, 9); b.fillStyle = '#a66a3a'; b.fill();
      rrect(b, B0.x - 12, B0.y - 8, B0.w + 24, B0.h + 26, 30); b.fillStyle = '#6b3f1f'; b.fill();
    }); });
    // الفرشة (بتصغر)
    const o = INK_ON; INK_ON = false;
    rrect(c, B.x - 4, B.y + 6, B.w + 8, B.h + 6, 26); c.fillStyle = 'rgba(0,0,0,.25)'; c.fill();
    rrect(c, B.x, B.y, B.w, B.h, 24); c.fillStyle = '#f7f3ea'; c.fill();
    c.save(); rrect(c, B.x, B.y, B.w, B.h, 24); c.clip();
    for (let y = B.y + 20; y < B.y + B.h; y += 46) for (let x = B.x + 20 + ((y / 46) % 2) * 23; x < B.x + B.w; x += 46) circle(c, x, y, 3, 'rgba(180,150,120,.35)');
    const blank = B.y + B.h * 0.45; rrect(c, B.x - 10, blank, B.w + 20, B.h, 18); c.fillStyle = '#ff8fab'; c.fill(); c.fillStyle = 'rgba(255,255,255,.25)'; for (let x = B.x; x < B.x + B.w; x += 40) c.fillRect(x, blank, 18, B.h);
    rrect(c, B.x - 10, blank - 6, B.w + 20, 16, 8); c.fillStyle = '#ffc2d1'; c.fill();
    c.restore();
    if (B.w < B0.w - 4) { rrect(c, B.x, B.y, B.w, B.h, 24); c.lineWidth = 4; c.strokeStyle = 'rgba(255,77,109,' + (0.4 + 0.3 * Math.sin(this.t * 8)) + ')'; c.stroke(); }
    INK_ON = o;
    drawBodies(c, this.bs, { over: (b) => {
      const s = b.sw > 0 ? Math.sin((1 - b.sw / 0.3) * Math.PI) : 0, a = Math.atan2(b.fy || 0, b.fx || 1) + (s - 0.5) * 1.6 * (b.sw > 0 ? 1 : 0), d = b.r + 12 + s * 10;
      c.save(); c.translate(b.x + Math.cos(a) * d, b.y - 4 + Math.sin(a) * d * 0.7); c.rotate(a + Math.PI / 2); rrect(c, -17, -11, 34, 22, 9); c.fillStyle = '#ffffff'; c.fill(); rrect(c, -13, -7, 26, 5, 3); c.fillStyle = 'rgba(180,200,255,.6)'; c.fill(); c.restore();
    } });
    for (const f of this.fx) { c.save(); c.globalAlpha = 1 - f.t / 1.4; c.translate(f.x, f.y); c.rotate(f.a); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(0, 0, 7, 2.6, 0, 0, TAU); c.fill(); c.restore(); }
    txt(hudC(c), aliveText(this.bs.filter((b) => b.alive).length), 480, 32, 20, '#fff');
  },
};

// ============ كنز الشط ============
const JUNK = ['🥾', '🐚', '🦀', '🥫', '🧦', '🪸', '🦴'];
const Treasure = {
  id: 'treasure', controls: 'stick', label: TR('احفر ⛏️'),
  desc: TR('في كنز مدفون بالرمل! جوالك بيهتز أقوى وأسرع كل ما تقرّب منه، والدائرة حوالين شخصيتك بتصير حمرا. لما تحس إنك فوقه، اضغط «احفر». اللي بيلاقي كنوز أكتر بيربح.'),
  hint: TR('امشِ وحس بالاهتزاز: كل ما قرّبت بيهتز أكتر 📳 ولما تكون فوقه احفر ⛏️'),
  init(ps) {
    this.ps = ps; this.t = 0; this.D = 70; this.endAt = null; this.sc = {}; ps.forEach((p) => (this.sc[p.pid] = 0));
    this.A = { x: 50, y: 84, w: 860, h: 430 }; this.holes = []; this.found = 0;
    this.bs = spawnRing(ps, 480, 300, 330, 150, 18); this.bs.forEach((b) => { b.dig = 0; b.buzz = 0; b.heat = 0; });
    this.newT(); dropLayer('treasure');
  },
  newT() { const A = this.A; for (let k = 0; k < 40; k++) { const x = rand(A.x + 70, A.x + A.w - 70), y = rand(A.y + 60, A.y + A.h - 50); if (this.bs.every((b) => Math.hypot(b.x - x, b.y - y) > 200)) { this.T = { x, y }; return; } } this.T = { x: 480, y: 300 }; },
  update(dt) {
    this.t += dt;
    stepBodies(this, dt, { acc: 760, fr: 0.1, A: this.A });
    for (const b of this.bs) {
      const d = Math.hypot(b.x - this.T.x, b.y - this.T.y), heat = clamp(1 - d / 420, 0, 1); b.heat = lerp(b.heat, heat, Math.min(1, dt * 4));
      b.buzz -= dt; if (b.buzz <= 0 && heat > 0.08) { b.buzz = 1.1 - heat * 0.95; vibe(b.p, heat > 0.85 ? [140] : heat > 0.6 ? [70] : [25]); }
      if (b.dig > 0) { b.dig -= dt; b.vx *= 0.5; b.vy *= 0.5; if (b.dig <= 0) this.finishDig(b); continue; }
      if (b.p.in.a && !b.lastA && b.cd <= 0) { b.dig = 0.7; b.cd = 1; sfx('poke'); } b.lastA = b.p.in.a;
    }
    if (this.t >= this.D) { this.over = true; this.ranking = rankBy(this.ps, (p) => this.sc[p.pid]); }
  },
  finishDig(b) {
    const d = Math.hypot(b.x - this.T.x, b.y - this.T.y);
    if (d < 38) {
      this.sc[b.p.pid]++; this.found++; sfx('win'); shake(5); burst(this.T.x, this.T.y, ['#ffd23f', '#fff6b0', '#f59e0b'], 30, 300, 0.9, 7); popEmo(this.T.x, this.T.y - 40, '💰'); vibe(b.p, [100, 50, 100, 50, 200]);
      this.holes.push({ x: this.T.x, y: this.T.y, gold: 1, t: this.t }); this.newT();
    } else { sfx('wrong'); this.holes.push({ x: b.x, y: b.y + 6, junk: pick(JUNK), t: this.t }); popEmo(b.x, b.y - 36, d < 90 ? '🔥' : pick(JUNK)); }
    if (this.holes.length > 40) this.holes.shift();
  },
  bot(p) {
    const b = bodyOf(this, p); if (!b) return; p.in.a = 0; const ai = p.ai;
    if (b.dig > 0) { p.in.x = p.in.y = 0; return; }
    // البوت بيقرّب للكنز بشكل تقريبي (بيحس بالحرارة)
    if (!ai.tg || Math.hypot(ai.tg.x - b.x, ai.tg.y - b.y) < 20 || (ai.tt = (ai.tt || 0) - 1 / 60) <= 0) { const err = 260 * (1 - b.heat) + 20; ai.tg = { x: this.T.x + rand(-err, err), y: this.T.y + rand(-err, err) }; ai.tt = rand(1, 2.2); }
    steer(p, ai.tg.x, ai.tg.y, b.x, b.y, 0.1);
    if (b.heat > 0.9 && b.cd <= 0 && Math.random() < 0.05) p.in.a = 1;
  },
  draw(c) {
    const A = this.A;
    drawLayer(c, 'treasure', (b) => { flNoINK(() => { const R = llRng(77);
      const sea = b.createLinearGradient(0, 0, 0, A.y); sea.addColorStop(0, '#2fa8e0'); sea.addColorStop(1, '#6fd3f0'); b.fillStyle = sea; b.fillRect(0, 0, W, H);
      b.fillStyle = '#e9cf8f'; b.fillRect(0, A.y - 26, W, H); b.fillStyle = 'rgba(255,255,255,.7)'; b.beginPath(); b.moveTo(0, A.y - 20); for (let x = 0; x <= W; x += 30) b.quadraticCurveTo(x + 15, A.y - 34, x + 30, A.y - 22); b.lineTo(W, A.y - 10); b.lineTo(0, A.y - 10); b.fill();
      const S = { x: 0, y: A.y - 10, w: W, h: H - A.y + 10 }; flBlotches(b, S, ['rgba(236,206,140,1)', 'rgba(250,228,175,1)', 'rgba(215,180,110,1)'], 30, R, 50, 150, 0.5); flSpeckle(b, S, ['rgba(160,110,40,.3)', 'rgba(255,255,255,.4)'], 1500, R, 2);
      b.strokeStyle = 'rgba(190,140,60,.25)'; b.lineWidth = 2; for (let i = 0; i < 30; i++) { const x = R() * W, y = A.y + R() * A.h, w = 40 + R() * 60; b.beginPath(); b.moveTo(x, y); b.quadraticCurveTo(x + w / 2, y - 6, x + w, y); b.stroke(); }
      for (let i = 0; i < 8; i++) emo(b, pick(['🐚', '🪸', '⭐']), A.x + R() * A.w, A.y + R() * A.h, 18);
      llProp(b, 'Plam_Green_01', 40, 520, 0.55); llProp(b, 'Plam_Green_02', 925, 530, 0.55); emo(b, '⛱️', 880, 150, 56); emo(b, '🏴‍☠️', 80, 140, 40);
    }); });
    for (const h of this.holes) { const o = INK_ON; INK_ON = false; c.fillStyle = 'rgba(120,80,30,.45)'; c.beginPath(); c.ellipse(h.x, h.y, 20, 9, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(80,50,20,.55)'; c.beginPath(); c.ellipse(h.x, h.y + 1, 12, 5, 0, 0, TAU); c.fill(); INK_ON = o; if (h.gold) emo(c, '💰', h.x, h.y - 4, 22); else emo(c, h.junk, h.x + 12, h.y - 6, 16); }
    drawBodies(c, this.bs, { under: (b) => { const o = INK_ON; INK_ON = false; const hc = b.heat > 0.75 ? '255,60,60' : b.heat > 0.45 ? '255,160,40' : b.heat > 0.2 ? '255,230,90' : '90,170,255'; c.lineWidth = 3; c.strokeStyle = `rgba(${hc},${0.5 + 0.3 * Math.sin(this.t * (4 + b.heat * 12))})`; c.beginPath(); c.ellipse(b.x, b.y + b.r * 0.9, b.r * (1.5 + b.heat * 0.6), b.r * 0.55, 0, 0, TAU); c.stroke(); INK_ON = o; },
      over: (b) => { if (b.dig > 0) { emo(c, '⛏️', b.x + 18, b.y - 10 + Math.sin(this.t * 30) * 5, 22); if (Math.random() < 0.3) puff(b.x + rand(-10, 10), b.y + 12, 14, 0.4); } } });
    hudTime(c, this.D - this.t); scoreChips(c, this.ps, (p) => this.sc[p.pid]);
  },
};

// ============ شرطة وحرامية ============
const Cops = {
  id: 'cops', controls: 'stick', label: TR('سرعة ⚡'),
  desc: TR('فريق حرامية وفريق شرطة! الحرامية بيسرقوا أكياس الدهب وبيرجّعوها على السيارة، والشرطة بيلحقوهم وبيحطّوهم بالسجن. الحرامي بيقدر يحرّر رفقاته إذا لمس السجن. بالجولة التانية بتتبدّل الأدوار.'),
  hint: TR('حرامي؟ خد الدهب 💰 ورجّعه عالسيارة 🚐. شرطي؟ المس الحرامية 🚓. الزر للسرعة'),
  init(ps) {
    this.ps = ps; this.n = ps.length; this.t = 0; this.endAt = null; this.sc = {}; ps.forEach((p) => (this.sc[p.pid] = 0));
    this.A = { x: 40, y: 76, w: 880, h: 444 }; this.van = { x: 120, y: 300 }; this.jail = { x: 820, y: 300, r: 56 };
    // الفرق: إذا نمط الفرق شغّال منستعمله، وإلا منقسم بالنص
    const tm = typeof teamMode !== 'undefined' && teamMode;
    this.side = {}; ps.forEach((p, i) => (this.side[p.pid] = tm ? (p.team === 1 ? 1 : 0) : i % 2));
    if (ps.length > 1 && ps.every((p) => this.side[p.pid] === this.side[ps[0].pid])) this.side[ps[ps.length - 1].pid] = 1 - this.side[ps[0].pid];
    this.round = 0; this.RT = 35; dropLayer('cops'); this.startRound();
  },
  isCop(p) { return this.side[p.pid] === (this.round === 0 ? 0 : 1); },
  startRound() {
    this.rt = 0; this.ph = 'play'; this.bags = []; for (let i = 0; i < 6; i++) this.addBag();
    this.bs = this.ps.map((p) => { const cop = this.isCop(p), b = mkBody(p, cop ? 760 + rand(-30, 30) : 160 + rand(-30, 30), rand(140, 460), 19); b.cop = cop; b.bag = 0; b.jail = 0; b.fx = cop ? -1 : 1; return b; });
    for (const p of this.ps) vibe(p, this.isCop(p) ? [200] : [60, 40, 60]);
    sfx('whoosh');
  },
  addBag() { const A = this.A; this.bags.push({ x: rand(A.x + 260, A.x + A.w - 260), y: rand(A.y + 40, A.y + A.h - 40), ph: rand(0, 6) }); },
  update(dt) {
    this.t += dt;
    if (this.ph === 'swap') { this.rt += dt; if (this.rt > 2.5) { this.round = 1; this.startRound(); } return; }
    this.rt += dt;
    stepBodies(this, dt, { acc: 860, fr: 0.08, dash: 520, A: this.A });
    for (const b of this.bs) {
      if (b.jail > 0) { b.x = lerp(b.x, this.jail.x + Math.cos(b.p.join) * 26, 0.2); b.y = lerp(b.y, this.jail.y + Math.sin(b.p.join) * 26, 0.2); b.vx = b.vy = 0; continue; }
      if (b.cop) { for (const q of this.bs) if (!q.cop && !q.jail && Math.hypot(q.x - b.x, q.y - b.y) < b.r + q.r) { q.jail = 1; if (q.bag) { q.bag = 0; this.addBag(); } this.sc[b.p.pid] += 60; sfx('honk'); popEmo(q.x, q.y - 30, '🚔'); vibe(q.p, [200, 80, 200]); shake(4); } continue; }
      if (b.bag) { b.vx *= 0.985; b.vy *= 0.985; }
      if (!b.bag) for (const g of this.bags) if (Math.hypot(g.x - b.x, g.y - b.y) < b.r + 16) { b.bag = 1; this.bags.splice(this.bags.indexOf(g), 1); sfx('coin'); break; }
      if (b.bag && Math.hypot(this.van.x - b.x, this.van.y - b.y) < 70) { b.bag = 0; this.sc[b.p.pid] += 100; this.addBag(); sfx('win'); burst(this.van.x, this.van.y, ['#ffd23f', '#fff'], 16, 220, 0.6, 5); popEmo(this.van.x, this.van.y - 50, '💰'); }
      if (Math.hypot(this.jail.x - b.x, this.jail.y - b.y) < this.jail.r + 12) for (const q of this.bs) if (q.jail) { q.jail = 0; q.x = this.jail.x - 90; q.vx = -300; sfx('boing'); popEmo(q.x, q.y - 30, '🔓'); }
    }
    const robs = this.bs.filter((b) => !b.cop);
    if (this.rt >= this.RT || (robs.length && robs.every((b) => b.jail))) {
      if (robs.length && robs.every((b) => b.jail)) for (const b of this.bs) if (b.cop) this.sc[b.p.pid] += 100;
      if (this.round === 0 && this.n > 1) { this.ph = 'swap'; this.rt = 0; sfx('ding'); }
      else if (endSoon(this, 0.8)) { this.over = true; this.ranking = rankBy(this.ps, (p) => this.sc[p.pid]); }
    }
  },
  bot(p) {
    const b = bodyOf(this, p); if (!b || b.jail) return; p.in.a = 0;
    if (b.cop) { const r = this.bs.filter((q) => !q.cop && !q.jail); if (!r.length) return; const tg = r.reduce((m, q) => (Math.hypot(q.x - b.x, q.y - b.y) < Math.hypot(m.x - b.x, m.y - b.y) ? q : m)); steer(p, tg.x + tg.vx * 0.25, tg.y + tg.vy * 0.25, b.x, b.y, 0.12); if (Math.hypot(tg.x - b.x, tg.y - b.y) < 150 && b.cd <= 0 && Math.random() < 0.05) p.in.a = 1; return; }
    let tx, ty; const jailed = this.bs.some((q) => q.jail);
    if (b.bag) { tx = this.van.x; ty = this.van.y; } else if (jailed && Math.random() < 0.5 && p.ai.free !== false) { tx = this.jail.x; ty = this.jail.y; } else { const g = this.bags.length ? this.bags.reduce((m, q) => (Math.hypot(q.x - b.x, q.y - b.y) < Math.hypot(m.x - b.x, m.y - b.y) ? q : m)) : null; if (!g) return; tx = g.x; ty = g.y; }
    let fx = tx - b.x, fy = ty - b.y; const l = Math.hypot(fx, fy) || 1; fx /= l; fy /= l;
    for (const q of this.bs) if (q.cop) { const dx = b.x - q.x, dy = b.y - q.y, d = Math.hypot(dx, dy) || 1; if (d < 150) { fx += (dx / d) * (150 - d) / 60; fy += (dy / d) * (150 - d) / 60; if (d < 90 && b.cd <= 0) p.in.a = 1; } }
    const m = Math.hypot(fx, fy) || 1; p.in.x = fx / m; p.in.y = fy / m; b.fx = p.in.x; b.fy = p.in.y;
  },
  draw(c) {
    const A = this.A, J = this.jail, V = this.van;
    drawLayer(c, 'cops', (b) => { llGround(b, 'forest', 81, 0, 0, W, H); flFrame(b, A, 20, 'stone', 12);
      flNoINK(() => { const R = llRng(81); flClip(b, A, 20); b.fillStyle = '#575d6b'; b.fillRect(A.x, A.y, A.w, A.h); flSpeckle(b, A, ['rgba(255,255,255,.15)', 'rgba(0,0,0,.25)'], 2000, R, 1.8); flCracks(b, A, 10, R);
        b.fillStyle = 'rgba(255,255,255,.75)'; for (let x = A.x + 40; x < A.x + A.w - 20; x += 70) b.fillRect(x, A.y + A.h / 2 - 3, 38, 6);
        b.fillStyle = '#c9ccd4'; b.fillRect(A.x, A.y, A.w, 40); b.fillRect(A.x, A.y + A.h - 40, A.w, 40); b.fillStyle = 'rgba(0,0,0,.15)'; for (let x = A.x; x < A.x + A.w; x += 44) { b.fillRect(x, A.y, 2, 40); b.fillRect(x, A.y + A.h - 40, 2, 40); }
        b.fillStyle = '#e6c35a'; b.beginPath(); b.arc(V.x, V.y, 80, 0, TAU); b.fill(); b.fillStyle = 'rgba(0,0,0,.12)'; b.beginPath(); b.arc(V.x, V.y, 70, 0, TAU); b.fill();
        b.fillStyle = '#3b4a7a'; b.beginPath(); b.arc(J.x, J.y, J.r + 10, 0, TAU); b.fill(); b.fillStyle = '#4f62a0'; b.beginPath(); b.arc(J.x, J.y, J.r, 0, TAU); b.fill();
        b.restore(); flInnerShadow(b, A, 20, 26, 0.35); }); });
    emo(c, '🚐', V.x, V.y - 6, 70); txt(c, TR('سيارة الحرامية'), V.x, V.y + 44, 12, '#fff');
    // السجن: قضبان
    { const o = INK_ON; INK_ON = false; c.strokeStyle = '#1b1f2e'; c.lineWidth = 5; for (let k = -4; k <= 4; k++) { const x = J.x + k * 13, h = Math.sqrt(Math.max(0, J.r * J.r - (k * 13) ** 2)); c.beginPath(); c.moveTo(x, J.y - h); c.lineTo(x, J.y + h); c.stroke(); } INK_ON = o; }
    for (const g of this.bags) emo(c, '💰', g.x, g.y - 4 + Math.sin(this.t * 4 + g.ph) * 3, 28);
    drawBodies(c, this.bs, { over: (b) => { emo(c, b.cop ? '👮' : '🦹', b.x, b.y - b.r - 28, 20); if (b.bag) emo(c, '💰', b.x + 16, b.y - 6, 20); } });
    const robs = this.bs.filter((b) => !b.cop), hc = hudC(c);
    hudTime(c, this.RT - this.rt);
    txt(hc, '🦹 ' + robs.filter((b) => !b.jail).length + '/' + robs.length, 300, 32, 18, '#fff', 'center', null);
    txt(hc, TR('جولة ') + (this.round + 1) + '/2', 660, 32, 16, '#ffe58a', 'center', null);
    if (this.ph === 'swap') { dim(0.5); title(c, TR('تبديل الأدوار! 🔄'), 480, 270, 46, '#ffd23f', '#1b2a57'); }
    scoreChips(c, this.ps, (p) => this.sc[p.pid], 512);
  },
};

// ============ الأجوبة المضحكة ============
const PROMPTS = [
  'شو أسوأ هدية ممكن تجيبها لحماتك؟', 'شو أغرب شي ممكن تلاقيه بتلاجة جيرانك؟', 'اسم مطعم ما حدا بيفوت عليه', 'شو أول شي بتعمله إذا صرت رئيس؟', 'أسوأ اسم لقطّة',
  'شو بيقول البابا لما يشوف فاتورة الكهربا؟', 'جملة ما بدك تسمعها من الحلاق', 'شو أغرب سبب لتأخيرك على الشغل؟', 'شو كان اسم الديناصورات لو كانوا عرب؟', 'أسوأ نصيحة ممكن تعطيها لعريس',
  'شو مكتوب على قبر أكسل إنسان؟', 'أسوأ مكان لتعمل فيه عيد ميلاد', 'شو بيحلم فيه الكرسي؟', 'شو السر يلي مخبّيته الجدّة؟', 'اختراع جديد ما حدا محتاجه',
  'شو أسوأ شي ممكن تقوله بأول يوم شغل؟', 'شو بيقول الطبّاخ لما يحرق الأكل؟', 'شعار جديد لشركة بندورة', 'شو صار مع الجوارب يلي بتضيع بالغسالة؟', 'أسوأ اسم لفرقة غنا',
  'شو أكتر جملة بتنقال بالسهرات؟', 'شو بيعمل القمر بالنهار؟', 'ليش الدجاجة قطعت الطريق؟', 'شو أغرب أكلة ممكن تنطلب بالمطعم؟', 'شو أسوأ لعبة ممكن تنباع للأطفال؟',
];
const BOT_ANS = ['صحن فلافل بارد 🥙', 'كيلو بصل', 'جرابات مستعملة', 'ريموت التلفزيون الضايع', 'قطّة الجيران', 'عمّو أبو صطيف', 'فاتورة مي', 'كاسة شاي بلا سكر', 'نص سندويشة', 'بطاطا مقلية من الأسبوع الماضي', 'شبشب أزرق', 'صورة عرس قديمة', 'منقل مشاوي', 'مكنسة كهربا', 'خيارة', 'قنينة كاتشب فاضية', 'أغنية فيروز الصبح', 'زيت زيتون', 'تيتا', 'رسالة صوتية 5 دقايق'];
const Answers = {
  id: 'answers', controls: 'write', label: '✍️',
  desc: TR('بيطلع سؤال على الشاشة، وكل واحد بيكتب أهضم جواب من جواله. بعدين بتطلع كل الأجوبة بدون أسامي، والكل بيصوّت على الأهضم. كل صوت بـ100 نقطة! 3 جولات.'),
  hint: TR('اكتب جواب مضحك وقصير، وبعدين صوّت على أهضم جواب (مش جوابك 😉)'),
  ui() { return { layout: 'info', title: TR('جهّزوا أصابعكم ✍️'), text: TR('السؤال رح يطلع على الشاشة الكبيرة') }; },
  init(ps) { this.ps = ps; this.t = 0; this.R = 3; this.ri = -1; this.tot = {}; ps.forEach((p) => (this.tot[p.pid] = 0)); this.pool = shuffle(PROMPTS.slice()); this.ph = 'ready'; this.ans = {}; this.votes = {}; },
  start() { this.next(); },
  next() {
    this.ri++; if (this.ri >= this.R) { this.over = true; this.ranking = rankBy(this.ps, (p) => this.tot[p.pid]); return; }
    this.q = this.pool[this.ri % this.pool.length]; this.ph = 'write'; this.t = 0; this.ans = {}; this.votes = {}; this.WT = 45; sfx('ding');
    for (const p of this.ps) setUI(p, { layout: 'write', title: TR('جولة ') + (this.ri + 1) + '/' + this.R, prompt: TR(this.q), max: 50, ideas: shuffle(BOT_ANS.slice()).slice(0, 6) });
  },
  startVote() {
    this.ph = 'vote'; this.t = 0; this.VT = 25; sfx('whoosh');
    this.list = shuffle(this.ps.filter((p) => this.ans[p.pid]).map((p) => ({ p, text: this.ans[p.pid] })));
    if (this.list.length < 2) { this.ph = 'show'; this.t = 0; return; }
    for (const p of this.ps) setUI(p, { layout: 'pick', cols: this.list.length <= 4 ? 1 : 2, title: TR('صوّت على الأهضم 😂'), options: this.list.map((a) => ({ text: a.text, dis: a.p === p })) });
  },
  reveal() {
    this.ph = 'show'; this.t = 0; const cnt = new Map(); for (const k in this.votes) { const a = this.list[this.votes[k]]; if (a) cnt.set(a.p, (cnt.get(a.p) || 0) + 1); }
    this.cnt = cnt; const voters = Object.keys(this.votes).length;
    for (const a of this.list) { const n = cnt.get(a.p) || 0; a.v = n; a.pts = n * 100 + (n > 0 && n === voters - 0 && voters > 1 ? 200 : 0); this.tot[a.p.pid] += a.pts; }
    sfx('win');
    for (const p of this.ps) { const a = this.list.find((q) => q.p === p); setUI(p, { layout: 'info', title: a ? (a.v ? '😂 +' + a.pts : TR('ولا صوت 😅')) : TR('ما كتبت شي 🤐'), text: TR('المجموع ') + this.tot[p.pid], mood: a && a.v ? 'good' : null }); }
  },
  update(dt) {
    this.t += dt;
    if (this.ph === 'write') { const on = this.ps.filter((p) => p.online && !p.bot); if (this.t >= this.WT || (this.ps.every((p) => this.ans[p.pid] || !p.online))) this.startVote(); }
    else if (this.ph === 'vote') { if (this.t >= this.VT || this.ps.every((p) => this.votes[p.pid] != null || !p.online || this.list.every((a) => a.p === p))) this.reveal(); }
    else if (this.ph === 'show' && this.t > 6) this.next();
  },
  input(p, d) {
    if (this.ph === 'write' && typeof d.txt === 'string' && !this.ans[p.pid]) { const v = d.txt.replace(/\s+/g, ' ').trim().slice(0, 50); if (v) { this.ans[p.pid] = v; sfx('tap'); setUI(p, { layout: 'info', title: TR('وصل جوابك ✅'), text: TR('استنى الباقيين…') }); } }
    else if (this.ph === 'vote' && d.c != null && this.votes[p.pid] == null) { const i = Number(d.c); if (i >= 0 && i < this.list.length && this.list[i].p !== p) { this.votes[p.pid] = i; sfx('tap'); } }
  },
  bot(p) {
    const ai = p.ai;
    if (this.ph === 'write' && !this.ans[p.pid]) { if (ai.r !== this.ri) { ai.r = this.ri; ai.at = rand(4, 14); } if (this.t > ai.at) { const used = new Set(Object.values(this.ans)), ok = BOT_ANS.filter((a) => !used.has(a)); this.input(p, { txt: pick(ok.length ? ok : BOT_ANS) }); } }
    if (this.ph === 'vote' && this.votes[p.pid] == null) { if (ai.v !== this.ri) { ai.v = this.ri; ai.at = rand(2, 8); } if (this.t > ai.at) { const ok = this.list.map((a, i) => (a.p !== p ? i : -1)).filter((i) => i >= 0); if (ok.length) this.input(p, { c: pick(ok) }); } }
  },
  draw(c) {
    drawLayer(c, 'answers', (b) => { const g = b.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5b2a86'); g.addColorStop(1, '#2a1660'); b.fillStyle = g; b.fillRect(0, 0, W, H);
      flNoINK(() => { const R = llRng(5); for (let i = 0; i < 40; i++) { b.globalAlpha = 0.08 + R() * 0.12; emo(b, pick(['😂', '🤣', '😆', '💬', '✍️', '⭐']), R() * W, R() * H, 20 + R() * 30); } b.globalAlpha = 1;
        for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; b.fillStyle = 'rgba(255,255,255,.04)'; b.beginPath(); b.moveTo(480, 300); b.arc(480, 300, 700, a, a + 0.18); b.fill(); } }); });
    const hc = hudC(c);
    // السؤال
    panel(c, 90, 48, 780, 96, 26, '#1d3f7a'); txt(c, this.q ? TR(this.q) : TR('جاهزين؟'), 480, 96, 30, '#fff', 'center', null, 740);
    if (this.ph === 'write') {
      const k = 1 - this.t / this.WT; rrect(c, 120, 150, 720, 10, 5); c.fillStyle = 'rgba(255,255,255,.15)'; c.fill(); rrect(c, 120, 150, 720 * Math.max(0, k), 10, 5); c.fillStyle = k < 0.3 ? '#ff4d6d' : '#ffd23f'; c.fill();
      title(c, TR('اكتبوا أجوبتكم! ✍️'), 480, 250, 40, '#ffd23f', '#1b1140');
      const n = this.ps.length, gap = Math.min(110, 860 / n);
      this.ps.forEach((p, i) => { const x = 480 + (i - (n - 1) / 2) * gap, y = 420, ok = !!this.ans[p.pid]; blob(c, x, y + (ok ? 0 : Math.sin(this.t * 6 + i) * 3), 24, p.color, { name: p.name, nameSize: 13, happy: ok }); emo(c, ok ? '✅' : '✍️', x + 22, y - 34, 22); });
    } else if (this.ph === 'vote' || this.ph === 'show') {
      const L = this.list || [], n = L.length, cols = n <= 4 ? 2 : n <= 6 ? 3 : 4, rows = Math.ceil(n / cols), cw = (840 - (cols - 1) * 14) / cols, ch = Math.min(110, (330 - (rows - 1) * 12) / rows);
      if (this.ph === 'vote') { const k = 1 - this.t / this.VT; rrect(c, 120, 150, 720, 10, 5); c.fillStyle = 'rgba(255,255,255,.15)'; c.fill(); rrect(c, 120, 150, 720 * Math.max(0, k), 10, 5); c.fillStyle = '#3ee08f'; c.fill(); }
      const best = Math.max(0, ...L.map((a) => a.v || 0));
      L.forEach((a, i) => {
        const x = 60 + (i % cols) * (cw + 14), y = 176 + ((i / cols) | 0) * (ch + 12), win = this.ph === 'show' && a.v === best && best > 0, ap = ease(Math.min(1, (this.t - i * 0.08) * 3));
        c.save(); c.globalAlpha = ap; c.translate(0, (1 - ap) * 30);
        rrect(c, x, y + 5, cw, ch, 18); c.fillStyle = 'rgba(0,0,0,.3)'; c.fill(); rrect(c, x, y, cw, ch, 18); c.fillStyle = win ? '#ffd23f' : '#ffffff'; c.fill();
        txt(c, a.text, x + cw / 2, y + ch / 2 - (this.ph === 'show' ? 10 : 0), Math.min(24, ch * 0.24), '#1b1140', 'center', null, cw - 24);
        if (this.ph === 'show') { blob(c, x + 26, y + ch - 22, 14, a.p.color, { noShadow: true, happy: win }); txt(c, a.p.name, x + 48, y + ch - 20, 13, '#1b1140', 'left', null); if (a.v) txt(c, '😂 ' + a.v + '  +' + a.pts, x + cw - 16, y + ch - 20, 15, '#2f9e44', 'right', null); if (win) crown(c, x + cw - 22, y - 6, 12); }
        c.restore();
      });
      if (this.ph === 'vote') txt(hc, TR('صوّتوا من جوالاتكم! ') + Object.keys(this.votes).length + '/' + this.ps.length, 480, 520, 16, '#fff', 'center', null);
    }
    txt(hc, TR('جولة ') + Math.max(1, this.ri + 1) + '/' + this.R, 150, 30, 15, 'rgba(255,255,255,.85)', 'center', null);
  },
};

// ============ أسئلة ومعلومات ============
// [سؤال، جواب صح، 3 أجوبة غلط، إيموجي]
const TRIVIA = [
  ['شو عاصمة لبنان؟', 'بيروت', ['طرابلس', 'صيدا', 'جبيل'], '🇱🇧'], ['شو عاصمة سوريا؟', 'دمشق', ['حلب', 'حمص', 'اللاذقية'], '🇸🇾'], ['شو عاصمة مصر؟', 'القاهرة', ['الإسكندرية', 'أسوان', 'الأقصر'], '🇪🇬'],
  ['شو عاصمة الأردن؟', 'عمّان', ['إربد', 'العقبة', 'الزرقاء'], '🇯🇴'], ['شو عاصمة السعودية؟', 'الرياض', ['جدة', 'مكة', 'الدمام'], '🇸🇦'], ['شو عاصمة تركيا؟', 'أنقرة', ['إسطنبول', 'إزمير', 'أنطاليا'], '🇹🇷'],
  ['شو عاصمة المغرب؟', 'الرباط', ['الدار البيضاء', 'مراكش', 'فاس'], '🇲🇦'], ['شو عاصمة العراق؟', 'بغداد', ['البصرة', 'الموصل', 'أربيل'], '🇮🇶'], ['شو عاصمة فرنسا؟', 'باريس', ['ليون', 'مرسيليا', 'نيس'], '🇫🇷'],
  ['كم رجل عند العنكبوت؟', '8', ['6', '10', '4'], '🕷️'], ['شو أسرع حيوان بري؟', 'الفهد', ['الأسد', 'الحصان', 'الغزال'], '🐆'], ['شو أكبر حيوان بالعالم؟', 'الحوت الأزرق', ['الفيل', 'القرش', 'الزرافة'], '🐋'],
  ['شو الحيوان اللي بيقولوا عنه سفينة الصحراء؟', 'الجمل', ['الحصان', 'الحمار', 'الماعز'], '🐪'], ['أي حيوان بينام وهو واقف؟', 'الحصان', ['القطة', 'الكلب', 'الأرنب'], '🐴'], ['كم قلب عند الأخطبوط؟', '3', ['1', '2', '8'], '🐙'],
  ['شو أكبر كوكب بالمجموعة الشمسية؟', 'المشتري', ['زحل', 'الأرض', 'المريخ'], '🪐'], ['شو أقرب نجمة للأرض؟', 'الشمس', ['القمر', 'المريخ', 'سهيل'], '☀️'], ['شو الكوكب الأحمر؟', 'المريخ', ['الزهرة', 'عطارد', 'نبتون'], '🔴'],
  ['كم يوم بالسنة الكبيسة؟', '366', ['365', '364', '360'], '📅'], ['كم دقيقة بالساعة؟', '60', ['100', '30', '90'], '⏰'], ['كم لاعب بفريق كرة القدم بالملعب؟', '11', ['10', '9', '12'], '⚽'],
  ['شو المكوّن الأساسي بالحمّص؟', 'الحمّص', ['الفول', 'العدس', 'الفاصوليا'], '🥣'], ['من شو بتنعمل الفلافل؟', 'حمّص أو فول', ['رز', 'بطاطا', 'طحين'], '🧆'], ['شو المكوّن الأساسي بالتبّولة؟', 'البقدونس', ['النعنع', 'الخس', 'السبانخ'], '🥗'],
  ['من وين بيجي العسل؟', 'النحل', ['الفراشات', 'النمل', 'الدبابير'], '🍯'], ['شو لون الزمرّد؟', 'أخضر', ['أحمر', 'أزرق', 'أصفر'], '💎'], ['شو بتعطينا البقرة؟', 'حليب', ['بيض', 'صوف', 'عسل'], '🐄'],
  ['أطول نهر بالعالم؟', 'النيل', ['الأمازون', 'الفرات', 'الدانوب'], '🌊'], ['أعلى جبل بالعالم؟', 'إيفرست', ['كليمنجارو', 'الألب', 'جبل الشيخ'], '🏔️'], ['أكبر محيط بالعالم؟', 'الهادئ', ['الأطلسي', 'الهندي', 'المتجمد'], '🌏'],
  ['أكبر صحراء حارة بالعالم؟', 'الصحراء الكبرى', ['الربع الخالي', 'صحراء سيناء', 'جوبي'], '🏜️'], ['بأي بلد الأهرامات؟', 'مصر', ['المكسيك', 'العراق', 'السودان'], '🔺'], ['بأي بلد برج إيفل؟', 'فرنسا', ['إيطاليا', 'إسبانيا', 'ألمانيا'], '🗼'],
  ['كم لون بقوس قزح؟', '7', ['5', '6', '8'], '🌈'], ['شو بتشرب النباتات لتعيش؟', 'مي', ['حليب', 'زيت', 'عصير'], '🌱'], ['شو الغاز اللي منتنفّسه لنعيش؟', 'الأكسجين', ['الهيدروجين', 'ثاني أكسيد الكربون', 'الهيليوم'], '💨'],
  ['كم عضمة بجسم الإنسان البالغ تقريباً؟', '206', ['150', '300', '100'], '🦴'], ['شو أكبر عضو بجسم الإنسان؟', 'الجلد', ['الكبد', 'القلب', 'الرئة'], '🫀'], ['كم سن عند الإنسان البالغ؟', '32', ['28', '30', '36'], '🦷'],
  ['مين بيلعب بالمونديال كل…؟', '4 سنين', ['سنتين', '5 سنين', 'كل سنة'], '🏆'], ['كرة السلة، كم نقطة للرمية البعيدة؟', '3', ['2', '1', '4'], '🏀'], ['بأي رياضة في «كش ملك»؟', 'الشطرنج', ['الطاولة', 'البلياردو', 'التنس'], '♟️'],
  ['شو اسم أكبر قارة؟', 'آسيا', ['أفريقيا', 'أوروبا', 'أمريكا'], '🌍'], ['كم قارة بالعالم؟', '7', ['5', '6', '8'], '🗺️'], ['شو البحر اللي ما فيه سمك تقريباً؟', 'البحر الميت', ['البحر الأحمر', 'المتوسط', 'الأسود'], '🧂'],
  ['أي فاكهة فيها أكتر فيتامين C؟', 'البرتقال', ['الموز', 'التفاح', 'العنب'], '🍊'], ['شو الحيوان اللي بيعيش بالمي وعلى الأرض؟', 'الضفدع', ['السمكة', 'القطة', 'الطير'], '🐸'], ['كم جناح عند النحلة؟', '4', ['2', '6', '8'], '🐝'],
  ['شو لون دم الأخطبوط؟', 'أزرق', ['أحمر', 'أخضر', 'أسود'], '🐙'], ['شو أكبر طير بالعالم؟', 'النعامة', ['النسر', 'البطريق', 'البجعة'], '🪶'], ['شو الحيوان اللي عنده أطول رقبة؟', 'الزرافة', ['الجمل', 'الحصان', 'الفيل'], '🦒'],
];
const Trivia = {
  id: 'trivia', controls: 'choice', label: '❓',
  desc: TR('أسئلة معلومات عامة عن الأكل والبلاد والحيوانات والرياضة! السؤال بيطلع على الشاشة والأجوبة على جوالك. الأسرع بالجواب الصح بياخد نقاط أكتر.'),
  hint: TR('اقرا السؤال على الشاشة الكبيرة واختار الجواب الصح من جوالك بسرعة!'),
  TL: 12,
  ui() { return { layout: 'info', title: TR('استعد! 🧠'), text: TR('الأجوبة رح تطلع هون على جوالك') }; },
  init(ps) { this.ps = ps; this.N = 8; this.q = -1; this.tot = {}; ps.forEach((p) => (this.tot[p.pid] = 0)); this.ph = 'ready'; this.t = 0; this.pool = shuffle(TRIVIA.slice()); this.cur = null; this.ans = {}; dropLayer('trivia'); },
  start() { this.next(); },
  next() {
    this.q++; if (this.q >= this.N) { this.over = true; this.ranking = rankBy(this.ps, (p) => this.tot[p.pid]); return; }
    const [q, a, w, e] = this.pool[this.q % this.pool.length], opts = shuffle([a, ...w]);
    this.cur = { text: q, opts, ci: opts.indexOf(a), ans: a, e }; this.ph = 'ask'; this.t = 0; this.ans = {}; sfx('ding');
    for (const p of this.ps) setUI(p, { layout: 'choice', title: TR('سؤال ') + (this.q + 1) + '/' + this.N, options: opts.map((v) => ({ text: TR(v) })) });
  },
  reveal: Quiz.reveal, update: Quiz.update, input: Quiz.input,
  bot(p) { if (this.ph !== 'ask' || this.ans[p.pid]) return; const ai = p.ai; if (ai.q !== this.q) { ai.q = this.q; ai.at = rand(2.5, 9); } if (this.t > ai.at) this.input(p, { c: Math.random() < 0.6 ? this.cur.ci : randi(0, 3) }); },
  draw(c) {
    drawLayer(c, 'trivia', (b) => { const g = b.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1e5fa8'); g.addColorStop(1, '#13306b'); b.fillStyle = g; b.fillRect(0, 0, W, H);
      flNoINK(() => { for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU; b.fillStyle = 'rgba(255,255,255,.035)'; b.beginPath(); b.moveTo(480, 130); b.arc(480, 130, 800, a, a + 0.2); b.fill(); } const R = llRng(3); for (let i = 0; i < 30; i++) { b.globalAlpha = 0.07 + R() * 0.08; emo(b, pick(['❓', '💡', '🧠', '⭐', '📚']), R() * W, R() * H, 18 + R() * 26); } b.globalAlpha = 1; }); });
    const q = this.cur, rev = this.ph === 'reveal', hc = hudC(c);
    txt(hc, this.ph === 'ready' ? TR('جاهزين؟') : TR('سؤال ') + (this.q + 1) + TR(' من ') + this.N, 480, 26, 18, '#fff');
    panel(c, 110, 44, 740, 142, 26, '#1d3f7a');
    if (q) { emo(c, q.e, 168, 115, 54); txt(c, TR(q.text), 500, 115, 30, '#fff', 'center', null, 590); } else txt(c, '❓❓❓', 480, 115, 50, '#fff', 'center', null);
    if (this.ph === 'ask') { const k = 1 - this.t / this.TL; rrect(c, 140, 196, 680, 10, 5); c.fillStyle = 'rgba(255,255,255,.15)'; c.fill(); rrect(c, 140, 196, 680 * k, 10, 5); c.fillStyle = k < 0.3 ? '#ff4d6d' : '#ffd23f'; c.fill(); }
    for (let i = 0; i < 4; i++) {
      const x = i % 2 ? 490 : 140, y = i < 2 ? 222 : 316, w = 330, h = 82, good = q && i === q.ci;
      c.globalAlpha = rev && !good ? 0.28 : 1; chBox(c, i, x, y, w, h, 20);
      if (rev && good) { c.lineWidth = 6; c.strokeStyle = '#fff'; c.stroke(); }
      shapeIcon(c, i, x + w - 30, y + h / 2, 14, 'rgba(255,255,255,.85)');
      txt(c, q ? TR(q.opts[i]) : '?', x + w / 2 - 10, y + h / 2 + 2, 28, '#fff', 'center', 'rgba(0,0,0,.25)', w - 70);
      if (rev) { let k = 0; for (const p of this.ps) { const a = this.ans[p.pid]; if (a && a.i === i) { blob(c, x + 24 + k * 22, y + h - 16, 10, p.color, { noShadow: true }); k++; } } }
      c.globalAlpha = 1;
    }
    const n = this.ps.length, gap = Math.min(110, 860 / n);
    this.ps.forEach((p, i) => { const x = 480 + (i - (n - 1) / 2) * gap, y = 456, a = this.ans[p.pid];
      blob(c, x, y, 18, p.color, { name: p.name, nameSize: 13, happy: rev && a && q && a.i === q.ci, dead: rev && (!a || a.i !== q.ci), alpha: p.online ? 1 : 0.4 });
      if (this.ph === 'ask' && a) txt(c, '✓', x, y + 32, 18, '#3ee08f'); if (rev && a && a.pts) txt(c, '+' + a.pts, x, y + 32, 15, '#3ee08f'); txt(c, this.tot[p.pid], x, y + 52, 13, 'rgba(255,255,255,.6)', 'center', null); });
  },
};

Object.assign(IMPL, { pillow: Pillow, treasure: Treasure, cops: Cops, answers: Answers, trivia: Trivia });
const GAMES = GAME_META.map((m) => Object.assign(IMPL[m.id], { title: m.title, meta: m, color: m.c1 }));
