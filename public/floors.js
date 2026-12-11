// دار 55 - أدوات أرضيات احترافية (بتنرسم مرة وحدة جوّا الطبقات المخزّنة)
'use strict';

function flNoINK(fn) { const o = INK_ON; INK_ON = false; try { fn(); } finally { INK_ON = o; } }
function flClip(b, A, r) { b.save(); rrect(b, A.x, A.y, A.w, A.h, r); b.clip(); }

// بقع ناعمة لتكسير اللون الواحد
function flBlotches(b, A, cols, n, R, rmin = 30, rmax = 110, a = 0.5) {
  for (let i = 0; i < n; i++) { const x = A.x + R() * A.w, y = A.y + R() * A.h, r = rmin + R() * (rmax - rmin); const g = b.createRadialGradient(x, y, 0, x, y, r); const c = cols[(R() * cols.length) | 0]; g.addColorStop(0, c); g.addColorStop(1, c.replace(/[\d.]+\)$/, '0)')); b.globalAlpha = a; b.fillStyle = g; b.fillRect(x - r, y - r, r * 2, r * 2); }
  b.globalAlpha = 1;
}
// نقط صغيرة (حبيبات رمل/إسفلت)
function flSpeckle(b, A, cols, n, R, s = 2) { for (let i = 0; i < n; i++) { b.fillStyle = cols[(R() * cols.length) | 0]; const z = s * (0.5 + R()); b.fillRect(A.x + R() * A.w, A.y + R() * A.h, z, z); } }
// خصل عشب
function flTufts(b, A, n, R, col = '#4f8f3a', hi = '#8fd16a') {
  b.lineCap = 'round';
  for (let i = 0; i < n; i++) { const x = A.x + 8 + R() * (A.w - 16), y = A.y + 10 + R() * (A.h - 16), h = 5 + R() * 7;
    for (let k = -1; k <= 1; k++) { b.strokeStyle = k ? col : hi; b.lineWidth = 2.2; b.beginPath(); b.moveTo(x + k * 3, y); b.quadraticCurveTo(x + k * 4, y - h * 0.6, x + k * 6, y - h); b.stroke(); } }
}
// ورود صغيرة
function flFlowers(b, A, n, R, cols = ['#fff', '#ffd23f', '#ff8fb1', '#b7a3ff']) {
  for (let i = 0; i < n; i++) { const x = A.x + 10 + R() * (A.w - 20), y = A.y + 10 + R() * (A.h - 20), c = cols[(R() * cols.length) | 0];
    for (let k = 0; k < 5; k++) { const a = k * 1.2566; circle(b, x + Math.cos(a) * 3, y + Math.sin(a) * 3, 2.6, c); } circle(b, x, y, 2, '#ffb02e'); }
}
// بلاط بحواف وظل (مربعات)
function flTiles(b, A, s, c1, c2, R, o = {}) {
  const grout = o.grout || 'rgba(0,0,0,.18)', bev = o.bevel == null ? 3 : o.bevel, rad = o.rad == null ? 5 : o.rad;
  b.fillStyle = grout; b.fillRect(A.x, A.y, A.w, A.h);
  for (let y = A.y; y < A.y + A.h; y += s) for (let x = A.x; x < A.x + A.w; x += s) {
    const alt = (((x - A.x) / s) | 0) + (((y - A.y) / s) | 0); let col = alt % 2 ? c1 : c2; if (o.vary) col = shade(col, (R() - 0.5) * o.vary);
    rrect(b, x + 1.5, y + 1.5, s - 3, s - 3, rad); b.fillStyle = col; b.fill();
    if (bev) { rrect(b, x + 3, y + 3, s - 6, bev + 2, 3); b.fillStyle = 'rgba(255,255,255,.22)'; b.fill(); rrect(b, x + 3, y + s - bev - 4, s - 6, bev, 3); b.fillStyle = 'rgba(0,0,0,.12)'; b.fill(); }
  }
}
// ألواح خشب
function flPlanks(b, A, ph, base, R, o = {}) {
  for (let y = A.y, row = 0; y < A.y + A.h; y += ph, row++) {
    let x = A.x - ((row * 97) % 160);
    while (x < A.x + A.w) { const w = 120 + R() * 120, col = shade(base, (R() - 0.5) * 0.14); b.fillStyle = col; b.fillRect(x, y, w, ph);
      b.strokeStyle = 'rgba(70,35,10,.12)'; b.lineWidth = 1.2; for (let k = 0; k < 3; k++) { const yy = y + 4 + R() * (ph - 8); b.beginPath(); b.moveTo(x + 4, yy); b.bezierCurveTo(x + w * 0.3, yy + (R() - 0.5) * 6, x + w * 0.6, yy + (R() - 0.5) * 6, x + w - 4, yy); b.stroke(); }
      if (R() < 0.25) { b.fillStyle = 'rgba(70,35,10,.18)'; b.beginPath(); b.ellipse(x + w * R(), y + ph / 2, 5, 3, 0, 0, TAU); b.fill(); }
      b.fillStyle = 'rgba(40,20,5,.35)'; b.fillRect(x + w - 1.5, y, 1.5, ph); circle(b, x + 6, y + ph / 2, 1.6, 'rgba(40,20,5,.4)'); circle(b, x + w - 7, y + ph / 2, 1.6, 'rgba(40,20,5,.4)');
      x += w; }
    b.fillStyle = 'rgba(40,20,5,.3)'; b.fillRect(A.x, y + ph - 1.5, A.w, 1.5); b.fillStyle = 'rgba(255,255,255,.08)'; b.fillRect(A.x, y, A.w, 2);
  }
}
// شقوق رفيعة
function flCracks(b, A, n, R, col = 'rgba(0,0,0,.22)') {
  b.strokeStyle = col; b.lineWidth = 1.4; b.lineCap = 'round';
  for (let i = 0; i < n; i++) { let x = A.x + R() * A.w, y = A.y + R() * A.h, a = R() * TAU; b.beginPath(); b.moveTo(x, y); for (let k = 0; k < 5; k++) { a += (R() - 0.5) * 1.2; x += Math.cos(a) * (8 + R() * 10); y += Math.sin(a) * (8 + R() * 10); b.lineTo(x, y); } b.stroke(); }
}
// ظل داخلي عالأطراف (بيعطي عمق قوي)
function flInnerShadow(b, A, r, s = 26, a = 0.35) {
  b.save(); rrect(b, A.x, A.y, A.w, A.h, r); b.clip();
  b.shadowColor = `rgba(0,0,0,${a})`; b.shadowBlur = s; b.lineWidth = s; b.strokeStyle = '#000';
  rrect(b, A.x - s / 2, A.y - s / 2, A.w + s, A.h + s, r + s / 2); b.stroke(); b.restore();
}
// لمعة خفيفة فوق
function flSheen(b, A, a = 0.12) { const g = b.createLinearGradient(0, A.y, 0, A.y + A.h); g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(0.5, 'rgba(255,255,255,0)'); b.fillStyle = g; b.fillRect(A.x, A.y, A.w, A.h); }
// إطار سميك: خشب أو حجر
function flFrame(b, A, r, kind = 'wood', t = 14) {
  const cols = kind === 'stone' ? ['#8d93a6', '#5d6377', '#b7bccb'] : kind === 'hedge' ? ['#3f8a3a', '#2a6227', '#6cc25a'] : kind === 'metal' ? ['#9aa3b5', '#5c6476', '#d7dde8'] : ['#a8682f', '#6b3d17', '#d39a5b'];
  b.save(); b.shadowColor = 'rgba(0,0,0,.35)'; b.shadowBlur = 14; b.shadowOffsetY = 6; rrect(b, A.x - t, A.y - t, A.w + t * 2, A.h + t * 2, r + t); b.fillStyle = cols[1]; b.fill(); b.restore();
  rrect(b, A.x - t, A.y - t, A.w + t * 2, A.h + t * 2 - 4, r + t); b.fillStyle = cols[0]; b.fill();
  b.save(); rrect(b, A.x - t, A.y - t, A.w + t * 2, A.h + t * 2 - 4, r + t); b.clip(); b.fillStyle = cols[2]; b.globalAlpha = 0.55; b.fillRect(A.x - t, A.y - t + 2, A.w + t * 2, 5); b.restore();
  if (kind === 'stone') { const R = llRng(9); for (let x = A.x - t; x < A.x + A.w + t; x += 30) for (const y of [A.y - t + 2, A.y + A.h + 2]) { rrect(b, x + 1, y, 28, t - 3, 4); b.fillStyle = shade(cols[0], (R() - 0.5) * 0.2); b.fill(); } }
  if (kind === 'wood') { b.strokeStyle = 'rgba(60,30,8,.35)'; b.lineWidth = 1.5; for (let k = 1; k < 3; k++) { rrect(b, A.x - t + k * 4, A.y - t + k * 4, A.w + t * 2 - k * 8, A.h + t * 2 - k * 8, r + t - k * 4); b.stroke(); } }
  if (kind === 'hedge') { const R = llRng(4); for (let i = 0; i < (A.w + A.h) / 6; i++) { const p = R(), side = (R() * 4) | 0; let x, y; if (side < 2) { x = A.x - t + p * (A.w + t * 2); y = side ? A.y + A.h + t / 2 : A.y - t / 2; } else { y = A.y - t + p * (A.h + t * 2); x = side === 2 ? A.x - t / 2 : A.x + A.w + t / 2; } circle(b, x, y, 6 + R() * 4, R() < 0.5 ? cols[2] : cols[0]); } }
}

// ---------- دجاجة كاملة: جسم، جناح، راس، رجلين بيمشوا ----------
function drawChicken(c, x, y, s, dir, ph, hop = 0, panic = 0) {
  const o = INK_ON; INK_ON = true;
  c.save(); c.translate(x, y); c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(0, 16 * s, 16 * s * (1 - hop / 60), 5 * s, 0, 0, TAU); c.fill();
  c.translate(0, -hop); if (dir < 0) c.scale(-1, 1); c.scale(s, s);
  const st = Math.sin(ph), bob = Math.abs(Math.cos(ph)) * 2;
  // رجلين
  c.lineCap = 'round'; c.strokeStyle = '#f59e0b'; c.lineWidth = 3;
  for (const [k, off] of [[st, -3], [-st, 4]]) { const fx = off + k * 6, fy = 15; c.beginPath(); c.moveTo(off, 6); c.lineTo(fx, fy); c.stroke(); c.beginPath(); c.moveTo(fx - 4, fy); c.lineTo(fx + 5, fy); c.stroke(); }
  c.translate(0, -bob);
  // ذيل
  c.fillStyle = '#e8e2d6'; c.beginPath(); c.moveTo(-12, -2); c.quadraticCurveTo(-24, -16, -18, -22); c.quadraticCurveTo(-14, -12, -8, -8); c.closePath(); c.fill();
  c.fillStyle = '#f4efe6'; c.beginPath(); c.moveTo(-12, 0); c.quadraticCurveTo(-26, -6, -24, -14); c.quadraticCurveTo(-16, -6, -8, -4); c.closePath(); c.fill();
  // جسم
  c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(0, 0, 15, 11, 0, 0, TAU); c.fill();
  c.fillStyle = 'rgba(220,210,195,.7)'; c.beginPath(); c.ellipse(-2, 5, 11, 5, 0, 0, Math.PI); c.fill();
  // جناح بيرفرف
  const fl = panic ? Math.sin(ph * 3) * 0.7 : Math.sin(ph) * 0.15; c.save(); c.translate(-1, -1); c.rotate(-0.2 - fl); c.fillStyle = '#efe8db'; c.beginPath(); c.ellipse(-4, 0, 9, 6, 0.2, 0, TAU); c.fill(); c.restore();
  // راس
  c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(11, -11, 8, 8, 0, 0, TAU); c.fill();
  c.fillStyle = '#ef4444'; for (const [cx, cy, r] of [[8, -20, 3.2], [11.5, -21, 3.6], [15, -19, 3]]) { c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.fill(); }
  c.beginPath(); c.ellipse(16, -5, 2.4, 3.6, 0, 0, TAU); c.fill();
  c.fillStyle = '#f59e0b'; c.beginPath(); c.moveTo(18, -13); c.lineTo(25, -10.5); c.lineTo(18, -8); c.closePath(); c.fill();
  INK_ON = false; circle(c, 13, -13, 2.2, '#1b1b22'); circle(c, 13.7, -13.7, 0.8, '#fff');
  if (panic) { c.strokeStyle = 'rgba(80,80,100,.7)'; c.lineWidth = 1.5; for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(-26 - k * 3, -8 + k * 6); c.lineTo(-34 - k * 3, -8 + k * 6); c.stroke(); } }
  c.restore(); INK_ON = o;
}

// ---------- وحش كرتوني لطيف: جسم مدوّر، رجلين، إيدين، عيون بتلحق ----------
const MONSTER_COLS = [['#8b5cf6', '#5b34c4', '#c4b5fd'], ['#22c55e', '#15803d', '#bbf7d0'], ['#f97316', '#c2410c', '#fed7aa'], ['#ec4899', '#be185d', '#fbcfe8']];
function drawMonster(c, x, y, r, t, ci, lx = 0, ly = 0, sp = 1) {
  const [col, dk, lt] = MONSTER_COLS[ci % MONSTER_COLS.length], ph = t * 10 * Math.min(1.4, 0.5 + sp), st = Math.sin(ph), o = INK_ON; INK_ON = true;
  c.save(); c.translate(x, y);
  INK_ON = false; c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(0, r * 0.95, r * 0.95, r * 0.28, 0, 0, TAU); c.fill(); INK_ON = true;
  // رجلين قصار
  for (const [k, sx] of [[st, -0.45], [-st, 0.45]]) { const fy = r * 0.78 - Math.max(0, k) * r * 0.18; c.fillStyle = dk; c.beginPath(); c.ellipse(sx * r + k * r * 0.12, fy, r * 0.26, r * 0.18, 0, 0, TAU); c.fill(); }
  const bob = Math.abs(Math.cos(ph)) * r * 0.08, sq = 1 + Math.cos(ph * 2) * 0.04; c.translate(0, -bob); c.scale(1 / sq, sq);
  // إيدين بيلوّحوا
  for (const s of [-1, 1]) { c.save(); c.translate(s * r * 0.86, r * 0.05); c.rotate(s * (0.5 + Math.sin(ph + (s > 0 ? Math.PI : 0)) * 0.5)); c.fillStyle = col; c.beginPath(); c.ellipse(0, r * 0.22, r * 0.17, r * 0.32, 0, 0, TAU); c.fill(); c.restore(); }
  // قرون صغار
  for (const s of [-1, 1]) { c.fillStyle = '#fff3c4'; c.beginPath(); c.moveTo(s * r * 0.32, -r * 0.78); c.quadraticCurveTo(s * r * 0.55, -r * 1.25, s * r * 0.6, -r * 1.2); c.quadraticCurveTo(s * r * 0.62, -r * 0.9, s * r * 0.55, -r * 0.68); c.closePath(); c.fill(); }
  // جسم
  c.fillStyle = col; c.beginPath(); c.ellipse(0, 0, r, r * 0.92, 0, 0, TAU); c.fill();
  INK_ON = false;
  c.fillStyle = lt; c.globalAlpha = 0.8; c.beginPath(); c.ellipse(0, r * 0.35, r * 0.55, r * 0.42, 0, 0, TAU); c.fill(); c.globalAlpha = 1;
  c.fillStyle = 'rgba(255,255,255,.25)'; c.beginPath(); c.ellipse(-r * 0.35, -r * 0.5, r * 0.28, r * 0.15, -0.5, 0, TAU); c.fill();
  for (let k = 0; k < 4; k++) circle(c, (k - 1.5) * r * 0.42, -r * 0.62 + Math.abs(k - 1.5) * r * 0.1, r * 0.06, dk);
  // عيون كبار بتلحق
  const blink = (t * 0.8 + ci) % 3 < 0.12;
  for (const s of [-1, 1]) { const ex = s * r * 0.34, ey = -r * 0.18; circle(c, ex, ey, r * 0.27, '#fff'); if (blink) { c.fillStyle = dk; c.fillRect(ex - r * 0.27, ey - 2, r * 0.54, 4); } else { circle(c, ex + lx * r * 0.1, ey + ly * r * 0.1, r * 0.13, '#1b1b22'); circle(c, ex + lx * r * 0.1 + r * 0.05, ey + ly * r * 0.1 - r * 0.05, r * 0.045, '#fff'); } }
  // تمّ مبتسم بسنّين
  c.fillStyle = '#3b0a2a'; c.beginPath(); c.moveTo(-r * 0.32, r * 0.18); c.quadraticCurveTo(0, r * (0.55 + Math.abs(st) * 0.08), r * 0.32, r * 0.18); c.closePath(); c.fill();
  c.fillStyle = '#fff'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * r * 0.2, r * 0.19); c.lineTo(s * r * 0.12, r * 0.32); c.lineTo(s * r * 0.05, r * 0.2); c.closePath(); c.fill(); }
  c.fillStyle = 'rgba(255,120,160,.5)'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * r * 0.62, r * 0.12, r * 0.12, r * 0.07, 0, 0, TAU); c.fill(); }
  c.restore(); INK_ON = o;
}

// سياج خشبي حوالين الساحة من كل الجهات (أعمدة + عارضتين)
function woodFence(b, A, pad = 12) {
  flNoINK(() => {
    const x0 = A.x - pad, y0 = A.y - pad, x1 = A.x + A.w + pad, y1 = A.y + A.h + pad;
    const rail = (ax, ay, bx, by) => { for (const [w, col] of [[9, '#4a2e17'], [5, '#b07a45']]) { b.strokeStyle = col; b.lineWidth = w; b.lineCap = 'round'; b.beginPath(); b.moveTo(ax, ay); b.lineTo(bx, by); b.stroke(); } };
    const post = (x, y) => { b.fillStyle = 'rgba(0,0,0,.25)'; b.beginPath(); b.ellipse(x + 2, y + 4, 8, 3.5, 0, 0, TAU); b.fill(); rrect(b, x - 5, y - 26, 10, 28, 3); b.fillStyle = '#9a6535'; b.fill(); b.lineWidth = 2.5; b.strokeStyle = '#3b2412'; b.stroke(); b.fillStyle = '#c48a52'; b.fillRect(x - 3, y - 24, 2.5, 22); };
    // فوق وتحت
    for (const y of [y0, y1]) { rail(x0, y - 18, x1, y - 18); rail(x0, y - 8, x1, y - 8); for (let x = x0; x <= x1 + 1; x += 46) post(Math.min(x, x1), y); }
    // يمين ويسار
    for (const x of [x0, x1]) { rail(x, y0 - 18, x, y1 - 18); for (let y = y0 + 40; y < y1; y += 40) post(x, y); }
  });
}

// ---------- أكل مرسوم (بدل الإيموجي) ----------
const FOOD_OL = '#3a1d10';
function foodShadow(c, x, y, w) { c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(x, y, w, w * 0.3, 0, 0, TAU); c.fill(); }
// كعكة عيد ميلاد: صحن، طابقين، كريمة سايلة، شموع بنار، كرز
function drawCake(c, x, y, k, t, hp) {
  flNoINK(() => { c.save(); c.translate(x, y); c.scale(k, k); c.lineJoin = 'round'; c.lineWidth = 3; c.strokeStyle = FOOD_OL;
    foodShadow(c, 0, 34, 62); c.beginPath(); c.ellipse(0, 30, 58, 14, 0, 0, TAU); c.fillStyle = '#e8eef5'; c.fill(); c.stroke(); c.beginPath(); c.ellipse(0, 28, 46, 9, 0, 0, TAU); c.fillStyle = '#ffffff'; c.fill();
    const tier = (y0, w, h, body, cream) => {
      c.beginPath(); c.moveTo(-w, y0); c.lineTo(-w, y0 + h); c.ellipse(0, y0 + h, w, w * 0.26, 0, Math.PI, 0, true); c.lineTo(w, y0); c.closePath(); c.fillStyle = body; c.fill(); c.stroke();
      c.fillStyle = 'rgba(0,0,0,.08)'; c.fillRect(-w + 4, y0 + h * 0.55, w * 2 - 8, 5);
      c.beginPath(); c.ellipse(0, y0, w, w * 0.26, 0, 0, TAU); c.fillStyle = cream; c.fill(); c.stroke();
      c.fillStyle = cream; for (let i = -w + 8; i < w - 4; i += 13) { const d = 6 + ((i * 7) % 9); c.beginPath(); c.moveTo(i - 5, y0 + 4); c.lineTo(i - 5, y0 + 4 + d); c.arc(i, y0 + 4 + d, 5, Math.PI, 0, true); c.lineTo(i + 5, y0 + 4); c.fill(); }
    };
    tier(-2, 44, 26, '#f9a8c9', '#fff6fb'); tier(-30, 30, 22, '#fcd2e2', '#ffffff');
    for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; circle(c, Math.cos(a) * 38, -2 + Math.sin(a) * 10 + 14, 2.2, ['#ffd23f', '#4dabff', '#3ee08f', '#ff4d6d'][i % 4]); }
    const n = Math.max(0, Math.min(3, Math.ceil(hp / 7)));
    for (let i = 0; i < 3; i++) { const cx = -14 + i * 14; rrect(c, cx - 3, -56, 6, 20, 2); c.fillStyle = ['#4dabff', '#ffd23f', '#3ee08f'][i]; c.fill(); c.lineWidth = 2; c.stroke(); c.fillStyle = '#fff'; c.fillRect(cx - 3, -50, 6, 3); if (i < n) { const f = 1 + Math.sin(t * 14 + i) * 0.15; c.fillStyle = '#ffb020'; c.beginPath(); c.ellipse(cx, -62, 4 * f, 7 * f, 0, 0, TAU); c.fill(); c.fillStyle = '#fff3a0'; c.beginPath(); c.ellipse(cx, -61, 2, 4, 0, 0, TAU); c.fill(); } }
    c.lineWidth = 2.5; for (const [cx, cy] of [[-22, -34], [22, -34]]) { circle(c, cx, cy, 6, '#e11d48'); c.stroke(); circle(c, cx - 2, cy - 2, 2, 'rgba(255,255,255,.7)'); }
    c.restore(); });
}
function drawWatermelon(c, x, y, k) {
  flNoINK(() => { c.save(); c.translate(x, y); c.scale(k, k); c.lineWidth = 3; c.strokeStyle = FOOD_OL; foodShadow(c, 0, 12, 30);
    c.beginPath(); c.arc(0, -4, 30, 0.15, Math.PI - 0.15); c.closePath(); c.fillStyle = '#3f9a4f'; c.fill(); c.stroke();
    c.beginPath(); c.arc(0, -4, 25, 0.18, Math.PI - 0.18); c.closePath(); c.fillStyle = '#eafbd8'; c.fill();
    c.beginPath(); c.arc(0, -4, 21, 0.2, Math.PI - 0.2); c.closePath(); c.fillStyle = '#ff4d6d'; c.fill();
    c.fillStyle = '#2a1a12'; for (const [sx, sy] of [[-10, 2], [0, 7], [10, 2], [-4, 12], [6, 12]]) { c.beginPath(); c.ellipse(sx, sy - 4, 1.8, 3, 0, 0, TAU); c.fill(); }
    c.restore(); });
}
function drawJuice(c, x, y, k) {
  flNoINK(() => { c.save(); c.translate(x, y); c.scale(k, k); c.lineWidth = 3; c.strokeStyle = FOOD_OL; foodShadow(c, 0, 22, 22);
    rrect(c, -16, -20, 32, 42, 5); c.fillStyle = '#ffb020'; c.fill(); c.stroke(); c.beginPath(); c.moveTo(-16, -20); c.lineTo(-10, -28); c.lineTo(10, -28); c.lineTo(16, -20); c.closePath(); c.fillStyle = '#ffd56a'; c.fill(); c.stroke();
    circle(c, 0, 2, 10, '#ff8a00'); circle(c, -3, -1, 3, 'rgba(255,255,255,.7)'); c.fillStyle = '#3ee08f'; c.beginPath(); c.ellipse(5, -8, 5, 3, -0.6, 0, TAU); c.fill();
    c.strokeStyle = FOOD_OL; c.lineWidth = 6; c.beginPath(); c.moveTo(6, -26); c.lineTo(10, -42); c.lineTo(18, -46); c.stroke(); c.strokeStyle = '#ff4d6d'; c.lineWidth = 3; c.stroke();
    c.restore(); });
}
function drawSandwich(c, x, y, k) {
  flNoINK(() => { c.save(); c.translate(x, y); c.scale(k, k); c.lineWidth = 3; c.strokeStyle = FOOD_OL; c.lineJoin = 'round'; foodShadow(c, 0, 16, 34);
    const bread = (y0, top) => { c.beginPath(); c.moveTo(-32, y0 + 6); c.quadraticCurveTo(-32, y0 - (top ? 10 : 2), -20, y0 - (top ? 10 : 2)); c.lineTo(20, y0 - (top ? 10 : 2)); c.quadraticCurveTo(32, y0 - (top ? 10 : 2), 32, y0 + 6); c.closePath(); c.fillStyle = '#e8b56a'; c.fill(); c.stroke(); c.fillStyle = '#f7dca5'; c.fillRect(-26, y0 - (top ? 6 : 0), 52, 5); };
    bread(12, false);
    c.fillStyle = '#ffd23f'; c.beginPath(); c.moveTo(-30, 4); c.lineTo(30, 4); c.lineTo(24, 12); c.lineTo(-24, 12); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#ff4d4d'; for (const cx of [-16, 0, 16]) { c.beginPath(); c.ellipse(cx, 1, 9, 4, 0, 0, TAU); c.fill(); c.stroke(); }
    c.fillStyle = '#5cc46b'; c.beginPath(); c.moveTo(-34, -4); for (let i = -34; i < 34; i += 8) c.quadraticCurveTo(i + 4, 4, i + 8, -4); c.lineTo(32, -8); c.lineTo(-32, -8); c.closePath(); c.fill(); c.stroke();
    bread(-15, true);
    c.restore(); });
}
