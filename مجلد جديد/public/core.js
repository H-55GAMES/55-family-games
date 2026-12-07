// لمّة - أدوات مشتركة: رسم، جزيئات، أصوات
'use strict';
const W = 960, H = 540, TAU = Math.PI * 2;
const COLORS = ['#ff4d6d', '#4dabff', '#ffd23f', '#3ee08f', '#b86bff', '#ff8c42', '#2de2e6', '#ff7eb6', '#a3e635', '#cfd8e3', '#8b5a3c', '#6366f1'];
const EMOJI_FONT = '"Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", "Twemoji Mozilla", sans-serif';
const EMO_SPR = { '⭐': 'star', '🌟': 'star', '💣': 'p_bomb', '🪨': 'p_rock', '🌵': 'cactus1', '🐟': 'f_fish_blue', '🐠': 'f_fish_orange', '🐡': 'f_fish_pink', '🦈': 'f_fish_grey_long_a', '🦆': 's_duck_yellow',
  '🍎': 'food_apple', '🍌': 'food_banana', '🍒': 'food_cherries', '🍇': 'food_grapes', '🍊': 'food_orange', '🍉': 'food_watermelon', '🍓': 'food_strawberry', '🍐': 'food_pear', '🍋': 'food_lemon', '🍍': 'food_pineapple', '🥥': 'food_coconut',
  '🍅': 'food_tomato', '🧀': 'food_cheese', '🥬': 'food_cabbage', '🍞': 'food_loaf', '🥚': 'food_egg', '🍄': 'food_mushroom', '🥩': 'food_meat-raw', '🧅': 'food_onion', '🍔': 'food_burger', '🥪': 'food_sandwich', '🍕': 'food_pizza',
  '🌮': 'food_taco', '🎂': 'food_cake-birthday', '🍩': 'food_donut-sprinkles', '🍪': 'food_cookie', '🥕': 'food_carrot', '🌽': 'food_corn', '🥦': 'food_broccoli', '🍟': 'food_fries', '🌭': 'food_hot-dog', '🧁': 'food_cupcake', '🍦': 'food_ice-cream', '🎃': 'food_pumpkin',
  '🎯': 's_target_colored', '💎': 'gemBlue', '🪙': 'coinGold', '🔑': 'keyYellow', '❤️': 'heart', '🌲': 'treePine', '🌳': 'tree', '🏠': 'house1', '☁️': 'cloud1', '🫧': 'f_bubble_a', '🌴': 'treePalm', '🚩': 'flagRed1', '🏰': 'castleSmall', '🍯': 'food_pancakes' };
let emoRaw = false;
function emo(c, e, x, y, size) {
  const sn = !emoRaw && sprOK && EMO_SPR[e];
  if (sn) { const a = ATLAS[sn]; if (a && Math.max(a[2], a[3]) * 1.7 >= size) { const k = (size * 1.08) / Math.max(a[2], a[3]); c.drawImage(SPR, a[0], a[1], a[2], a[3], x - (a[2] * k) / 2, y - (a[3] * k) / 2, a[2] * k, a[3] * k); return; } }
  c.font = `${size}px ${EMOJI_FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.direction = 'ltr'; c.fillStyle = '#000'; c.fillText(e, x, y + size * 0.06); }
const CH_COLORS = ['#ff4d6d', '#4dabff', '#f5b700', '#2fc97f'];
const FONT = '"Baloo Bhaijaan 2", "Segoe UI", Tahoma, "Noto Sans Arabic", "Geeza Pro", system-ui, sans-serif';
const POINTS = [10, 7, 5, 4, 3, 2, 1, 1];

const rand = (a, b) => a + Math.random() * (b - a);
const randi = (a, b) => Math.floor(rand(a, b + 1));
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
const back = (t) => { t = clamp(t, 0, 1); const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

const _shades = {};
function shade(hex, amt) { // amt سالب = أغمق، موجب = أفتح
  const k = hex + amt; if (_shades[k]) return _shades[k];
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const t = amt < 0 ? 0 : 255, p = Math.abs(amt);
  r = Math.round(r + (t - r) * p); g = Math.round(g + (t - g) * p); b = Math.round(b + (t - b) * p);
  return (_shades[k] = `rgb(${r},${g},${b})`);
}

// ---------- الخط ----------
(function () {
  if (typeof FONT_DATA === 'undefined' || typeof document === 'undefined') return;
  const st = document.createElement('style');
  st.textContent = ['arabic', 'latin'].map((sub) => [600, 800].map((w) => `@font-face{font-family:"Baloo Bhaijaan 2";font-weight:${w};font-display:swap;src:url(${FONT_DATA[sub + w]}) format("woff2");unicode-range:${sub === 'arabic' ? 'U+0600-06FF,U+0750-077F,U+FB50-FDFF,U+FE70-FEFF,U+200C-200E' : 'U+0000-00FF,U+2000-206F,U+20AC,U+2122,U+2190-2199'}}`).join('')).join('');
  document.head.appendChild(st);
  try { document.fonts.load('800 20px "Baloo Bhaijaan 2"'); document.fonts.load('600 20px "Baloo Bhaijaan 2"'); document.fonts.load('800 20px "Baloo Bhaijaan 2"', 'ب'); } catch (e) {}
})();

// ---------- رسم ----------
const AR = /[؀-ۿ]/;
function txt(c, s, x, y, size, color = '#fff', align = 'center', stroke = 'rgba(20,8,50,.6)', weight = 800) {
  s = TR(String(s));
  c.font = `${weight} ${size}px ${FONT}`; c.textAlign = align; c.textBaseline = 'middle';
  c.direction = AR.test(s) ? 'rtl' : 'ltr';
  if (stroke) { c.lineWidth = Math.max(2, size * 0.18); c.strokeStyle = stroke; c.lineJoin = 'round'; c.strokeText(s, x, y + size * 0.06); }
  c.fillStyle = color; c.fillText(s, x, y + size * 0.06);
}
// عنوان كبير بظل وحد سميك
function title(c, s, x, y, size, color = '#ffd23f', edge = '#7a1f5c') {
  s = TR(String(s)); c.font = `800 ${size}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.direction = AR.test(s) ? 'rtl' : 'ltr';
  c.lineJoin = 'round'; c.lineWidth = size * 0.28; c.strokeStyle = 'rgba(0,0,0,.35)'; c.strokeText(s, x, y + size * 0.14);
  c.strokeStyle = edge; c.strokeText(s, x, y + size * 0.06);
  const g = c.createLinearGradient(0, y - size / 2, 0, y + size / 2); g.addColorStop(0, shade(color, 0.35)); g.addColorStop(0.55, color); g.addColorStop(1, shade(color, -0.15));
  c.fillStyle = g; c.fillText(s, x, y + size * 0.06);
}
function wrapLines(c, s, maxW, size) {
  s = TR(String(s)); c.font = `600 ${size}px ${FONT}`; c.direction = AR.test(s) ? 'rtl' : 'ltr';
  const words = s.split(' '); const lines = []; let line = '';
  for (const w of words) { const t = line ? line + ' ' + w : w; if (c.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; }
  if (line) lines.push(line); return lines;
}
function txtWrap(c, s, x, y, maxW, size, color, lh = 1.4) {
  const ls = wrapLines(c, s, maxW, size); const y0 = y - ((ls.length - 1) * size * lh) / 2;
  ls.forEach((l, i) => txt(c, l, x, y0 + i * size * lh, size, color, 'center', null, 600));
}
function rrect(c, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
// لوحة بنمط ألعاب: تدرّج، حافة مضيئة، ظل
function panel(c, x, y, w, h, r = 22, fill = '#2a1a63', edge = 'rgba(255,255,255,.16)') {
  rrect(c, x, y + 8, w, h, r); c.fillStyle = 'rgba(8,3,25,.45)'; c.fill();
  rrect(c, x, y, w, h, r);
  if (fill[0] === '#') { const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, shade(fill, 0.12)); g.addColorStop(1, shade(fill, -0.18)); c.fillStyle = g; } else c.fillStyle = fill;
  c.fill(); c.lineWidth = 3; c.strokeStyle = edge; c.stroke();
  rrect(c, x + 5, y + 4, w - 10, Math.min(h * 0.4, 40), r * 0.7); c.fillStyle = 'rgba(255,255,255,.06)'; c.fill();
}
// زر بنمط Kenney
function gbtn(c, x, y, w, h, color, label, icon, size = 16) {
  rrect(c, x, y + 5, w, h, h / 2.4); c.fillStyle = shade(color, -0.35); c.fill();
  rrect(c, x, y, w, h, h / 2.4); c.fillStyle = color; c.fill();
  rrect(c, x + 4, y + 3, w - 8, h * 0.42, h / 3); c.fillStyle = 'rgba(255,255,255,.22)'; c.fill();
  label = label ? TR(String(label)) : label; const tw = label ? (c.font = `800 ${size}px ${FONT}`, c.measureText(label).width) : 0, iw = icon ? size * 1.3 : 0, gap = icon && label ? 6 : 0, sx = x + w / 2 + (tw + iw + gap) / 2;
  if (icon) kicon(c, icon, sx - iw / 2, y + h / 2, iw);
  if (label) txt(c, label, sx - iw - gap - tw / 2, y + h / 2, size, '#fff', 'center', 'rgba(0,0,0,.25)');
}
const _kic = {};
function kicon(c, k, x, y, s) { if (typeof KICONS === 'undefined' || !KICONS[k]) return; let im = _kic[k]; if (!im) { im = _kic[k] = new Image(); im.src = KICONS[k]; } if (im.complete && im.naturalWidth) c.drawImage(im, x - s / 2, y - s / 2, s, s); }
function circle(c, x, y, r, fill) { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); c.fillStyle = fill; c.fill(); }
function starPath(c, x, y, r, rot = 0) {
  c.beginPath();
  for (let i = 0; i < 10; i++) { const a = rot - Math.PI / 2 + (i * Math.PI) / 5; const rr = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  c.closePath();
}
function crown(c, x, y, s, color = '#ffd23f') {
  c.beginPath();
  c.moveTo(x - s, y + s * 0.5); c.lineTo(x - s, y - s * 0.35); c.lineTo(x - s * 0.5, y + s * 0.05); c.lineTo(x, y - s * 0.6);
  c.lineTo(x + s * 0.5, y + s * 0.05); c.lineTo(x + s, y - s * 0.35); c.lineTo(x + s, y + s * 0.5); c.closePath();
  c.fillStyle = color; c.fill(); c.lineWidth = Math.max(1.5, s * 0.12); c.strokeStyle = '#b7791f'; c.stroke();
  circle(c, x, y - s * 0.6, s * 0.14, '#fff'); circle(c, x - s, y - s * 0.35, s * 0.12, '#f472b6'); circle(c, x + s, y - s * 0.35, s * 0.12, '#60a5fa');
}
function shapeIcon(c, i, x, y, s, color = '#fff') { // ▲ ● ■ ◆
  c.fillStyle = color; c.beginPath();
  if (i === 0) { c.moveTo(x, y - s); c.lineTo(x + s, y + s * 0.8); c.lineTo(x - s, y + s * 0.8); }
  else if (i === 1) c.arc(x, y, s * 0.9, 0, TAU);
  else if (i === 2) c.rect(x - s * 0.8, y - s * 0.8, s * 1.6, s * 1.6);
  else { c.moveTo(x, y - s); c.lineTo(x + s, y); c.lineTo(x, y + s); c.lineTo(x - s, y); }
  c.closePath(); c.fill();
}
// طبقة ثابتة بتنرسم مرة وحدة (خفيفة على الأجهزة الضعيفة)
// ---------- رسومات Kenney (صور جاهزة، أسرع شي بيرسمه المتصفح) ----------
const SPR = new Image(); let sprOK = false; const _sprHooks = []; const BGI = {};
function onSpr(f) { _sprHooks.push(f); }
function sprInit() {
  if (typeof IMG_ATLAS === 'undefined' || SPR.src) return;
  SPR.onload = () => { sprOK = true; for (const f of _sprHooks) f(); }; SPR.src = IMG_ATLAS;
  if (typeof IMG_BGS !== 'undefined') for (const k in IMG_BGS) { const im = new Image(); im.onload = () => { for (const f of _sprHooks) f(); }; im.src = IMG_BGS[k]; BGI[k] = im; }
}
function spr(c, n, x, y, w, h, o) { // بيرسم من النص
  const a = sprOK && ATLAS[n]; if (!a) return false; if (h == null) h = (w * a[3]) / a[2];
  if (o) { c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot); if (o.flip) c.scale(-1, 1); if (o.alpha != null) c.globalAlpha *= o.alpha; c.drawImage(SPR, a[0], a[1], a[2], a[3], -w / 2, -h / 2, w, h); c.restore(); }
  else c.drawImage(SPR, a[0], a[1], a[2], a[3], x - w / 2, y - h / 2, w, h);
  return true;
}
function sprB(c, n, x, y, h, o) { const a = sprOK && ATLAS[n]; if (!a) return false; return spr(c, n, x, y - h / 2, (h * a[2]) / a[3], h, o); } // من تحت
function texFill(c, n, x, y, w, h, r = 0, ts = 48, dark = 0) { // أرضية بلاط (للطبقات المحفوظة)
  const a = sprOK && ATLAS[n]; c.save(); rrect(c, x, y, w, h, r); c.clip();
  if (a) { const th = (ts * a[3]) / a[2]; for (let yy = y; yy < y + h; yy += th) for (let xx = x; xx < x + w; xx += ts) c.drawImage(SPR, a[0] + 1, a[1] + 1, a[2] - 2, a[3] - 2, xx, yy, ts + 0.6, th + 0.6); }
  if (dark) { c.fillStyle = dark > 0 ? `rgba(0,0,0,${dark})` : `rgba(255,255,255,${-dark})`; c.fillRect(x, y, w, h); }
  c.restore(); return !!a;
}
function edgeShade(c, x, y, w, h, r, a = 0.35) { // ظل داخلي للأرضية بيعطي عمق
  c.save(); rrect(c, x, y, w, h, r); c.clip(); c.lineWidth = 18; c.strokeStyle = `rgba(0,0,0,${a})`; rrect(c, x - 4, y - 4, w + 8, h + 8, r + 4); c.stroke();
  const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, 'rgba(255,255,255,.10)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.18)'); c.fillStyle = g; c.fillRect(x, y, w, h); c.restore();
}
function scene(c, k, sy = 220, tint) { // خلفية منظر كاملة
  const im = BGI[k]; if (!im || !im.complete || !im.naturalWidth) return false;
  const sw = im.naturalWidth, sh = (sw * H) / W; c.drawImage(im, 0, Math.min(sy, im.naturalHeight - sh), sw, sh, 0, 0, W, H);
  if (tint) { c.fillStyle = tint; c.fillRect(0, 0, W, H); }
  return true;
}
// مؤثرات بالصور: انفجار، غبرة، لمعة
const fxs = [];
function boomFx(x, y, s = 80) { fxs.push({ k: 'ex', x, y, s, t: 0, d: 0.45 }); fxs.push({ k: 'puff', x, y, s: s * 1.3, t: 0, d: 0.9, vy: -30 }); }
function puff(x, y, s = 26, d = 0.5, col) { if (fxs.length < 140) fxs.push({ k: 'puff', x, y, s, t: 0, d, vy: -20, col }); }
function sparkle(x, y, s = 40) { fxs.push({ k: 'spark', x, y, s, t: 0, d: 0.45, r: Math.random() * 3 }); }
function updFx(dt) { for (let i = fxs.length - 1; i >= 0; i--) { const f = fxs[i]; f.t += dt; if (f.vy) f.y += f.vy * dt; if (f.t >= f.d) fxs.splice(i, 1); } }
function drawFx(c) {
  if (!sprOK) return;
  for (const f of fxs) {
    const k = f.t / f.d;
    if (f.k === 'ex') { const fr = Math.min(4, Math.floor(k * 5)); spr(c, 'ex' + fr, f.x, f.y, f.s * (0.7 + k * 0.6)); }
    else if (f.k === 'puff') { c.globalAlpha = (1 - k) * 0.55; spr(c, 'x_smoke_04', f.x, f.y, f.s * (0.6 + k)); c.globalAlpha = 1; }
    else if (f.k === 'spark') { c.globalAlpha = 1 - k; spr(c, 'x_star_04', f.x, f.y, f.s * (0.5 + k), null, { rot: f.r + k * 2 }); c.globalAlpha = 1; }
  }
}
const _layers = {};
function layer(key, paint) {
  const k = (typeof K !== 'undefined' ? K : 1), id = key + '@' + k.toFixed(3); let L = _layers[id];
  if (!L) { for (const q in _layers) if (q.startsWith(key + '@')) delete _layers[q]; L = _layers[id] = document.createElement('canvas'); L.width = Math.ceil(W * k); L.height = Math.ceil(H * k); const c = L.getContext('2d'); c.scale(k, k); paint(c); }
  return L;
}
function dropLayer(prefix) { for (const q in _layers) if (q.startsWith(prefix)) delete _layers[q]; }
function drawLayerRect(c, key, paint, x, y, w, h) { const L = layer(key, paint), k = L.width / W; x = Math.max(0, x); y = Math.max(0, y); w = Math.min(W - x, w); h = Math.min(H - y, h); if (w > 0 && h > 0) c.drawImage(L, x * k, y * k, w * k, h * k, x, y, w, h); }
function drawLayer(c, key, paint) { c.drawImage(layer(key, paint), 0, 0, W, H); }
function grain(c, x, y, w, h, n, col, seed = 1) { let s = seed * 9301; const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280); c.fillStyle = col; for (let i = 0; i < n; i++) { const px = x + r() * w, py = y + r() * h, z = 1 + r() * 2.5; c.fillRect(px, py, z, z); } }

// ---------- الشخصيات: راس حيوان + جسم ملوّن + لبس + قبعة + وجه ----------
const HATS = ['', 'bow', 'crown', 'cap', 'party', 'cowboy', 'chef', 'witch', 'headphones', 'halo', 'horns', 'flower', 'pirate', 'beanie'];
const FACES = ['', 'glasses', 'sunglasses', 'mustache', 'blush', 'mask', 'monocle'];
const FITS = ['', 'stripes', 'dots', 'star', 'heart', 'bowtie', 'scarf', 'overalls'];
const AVT = {};
let _animImg = null; const _avWait = [];
function animImg() {
  if (!_animImg && typeof IMG_ANIMALS !== 'undefined') { _animImg = new Image(); _animImg.onload = () => { for (const k in _chc) delete _chc[k]; for (const k in _parts) delete _parts[k]; _avWait.splice(0).forEach((f) => f()); }; _animImg.src = IMG_ANIMALS; }
  return _animImg;
}
function onAnimals(f) { const im = animImg(); if (im && im.complete && im.naturalWidth) f(); else _avWait.push(f); }
function normAv(av) { av = av || {}; return { a: av.a | 0, hat: av.hat != null ? av.hat | 0 : av.acc | 0 || 0, face: av.face | 0, fit: av.fit | 0 }; }
const _chc = {};
// وحدة الرسم: الشخصية بالكانفاس 160×200 ومركزها (80,112) = مركز اللاعب، ونصف القطر المرجعي 50
function drawFit(c, F, color) {
  const d = shade(color, -0.25), w = 'rgba(255,255,255,.85)';
  if (F === 'stripes') { c.fillStyle = w; for (let y = 6; y < 56; y += 12) c.fillRect(-40, y, 80, 5); }
  else if (F === 'dots') { for (let y = 8; y < 56; y += 13) for (let x = -36 + ((y / 13) % 2) * 7; x < 40; x += 14) circle(c, x, y, 3.2, w); }
  else if (F === 'star') { starPath(c, 0, 26, 14, 0); c.fillStyle = '#ffd23f'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#b7791f'; c.stroke(); }
  else if (F === 'heart') { c.fillStyle = '#ff4d6d'; c.beginPath(); c.moveTo(0, 38); c.bezierCurveTo(-18, 24, -12, 10, 0, 18); c.bezierCurveTo(12, 10, 18, 24, 0, 38); c.fill(); }
  else if (F === 'bowtie') { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-14, -6); c.lineTo(0, 22); c.lineTo(14, -6); c.fill(); c.fillStyle = '#e11d48'; c.beginPath(); c.moveTo(0, 6); c.lineTo(-12, 0); c.lineTo(-12, 12); c.fill(); c.beginPath(); c.moveTo(0, 6); c.lineTo(12, 0); c.lineTo(12, 12); c.fill(); circle(c, 0, 6, 3.5, '#9f1239'); }
  else if (F === 'scarf') { c.fillStyle = '#ef4444'; c.fillRect(-40, 0, 80, 11); c.fillStyle = '#fff'; for (let x = -36; x < 40; x += 12) c.fillRect(x, 0, 5, 11); c.fillStyle = '#ef4444'; c.fillRect(8, 8, 10, 22); }
  else if (F === 'overalls') { c.fillStyle = '#2563eb'; c.fillRect(-40, 26, 80, 40); c.fillRect(-18, 12, 36, 18); c.fillStyle = '#1d4ed8'; c.fillRect(-20, -4, 5, 20); c.fillRect(15, -4, 5, 20); circle(c, -12, 16, 3, '#facc15'); circle(c, 12, 16, 3, '#facc15'); }
}
function drawFace(c, F) {
  const ey = -30;
  if (F === 'glasses') { c.lineWidth = 3.5; c.strokeStyle = '#1f1f2e'; for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 15, ey, 11, 0, TAU); c.stroke(); } c.beginPath(); c.moveTo(-4, ey); c.lineTo(4, ey); c.stroke(); c.fillStyle = 'rgba(180,220,255,.25)'; for (const s of [-1, 1]) circle(c, s * 15, ey, 10, 'rgba(180,220,255,.25)'); }
  else if (F === 'sunglasses') { c.fillStyle = '#111827'; for (const s of [-1, 1]) { rrect(c, s * 15 - 13, ey - 8, 26, 16, 6); c.fill(); } c.fillRect(-4, ey - 5, 8, 3); c.fillStyle = 'rgba(255,255,255,.35)'; for (const s of [-1, 1]) c.fillRect(s * 15 - 9, ey - 5, 7, 3); }
  else if (F === 'mustache') { c.fillStyle = '#3f2a1d'; c.beginPath(); c.moveTo(0, -12); c.bezierCurveTo(-8, -18, -20, -16, -24, -8); c.bezierCurveTo(-16, -11, -8, -6, 0, -9); c.bezierCurveTo(8, -6, 16, -11, 24, -8); c.bezierCurveTo(20, -16, 8, -18, 0, -12); c.fill(); }
  else if (F === 'blush') { for (const s of [-1, 1]) circle(c, s * 24, ey + 14, 7, 'rgba(255,99,146,.55)'); }
  else if (F === 'mask') { c.fillStyle = '#111827'; c.beginPath(); c.moveTo(-34, ey - 4); c.quadraticCurveTo(0, ey - 18, 34, ey - 4); c.quadraticCurveTo(30, ey + 12, 10, ey + 8); c.lineTo(0, ey + 2); c.lineTo(-10, ey + 8); c.quadraticCurveTo(-30, ey + 12, -34, ey - 4); c.fill(); for (const s of [-1, 1]) { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(s * 15, ey, 6, 4, 0, 0, TAU); c.fill(); } }
  else if (F === 'monocle') { c.lineWidth = 3.5; c.strokeStyle = '#d4a017'; c.beginPath(); c.arc(15, ey, 11, 0, TAU); c.stroke(); c.beginPath(); c.moveTo(25, ey + 4); c.lineTo(30, ey + 30); c.stroke(); }
}
function drawHat(c, Hh, color) {
  const top = -66;
  c.save();
  if (Hh === 'bow') { c.translate(22, top + 6); c.rotate(0.3); c.fillStyle = '#ff5fa2'; c.beginPath(); c.moveTo(0, 0); c.lineTo(-20, -12); c.lineTo(-20, 12); c.fill(); c.beginPath(); c.moveTo(0, 0); c.lineTo(20, -12); c.lineTo(20, 12); c.fill(); c.lineWidth = 3; c.strokeStyle = '#be185d'; c.stroke(); circle(c, 0, 0, 6, '#be185d'); }
  else if (Hh === 'crown') crown(c, 0, top + 2, 20);
  else if (Hh === 'cap') { c.fillStyle = shade(color, -0.3); c.beginPath(); c.arc(0, top + 18, 30, Math.PI, TAU); c.fill(); c.fillStyle = shade(color, -0.45); c.beginPath(); c.ellipse(16, top + 18, 26, 7, 0, 0, TAU); c.fill(); circle(c, 0, top - 12, 5, '#fff'); c.fillStyle = 'rgba(255,255,255,.85)'; c.font = '900 14px sans-serif'; c.textAlign = 'center'; c.fillText('★', -6, top + 10); }
  else if (Hh === 'party') { c.fillStyle = '#a855f7'; c.beginPath(); c.moveTo(-18, top + 16); c.lineTo(0, top - 30); c.lineTo(18, top + 16); c.fill(); c.fillStyle = '#facc15'; for (let i = 0; i < 3; i++) circle(c, -6 + i * 6, top + 8 - i * 14, 3.5, '#facc15'); circle(c, 0, top - 32, 6, '#f472b6'); }
  else if (Hh === 'cowboy') { c.fillStyle = '#92400e'; c.beginPath(); c.ellipse(0, top + 14, 44, 10, 0, 0, TAU); c.fill(); c.fillStyle = '#b45309'; c.beginPath(); c.moveTo(-22, top + 12); c.quadraticCurveTo(-24, top - 20, 0, top - 14); c.quadraticCurveTo(24, top - 20, 22, top + 12); c.fill(); c.fillStyle = '#451a03'; c.fillRect(-22, top + 4, 44, 6); }
  else if (Hh === 'chef') { c.fillStyle = '#fff'; c.fillRect(-20, top, 40, 18); circle(c, -14, top - 6, 13, '#fff'); circle(c, 0, top - 14, 15, '#fff'); circle(c, 14, top - 6, 13, '#fff'); c.strokeStyle = '#d1d5db'; c.lineWidth = 2; c.strokeRect(-20, top + 6, 40, 12); }
  else if (Hh === 'witch') { c.fillStyle = '#4c1d95'; c.beginPath(); c.ellipse(0, top + 14, 40, 9, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(-20, top + 12); c.quadraticCurveTo(-6, top - 20, 16, top - 40); c.quadraticCurveTo(4, top - 10, 20, top + 12); c.fill(); c.fillStyle = '#f59e0b'; c.fillRect(-19, top + 4, 38, 6); }
  else if (Hh === 'headphones') { c.lineWidth = 6; c.strokeStyle = '#111827'; c.beginPath(); c.arc(0, top + 30, 38, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); for (const s of [-1, 1]) { rrect(c, s * 38 - 9, top + 22, 18, 26, 8); c.fillStyle = color; c.fill(); c.lineWidth = 3; c.strokeStyle = '#111827'; c.stroke(); } }
  else if (Hh === 'halo') { c.lineWidth = 6; c.strokeStyle = '#fde047'; c.shadowColor = '#fde047'; c.shadowBlur = 10; c.beginPath(); c.ellipse(0, top - 8, 22, 7, 0, 0, TAU); c.stroke(); c.shadowBlur = 0; }
  else if (Hh === 'horns') { c.fillStyle = '#dc2626'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 10, top + 14); c.quadraticCurveTo(s * 30, top + 6, s * 26, top - 16); c.quadraticCurveTo(s * 20, top + 2, s * 24, top + 16); c.fill(); } }
  else if (Hh === 'flower') { c.translate(-24, top + 8); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; circle(c, Math.cos(a) * 9, Math.sin(a) * 9, 7, i % 2 ? '#f9a8d4' : '#fff'); } circle(c, 0, 0, 6, '#facc15'); }
  else if (Hh === 'pirate') { c.fillStyle = '#dc2626'; c.beginPath(); c.arc(0, top + 18, 30, Math.PI, TAU); c.fill(); c.fillStyle = '#fff'; for (let x = -24; x < 26; x += 10) circle(c, x, top + 6, 2.5, '#fff'); c.fillStyle = '#dc2626'; c.beginPath(); c.moveTo(26, top + 12); c.lineTo(40, top + 22); c.lineTo(30, top + 26); c.fill(); }
  else if (Hh === 'beanie') { c.fillStyle = '#0ea5e9'; c.beginPath(); c.arc(0, top + 18, 29, Math.PI, TAU); c.fill(); c.fillStyle = '#0369a1'; c.fillRect(-30, top + 10, 60, 10); circle(c, 0, top - 12, 8, '#fff'); }
  c.restore();
}
function namePill(c, name, x, y, color, size = 14) {
  name = TR(String(name));
  c.font = `800 ${size}px ${FONT}`; const w = c.measureText(name).width + size * 1.2, h = size * 1.55;
  rrect(c, x - w / 2, y - h / 2 + 2, w, h, h / 2); c.fillStyle = 'rgba(0,0,0,.3)'; c.fill();
  rrect(c, x - w / 2, y - h / 2, w, h, h / 2); c.fillStyle = shade(color, -0.25); c.fill();
  txt(c, name, x, y, size, '#fff', 'center', null);
}
// أجزاء الشخصية: جسم + راس (عادي ومغمّض) — الإيدين والرجلين بتنرسم وهي عم تتحرك
const _parts = {}, _eyes = {};
function findEyes(a, cv) { // بيلاقي عيون الحيوان ليقدر يرمّش
  if (a in _eyes) return _eyes[a];
  let res = null;
  try {
    const c = cv.getContext('2d'), X0 = 32, Y0 = 52, Wd = 96, Hd = 66, d = c.getImageData(X0, Y0, Wd, Hd).data, N = Wd * Hd, dark = new Uint8Array(N), seen = new Uint8Array(N), comps = [];
    let mn = 999; for (let i = 0; i < N; i++) if (d[i * 4 + 3] > 220) { const v = d[i * 4] + d[i * 4 + 1] + d[i * 4 + 2]; if (v < mn) mn = v; }
    const thr = Math.min(330, mn + 90);
    for (let i = 0; i < N; i++) dark[i] = d[i * 4 + 3] > 220 && d[i * 4] + d[i * 4 + 1] + d[i * 4 + 2] < thr ? 1 : 0;
    for (let i = 0; i < N; i++) {
      if (!dark[i] || seen[i]) continue; const st = [i]; seen[i] = 1; let n = 0, x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1;
      while (st.length) { const k = st.pop(), x = k % Wd, y = (k / Wd) | 0; n++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; for (const q of [k - 1, k + 1, k - Wd, k + Wd]) if (q >= 0 && q < N && dark[q] && !seen[q] && Math.abs((q % Wd) - x) <= 1) { seen[q] = 1; st.push(q); } }
      comps.push({ n, x0, x1, y0, y1, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 });
    }
    const cand = comps.filter((q) => q.n >= 8 && q.n <= 240 && q.x1 - q.x0 < 24 && q.y1 - q.y0 < 24).sort((p, q) => q.n - p.n);
    outer: for (let i = 0; i < cand.length; i++) for (let j = i + 1; j < cand.length; j++) { const A = cand[i], B = cand[j]; if (Math.abs(A.cy - B.cy) < 8 && Math.abs(A.cx - B.cx) > 14 && Math.abs((A.cx + B.cx) / 2 - Wd / 2) < 12 && A.n / B.n < 2.5 && B.n / A.n < 2.5) { res = [A, B]; break outer; } }
    if (res) res = res.map((q) => { const sx = Math.round(q.cx), sy = Math.max(0, q.y0 - 4), i = (sy * Wd + sx) * 4; return { x: X0 + q.x0, y: Y0 + q.y0, w: q.x1 - q.x0 + 1, h: q.y1 - q.y0 + 1, skin: d[i + 3] > 200 && d[i] + d[i + 1] + d[i + 2] >= thr ? `rgb(${d[i]},${d[i + 1]},${d[i + 2]})` : null }; });
    if (res && res.some((e) => !e.skin)) res = null;
  } catch (e) { res = null; }
  return (_eyes[a] = res);
}
function charParts(av, color) {
  av = normAv(av); const key = [av.a, av.hat, av.face, av.fit, color].join('|'); if (_parts[key]) return _parts[key];
  const im = animImg(); if (!im || !im.complete || !im.naturalWidth) return null;
  const mk = () => { const cv = document.createElement('canvas'); cv.width = 160; cv.height = 200; const c = cv.getContext('2d'); c.translate(80, 112); return [cv, c]; };
  const dk = shade(color, -0.38), lt = shade(color, 0.3);
  const [torso, t] = mk();
  const body = () => { t.beginPath(); t.moveTo(-30, 8); t.bezierCurveTo(-34, 44, -24, 52, 0, 52); t.bezierCurveTo(24, 52, 34, 44, 30, 8); t.bezierCurveTo(26, -6, -26, -6, -30, 8); t.closePath(); };
  body(); t.fillStyle = dk; t.fill(); t.save(); t.translate(0, -2); t.scale(0.93, 0.93); body(); const g = t.createLinearGradient(0, -4, 0, 52); g.addColorStop(0, lt); g.addColorStop(1, color); t.fillStyle = g; t.fill(); t.restore();
  t.save(); t.translate(0, -2); t.scale(0.93, 0.93); body(); t.clip(); drawFit(t, FITS[av.fit], color); t.restore();
  t.fillStyle = 'rgba(255,255,255,.28)'; t.beginPath(); t.ellipse(-12, 18, 7, 11, 0.4, 0, TAU); t.fill();
  const ai = ((av.a % ANIMALS.length) + ANIMALS.length) % ANIMALS.length, fr = ANIMALS[ai], k = 96 / Math.max(fr[3], fr[4]), w = fr[3] * k, h = fr[4] * k;
  const [head, hc] = mk(); hc.drawImage(im, fr[1], fr[2], fr[3], fr[4], -w / 2, -26 - h / 2, w, h);
  const eyes = findEyes(ai, head);
  const [blink, bc] = mk(); bc.drawImage(head, -80, -112);
  if (eyes) { bc.setTransform(1, 0, 0, 1, 0, 0); for (const e of eyes) { bc.fillStyle = e.skin; bc.beginPath(); bc.ellipse(e.x + e.w / 2, e.y + e.h / 2, e.w / 2 + 1.8, e.h / 2 + 1.8, 0, 0, TAU); bc.fill(); bc.strokeStyle = '#2a1a12'; bc.lineWidth = 2.6; bc.lineCap = 'round'; bc.beginPath(); bc.arc(e.x + e.w / 2, e.y + e.h * 0.25, e.w * 0.6, 0.18 * Math.PI, 0.82 * Math.PI); bc.stroke(); } bc.translate(80, 112); }
  for (const c of [hc, bc]) { drawFace(c, FACES[av.face]); drawHat(c, HATS[av.hat], color); }
  return (_parts[key] = { torso, head, blink: eyes ? blink : head, dk, foot: shade(color, -0.5) });
}
function drawLimbs(c, P, color, side, rot, layer) {
  if (layer === 'arm') { c.save(); c.translate(side * 27, 10); c.rotate(rot); c.fillStyle = P.dk; c.beginPath(); c.ellipse(side * 4, 11, 9, 13, 0, 0, TAU); c.fill(); c.fillStyle = color; c.beginPath(); c.ellipse(side * 4, 9, 7, 11, 0, 0, TAU); c.fill(); c.restore(); }
}
function charCanvas(av, color) { // صورة ثابتة كاملة (للجوال والصور)
  av = normAv(av); const key = [av.a, av.hat, av.face, av.fit, color].join('|'); if (_chc[key]) return _chc[key];
  const P = charParts(av, color); if (!P) return null;
  const cv = document.createElement('canvas'); cv.width = 160; cv.height = 200; const c = cv.getContext('2d'); c.translate(80, 112);
  for (const s of [-1, 1]) { c.fillStyle = P.foot; c.beginPath(); c.ellipse(s * 15, 50, 12, 8, 0, 0, TAU); c.fill(); }
  for (const s of [-1, 1]) drawLimbs(c, P, color, s, s * -0.45, 'arm');
  c.drawImage(P.torso, -80, -112); c.drawImage(P.head, -80, -112);
  return (_chc[key] = cv);
}
function drawChar(c, x, y, r, color, av, o) {
  const P = charParts(av, color); if (!P) return false; const s = r / 50;
  const now = performance.now() / 1000, seed = o.seed != null ? o.seed : (hashStr(color) % 97) / 9, t = now + seed, w = clamp(o.walk || 0, 0, 1);
  if (o.headOnly) { c.save(); if (o.alpha != null) c.globalAlpha = o.alpha; c.translate(x, y); c.rotate((o.lx || 0) * 0.15); const bk = (t % 3.4) < 0.13 || o.dead; c.drawImage(bk ? P.blink : P.head, -80 * s, -86 * s, 160 * s, 200 * s); c.restore(); return true; }
  let hop = 0, wave = 0, shake = 0, arms = 0;
  if (!o.dead && !o.still && w < 0.25) { const per = 4.6, k = (t % per) / per, kind = Math.floor(t / per + seed) % 4; if (k < 0.24) { const q = k / 0.24; if (kind === 0) wave = Math.sin(q * Math.PI); else if (kind === 1) hop = Math.sin(q * Math.PI); else if (kind === 2) shake = Math.sin(q * Math.PI * 4) * (1 - q); else arms = Math.sin(q * Math.PI); } }
  if (o.happy) { hop = Math.abs(Math.sin(now * 6)) * 0.7; arms = 1; }
  if (o.dead) { arms = 0.6; }
  const ph = t * 11, bob = -Math.abs(Math.sin(ph)) * 5 * w + Math.sin(t * 2.2) * 1.3 - hop * 16;
  c.save(); if (o.alpha != null) c.globalAlpha = o.alpha;
  if (!o.noShadow) { c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(x, y + r * 1.02, r * 0.75 * (1 - hop * 0.3), r * 0.22 * (1 - hop * 0.3), 0, 0, TAU); c.fill(); }
  c.translate(x, y + r * 0.98); const sy = o.sy || 1; c.scale(1 / Math.sqrt(sy), sy);
  c.rotate((o.lx || 0) * 0.1 * (1 + w) + (o.dead ? Math.sin(now * 9) * 0.3 : 0));
  c.scale(s, s); c.translate(0, -49);
  for (const sd of [-1, 1]) { const lp = sd < 0 ? ph : ph + Math.PI, lift = Math.max(0, Math.sin(lp)) * 8 * w + hop * 12, dx = Math.cos(lp) * 6 * w; c.fillStyle = P.foot; c.beginPath(); c.ellipse(sd * 15 + dx, 50 - lift, 12, 8, 0, 0, TAU); c.fill(); }
  c.translate(0, bob);
  for (const sd of [-1, 1]) {
    let rot = sd * -0.45 + Math.sin(ph + (sd > 0 ? 0 : Math.PI)) * 0.8 * w + Math.sin(t * 1.7 + sd) * 0.07;
    if (sd > 0 && wave) rot = lerp(rot, -2.5 + Math.sin(now * 16) * 0.35, wave);
    if (arms) rot = lerp(rot, sd * -2.4 + Math.sin(now * 12 + sd) * 0.2, arms);
    drawLimbs(c, P, color, sd, rot, 'arm');
  }
  c.drawImage(P.torso, -80, -112);
  c.save(); c.translate(0, 6); c.rotate((o.lx || 0) * 0.1 + Math.sin(t * 0.9) * 0.05 + shake * 0.35); c.translate((o.lx || 0) * 2.5, -6 + Math.sin(t * 2.2 + 1) * 1.2);
  const bk = (t % 3.3) < 0.13 || o.dead; c.drawImage(bk ? P.blink : P.head, -80, -112); c.restore();
  if (o.dead) { for (let i = 0; i < 3; i++) { const a = now * 4 + (i * TAU) / 3; starPath(c, Math.cos(a) * 34, -84 + Math.sin(a) * 9, 8, 0); c.fillStyle = '#ffd23f'; c.fill(); } }
  if (o.happy) { c.fillStyle = 'rgba(255,255,255,.95)'; starPath(c, 40, -88, 8, now * 3); c.fill(); starPath(c, -42, -70, 6, -now * 3); c.fill(); }
  c.restore();
  if (o.bot) emo(c, '🤖', x + r * 0.8, y + r * 0.35, Math.max(9, r * 0.42));
  const ny = y - r * 2.45 - hop * 16 * s;
  if (o.crown) crown(c, x, ny - (o.name ? 18 : 0), Math.max(7, r * 0.32));
  if (o.name) namePill(c, o.name, x, ny + 4, color, o.nameSize || 13);
  return true;
}
// صورة الشخصية كاملة (للجوال)
function avatarURL(av, color, size = 160) {
  const cv = charCanvas(av, color); if (!cv) return '';
  const o = document.createElement('canvas'); o.width = size; o.height = size * 1.25; o.getContext('2d').drawImage(cv, 0, 0, o.width, o.height);
  return o.toDataURL('image/png');
}

// الشخصية: حيوان اللاعب، أو كرة ملونة بعيون إذا ما في حيوان
function blob(c, x, y, r, color, o = {}) {
  const av = o.av || AVT[color]; if (av && drawChar(c, x, y, r, color, av, o)) return;
  c.save(); c.translate(x, y);
  if (o.alpha != null) c.globalAlpha = o.alpha;
  if (!o.noShadow) { c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(0, r * 0.92, r * 0.85, r * 0.26, 0, 0, TAU); c.fill(); }
  const sy = o.sy || 1; c.scale(1 / Math.sqrt(sy), sy);
  if (o.bot) { c.strokeStyle = shade(color, -0.32); c.lineWidth = Math.max(2, r * 0.1); c.beginPath(); c.moveTo(0, -r * 0.9); c.lineTo(0, -r * 1.35); c.stroke(); circle(c, 0, -r * 1.4, r * 0.16, '#ffd23f'); }
  circle(c, 0, 0, r, shade(color, -0.32));
  circle(c, 0, -r * 0.07, r * 0.88, color);
  c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(-r * 0.38, -r * 0.48, r * 0.22, r * 0.13, -0.6, 0, TAU); c.fill();
  const lx = (o.lx || 0) * r * 0.09, ly = (o.ly || 0) * r * 0.09;
  for (const s of [-1, 1]) {
    const ex = s * r * 0.32, ey = -r * 0.12;
    if (o.dead) {
      c.strokeStyle = '#1a0f33'; c.lineWidth = r * 0.1; c.beginPath();
      c.moveTo(ex - r * 0.13, ey - r * 0.13); c.lineTo(ex + r * 0.13, ey + r * 0.13); c.moveTo(ex + r * 0.13, ey - r * 0.13); c.lineTo(ex - r * 0.13, ey + r * 0.13); c.stroke();
    } else {
      circle(c, ex, ey, r * 0.24, '#fff'); circle(c, ex + lx, ey + ly, r * 0.12, '#1a0f33');
    }
  }
  if (o.happy) { c.strokeStyle = '#1a0f33'; c.lineWidth = r * 0.08; c.beginPath(); c.arc(0, r * 0.2, r * 0.25, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke(); }
  c.restore();
  if (o.crown) crown(c, x, y - r * 1.05, r * 0.45);
  if (o.name) txt(c, o.name, x, y - r - (o.crown ? 30 : 14), o.nameSize || 15, '#fff', 'center', 'rgba(0,0,0,.7)');
}

// ---------- جزيئات ----------
const parts = [];
function burst(x, y, color, n = 12, spd = 220, life = 0.6, size = 5, g = 0) {
  for (let i = 0; i < n && parts.length < 450; i++) {
    const a = Math.random() * TAU, v = spd * (0.3 + Math.random() * 0.7);
    parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: life * (0.6 + Math.random() * 0.4), max: life, color: Array.isArray(color) ? pick(color) : color, size: size * (0.6 + Math.random() * 0.6), g });
  }
}
function confetti(n = 6) {
  for (let i = 0; i < n && parts.length < 450; i++)
    parts.push({ x: rand(0, W), y: -10, vx: rand(-60, 60), vy: rand(80, 200), life: 4, max: 4, color: pick(COLORS), size: rand(5, 9), g: 60, spin: rand(0, 6) });
}
function updParts(dt) {
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i]; p.life -= dt;
    if (p.life <= 0 || p.y > H + 20) { parts[i] = parts[parts.length - 1]; parts.pop(); continue; }
    p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
    if (!p.g) { p.vx *= 1 - 2.5 * dt; p.vy *= 1 - 2.5 * dt; }
  }
}
function drawParts(c) {
  for (const p of parts) {
    c.globalAlpha = clamp(p.life / p.max, 0, 1); c.fillStyle = p.color;
    const s = p.spin ? p.size * Math.abs(Math.sin(p.life * p.spin)) + 1 : p.size;
    c.fillRect(p.x - s / 2, p.y - p.size / 2, s, p.size);
  }
  c.globalAlpha = 1;
}
// تأثيرات مضحكة: اللاعب الخسران بيطير ويلف بالسما، وإيموجي بتطلع
const flyers = [];
function flyAway(x, y, r, color, e) {
  flyers.push({ x, y, r, color, vx: rand(-260, 260), vy: rand(-620, -460), rot: 0, vr: rand(-14, 14), life: 1.8, e: e || pick(['😵', '🤕', '😂', '💫', '🙈']) });
  sfx('boing');
}
function popEmo(x, y, e) { flyers.push({ x, y, vx: 0, vy: -60, life: 1.2, e, only: true }); }
function updFlyers(dt) { for (let i = flyers.length - 1; i >= 0; i--) { const f = flyers[i]; f.life -= dt; f.x += f.vx * dt; f.y += f.vy * dt; if (!f.only) { f.vy += 900 * dt; f.rot += f.vr * dt; } if (f.life <= 0) flyers.splice(i, 1); } }
function drawFlyers(c) {
  for (const f of flyers) {
    c.globalAlpha = clamp(f.life * 1.5, 0, 1);
    if (!f.only) { c.save(); c.translate(f.x, f.y); c.rotate(f.rot); blob(c, 0, 0, f.r, f.color, { dead: true, noShadow: true }); c.restore(); emo(c, f.e, f.x + f.r, f.y - f.r * 1.4, f.r * 0.9); }
    else emo(c, f.e, f.x, f.y, 34);
  }
  c.globalAlpha = 1;
}
let shakeAmt = 0;
const shake = (v) => { shakeAmt = Math.max(shakeAmt, v); };

// ---------- أصوات (مولّدة، بدون ملفات) ----------
let AC = null, master = null, musicBus = null, noiseBuf = null, muted = false;
function audioInit() {
  if (AC) { if (AC.state === 'suspended') AC.resume(); return; }
  const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
  try {
    AC = new C(); master = AC.createGain(); master.gain.value = 0.4; master.connect(AC.destination);
    musicBus = AC.createGain(); musicBus.gain.value = 0.32; musicBus.connect(master);
    noiseBuf = AC.createBuffer(1, AC.sampleRate, AC.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  } catch (e) { AC = null; }
}
function toggleMute() { muted = !muted; if (master) master.gain.value = muted ? 0 : 0.4; }
function tone(f, dur, type = 'square', vol = 0.25, slide = 0, delay = 0, dest) {
  if (!AC) return; const t = AC.currentTime + delay;
  const o = AC.createOscillator(), g = AC.createGain(); o.type = type;
  o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g); g.connect(dest || master); o.start(t); o.stop(t + dur + 0.03);
}
function noise(dur, vol = 0.3, delay = 0, hp = 0, dest) {
  if (!AC) return; const t = AC.currentTime + delay;
  const s = AC.createBufferSource(); s.buffer = noiseBuf; const g = AC.createGain();
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  let node = s; if (hp) { const f = AC.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp; s.connect(f); node = f; }
  node.connect(g); g.connect(dest || master); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.03);
}
let lastTapSfx = 0;
const SFX = {
  join() { tone(520, 0.08, 'square', 0.18); tone(780, 0.14, 'square', 0.18, 0, 0.08); },
  poke() { tone(rand(500, 800), 0.12, 'triangle', 0.25, 300); },
  tick() { tone(520, 0.12, 'square', 0.22); },
  go() { tone(880, 0.35, 'square', 0.25); tone(1320, 0.4, 'triangle', 0.18); },
  hit() { noise(0.1, 0.3); tone(170, 0.12, 'sine', 0.4, -90); },
  dash() { tone(260, 0.15, 'sawtooth', 0.1, 420); },
  coin() { tone(988, 0.06, 'square', 0.15); tone(1480, 0.14, 'square', 0.15, 0, 0.06); },
  boom() { noise(0.5, 0.45); tone(95, 0.45, 'sine', 0.5, -55); },
  fall() { tone(600, 0.6, 'triangle', 0.28, -500); },
  tap() { const n = performance.now(); if (n - lastTapSfx < 45) return; lastTapSfx = n; tone(rand(620, 760), 0.04, 'square', 0.07); },
  right() { [660, 880, 1100].forEach((f, i) => tone(f, 0.12, 'square', 0.18, 0, i * 0.07)); },
  wrong() { tone(220, 0.28, 'sawtooth', 0.2, -70); },
  win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.2, 'square', 0.18, 0, i * 0.11)); tone(1047, 0.7, 'triangle', 0.2, 0, 0.44); },
  whoosh() { noise(0.3, 0.18, 0, 900); },
  ding() { tone(1200, 0.25, 'triangle', 0.25); },
  boing() { tone(180, 0.35, 'sine', 0.35, 520); tone(700, 0.25, 'sine', 0.15, -400, 0.18); },
  honk() { tone(330, 0.12, 'square', 0.18); tone(262, 0.18, 'square', 0.18, 0, 0.13); },
  plop() { tone(520, 0.12, 'sine', 0.3, -380); },
};
function sfx(n) { try { SFX[n] && SFX[n](); } catch (e) {} }

// موسيقى خفيفة مولّدة أثناء اللعب
const Music = { on: false, step: 0, next: 0, timer: null, bpm: 126, key: 0 };
const BASS = [0, 0, 12, 0, 0, 12, 0, 7, 0, 0, 12, 0, 3, 5, 7, 10];
const PROG = [0, 0, -4, -2];
function musicStart() {
  if (!AC || Music.on) return; Music.on = true; Music.step = 0; Music.key = pick([0, 2, 5, -2]);
  Music.next = AC.currentTime + 0.05; Music.timer = setInterval(musicTick, 60);
}
function musicStop() { Music.on = false; clearInterval(Music.timer); }
function musicTick() {
  if (!AC || !Music.on) return; const spb = 60 / Music.bpm / 4;
  while (Music.next < AC.currentTime + 0.2) {
    const s = Music.step % 16, bar = Math.floor(Music.step / 16) % 4, d = Math.max(0, Music.next - AC.currentTime);
    const semi = BASS[s] + PROG[bar] + Music.key;
    tone(55 * Math.pow(2, semi / 12), spb * 0.9, 'triangle', 0.5, 0, d, musicBus);
    if (s % 4 === 0) tone(130, 0.14, 'sine', 0.7, -90, d, musicBus);
    if (s % 2 === 1) noise(0.04, 0.12, d, 6000, musicBus);
    if (s % 8 === 4) noise(0.12, 0.2, d, 1500, musicBus);
    Music.next += spb; Music.step++;
  }
}
