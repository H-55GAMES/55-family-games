// 55 Family Games - الدفعة 4: ألعاب مضحكة
'use strict';
function timeUp(g) { return g.t >= g.D; }
function gbg(b, c1, c2) { const g = b.createLinearGradient(0, 0, 0, H); g.addColorStop(0, c1); g.addColorStop(1, c2); b.fillStyle = g; b.fillRect(0, 0, W, H); }
function gtiles(b, x, y, w, h, s, a, c) { b.fillStyle = a; b.fillRect(x, y, w, h); b.fillStyle = c; for (let i = 0; i * s < w; i++) for (let j = 0; j * s < h; j++) if ((i + j) % 2) b.fillRect(x + i * s, y + j * s, Math.min(s, w - i * s), Math.min(s, h - j * s)); }
function gnear(list, x, y, ok) { let best = null, bd = 1e9; for (const o of list) { if (ok && !ok(o)) continue; const d = Math.hypot(o.x - x, o.y - y); if (d < bd) { bd = d; best = o; } } return best; }

// ============ 1) النودلز اللزقة ============
const Noodle = {
  id: 'noodle', controls: 'stick', label: TR('سحبة ⚡'),
  desc: TR('كل اتنين مربوطين ببعض بنودلز مطّاطة! لمّوا النجوم سوا، بس إذا كل واحد راح على جهة… النودلز بتشدّكم لعند بعض 😂 الفريق اللي بيلم أكتر بيربح.'),
  hint: TR('اتفق مع اللي مربوط فيك وروحوا سوا عالنجوم'),
  init(ps) {
    this.t = 0; this.D = 70; this.endAt = null; this.A = { x: 40, y: 70, w: 880, h: 450 };
    this.bs = spawnFree(ps, [], this.A, 20); const ord = shuffle(this.bs.slice()); this.links = []; this.grp = new Map(); this.sc = [];
    let g = 0; for (let i = 0; i < ord.length; i += 2) { const a = ord[i], b = ord[i + 1]; this.grp.set(a, g); if (b) { this.grp.set(b, g); this.links.push([a, b]); if (i + 3 === ord.length) { const c = ord[i + 2]; this.grp.set(c, g); this.links.push([b, c]); i++; } } this.sc.push(0); g++; }
    for (const [a, b] of this.links) { b.x = a.x + 60; b.y = a.y; }
    this.stars = []; for (let i = 0; i < 5; i++) this.spawnStar();
  },
  spawnStar() { const A = this.A; this.stars.push({ x: rand(A.x + 40, A.x + A.w - 40), y: rand(A.y + 40, A.y + A.h - 40), v: Math.random() < 0.15 ? 3 : 1, t: 0 }); },
  update(dt) {
    this.t += dt;
    stepBodies(this, dt, { acc: 900, fr: 0.08, dash: 430, A: this.A });
    for (const [a, b] of this.links) { const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1; if (d > 100) { const f = (d - 100) * 14 * dt, nx = dx / d, ny = dy / d; a.vx += nx * f; a.vy += ny * f; b.vx -= nx * f; b.vy -= ny * f; if (d > 170) { const o = (d - 170) / 2; a.x += nx * o; a.y += ny * o; b.x -= nx * o; b.y -= ny * o; } } }
    for (const s of [...this.stars]) { s.t += dt; for (const b of this.bs) if (Math.hypot(b.x - s.x, b.y - s.y) < b.r + 16) { this.sc[this.grp.get(b)] += s.v; this.stars.splice(this.stars.indexOf(s), 1); this.spawnStar(); sfx('coin'); burst(s.x, s.y, '#ffd23f', 10, 200, 0.5, 5); popEmo(s.x, s.y - 20, '+' + s.v); break; } }
    if (timeUp(this) && endSoon(this, 0.3)) { this.over = true; this.ranking = rankBy(this.bs.map((b) => b.p), (p) => this.sc[this.grp.get(bodyOf(this, p))]); }
  },
  bot(p) {
    const b = bodyOf(this, p); if (!b) return; const s = gnear(this.stars, b.x, b.y); p.in.a = 0;
    if (s) { steer(p, s.x, s.y, b.x, b.y, 0.3); if (Math.hypot(s.x - b.x, s.y - b.y) < 140 && b.cd <= 0 && Math.random() < 0.05) p.in.a = 1; }
  },
  draw(c) {
    drawLayer(c, 'noodle', (b) => { gbg(b, '#7c2d12', '#431407'); gtiles(b, this.A.x, this.A.y, this.A.w, this.A.h, 40, '#fef3c7', '#ef4444'); b.strokeStyle = '#7c2d12'; b.lineWidth = 6; rrect(b, this.A.x, this.A.y, this.A.w, this.A.h, 18); b.stroke(); for (const [x, y] of [[90, 40], [870, 40]]) emo(b, '🍜', x, y, 40); });
    for (const s of this.stars) emo(c, s.v > 1 ? '🌟' : '⭐', s.x, s.y + Math.sin(s.t * 5) * 3, s.v > 1 ? 34 : 28);
    for (const [a, b] of this.links) {
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, d = Math.hypot(b.x - a.x, b.y - a.y), sag = Math.max(0, 110 - d) * 0.5 + Math.sin(this.t * 6) * 6;
      for (const [w, col] of [[11, '#b45309'], [7, '#fcd34d']]) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(a.x, a.y + 6); c.quadraticCurveTo(mx, my + 6 + sag, b.x, b.y + 6); c.stroke(); }
    }
    drawBodies(c, this.bs);
    hudTime(c, this.D - this.t); scoreChips(c, this.bs.map((b) => b.p), (p) => this.sc[this.grp.get(bodyOf(this, p))]);
  },
};

// ============ 2) الأرض الصابون ============
const Soap = {
  id: 'soap', controls: 'stick', label: TR('دفشة ⚡'),
  desc: TR('الأرض كلها صابون وبتزحلق كتير! ادفشوا بعض لتوقعوا بالمي. البطّات بتطيّركم إذا خبطتوا فيها 🦆 آخر واحد بيضل فوق بيربح.'),
  hint: TR('امشي شوي شوي لأنك بتزحلق، وادفش غيرك بالزر'),
  init(ps) {
    this.t = 0; this.n = ps.length; this.endAt = null; this.A = { x: 120, y: 100, w: 720, h: 390 };
    this.bs = spawnRing(ps, 480, 295, 230, 120, 20);
    this.ducks = [0, 1, 2].map((i) => ({ t: 'c', x: 300 + i * 180, y: 295 + (i - 1) * 60, r: 24, vx: rand(-60, 60), vy: rand(-60, 60), hit: 0 }));
  },
  update(dt) {
    this.t += dt;
    for (const d of this.ducks) { d.x += d.vx * dt; d.y += d.vy * dt; if (d.x < this.A.x + 60 || d.x > this.A.x + this.A.w - 60) d.vx *= -1; if (d.y < this.A.y + 50 || d.y > this.A.y + this.A.h - 50) d.vy *= -1; d.hit -= dt; }
    stepBodies(this, dt, { acc: 480, fr: 0.3, dash: 420, obs: this.ducks, onHit: (a, b) => { for (let i = 0; i < 4; i++) popBubble((a.x + b.x) / 2 + rand(-20, 20), (a.y + b.y) / 2 + rand(-20, 20)); } });
    for (const b of this.bs) if (b.alive && (b.x < this.A.x - 6 || b.x > this.A.x + this.A.w + 6 || b.y < this.A.y - 6 || b.y > this.A.y + this.A.h + 6)) { knock(this, b, TR('تزحلقت! 🫧')); sfx('plop'); }
    const left = this.bs.filter((b) => b.alive).length;
    if ((this.n > 1 ? left <= 1 : left === 0 || this.t > 30) || this.t > 75) if (endSoon(this)) { this.over = true; this.ranking = elimRank(this); }
  },
  bot(p) {
    const b = bodyOf(this, p); if (!b || !b.alive) return; p.in.a = 0;
    const o = gnear(this.bs, b.x, b.y, (q) => q.alive && q !== b), cx = 480, cy = 295;
    let tx = cx, ty = cy; if (o) { tx = (o.x * 2 + cx) / 3; ty = (o.y * 2 + cy) / 3; }
    const edge = Math.min(b.x - this.A.x, this.A.x + this.A.w - b.x, b.y - this.A.y, this.A.y + this.A.h - b.y), sp = Math.hypot(b.vx, b.vy); if (edge < 120 || sp > 260) { tx = cx; ty = cy; }
    steer(p, tx, ty, b.x, b.y, 0.15); if (o && Math.hypot(o.x - b.x, o.y - b.y) < 80 && b.cd <= 0 && edge > 130 && Math.random() < 0.05) p.in.a = 1;
  },
  draw(c) {
    const A = this.A;
    drawLayer(c, 'soap', (b) => {
      gtiles(b, 0, 0, W, H, 48, '#5eead4', '#2dd4bf'); b.fillStyle = 'rgba(14,116,144,.25)'; b.fillRect(0, 0, W, H);
      rrect(b, A.x - 26, A.y - 26, A.w + 52, A.h + 52, 60); b.fillStyle = '#38bdf8'; b.fill();
      rrect(b, A.x, A.y, A.w, A.h, 30); b.fillStyle = '#f8fafc'; b.fill(); b.fillStyle = 'rgba(186,230,253,.6)'; for (let i = 0; i < 40; i++) { b.beginPath(); b.arc(A.x + rand(20, A.w - 20), A.y + rand(20, A.h - 20), rand(6, 22), 0, TAU); b.fill(); }
      for (const [x, y] of [[60, 50], [900, 50], [60, 500], [900, 500]]) emo(b, '🧼', x, y, 40);
    });
    for (const d of this.ducks) { circle(c, d.x, d.y + 8, d.r, 'rgba(0,0,0,.15)'); c.save(); c.translate(d.x, d.y); if (d.vx < 0) c.scale(-1, 1); emo(c, '🦆', 0, 0, d.hit > 0 ? 56 : 46); c.restore(); }
    drawBodies(c, this.bs);
    rrect(c, 380, 14, 200, 36, 18); c.fillStyle = 'rgba(14,6,40,.55)'; c.fill(); txt(c, aliveText(this.bs.filter((b) => b.alive).length), 480, 32, 17, '#fff', 'center', null);
  },
};
function popBubble(x, y) { flyers.push({ x, y, vx: rand(-30, 30), vy: -rand(40, 90), life: 0.9, e: '🫧', only: true }); }

// ============ 3) البالون المنفوخ ============
const Pump = {
  id: 'pump', controls: 'tap', label: TR('نفّخ! 🎈'),
  desc: TR('كل ضغطة بتنفخ بالونك أكتر! الأكبر بآخر الوقت بيربح… بس إذا نفخته زيادة بيفقع بوجهك 💥 انتبه لما يبلّش يرجف! 3 جولات.'),
  hint: TR('انفخ، ووقّف لما البالون يبلّش يرجف كتير'),
  init(ps) { this.ps = ps; this.R = 3; this.r = -1; this.tot = {}; ps.forEach((p) => (this.tot[p.pid] = 0)); this.t = 0; this.st = {}; this.ph = 'ready'; },
  start() { this.next(); },
  next() {
    this.r++; if (this.r >= this.R) { this.over = true; this.ranking = rankBy(this.ps, (p) => this.tot[p.pid]); return; }
    this.ph = 'pump'; this.t = 0; this.st = {};
    for (const p of this.ps) { this.st[p.pid] = { n: 0, lim: Math.floor(rand(16, 38)), pop: 0, pt: 0, sq: 0 }; setUI(p, { layout: 'tap', label: TR('نفّخ! 🎈'), title: TR('الجولة') + ' ' + (this.r + 1) + '/' + this.R }); }
  },
  input(p, d) {
    if (!d.tap || this.ph !== 'pump') return; const s = this.st[p.pid]; if (!s || s.pop) return;
    s.n++; s.sq = 0.12; if (s.n % 3 === 0) sfx('tap');
    if (s.n >= s.lim) { s.pop = this.t; sfx('boom'); shake(5); const [x, y] = this.bpos(p); sparkle(x, y, 120); puff(x, y, 90, 0.7); burst(x, y, p.color, 22, 320, 0.7, 6); vibe(p, [250]); setUI(p, { layout: 'info', title: TR('فقع! 💥'), text: '😵', mood: 'bad', avatar: true }); }
  },
  col(p) { const n = this.ps.length, w = Math.min(150, 900 / n); return 480 - (w * n) / 2 + w * (this.ps.indexOf(p) + 0.5); },
  rad(s) { const w = Math.min(150, 900 / this.ps.length); return Math.min(w * 0.46, 10 + s.n * 1.7); },
  bpos(p) { const s = this.st[p.pid]; return [this.col(p), 330 - this.rad(s) - 40]; },
  update(dt) {
    this.t += dt;
    for (const k in this.st) this.st[k].sq = Math.max(0, this.st[k].sq - dt);
    if (this.ph === 'pump' && this.t > 9) {
      this.ph = 'show'; this.t = 0; sfx('whoosh');
      const ok = this.ps.filter((p) => !this.st[p.pid].pop).sort((a, b) => this.st[b.pid].n - this.st[a.pid].n), pts = [300, 200, 150, 100, 80, 60, 40, 20];
      let rk = 0, prev = -1; ok.forEach((p, i) => { const n = this.st[p.pid].n; if (n !== prev) { rk = i; prev = n; } this.st[p.pid].pt = pts[rk]; });
      for (const p of this.ps) { const s = this.st[p.pid]; this.tot[p.pid] += s.pt; setUI(p, { layout: 'info', title: s.pop ? '💥' : '🎈 ' + s.n, text: '+' + s.pt, big: true, mood: s.pt ? 'good' : 'bad' }); }
    } else if (this.ph === 'show' && this.t > 3.5) this.next();
  },
  bot(p) {
    if (this.ph !== 'pump') return; const s = this.st[p.pid]; if (!s || s.pop) return; const ai = p.ai;
    if (ai.r !== this.r) { ai.r = this.r; ai.stop = Math.floor(s.lim * rand(0.62, 1.08)); ai.w = 0; }
    ai.w -= 1 / 60; if (ai.w > 0 || s.n >= ai.stop) return; ai.w = rand(0.11, 0.2); this.input(p, { tap: 1 });
  },
  draw(c) {
    drawLayer(c, 'pump', (b) => { gbg(b, '#60a5fa', '#bfdbfe'); const sc = scene(b, 'grass', 150, null, 480); if (sc === 'll') return; if (sc) { for (let x = -24; x < W + 48; x += 48) spr(b, 'grassTop', x, 476, 48, 48); texFill(b, 'pf_dirt', 0, 499, W, H, 0, 48); return; } for (const [x, y, s] of [[120, 90, 1], [420, 60, 0.7], [760, 110, 1.2]]) { b.fillStyle = 'rgba(255,255,255,.85)'; for (const [dx, dy, r] of [[0, 0, 26], [24, 6, 20], [-24, 6, 20]]) { b.beginPath(); b.arc(x + dx * s, y + dy * s, r * s, 0, TAU); b.fill(); } } b.fillStyle = '#4ade80'; b.fillRect(0, 440, W, 100); b.fillStyle = '#22c55e'; b.fillRect(0, 440, W, 10); });
    for (const p of this.ps) {
      const s = this.st[p.pid]; if (!s) continue; const x = this.col(p), r = this.rad(s), danger = s.n / s.lim, wob = danger > 0.65 && !s.pop ? Math.sin(this.t * (30 + danger * 30)) * (danger - 0.65) * 14 : 0;
      const by = 330 - r - 40;
      if (!s.pop) {
        c.strokeStyle = '#334155'; c.lineWidth = 3; c.beginPath(); c.moveTo(x + 22, 456); c.bezierCurveTo(x + 46, 440, x + 30, 380, x + wob, by + r); c.stroke();
        c.save(); c.translate(x + wob, by); c.scale(1 + s.sq, 1 - s.sq * 0.6); c.beginPath(); c.ellipse(0, 0, r * 0.9, r, 0, 0, TAU); c.fillStyle = p.color; c.fill();
        c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.ellipse(-r * 0.35, -r * 0.4, r * 0.18, r * 0.3, -0.5, 0, TAU); c.fill(); c.restore();
        if (danger > 0.8) txt(c, '😰', x + r * 0.7, by - r * 0.8, 20, '#fff', 'center', null);
      } else { for (let i = 0; i < 5; i++) { c.fillStyle = p.color; c.beginPath(); c.ellipse(x + (i - 2) * 9, 400 + (i % 2) * 6, 7, 3, i, 0, TAU); c.fill(); } }
      // منفاخ إيد: اللاعب ماسك المقبض وبيكبس لتحت مع كل ضغطة
      const pr = Math.min(1, (s.sq || 0) / 0.12), pumping = this.ph === 'pump' && !s.pop, hy = 414 + pr * 12;
      { const o = INK_ON; INK_ON = false; rrect(c, x + 15, 424, 14, 36, 4); c.fillStyle = '#64748b'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = '#1e1e28'; c.stroke(); rrect(c, x + 9, 456, 26, 6, 3); c.fillStyle = '#334155'; c.fill();
        c.strokeStyle = '#1e1e28'; c.lineWidth = 3; c.beginPath(); c.moveTo(x + 22, 424); c.lineTo(x + 22, hy); c.stroke(); rrect(c, x + 10, hy - 4, 24, 7, 3); c.fillStyle = '#ef4444'; c.fill(); c.lineWidth = 2; c.stroke(); INK_ON = o; }
      blob(c, x - 12, 440, 20, p.color, { dead: !!s.pop, happy: this.ph === 'show' && s.pt >= 300, name: p.name, bot: p.bot, nameSize: 12, face: 1, pose: pumping ? { k: 'pump', p: pr } : null });
      if (this.ph === 'show') txt(c, s.pop ? '💥' : '+' + s.pt, x, 490, 18, s.pt ? '#ffd23f' : '#fff', 'center');
    }
    rrect(c, 400, 12, 160, 40, 20); c.fillStyle = 'rgba(14,6,40,.55)'; c.fill(); txt(c, this.ph === 'pump' ? '🎈 ' + Math.max(0, Math.ceil(9 - this.t)) : '🏆', 480, 32, 20, '#fff', 'center', null);
    txt(hudC(c), TR('الجولة') + ' ' + Math.min(this.R, this.r + 1) + '/' + this.R, 80, 32, 16, '#1e3a8a', 'center', null);
  },
};

// ============ 4) الدجاجة المجنونة ============
const Chicken = {
  id: 'chicken', controls: 'stick', label: TR('نطّة ⚡'),
  desc: TR('في دجاجات مجنونة عم تركض بكل المزرعة! توزّعوا والحقوها وامسكوها 🐔 هي بتهرب منكم وبتغيّر اتجاهها فجأة. اللي بيمسك أكتر بيربح.'),
  hint: TR('الحق الدجاجة، والزر بيعطيك نطّة سريعة لتمسكها'),
  init(ps) {
    this.t = 0; this.D = 70; this.endAt = null; this.A = { x: 40, y: 80, w: 880, h: 430 }; this.sc = {}; ps.forEach((p) => (this.sc[p.pid] = 0));
    this.obs = [[250, 220], [700, 380], [480, 300], [230, 430], [720, 180]].map(([x, y]) => ({ t: 'r', x: x - 34, y: y - 20, w: 68, h: 40, k: 1.2 }));
    this.bs = spawnFree(ps, this.obs, this.A, 20); this.ck = []; for (let i = 0; i < clamp(Math.ceil(ps.length / 2), 2, 3); i++) this.ck.push(this.newCk());
  },
  newCk() { const A = this.A; return { x: rand(A.x + 60, A.x + A.w - 60), y: rand(A.y + 60, A.y + A.h - 60), vx: 0, vy: 0, r: 18, m: 1, jt: 0, turn: 0, h: 0, ph: rand(0, 6), dir: 1 }; },
  update(dt) {
    this.t += dt; stepBodies(this, dt, { acc: 880, fr: 0.07, dash: 480, A: this.A, obs: this.obs });
    for (const k of this.ck) {
      let fx = 0, fy = 0; for (const b of this.bs) { const dx = k.x - b.x, dy = k.y - b.y, d = Math.hypot(dx, dy) || 1; if (d < 220) { fx += (dx / d) * (220 - d); fy += (dy / d) * (220 - d); } }
      k.turn -= dt; if (k.turn <= 0) { k.turn = rand(0.5, 1.4); k.wx = rand(-1, 1); k.wy = rand(-1, 1); if (Math.random() < 0.4) { k.jt = 0.35; sfx('boing'); } }
      for (const q of this.ck) if (q !== k) { const dx = k.x - q.x, dy = k.y - q.y, d = Math.hypot(dx, dy) || 1; if (d < 300) { fx += (dx / d) * (300 - d) * 0.8; fy += (dy / d) * (300 - d) * 0.8; } }
      fx += k.wx * 120; fy += k.wy * 120; const l = Math.hypot(fx, fy) || 1, sp = 230 + this.t * 1.2;
      k.vx = lerp(k.vx, (fx / l) * sp, Math.min(1, dt * 5)); k.vy = lerp(k.vy, (fy / l) * sp, Math.min(1, dt * 5)); k.x += k.vx * dt; k.y += k.vy * dt;
      rectWalls(k, this.A, 1); obsCollide(k, this.obs); k.jt -= dt; k.h = k.jt > 0 ? Math.sin((k.jt / 0.35) * Math.PI) * 18 : 0; k.ph += dt * (6 + Math.hypot(k.vx, k.vy) / 18); if (Math.abs(k.vx) > 20) k.dir = k.vx > 0 ? 1 : -1;
      for (const b of this.bs) if (Math.hypot(b.x - k.x, b.y - k.y) < b.r + k.r) { this.sc[b.p.pid]++; burst(k.x, k.y, ['#fff', '#fde68a'], 18, 260, 0.6, 5); popEmo(k.x, k.y - 30, '🪶'); sfx('honk'); vibe(b.p, [60]); Object.assign(k, this.newCk()); break; }
    }
    if (timeUp(this) && endSoon(this, 0.3)) { this.over = true; this.ranking = rankBy(this.bs.map((b) => b.p), (p) => this.sc[p.pid]); }
  },
  bot(p) { const b = bodyOf(this, p); if (!b) return; p.in.a = 0; const k = gnear(this.ck, b.x, b.y); if (!k) return; const tx = k.x + k.vx * 0.3, ty = k.y + k.vy * 0.3; steer(p, tx, ty, b.x, b.y, 0.25); if (Math.hypot(k.x - b.x, k.y - b.y) < 110 && b.cd <= 0 && Math.random() < 0.15) p.in.a = 1; },
  draw(c) {
    const A = this.A;
    if (USE_LL && LLP.img) drawLayer(c, 'chicken-ll', (b) => {
      llGround(b, 'forest', 31);
      llBorder(b, 'forest', (x, y) => x > A.x - 40 && x < A.x + A.w + 40 && y > A.y - 36 && y < A.y + A.h + 34, 13);
      rrect(b, A.x, A.y + 8, A.w, A.h, 22); b.fillStyle = 'rgba(0,0,0,.18)'; b.fill();
      rrect(b, A.x, A.y, A.w, A.h, 22); b.fillStyle = '#9cc46b'; b.fill();
      flNoINK(() => { const Q = llRng(14); flClip(b, A, 22); flBlotches(b, A, ['rgba(126,176,80,1)', 'rgba(176,210,110,1)', 'rgba(150,120,70,1)'], 22, Q, 40, 120, 0.45);
        for (let i = 0; i < 5; i++) { const x = A.x + 60 + Q() * (A.w - 120), y = A.y + 40 + Q() * (A.h - 80); b.fillStyle = 'rgba(140,96,50,.3)'; b.beginPath(); b.ellipse(x, y, 34 + Q() * 30, 16 + Q() * 10, Q() - 0.5, 0, TAU); b.fill(); b.fillStyle = 'rgba(255,255,255,.12)'; b.beginPath(); b.ellipse(x - 8, y - 4, 14, 5, 0, 0, TAU); b.fill(); }
        b.strokeStyle = 'rgba(238,200,90,.8)'; b.lineWidth = 2; b.lineCap = 'round'; for (let i = 0; i < 70; i++) { const x = A.x + Q() * A.w, y = A.y + Q() * A.h, a = Q() * TAU; b.beginPath(); b.moveTo(x, y); b.lineTo(x + Math.cos(a) * 10, y + Math.sin(a) * 10); b.stroke(); }
        flTufts(b, A, 70, Q, '#6f9e45', '#b8e07a'); b.restore(); flInnerShadow(b, A, 22, 28, 0.3); });
      const R = llRng(4); for (let i = 0; i < 40; i++) llProp(b, R() < 0.7 ? 'Forest_Grass' : 'Forest_Flower_0' + (1 + ((R() * 2) | 0)), A.x + 20 + R() * (A.w - 40), A.y + 20 + R() * (A.h - 30), 0.34);
      woodFence(b, A, 6);
      for (const o of this.obs) { rrect(b, o.x, o.y + 6, o.w, o.h, 8); b.fillStyle = 'rgba(0,0,0,.22)'; b.fill(); rrect(b, o.x, o.y, o.w, o.h, 8); b.fillStyle = '#f7cf4a'; b.fill(); b.lineWidth = 3; b.strokeStyle = '#7a4f1e'; b.stroke(); b.lineWidth = 2; b.strokeStyle = '#d9a52a'; for (let i = 1; i < 4; i++) { b.beginPath(); b.moveTo(o.x + 6, o.y + (o.h * i) / 4); b.lineTo(o.x + o.w - 6, o.y + (o.h * i) / 4); b.stroke(); } }
    });
    else drawLayer(c, 'chicken', (b) => {
      gbg(b, '#7dd3fc', '#bae6fd'); scene(b, 'grass', 140); rrect(b, A.x, A.y, A.w, A.h, 20); b.fillStyle = '#84cc16'; b.fill(); texFill(b, 't_grass', A.x, A.y, A.w, A.h, 20, 52, -0.05); edgeShade(b, A.x, A.y, A.w, A.h, 20, 0.25);
      b.strokeStyle = '#92400e'; b.lineWidth = 6; for (let x = A.x; x <= A.x + A.w; x += 44) { b.beginPath(); b.moveTo(x, A.y - 18); b.lineTo(x, A.y + 6); b.stroke(); } b.beginPath(); b.moveTo(A.x, A.y - 10); b.lineTo(A.x + A.w, A.y - 10); b.stroke();
      for (const o of this.obs) { rrect(b, o.x, o.y + 6, o.w, o.h, 8); b.fillStyle = 'rgba(0,0,0,.25)'; b.fill(); rrect(b, o.x, o.y, o.w, o.h, 8); b.fillStyle = '#facc15'; b.fill(); b.strokeStyle = '#ca8a04'; b.lineWidth = 2; for (let i = 1; i < 4; i++) { b.beginPath(); b.moveTo(o.x + 4, o.y + (o.h * i) / 4); b.lineTo(o.x + o.w - 4, o.y + (o.h * i) / 4); b.stroke(); } }
      emo(b, '🚜', 870, 50, 40); emo(b, '🏠', 90, 46, 40);
    });
    // لما تقرب الدجاجة بيمد إيديه ليمسكها
    drawBodies(c, this.bs, { opt: (b) => { let n = null, nd = 80; for (const k of this.ck) { const d = Math.hypot(k.x - b.x, k.y - b.y); if (d < nd) { nd = d; n = k; } } return n ? { pose: 'push', mood: null, face: n.x - b.x } : null; } });
    for (const k of [...this.ck].sort((a, q) => a.y - q.y)) { const near = this.bs.some((b) => Math.hypot(b.x - k.x, b.y - k.y) < 150); drawChicken(c, k.x, k.y - 4, 1.35, k.dir, k.ph, k.h, near ? 1 : 0); }
    hudTime(c, this.D - this.t); scoreChips(c, this.bs.map((b) => b.p), (p) => this.sc[p.pid]);
  },
};

// ============ 5) الطباخ المستعجل ============
const ING = ['🍅', '🧀', '🥬', '🍞', '🥚', '🍄', '🥩', '🧅'];
const Chef = {
  id: 'chef', controls: 'stick', label: TR('سرعة ⚡'),
  desc: TR('كل طباخ عنده طلب فوق راسه: 3 مكونات بالترتيب! امشي عالمكوّن الصح لتلقطه. كل ما تخلّص طلب بتاخد نقطة وطلب جديد 🍔 الأسرع بيربح.'),
  hint: TR('شوف الطلب فوق راسك، ولقّط المكوّن اللي عليه الدور'),
  init(ps) {
    this.t = 0; this.D = 50; this.endAt = null; this.A = { x: 40, y: 90, w: 880, h: 420 }; this.sc = {};
    this.bs = spawnFree(ps, [], this.A, 20); for (const b of this.bs) { this.sc[b.p.pid] = 0; this.order(b); }
    this.items = []; for (let i = 0; i < 16; i++) this.spawnItem();
  },
  order(b) { b.ord = shuffle(ING.slice()).slice(0, 3); b.k = 0; },
  spawnItem() {
    const A = this.A, need = this.bs.filter((b) => b.ord).map((b) => b.ord[b.k]);
    const e = Math.random() < 0.55 && need.length ? pick(need) : pick(ING);
    let x, y, n = 0; do { x = rand(A.x + 30, A.x + A.w - 30); y = rand(A.y + 30, A.y + A.h - 30); n++; } while (n < 20 && this.items.some((i) => Math.hypot(i.x - x, i.y - y) < 60));
    this.items.push({ e, x, y, t: 0 });
  },
  update(dt) {
    this.t += dt; stepBodies(this, dt, { acc: 900, fr: 0.07, dash: 420, A: this.A });
    for (const it of this.items) it.t += dt;
    for (const b of this.bs) for (const it of [...this.items]) if (it.e === b.ord[b.k] && Math.hypot(b.x - it.x, b.y - it.y) < b.r + 16) {
      this.items.splice(this.items.indexOf(it), 1); b.k++; sfx('coin'); burst(it.x, it.y, '#fff', 8, 160, 0.4, 4);
      if (b.k >= 3) { this.sc[b.p.pid]++; popEmo(b.x, b.y - 50, pick(['🍔', '🥪', '🍕', '🌮'])); sfx('right'); vibe(b.p, [40, 40, 40]); this.order(b); }
      this.spawnItem(); break;
    }
    if (timeUp(this) && endSoon(this, 0.3)) { this.over = true; this.ranking = rankBy(this.bs.map((b) => b.p), (p) => this.sc[p.pid] * 10 + bodyOf(this, p).k); }
  },
  bot(p) { const b = bodyOf(this, p); if (!b) return; p.in.a = 0; const it = gnear(this.items, b.x, b.y, (i) => i.e === b.ord[b.k]); if (it) steer(p, it.x, it.y, b.x, b.y, 0.2); else steer(p, 480, 300, b.x, b.y, 0.6); },
  draw(c) {
    const A = this.A;
    drawLayer(c, 'chef', (b) => {
      gbg(b, '#78350f', '#451a03'); gtiles(b, A.x, A.y, A.w, A.h, 44, USE_GUI ? '#f7ead0' : '#f5f5f4', USE_GUI ? '#e8cf9e' : '#d6d3d1');
      b.fillStyle = '#a8a29e'; b.fillRect(0, 0, W, 66); b.fillStyle = '#57534e'; b.fillRect(0, 60, W, 10);
      for (let i = 0; i < 8; i++) { const x = 60 + i * 120; rrect(b, x - 34, 12, 68, 40, 8); b.fillStyle = '#e7e5e4'; b.fill(); emo(b, ['🍳', '🥘', '🔪', '🧂', '🍲', '🥄', '🫕', '🍳'][i], x, 32, 26); }
    });
    for (const it of this.items) { circle(c, it.x, it.y + 12, 12, 'rgba(0,0,0,.15)'); emo(c, it.e, it.x, it.y + Math.sin(it.t * 4) * 2, 30); }
    drawBodies(c, this.bs, { over: (b) => { const y = b.y - 62; rrect(c, b.x - 44, y - 15, 88, 30, 15); c.fillStyle = 'rgba(255,255,255,.92)'; c.fill(); b.ord.forEach((e, i) => { const x = b.x - 26 + i * 26; c.globalAlpha = i < b.k ? 0.3 : 1; emo(c, e, x, y, i === b.k ? 22 : 17); c.globalAlpha = 1; if (i < b.k) txt(c, '✓', x, y, 18, '#16a34a', 'center', null); }); emo(c, '👨‍🍳', b.x + 18, b.y - 30, 18); } });
    hudTime(c, this.D - this.t, 480, 31); scoreChips(c, this.bs.map((b) => b.p), (p) => this.sc[p.pid]);
  },
};

// ============ 7) الديناصور الدايخ ============
// ديناصور كرتوني للركوب (رسم يدوي بدل الإيموجي): x,y = نص الضهر، k = الحجم، d = 1 يمين / -1 يسار
function drawDino(c, x, y, k, d, t, run) {
  const o = INK_ON; INK_ON = false; c.save(); c.translate(x, y); c.scale(d * k, k);
  const st = run ? Math.sin(t * 16) : 0, OL = '#1e2a1e', G = '#5cc46b', GD = '#3f9a4f', BL = '#c9f0b4';
  c.lineJoin = 'round'; c.lineCap = 'round'; c.lineWidth = 3;
  // رجلين
  for (const [lx, ph] of [[-8, 1], [10, -1]]) { c.save(); c.translate(lx, 14); c.rotate(st * 0.45 * ph); rrect(c, -6, 0, 12, 20, 5); c.fillStyle = ph > 0 ? GD : G; c.fill(); c.strokeStyle = OL; c.stroke(); rrect(c, -7, 16, 16, 7, 3); c.fill(); c.stroke(); c.restore(); }
  // ديل
  c.beginPath(); c.moveTo(-18, -4); c.quadraticCurveTo(-44, -2, -56, 14 + st * 2); c.quadraticCurveTo(-36, 12, -14, 14); c.closePath(); c.fillStyle = G; c.fill(); c.strokeStyle = OL; c.stroke();
  // جسم
  c.beginPath(); c.ellipse(0, 4, 26, 18, 0, 0, TAU); c.fillStyle = G; c.fill(); c.stroke();
  c.beginPath(); c.ellipse(4, 12, 16, 8, 0, 0, TAU); c.fillStyle = BL; c.fill();
  // شوك عالضهر
  c.fillStyle = '#ffd23f'; for (const sx of [-20, -10, 0]) { c.beginPath(); c.moveTo(sx - 5, -12 + Math.abs(sx) * 0.12); c.lineTo(sx, -22 + Math.abs(sx) * 0.2); c.lineTo(sx + 5, -12 + Math.abs(sx) * 0.12); c.closePath(); c.fill(); c.stroke(); }
  // رقبة وراس
  c.beginPath(); c.moveTo(14, -8); c.quadraticCurveTo(26, -22, 30, -30); c.lineTo(42, -26); c.quadraticCurveTo(34, -10, 24, 6); c.closePath(); c.fillStyle = G; c.fill(); c.stroke();
  c.beginPath(); c.ellipse(40, -34, 17, 12, 0.15, 0, TAU); c.fill(); c.stroke();
  c.beginPath(); c.arc(42, -38, 4, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 2; c.stroke(); c.beginPath(); c.arc(43, -38, 2, 0, TAU); c.fillStyle = OL; c.fill();
  c.beginPath(); c.moveTo(46, -28); c.quadraticCurveTo(52, -27, 55, -30); c.strokeStyle = OL; c.lineWidth = 2; c.stroke();
  // إيد صغيرة
  c.lineWidth = 3; c.beginPath(); c.moveTo(22, 2); c.lineTo(30, 6 + st); c.strokeStyle = GD; c.lineWidth = 5; c.stroke();
  c.restore(); INK_ON = o;
}
const Dino = {
  id: 'dino', controls: 'stick', label: TR('ركضة ⚡'),
  desc: TR('سباق ديناصورات لخط النهاية 🦖 بس كل شوي بتنقلب التحكمات! اليمين بيصير يسار، وفوق بيصير تحت 😵 انتبه للإشارة على الشاشة. أول واحد بيوصل بيربح.'),
  hint: TR('روح يمين لخط النهاية، وانتبه لما تنقلب الأسهم 🔄'),
  init(ps) {
    this.t = 0; this.endAt = null; this.A = { x: 30, y: 90, w: 900, h: 420 }; this.fin = 0; this.inv = { x: 1, y: 1 }; this.it = 3.5; this.flash = 0;
    this.obs = []; for (let i = 0; i < 12; i++) this.obs.push({ t: 'c', x: 200 + (i % 6) * 120 + rand(-20, 20), y: 130 + ((i * 3) % 7) * 55 + rand(-10, 10), r: rand(16, 24) });
    const n = ps.length; this.bs = ps.map((p, i) => { const b = mkBody(p, 70, 120 + (i + 0.5) * (370 / n), 17); b.fx = 1; b.fy = 0; return b; });
  },
  update(dt) {
    this.t += dt; this.it -= dt; this.flash -= dt;
    if (this.it <= 0) { this.it = rand(3.5, 6); const m = pick([[1, 1], [-1, 1], [1, -1], [-1, -1]].filter((q) => q[0] !== this.inv.x || q[1] !== this.inv.y)); this.inv = { x: m[0], y: m[1] }; this.flash = 1.2; sfx('whoosh'); shake(3); for (const b of this.bs) if (!b.done) vibe(b.p, [60, 40, 60]); }
    const raw = this.bs.map((b) => [b.p.in.x, b.p.in.y]);
    for (const b of this.bs) { if (b.done) { b.p.in.x = 0; b.p.in.y = 0; } else { b.p.in.x = (b.p.in.x || 0) * this.inv.x; b.p.in.y = (b.p.in.y || 0) * this.inv.y; } }
    stepBodies(this, dt, { acc: 820, fr: 0.07, dash: 360, A: this.A, obs: this.obs });
    this.bs.forEach((b, i) => { b.p.in.x = raw[i][0]; b.p.in.y = raw[i][1]; });
    for (const b of this.bs) if (!b.done && b.x > 880) { b.done = ++this.fin; b.vx = 0; sfx('win'); confetti(4); setUI(b.p, { layout: 'info', title: TR('وصلت! 🏁'), text: '#' + b.done, mood: 'good', avatar: true }); }
    if ((this.bs.every((b) => b.done) || this.t > 55) && endSoon(this, 0.8)) { this.over = true; this.ranking = rankBy(this.bs.map((b) => b.p), (p) => { const b = bodyOf(this, p); return b.done ? 1e4 - b.done : b.x; }); }
  },
  bot(p) {
    const b = bodyOf(this, p); if (!b || b.done) return; const ai = p.ai; p.in.a = 0;
    if (ai.seen !== this.it) { ai.seen = this.it; ai.lag = rand(0.2, 0.9); }
    ai.lag -= 1 / 60; const know = ai.lag <= 0;
    let ty = b.y; const o = gnear(this.obs, b.x + 60, b.y); if (o && Math.abs(o.y - b.y) < o.r + 22 && o.x > b.x && o.x - b.x < 90) ty = b.y + (b.y < o.y ? -60 : 60);
    let dx = 1, dy = clamp((ty - b.y) / 60, -1, 1); if (know) { dx *= this.inv.x; dy *= this.inv.y; }
    p.in.x = dx; p.in.y = dy; if (b.cd <= 0 && know && Math.random() < 0.03) p.in.a = 1;
  },
  draw(c) {
    const A = this.A;
    drawLayer(c, 'dino', (b) => {
      gbg(b, '#fdba74', '#fde68a'); circle(b, 820, 60, 34, '#fff7ed'); for (const [x, h] of [[0, 60], [200, 40], [520, 70], [760, 50]]) { b.fillStyle = '#c2410c'; b.beginPath(); b.moveTo(x, 90); b.lineTo(x + 120, 90 - h); b.lineTo(x + 260, 90); b.fill(); }
      scene(b, 'desert', 200); rrect(b, A.x, A.y, A.w, A.h, 18); b.fillStyle = '#fcd34d'; b.fill(); texFill(b, 'g_sand', A.x, A.y, A.w, A.h, 18, 52); edgeShade(b, A.x, A.y, A.w, A.h, 18, 0.25); flNoINK(() => { const R = llRng(19); flClip(b, A, 18); flBlotches(b, A, ['rgba(240,190,80,1)', 'rgba(255,230,150,1)'], 18, R, 60, 160, 0.45);
        b.strokeStyle = 'rgba(190,130,40,.3)'; b.lineWidth = 2; for (let i = 0; i < 26; i++) { const x = A.x + R() * A.w, y = A.y + R() * A.h, w = 40 + R() * 70; b.beginPath(); b.moveTo(x, y); b.quadraticCurveTo(x + w / 2, y - 8, x + w, y); b.stroke(); }
        flSpeckle(b, A, ['rgba(160,100,30,.35)', 'rgba(255,255,255,.4)'], 700, R, 2); b.restore(); flInnerShadow(b, A, 18, 26, 0.3); });
      for (let y = A.y; y < A.y + A.h; y += 30) { b.fillStyle = '#fff'; b.fillRect(880, y, 15, 15); b.fillRect(895, y + 15, 15, 15); b.fillStyle = '#111'; b.fillRect(880, y + 15, 15, 15); b.fillRect(895, y, 15, 15); }
      b.strokeStyle = 'rgba(255,255,255,.7)'; b.lineWidth = 4; b.setLineDash([10, 10]); b.beginPath(); b.moveTo(90, A.y); b.lineTo(90, A.y + A.h); b.stroke(); b.setLineDash([]);
      for (const o of this.obs) emo(b, '🌵', o.x, o.y - 4, o.r * 2.2);
    });
    // كل لاعب راكب عضهر ديناصوره
    const nw = performance.now() / 1000;
    drawBodies(c, this.bs, { opt: (b) => ({ pose: 'ride', lift: b.r * 0.8, ring: false, noShadow: true, face: b.vx >= 0 ? 1 : -1 }), under: (b) => { const sp = Math.hypot(b.vx, b.vy), d = b.vx >= 0 ? 1 : -1; c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(b.x, b.y + b.r + 4, b.r * 1.6, b.r * 0.4, 0, 0, TAU); c.fill(); c.lineWidth = 4; c.strokeStyle = b.p.color; c.beginPath(); c.ellipse(b.x, b.y + b.r + 4, b.r * 1.7, b.r * 0.46, 0, 0, TAU); c.stroke(); drawDino(c, b.x - d * b.r * 0.2, b.y + b.r * 0.12 - (sp > 30 ? Math.abs(Math.sin(nw * 16)) * 2 : 0), b.r / 17, d, nw + b.r, sp > 30); } });
    const mode = (this.inv.x < 0 ? '↔️' : '') + (this.inv.y < 0 ? '↕️' : '');
    rrect(c, 380, 12, 200, 44, 22); c.fillStyle = mode ? 'rgba(220,38,38,.85)' : 'rgba(14,6,40,.55)'; c.fill(); txt(hudC(c), mode ? '🔄 ' + mode : '✅', 480, 34, 22, '#fff', 'center', null);
    if (this.flash > 0) { c.globalAlpha = Math.min(1, this.flash); emo(c, '😵', 480, 280, 120 + (1.2 - this.flash) * 40); txt(c, mode ? '🔄 ' + mode : '✅', 480, 380, 48, '#fff', 'center'); c.globalAlpha = 1; }
  },
};

// ============ 8) البولينغ البشري ============
const Bowling = {
  id: 'bowling', controls: 'stick', label: TR('ضربة 🎳'),
  ui(p) { return { layout: 'stick', label: p === this.ball.p ? TR('ضربة 🎳') : TR('تهرّب ⚡'), title: p === this.ball.p ? TR('أنت الطابة! 🎳') : TR('أنت قنّينة! اهرب 🏃') }; },
  desc: TR('واحد منكم بيكون طابة البولينغ 🎳 والباقي قناني! الطابة بتحاول توقّع أكبر عدد، والقناني بتحاول تهرب. كل جولة حدا جديد بيصير الطابة.'),
  hint: TR('إذا أنت الطابة: صوّب واضرب! إذا قنّينة: اهرب'),
  init(ps) { this.ps = ps; this.tot = {}; ps.forEach((p) => (this.tot[p.pid] = 0)); this.order = shuffle(ps.slice()).slice(0, Math.min(4, ps.length)); this.r = -1; this.endAt = null; this.A = { x: 40, y: 150, w: 880, h: 300 }; this.bs = ps.map((p) => mkBody(p, 0, 0, 20)); this.newRound(); },
  newRound() {
    this.r++; if (this.r >= this.order.length) { this.over = true; this.ranking = rankBy(this.ps, (p) => this.tot[p.pid]); return; }
    this.t = 0; this.D = 9; this.ph = 'go'; const bp = this.order[this.r];
    const spots = []; for (let row = 0; row < 5; row++) for (let k = 0; k <= row; k++) spots.push([620 + row * 55, 300 + (k - row / 2) * 52]);
    this.pins = []; let si = 0;
    for (const b of this.bs) { Object.assign(b, { alive: true, vx: 0, vy: 0, fall: 0, stun: 0, cd: 0, dash: 0, mass: 1 }); if (b.p === bp) { this.ball = b; b.x = 110; b.y = 300; b.r = 28; b.mass = 3; b.fx = 1; b.fy = 0; } else { b.r = 20; const s = spots[si++]; b.x = s[0]; b.y = s[1]; b.fx = -1; } }
    while (si < spots.length && this.pins.length < 15 - (this.bs.length - 1)) { const s = spots[si++]; this.pins.push({ x: s[0], y: s[1], vx: 0, vy: 0, r: 13, m: 0.5, alive: true, fall: 0 }); }
    this.ball = this.bs.find((b) => b.p === bp); this.ball.p.ai = {};
    for (const p of this.ps) setUI(p, this.ui(p));
  },
  update(dt) {
    if (this.over) return; this.t += dt;
    if (this.ph === 'go') {
      const B = this.ball; for (const b of this.bs) b.p.in.a = b.p.in.a || 0;
      stepBodies(this, dt, { acc: 800, fr: 0.12, dash: 0, A: this.A, wallK: 0.5 });
      for (const b of this.bs) { if (b === B) { if (tryDash(b, 750)) shake(2); } else { b.vx *= Math.pow(0.4, dt); b.vy *= Math.pow(0.4, dt); tryDash(b, 240); } }
      for (const b of this.bs) if (b !== B && b.alive) { const sp = Math.hypot(B.vx - b.vx, B.vy - b.vy); if (Math.hypot(B.x - b.x, B.y - b.y) < B.r + b.r + 2 && sp > 160) { b.alive = false; b.fall = 0; this.tot[B.p.pid] += 100; sfx('hit'); shake(4); flyAway(b.x, b.y, b.r, b.p.color, '💫'); vibe(b.p, [150]); setUI(b.p, { layout: 'info', title: TR('وقعت! 🎳'), text: '😵', mood: 'bad', avatar: true }); } }
      for (const q of this.pins) if (q.alive) {
        for (const m of [...this.bs.filter((b) => b.alive), ...this.pins.filter((x) => x.alive && x !== q)]) { const d = Math.hypot(m.x - q.x, m.y - q.y); if (d < m.r + q.r) { const sp = Math.hypot(m.vx, m.vy); if (sp > 120) { q.alive = false; q.vx = (q.x - m.x) / d * sp * 1.2; q.vy = (q.y - m.y) / d * sp * 1.2; this.tot[B.p.pid] += 50; sfx('tap'); break; } } }
      }
      for (const q of this.pins) if (!q.alive) { q.fall += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= 0.95; q.vy *= 0.95; }
      const standing = this.bs.filter((b) => b !== B && b.alive).length + this.pins.filter((q) => q.alive).length;
      if (this.t > this.D || standing === 0) {
        this.ph = 'end'; this.t = 0; let n = 0;
        for (const b of this.bs) if (b !== B && b.alive) { this.tot[b.p.pid] += 100; n++; }
        if (standing === 0) { this.tot[B.p.pid] += 300; popEmo(480, 200, '🎳'); confetti(8); sfx('win'); } else sfx('ding');
        for (const p of this.ps) setUI(p, { layout: 'info', title: p === B.p ? '🎳' : bodyOf(this, p).alive ? '🛡️ +100' : '😵', text: TR('المجموع') + ': ' + this.tot[p.pid], big: true });
      }
    } else if (this.ph === 'end' && this.t > 2.5) this.newRound();
  },
  bot(p) {
    const b = bodyOf(this, p); if (!b || !b.alive || this.ph !== 'go') { p.in.x = p.in.y = 0; return; } p.in.a = 0;
    if (b === this.ball) {
      const ts = [...this.bs.filter((q) => q !== b && q.alive), ...this.pins.filter((q) => q.alive)]; if (!ts.length) return;
      let cx = 0, cy = 0; for (const q of ts) { cx += q.x; cy += q.y; } cx /= ts.length; cy /= ts.length;
      steer(p, cx, cy, b.x, b.y, 0.05); const d = Math.hypot(cx - b.x, cy - b.y); if (d < 320 && b.cd <= 0 && Math.random() < 0.08) p.in.a = 1;
    } else {
      const B = this.ball, dx = b.x - B.x, dy = b.y - B.y, d = Math.hypot(dx, dy) || 1;
      if (d < 220) { const vx = B.vx, vy = B.vy, side = vx * dy - vy * dx > 0 ? 1 : -1; p.in.x = clamp(-vy * side / 300 + dx / d * 0.4, -1, 1); p.in.y = clamp(vx * side / 300 + dy / d * 0.4, -1, 1); if (d < 110 && b.cd <= 0 && Math.random() < 0.08) p.in.a = 1; } else { p.in.x = 0; p.in.y = 0; }
    }
  },
  draw(c) {
    const A = this.A;
    drawLayer(c, 'bowling', (b) => {
      gbg(b, '#1e1b4b', '#312e81'); for (let i = 0; i < 12; i++) circle(b, 40 + i * 80, 60, 8, ['#f472b6', '#facc15', '#60a5fa'][i % 3]);
      rrect(b, A.x - 16, A.y - 20, A.w + 32, A.h + 40, 14); b.fillStyle = '#334155'; b.fill();
      const g = b.createLinearGradient(A.x, 0, A.x + A.w, 0); g.addColorStop(0, '#fbbf24'); g.addColorStop(1, '#f59e0b'); rrect(b, A.x, A.y, A.w, A.h, 10); b.fillStyle = g; b.fill(); texFill(b, 't_wood', A.x, A.y, A.w, A.h, 10, 120, -0.08);
      b.strokeStyle = 'rgba(146,64,14,.25)'; b.lineWidth = 2; for (let y = A.y + 20; y < A.y + A.h; y += 20) { b.beginPath(); b.moveTo(A.x, y); b.lineTo(A.x + A.w, y); b.stroke(); }
      for (let i = 0; i < 7; i++) { b.fillStyle = '#92400e'; b.beginPath(); const x = 300 + i * 18, y = A.y + 40 + i * 35; b.moveTo(x, y - 9); b.lineTo(x + 9, y + 7); b.lineTo(x - 9, y + 7); b.fill(); }
      txt(b, '🎳', 480, 110, 40, '#fff', 'center', null);
    });
    for (const q of this.pins) { const a = q.alive ? 1 : Math.max(0, 1 - q.fall); if (a <= 0) continue; c.globalAlpha = a; c.save(); c.translate(q.x, q.y); c.rotate(q.alive ? 0 : q.fall * 9); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(0, 4, 10, 14, 0, 0, TAU); c.fill(); c.beginPath(); c.arc(0, -12, 7, 0, TAU); c.fill(); c.fillStyle = '#ef4444'; c.fillRect(-7, -6, 14, 4); c.restore(); c.globalAlpha = 1; }
    drawBodies(c, this.bs.filter((b) => b !== this.ball));
    const B = this.ball; if (B) { c.save(); c.translate(B.x, B.y); circle(c, 0, 8, B.r, 'rgba(0,0,0,.3)'); const g = c.createRadialGradient(-8, -10, 4, 0, 0, B.r); g.addColorStop(0, shade(B.p.color, 0.3)); g.addColorStop(1, shade(B.p.color, -0.35)); circle(c, 0, 0, B.r, g); c.restore(); blob(c, B.x, B.y - 6, 16, B.p.color, { headOnly: true, noShadow: true, name: B.p.name, bot: B.p.bot }); for (const [dx, dy] of [[-8, 10], [3, 15], [10, 6]]) circle(c, B.x + dx, B.y + dy, 3, 'rgba(0,0,0,.4)'); }
    if (this.ph === 'go') hudTime(c, this.D - this.t, 480, 31);
    txt(hudC(c), '🎳 ' + Math.min(this.r + 1, this.order.length) + '/' + this.order.length, 80, 31, 18, '#fff', 'center');
    scoreChips(c, this.ps, (p) => this.tot[p.pid]);
  },
};

// ============ 9) التمثال ============
const Statue = {
  id: 'statue', controls: 'stick', label: '',
  desc: TR('الموسيقى شغالة؟ ارقصوا ولمّوا النوتات 🎵 لما توقف الموسيقى ✋ لازم تجمدوا متل التمثال! اللي بيتحرك بيتزحلق وبيطلع 🍌 آخر واحد بيضل بيربح.'),
  hint: TR('تحرّك مع الموسيقى، ولما توقف شيل إصبعك فوراً!'),
  init(ps) { this.t = 0; this.n = ps.length; this.endAt = null; this.A = { x: 60, y: 80, w: 840, h: 430 }; this.bs = spawnRing(ps, 480, 295, 250, 140, 20); this.ph = 'dance'; this.pt = 0; this.dur = rand(3, 6); this.notes = []; this.rounds = 0; },
  update(dt) {
    this.t += dt; this.pt += dt;
    if (this.ph === 'dance') {
      stepBodies(this, dt, { acc: 900, fr: 0.06, A: this.A });
      if (this.notes.length < 6 && Math.random() < dt * 2) this.notes.push({ x: rand(100, 860), y: rand(120, 480), t: 0 });
      for (const nt of [...this.notes]) { nt.t += dt; for (const b of this.bs) if (b.alive && Math.hypot(b.x - nt.x, b.y - nt.y) < b.r + 16) { b.bonus = (b.bonus || 0) + 1; this.notes.splice(this.notes.indexOf(nt), 1); sfx('coin'); break; } }
      if (this.pt > this.dur) { this.ph = 'freeze'; this.pt = 0; musicStop(); sfx('go'); shake(4); for (const b of this.bs) if (b.alive) { vibe(b.p, [120]); b.vx *= 0.1; b.vy *= 0.1; } }
    } else {
      for (const b of this.bs) if (b.alive) { b.vx *= Math.pow(0.001, dt); b.vy *= Math.pow(0.001, dt); b.x += b.vx * dt; b.y += b.vy * dt; }
      if (this.pt > 0.5) for (const b of this.bs) if (b.alive && Math.hypot(b.p.in.x || 0, b.p.in.y || 0) > 0.3) { knock(this, b, TR('تحرّكت! 🍌')); popEmo(b.x, b.y - 30, '🍌'); }
      if (this.pt > 3) { this.ph = 'dance'; this.pt = 0; this.rounds++; this.dur = rand(2.5, 6); musicStart(); }
    }
    const left = this.bs.filter((b) => b.alive).length;
    if ((this.n > 1 ? left <= 1 : left === 0 || this.rounds >= 4) || this.t > 75) if (endSoon(this)) { this.over = true; this.ranking = elimRank(this); }
  },
  bot(p) {
    const b = bodyOf(this, p); if (!b || !b.alive) return; const ai = p.ai;
    if (this.ph === 'freeze') { if (ai.f !== this.rounds) { ai.f = this.rounds; ai.re = rand(0.1, 0.62); } if (this.pt > ai.re) { p.in.x = 0; p.in.y = 0; } return; }
    const nt = gnear(this.notes, b.x, b.y); if (nt) steer(p, nt.x, nt.y, b.x, b.y, 0.3); else steer(p, 480 + Math.cos(this.t + b.x) * 200, 295 + Math.sin(this.t) * 120, b.x, b.y, 0.5);
  },
  draw(c) {
    const A = this.A, fz = this.ph === 'freeze';
    drawLayer(c, 'statue', (b) => { gbg(b, '#1e1b4b', '#0f172a'); for (let i = 0; i < 6; i++) { b.fillStyle = 'rgba(255,255,255,.06)'; b.beginPath(); b.moveTo(100 + i * 150, 0); b.lineTo(40 + i * 160, H); b.lineTo(120 + i * 160, H); b.fill(); } });
    const cols = ['#f472b6', '#a78bfa', '#60a5fa', '#34d399', '#facc15', '#fb923c'], s = 70;
    for (let i = 0; i < 12; i++) for (let j = 0; j < 7; j++) { const x = A.x + i * s, y = A.y + j * (A.h / 7), on = !fz && ((i + j + Math.floor(this.t * 4)) % 3 === 0); rrect(c, x + 2, y + 2, s - 4, A.h / 7 - 4, 6); c.fillStyle = fz ? 'rgba(186,230,253,.25)' : on ? cols[(i * 7 + j) % 6] : 'rgba(255,255,255,.08)'; c.fill(); }
    for (const nt of this.notes) emo(c, '🎵', nt.x, nt.y + Math.sin(nt.t * 6) * 4, 28);
    drawBodies(c, this.bs, { over: (b) => { if (fz) { c.globalAlpha = 0.35; rrect(c, b.x - 26, b.y - 52, 52, 74, 12); c.fillStyle = '#bae6fd'; c.fill(); c.globalAlpha = 1; } } });
    if (fz) { c.fillStyle = 'rgba(147,197,253,.12)'; c.fillRect(0, 0, W, H); emo(c, '✋', 870, 110, 70 + Math.sin(this.t * 10) * 5); emo(c, '✋', 90, 110, 70 + Math.sin(this.t * 10) * 5); }
    rrect(c, 380, 12, 200, 40, 20); c.fillStyle = fz ? 'rgba(59,130,246,.9)' : 'rgba(14,6,40,.55)'; c.fill(); txt(hudC(c), fz ? '🧊 ✋' : '💃 🎵', 480, 32, 20, '#fff', 'center', null);
    txt(c, aliveText(this.bs.filter((b) => b.alive).length), 480, 525, 16, '#fff', 'center', null);
  },
};

// ============ 10) الضفادع ============
const Frogs = {
  id: 'frogs', controls: 'stick', label: TR('نطّ! 🐸'),
  desc: TR('كلكم ضفادع على أوراق شجر بالمي 🐸 الأوراق عم تغرق وحدة ورا التانية! نطّوا من ورقة لورقة، وادفشوا غيركم عالمي. آخر واحد بيضل ناشف بيربح.'),
  hint: TR('ضل على ورقة سليمة، والزر لتنطّ لورقة تانية'),
  init(ps) {
    this.t = 0; this.n = ps.length; this.endAt = null; this.st = 2.5; this.pads = [];
    for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) this.pads.push({ x: 150 + i * 165 + (j % 2) * 40 + rand(-15, 15), y: 150 + j * 140 + rand(-12, 12), r: rand(48, 58), s: 'ok', w: 0, a: rand(0, TAU) });
    const sp = shuffle(this.pads.slice()); this.bs = ps.map((p, i) => mkBody(p, sp[i % sp.length].x + (i >= sp.length ? 15 : 0), sp[i % sp.length].y, 18)); for (const b of this.bs) b.jt = 0;
  },
  onPad(b) { return this.pads.some((q) => q.s !== 'gone' && Math.hypot(b.x - q.x, b.y - q.y) < q.r * (q.s === 'warn' ? 1 - q.w * 0.25 : 1) - 4); },
  update(dt) {
    this.t += dt; this.st -= dt;
    const ok = this.pads.filter((q) => q.s === 'ok');
    if (this.st <= 0 && ok.length > 1) { this.st = rand(1.4, 2.4); pick(ok).s = 'warn'; }
    if (ok.length === 1 && this.t > 20) { const q = ok[0]; q.r -= dt * 3; if (q.r < 14) { q.s = 'gone'; sfx('plop'); } }
    for (const q of this.pads) if (q.s === 'warn') { q.w += dt / 1.6; if (q.w >= 1) { q.s = 'gone'; sfx('plop'); for (let i = 0; i < 4; i++) popBubble(q.x + rand(-20, 20), q.y); } }
    for (const b of this.bs) { if (!b.alive) continue; b.jt -= dt; if (b.p.in.a && !b.lastA && b.cd <= 0 && b.jt <= 0) { b.jt = 0.5; b.cd = 0.8; b.vx += b.fx * 360; b.vy += b.fy * 360; sfx('boing'); } b.lastA = b.p.in.a; }
    stepBodies(this, dt, { acc: 700, fr: 0.05, A: { x: 20, y: 70, w: 920, h: 450 } });
    for (const b of this.bs) if (b.alive && b.jt <= 0 && !this.onPad(b)) { knock(this, b, TR('وقعت بالمي! 💦')); sfx('plop'); for (let i = 0; i < 5; i++) popBubble(b.x + rand(-15, 15), b.y); }
    const left = this.bs.filter((b) => b.alive).length;
    if ((this.n > 1 ? left <= 1 : left === 0 || this.t > 40) || this.t > 80) if (endSoon(this)) { this.over = true; this.ranking = elimRank(this); }
  },
  bot(p) {
    const b = bodyOf(this, p); if (!b || !b.alive) return; p.in.a = 0; const ai = p.ai;
    const here = this.pads.find((q) => q.s !== 'gone' && Math.hypot(b.x - q.x, b.y - q.y) < q.r);
    if (!ai.tgt || ai.tgt.s !== 'ok') { ai.tgt = here && here.s === 'ok' ? here : gnear(this.pads, b.x, b.y, (q) => q.s === 'ok'); }
    const t = ai.tgt; if (!t) return; const d = Math.hypot(t.x - b.x, t.y - b.y);
    if (d < t.r * 0.4) { const o = gnear(this.bs, b.x, b.y, (q) => q.alive && q !== b); if (o && Math.hypot(o.x - b.x, o.y - b.y) < 50 && Math.random() < 0.3) steer(p, o.x, o.y, b.x, b.y, 0.1); else { p.in.x = (t.x - b.x) / 60; p.in.y = (t.y - b.y) / 60; } return; }
    steer(p, t.x, t.y, b.x, b.y, 0.05); if (t !== here && d > 70 && d < 190 && b.jt <= 0 && b.cd <= 0) { b.fx = (t.x - b.x) / d; b.fy = (t.y - b.y) / d; p.in.a = 1; }
  },
  draw(c) {
    drawLayer(c, 'frogs', (b) => { const g = b.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0e7490'); g.addColorStop(1, '#164e63'); b.fillStyle = g; b.fillRect(0, 0, W, H); b.strokeStyle = 'rgba(255,255,255,.12)'; b.lineWidth = 3; for (let i = 0; i < 40; i++) { const x = rand(0, W), y = rand(0, H); b.beginPath(); b.ellipse(x, y, rand(20, 50), rand(5, 10), 0, 0, TAU); b.stroke(); } for (const [x, y] of [[40, 40], [920, 60], [30, 500], [930, 490]]) emo(b, '🪷', x, y, 36); b.fillStyle = '#365314'; for (let x = 0; x < W; x += 26) { b.beginPath(); b.moveTo(x, H); b.lineTo(x + 8, H - rand(30, 60)); b.lineTo(x + 16, H); b.fill(); } });
    for (const q of this.pads) {
      if (q.s === 'gone') continue; const k = q.s === 'warn' ? 1 - q.w * 0.25 : 1, r = q.r * k, jit = q.s === 'warn' ? Math.sin(this.t * 40) * 2 : 0;
      c.beginPath(); c.ellipse(q.x + jit, q.y + 6, r, r * 0.8, 0, 0, TAU); c.fillStyle = 'rgba(0,0,0,.25)'; c.fill();
      c.beginPath(); c.moveTo(q.x + jit, q.y); c.ellipse(q.x + jit, q.y, r, r * 0.8, 0, q.a + 0.3, q.a + TAU - 0.3); c.closePath(); c.fillStyle = q.s === 'warn' && Math.sin(this.t * 14) > 0 ? '#a3e635' : '#22c55e'; c.fill();
      c.strokeStyle = '#15803d'; c.lineWidth = 2; for (let i = 0; i < 5; i++) { const a = q.a + 0.6 + i * 1.1; c.beginPath(); c.moveTo(q.x + jit, q.y); c.lineTo(q.x + jit + Math.cos(a) * r * 0.8, q.y + Math.sin(a) * r * 0.64); c.stroke(); }
      if (q.s === 'warn') { c.globalAlpha = q.w; c.fillStyle = '#0e7490'; c.beginPath(); c.ellipse(q.x, q.y, r * q.w, r * 0.8 * q.w, 0, 0, TAU); c.fill(); c.globalAlpha = 1; }
    }
    for (const b of [...this.bs].sort((a, q) => a.y - q.y)) {
      if (!b.alive) continue; const h = b.jt > 0 ? Math.sin((b.jt / 0.5) * Math.PI) * 28 : 0;
      c.beginPath(); c.ellipse(b.x, b.y + 14, 14 - h * 0.2, 5, 0, 0, TAU); c.fillStyle = 'rgba(0,0,0,.3)'; c.fill();
      blob(c, b.x, b.y - h, b.r, b.p.color, { av: amDress(AVT[b.p.color], { helmet: 28 }), lx: clamp(b.vx / 300, -1, 1), name: b.p.name, bot: b.p.bot, walk: h ? 0 : Math.hypot(b.vx, b.vy) / 200, noShadow: true, pose: h > 2 ? 'jump' : null });
    }
    rrect(c, 380, 14, 200, 36, 18); c.fillStyle = 'rgba(14,6,40,.55)'; c.fill(); txt(c, aliveText(this.bs.filter((b) => b.alive).length), 480, 32, 17, '#fff', 'center', null);
  },
};

// ============ 11) صيد البيتزا ============
const Pizza = {
  id: 'pizza', controls: 'stick', label: TR('دفشة ⚡'),
  desc: TR('بيتزا عملاقة بالنص 🍕 امشوا فوقها لتاكلوها! كل ما تاكل أكتر بتصير أتخن وأبطأ… بس كمان أقوى بالدفش 😂 اللي بياكل أكتر بيربح.'),
  hint: TR('امشي فوق البيتزا لتاكل، وادفش غيرك بعيد عنها'),
  init(ps) {
    this.t = 0; this.D = 60; this.endAt = null; this.cx = 480; this.cy = 300; this.R = 190; this.sc = {}; this.bites = [];
    for (let x = -this.R; x <= this.R; x += 16) for (let y = -this.R; y <= this.R; y += 16) if (Math.hypot(x, y) < this.R - 10) this.bites.push({ x: this.cx + x, y: this.cy + y, e: 0 });
    this.left = this.bites.length; this.eatI = clamp(0.05 * ps.length, 0.08, 0.25); this.bs = spawnRing(ps, 480, 300, 330, 210, 18); for (const b of this.bs) this.sc[b.p.pid] = 0; this.sfxT = 0;
  },
  update(dt) {
    this.t += dt; this.sfxT -= dt;
    for (const b of this.bs) { const s = this.sc[b.p.pid]; b.r = Math.min(44, 18 + s * 0.09); b.mass = 1 + s * 0.012; b.et = (b.et || 0) - dt; }
    const slow = (b) => 1 / (1 + this.sc[b.p.pid] * 0.006);
    for (const b of this.bs) { b._ix = b.p.in.x; b._iy = b.p.in.y; b.p.in.x = (b.p.in.x || 0) * slow(b); b.p.in.y = (b.p.in.y || 0) * slow(b); }
    stepBodies(this, dt, { acc: 900, fr: 0.07, dash: 420, A: { x: 20, y: 70, w: 920, h: 455 } });
    for (const b of this.bs) { b.p.in.x = b._ix; b.p.in.y = b._iy; }
    for (const b of this.bs) if (b.et <= 0) for (const q of this.bites) if (!q.e && Math.abs(q.x - b.x) < b.r && Math.abs(q.y - b.y) < b.r && Math.hypot(q.x - b.x, q.y - b.y) < b.r) { q.e = 1; this.left--; this.sc[b.p.pid]++; b.et = this.eatI; if (this.sfxT <= 0) { this.sfxT = 0.12; sfx('plop'); } if (Math.random() < 0.03) popEmo(b.x, b.y - b.r - 20, pick(['😋', '🤤', '🍕'])); break; }
    if ((this.left <= 0 || timeUp(this)) && endSoon(this, 0.6)) { this.over = true; this.ranking = rankBy(this.bs.map((b) => b.p), (p) => this.sc[p.pid]); }
  },
  bot(p) {
    const b = bodyOf(this, p); if (!b) return; p.in.a = 0; const ai = p.ai; ai.k = (ai.k || 0) - 1;
    if (ai.k <= 0 || !ai.q || ai.q.e) { ai.k = 20; let best = null, bd = 1e9; for (const q of this.bites) if (!q.e) { const d = Math.hypot(q.x - b.x, q.y - b.y) + rand(0, 40); if (d < bd) { bd = d; best = q; } } ai.q = best; }
    if (ai.q) steer(p, ai.q.x, ai.q.y, b.x, b.y, 0.2);
    const o = gnear(this.bs, b.x, b.y, (q) => q !== b); if (o && Math.hypot(o.x - b.x, o.y - b.y) < b.r + o.r + 20 && b.cd <= 0 && Math.random() < 0.06) { steer(p, o.x, o.y, b.x, b.y, 0); p.in.a = 1; }
  },
  draw(c) {
    drawLayer(c, 'pizza', (b) => {
      gtiles(b, 0, 0, W, H, 48, '#fef2f2', '#dc2626'); b.fillStyle = 'rgba(0,0,0,.12)'; b.fillRect(0, 0, W, H);
      circle(b, this.cx, this.cy + 10, this.R + 34, 'rgba(0,0,0,.25)'); circle(b, this.cx, this.cy, this.R + 34, '#e2e8f0'); circle(b, this.cx, this.cy, this.R + 26, '#f8fafc');
    });
    circle(c, this.cx, this.cy, this.R, '#d97706'); circle(c, this.cx, this.cy, this.R - 12, '#fbbf24');
    for (let i = 0; i < 26; i++) { const a = i * 2.4, d = ((i * 53) % 150) + 20, x = this.cx + Math.cos(a) * d, y = this.cy + Math.sin(a) * d; circle(c, x, y, 13, '#b91c1c'); circle(c, x - 3, y - 3, 4, 'rgba(255,255,255,.25)'); }
    for (let i = 0; i < 20; i++) { const a = i * 1.7 + 0.5, d = ((i * 71) % 160) + 15; c.fillStyle = '#15803d'; c.fillRect(this.cx + Math.cos(a) * d, this.cy + Math.sin(a) * d, 7, 4); }
    c.fillStyle = '#f8fafc'; for (const q of this.bites) if (q.e) { c.beginPath(); c.arc(q.x, q.y, 15, 0, TAU); c.fill(); }
    drawBodies(c, this.bs);
    hudTime(c, this.D - this.t); scoreChips(c, this.bs.map((b) => b.p), (p) => this.sc[p.pid]);
  },
};

Object.assign(IMPL, { noodle: Noodle, pump: Pump, chicken: Chicken, dino: Dino, bowling: Bowling, statue: Statue, frogs: Frogs, pizza: Pizza });
