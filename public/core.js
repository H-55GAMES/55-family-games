// لمّة - أدوات مشتركة: رسم، جزيئات، أصوات
'use strict';
const W = 960, H = 540, TAU = Math.PI * 2;
const COLORS = ['#ff4d6d', '#4dabff', '#ffd23f', '#3ee08f', '#b86bff', '#ff8c42', '#2de2e6', '#ff7eb6', '#a3e635', '#e8edf3', '#8b5a3c', '#3a3d4c'];
const EMOJI_FONT = '"Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", "Twemoji Mozilla", sans-serif';
const EMO_SPR = { '⭐': 'star', '🌟': 'star', '💣': 'p_bomb', '🪨': 'p_rock', '🌵': 'cactus1', '🐟': 'f_fish_blue', '🐠': 'f_fish_orange', '🐡': 'f_fish_pink', '🦈': 'f_fish_grey_long_a', '🦆': 's_duck_yellow',
  '🍎': 'food_apple', '🍌': 'food_banana', '🍒': 'food_cherries', '🍇': 'food_grapes', '🍊': 'food_orange', '🍉': 'food_watermelon', '🍓': 'food_strawberry', '🍐': 'food_pear', '🍋': 'food_lemon', '🍍': 'food_pineapple', '🥥': 'food_coconut',
  '🍅': 'food_tomato', '🧀': 'food_cheese', '🥬': 'food_cabbage', '🍞': 'food_loaf', '🥚': 'food_egg', '🍄': 'food_mushroom', '🥩': 'food_meat-raw', '🧅': 'food_onion', '🍔': 'food_burger', '🥪': 'food_sandwich', '🍕': 'food_pizza',
  '🌮': 'food_taco', '🎂': 'food_cake-birthday', '🍩': 'food_donut-sprinkles', '🍪': 'food_cookie', '🥕': 'food_carrot', '🌽': 'food_corn', '🥦': 'food_broccoli', '🍟': 'food_fries', '🌭': 'food_hot-dog', '🧁': 'food_cupcake', '🍦': 'food_ice-cream', '🎃': 'food_pumpkin',
  '🎯': 's_target_colored', '💎': 'gemBlue', '🪙': 'coinGold', '🔑': 'keyYellow', '❤️': 'heart', '🌲': 'treePine', '🌳': 'tree', '🏠': 'house1', '☁️': 'cloud1', '🫧': 'f_bubble_a', '🌴': 'treePalm', '🚩': 'flagRed1', '🏰': 'castleSmall', '🍯': 'food_pancakes' };
let emoRaw = false;
const GUI_EMO = { '⭐': 'it_Star', '🌟': 'star_l', '👑': 'it_Crown', '🏆': 'it_Trophy', '💣': 'it_Bomb_Bomb', '🧨': 'it_Bomb_Dynamite', '🍕': 'it_Food_Pizza', '❤️': 'it_Heart', '❤': 'it_Heart', '💎': 'it_Gem01_Blue', '🪙': 'it_Gold', '💰': 'it_Golds',
  '⏱️': 'it_Stopwatch', '⏱': 'it_Stopwatch', '⏰': 'it_Timer', '🎁': 'it_Gift', '🥇': 'medal_gold', '🥈': 'medal_silver', '🥉': 'medal_bronze', '⚡': 'it_Bolt', '🎯': 'it_Target', '🎲': 'it_Dice', '🍀': 'it_Clover', '🥚': 'it_Egg', '🔑': 'it_Key_Gold',
  '🛡️': 'it_Shield', '⚔️': 'it_Sword', '⌛': 'it_Hourglass', '⏳': 'it_Hourglass', '🎃': 'it_Pumkin', '🍖': 'it_Food_Meat', '🧪': 'it_Potion01_Red', '🚀': 'it_Missile', '🧲': 'it_Magnetic', '🥊': 'it_BoxingGloves', '🔒': 'it_Lock', '🔨': 'it_Hammer', '📦': 'it_Chest', '🏅': 'medal_gold', '📚': 'it_Book', '🃏': 'it_Cards', '📣': 'it_Megaphone', '👟': 'it_Boots', '❤️‍🔥': 'it_Heart' };
function emo(c, e, x, y, size) {
  if (!emoRaw && gOK() && GUI_EMO[e] && gIcon(c, GUI_EMO[e], x, y, size * 1.15)) return;
  if (!emoRaw && FE.img) { const r = FE_R[e]; if (r) { const s = size * 1.12; c.drawImage(FE.img, r[0], r[1], FE_CELL, FE_CELL, x - s / 2, y - s / 2, s, s); return; } }
  const sn = !emoRaw && sprOK && EMO_SPR[e];
  if (sn && typeof R3D !== 'undefined' && R3D.cap && c === R3D.wctx && R3D.mode === 'floor' && size >= 16 && R3D.item(c, sn, x, y, size)) return;
  if (sn) { const a = ATLAS[sn]; if (a && Math.max(a[2], a[3]) * 1.7 >= size) { const k = (size * 1.08) / Math.max(a[2], a[3]); c.drawImage(SPR, a[0], a[1], a[2], a[3], x - (a[2] * k) / 2, y - (a[3] * k) / 2, a[2] * k, a[3] * k); return; } }
  c.font = `${size}px ${EMOJI_FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.direction = 'ltr'; c.fillStyle = '#000'; c.fillText(e, x, y + size * 0.06); }
const CH_COLORS = ['#ff4d6d', '#4dabff', '#f5b700', '#2fc97f'];
const FONT = '"Lilita One", "Baloo Bhaijaan 2", "Segoe UI", Tahoma, "Noto Sans Arabic", "Geeza Pro", system-ui, sans-serif';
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
  st.textContent = ['arabic', 'latin'].map((sub) => [600, 800].map((w) => `@font-face{font-family:"Baloo Bhaijaan 2";font-weight:${w};font-display:swap;src:url(${FONT_DATA[sub + w]}) format("woff2");unicode-range:${sub === 'arabic' ? 'U+0600-06FF,U+0750-077F,U+FB50-FDFF,U+FE70-FEFF,U+200C-200E' : 'U+0000-00FF,U+0131,U+2000-206F,U+20AC,U+2122,U+2190-2199'}}`).join('')).join('');
  const EXT = 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1E00-1E9F,U+1EF2-1EFF,U+20A0-20AB,U+20AD-20C0,U+2C60-2C7F,U+A720-A7FF';
  st.textContent += [600, 800].map((w) => `@font-face{font-family:"Baloo Bhaijaan 2";font-weight:${w};font-display:swap;src:url(${FONT_DATA['latinext' + w] || 'font-latinext' + w + '.woff2'}) format("woff2");unicode-range:${EXT}}`).join(''); // ğ ş İ للتركي
  document.head.appendChild(st);
  try { if (typeof LANG !== 'undefined' && LANG === 'tr') loadExtFont(); document.fonts.load('800 20px "Baloo Bhaijaan 2"'); document.fonts.load('600 20px "Baloo Bhaijaan 2"'); document.fonts.load('800 20px "Baloo Bhaijaan 2"', 'ب'); } catch (e) {}
})();

// ---------- رسم ----------
const AR = /[؀-ۿ]/;
// ---------- واجهة LayerLab (GUI Pro - Casual Game) ----------
const USE_GUI = typeof GUI_R !== 'undefined';
const GUI = { img: null, bg: {} };
if (USE_GUI) {
  const im = new Image(); im.onload = () => { GUI.img = im; if (typeof onGuiReady === 'function') onGuiReady(); }; im.src = IMG_GUI;
  for (const k in GUI_BG) { const b = new Image(); b.onload = () => { GUI.bg[k] = b; if (typeof onGuiReady === 'function') onGuiReady(); }; b.src = GUI_BG[k]; }
  const st = document.createElement('style'); st.textContent = `@font-face{font-family:"Lilita One";src:url(${GUI_FONT}) format("truetype");unicode-range:U+0020-007E,U+00A0-00FF,U+0131,U+2000-206F;}`; document.head.appendChild(st);
  if (document.fonts && document.fonts.load) document.fonts.load('40px "Lilita One"').then(() => { if (typeof onGuiReady === 'function') onGuiReady(); }).catch(() => {});
}
function gOK() { return USE_GUI && GUI.img; }
// إيموجي Fluent 3D: نفس الشكل على كل تلفزيون وكمبيوتر
const FE = { img: null };
if (typeof IMG_FE !== 'undefined' && typeof Image !== 'undefined') { const im = new Image(); im.onload = () => { FE.img = im; if (typeof _layers !== 'undefined') for (const k in _layers) delete _layers[k]; if (typeof onPortraits === 'function') onPortraits(); }; im.src = IMG_FE; }
// ---------- حواف LayerLab: كل شكل مصمت بترسمه اللعبة بياخد حافة غامقة من نفس لونه مايلة للبني ----------
let INK_ON = false; const INK_W = 2.4, _inkC = {};
function inkOf(hex) {
  let v = _inkC[hex]; if (v) return v; const n = parseInt(hex.slice(1, 7), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const m = (x, br) => Math.round(x * 0.34 * 0.6 + br * 0.4); v = `rgb(${m(r, 74)},${m(g, 52)},${m(b, 35)})`; return (_inkC[hex] = v);
}
if (typeof CanvasRenderingContext2D !== 'undefined' && USE_GUI) {
  const P2 = CanvasRenderingContext2D.prototype, _fill = P2.fill;
  P2.fill = function (a, b) {
    _fill.apply(this, arguments);
    if (!INK_ON) return; const fs = this.fillStyle;
    if (typeof fs !== 'string' || fs[0] !== '#' || this.globalAlpha < 0.6 || this.globalCompositeOperation !== 'source-over') return;
    this.save(); this.shadowColor = 'transparent'; this.strokeStyle = inkOf(fs); this.lineWidth = INK_W; this.lineJoin = 'round'; this.setLineDash([]);
    if (typeof Path2D !== 'undefined' && a instanceof Path2D) this.stroke(a); else this.stroke(); this.restore();
  };
}
function inked(fn) { const o = INK_ON; INK_ON = true; try { fn(); } finally { INK_ON = o; } }
// مربع جواب ملوّن (أحمر/أزرق/أصفر/أخضر) — زر LayerLab إذا متوفر. بيترك المسار جاهز للـ stroke
const CH_GBTN = ['Red', 'Blue', 'Yellow', 'Green'];
function chBox(c, i, x, y, w, h, r = 20, shadow = true) {
  if (gOK() && g9(c, 'btn_' + CH_GBTN[i], x, y, w, h + 8, Math.min(1, (h + 8) / 145))) { rrect(c, x, y, w, h, r); return true; }
  if (shadow) { rrect(c, x, y + 6, w, h, r); c.fillStyle = 'rgba(0,0,0,.3)'; c.fill(); }
  rrect(c, x, y, w, h, r); c.fillStyle = CH_COLORS[i]; c.fill(); return false;
}
// حبة ملونة (زر بلا نص) — بتنفع للعناوين الصغيرة والشارات
function gPill(c, x, y, w, h, color) { return gOK() && g9(c, 'btn_' + (GBTN.some((q) => q[0] === color) || ['White', 'Gray', 'BlueGray'].includes(color) ? color : gBtnColor(color)), x, y, w, h + 5, (h + 5) / 145); }
// شريط عنوان LayerLab
function gRibbon(c, x, y, w, h, col = 'o') { return gOK() && g9(c, 'ribbon_' + col, x, y, w, h, h / 142); }
const GUI_ICON = { home: 'i_home', pause: 'i_pause', forward: 'i_play', fastForward: 'i_fw', plus: 'i_plus', minus: 'i_minus', trophy: 'it_Trophy', medal1: 'medal_gold', medal2: 'medal_silver', star: 'it_Star', checkmark: 'i_check', cross: 'i_close',
  gear: 'i_setting', multiplayer: 'i_friend_add', singleplayer: 'i_user', question: 'i_qna', return: 'i_back', audioOn: 'i_sound', audioOff: 'i_sound_off', phone: 'i_tap', leaderboardsSimple: 'i_leader', exitLeft: 'i_quit', next: 'i_next', previous: 'i_back',
  target: 'it_Target', gamepad: 'i_game', joystick: 'i_joystick', locked: 'it_Lock', information: 'i_info' };
// صورة كاملة من الأطلس
function gImg(c, k, x, y, w, h) { const r = GUI_R[k]; if (!r || !GUI.img) return false; c.drawImage(GUI.img, r[0], r[1], r[2], r[3], x, y, w, h); return true; }
// أيقونة بنسبتها، متمركزة
function gIcon(c, k, x, y, s) { const r = GUI_R[k]; if (!r || !GUI.img) return false; const a = r[2] / r[3], w = a >= 1 ? s : s * a, h = a >= 1 ? s / a : s; c.drawImage(GUI.img, r[0], r[1], r[2], r[3], x - w / 2, y - h / 2, w, h); return true; }
// تسع قطع: الزوايا ثابتة (مضروبة بـ s) والوسط بيتمطّط
function g9(c, k, x, y, w, h, s = 0.45) {
  const r = GUI_R[k]; if (!r || !GUI.img) return false; const m = Array.isArray(r[4]) ? r[4] : [0, 0, 0, 0], I = GUI.img;
  let [l, t, rr, b] = m; const sw = r[2], sh = r[3];
  let L = l * s, T = t * s, R = rr * s, B = b * s; const fx = Math.min(1, w / Math.max(1, L + R)), fy = Math.min(1, h / Math.max(1, T + B)); L *= fx; R *= fx; T *= fy; B *= fy;
  const cw = Math.max(1, sw - l - rr), ch = Math.max(1, sh - t - b), sx1 = sw - l - rr > 0 ? l : l - 0.5, sy1 = sh - t - b > 0 ? t : t - 0.5;
  const xs = [[0, l, x, L], [sx1, cw, x + L, w - L - R], [sw - rr, rr, x + w - R, R]], ys = [[0, t, y, T], [sy1, ch, y + T, h - T - B], [sh - b, b, y + h - B, B]];
  for (const [sx, sw2, dx, dw] of xs) for (const [sy, sh2, dy, dh] of ys) if (sw2 > 0 && sh2 > 0 && dw > 0.2 && dh > 0.2) c.drawImage(I, r[0] + sx, r[1] + sy, sw2, sh2, dx, dy, dw + 0.4, dh + 0.4);
  return true;
}
const GBTN = [['Green', 120], ['Yellow', 50], ['Orange', 28], ['Red', 0], ['Purple', 275], ['Blue', 215], ['Sky', 198]];
function gBtnColor(hex) {
  if (!hex || hex[0] !== '#') return 'Blue'; const n = parseInt(hex.slice(1, 7), 16), r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  if (d < 0.12) return mx > 0.85 ? 'White' : mx > 0.45 ? 'Gray' : 'BlueGray';
  let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h = (h * 60 + 360) % 360; if (h > 330) h -= 360;
  let best = 'Blue', bd = 999; for (const [nm, hh] of GBTN) { const dd = Math.abs(h - hh); if (dd < bd) { bd = dd; best = nm; } } return best;
}
function txt(c, s, x, y, size, color = '#fff', align = 'center', stroke = 'rgba(20,8,50,.6)', weight = 800) {
  s = TR(String(s));
  c.font = `${weight} ${size}px ${FONT}`; c.textAlign = align; c.textBaseline = 'middle';
  c.direction = AR.test(s) ? 'rtl' : 'ltr';
  if (stroke) { c.lineWidth = Math.max(2, size * 0.18); c.strokeStyle = stroke; c.lineJoin = 'round'; c.strokeText(s, x, y + size * 0.06); }
  c.fillStyle = color; c.fillText(s, x, y + size * 0.06);
}
// عنوان كبير بظل وحد سميك
function title(c, s, x, y, size, color = '#ffd23f', edge = '#7a1f5c') {
  if (USE_GUI && edge === '#7a1f5c') edge = '#1b2a57';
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
  if (gOK() && (fill[0] === '#' || fill === '#2a1a63')) { const k = 'pop_navy'; if (g9(c, k, x, y, w, h, Math.min(0.55, h / 120))) return; }
  rrect(c, x, y + 8, w, h, r); c.fillStyle = 'rgba(8,3,25,.45)'; c.fill();
  rrect(c, x, y, w, h, r);
  if (fill[0] === '#') { const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, shade(fill, 0.12)); g.addColorStop(1, shade(fill, -0.18)); c.fillStyle = g; } else c.fillStyle = fill;
  c.fill(); c.lineWidth = 3; c.strokeStyle = edge; c.stroke();
  rrect(c, x + 5, y + 4, w - 10, Math.min(h * 0.4, 40), r * 0.7); c.fillStyle = 'rgba(255,255,255,.06)'; c.fill();
}
// زر بنمط Kenney
function gbtn(c, x, y, w, h, color, label, icon, size = 16) {
  if (gOK()) {
    const col = gBtnColor(color); g9(c, 'btn_' + col, x, y, w, h + 6, (h + 6) / 145);
    label = label ? TR(String(label)) : label; const tw = label ? (c.font = `800 ${size}px ${FONT}`, c.measureText(label).width) : 0, iw = icon ? size * 1.3 : 0, gap = icon && label ? 6 : 0, sx = x + w / 2 + (tw + iw + gap) / 2, cy = y + h * 0.46;
    if (icon) { if (!gIcon(c, GUI_ICON[icon] || '', sx - iw / 2, cy, iw)) kicon(c, icon, sx - iw / 2, cy, iw); }
    if (label) txt(c, label, sx - iw - gap - tw / 2, cy, size, col === 'White' ? '#1d3b6e' : '#fff', 'center', col === 'White' ? null : 'rgba(18,28,64,.85)');
    return;
  }
  rrect(c, x, y + 5, w, h, h / 2.4); c.fillStyle = shade(color, -0.35); c.fill();
  rrect(c, x, y, w, h, h / 2.4); c.fillStyle = color; c.fill();
  rrect(c, x + 4, y + 3, w - 8, h * 0.42, h / 3); c.fillStyle = 'rgba(255,255,255,.22)'; c.fill();
  label = label ? TR(String(label)) : label; const tw = label ? (c.font = `800 ${size}px ${FONT}`, c.measureText(label).width) : 0, iw = icon ? size * 1.3 : 0, gap = icon && label ? 6 : 0, sx = x + w / 2 + (tw + iw + gap) / 2;
  if (icon) kicon(c, icon, sx - iw / 2, y + h / 2, iw);
  if (label) txt(c, label, sx - iw - gap - tw / 2, y + h / 2, size, '#fff', 'center', 'rgba(0,0,0,.25)');
}
const _kic = {};
function kicon(c, k, x, y, s) { if (gOK() && GUI_ICON[k] && gIcon(c, GUI_ICON[k], x, y, s)) return; if (typeof KICONS === 'undefined' || !KICONS[k]) return; let im = _kic[k]; if (!im) { im = _kic[k] = new Image(); im.src = KICONS[k]; } if (im.complete && im.naturalWidth) c.drawImage(im, x - s / 2, y - s / 2, s, s); }
function circle(c, x, y, r, fill) { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); c.fillStyle = fill; c.fill(); }
function starPath(c, x, y, r, rot = 0) {
  c.beginPath();
  for (let i = 0; i < 10; i++) { const a = rot - Math.PI / 2 + (i * Math.PI) / 5; const rr = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  c.closePath();
}
function crown(c, x, y, s, color = '#ffd23f') {
  if (gOK() && gIcon(c, 'crown_gold', x, y - s * 0.1, s * 2.3)) return;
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
// ستايل LayerLab: العشب والرمل لون سادة مع خصل عشب وورود وحصى (بدل صور البلاط)
const LL_TEX = { t_grass: ['Forest_Grass', 'Forest_Grass', 'Forest_Grass', 'Forest_Flower_01', 'Forest_Flower_02'], g_sand: ['Stone_Yellow_01', 'Stone_Yellow_04', 'Cactus_Green1_01'], t_sand: ['Stone_Yellow_01', 'Stone_Yellow_04'] };
function texFill(c, n, x, y, w, h, r = 0, ts = 48, dark = 0) { // أرضية بلاط (للطبقات المحفوظة)
  if (USE_LL && LLP.img && LL_TEX[n] && w * h > 9000) {
    const D = LL_TEX[n], R = llRng((x * 7 + y * 13 + w) | 0), o = INK_ON; INK_ON = false; c.save(); rrect(c, x, y, w, h, r); c.clip();
    try { const m = c.getTransform(), px = c.getImageData(Math.round(m.a * (x + w / 2) + m.e), Math.round(m.d * (y + h / 2) + m.f), 1, 1).data; if (px[3] < 10) { c.fillStyle = n === 't_grass' ? '#5f9a48' : '#e6cf8f'; c.fillRect(x, y, w, h); } } catch (e) {}
    if (dark) { c.fillStyle = dark > 0 ? `rgba(0,0,0,${dark * 0.5})` : `rgba(255,255,255,${-dark})`; c.fillRect(x, y, w, h); }
    c.fillStyle = n === 't_grass' ? 'rgba(255,255,255,.05)' : 'rgba(255,255,255,.08)';
    for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(x + R() * w, y + R() * h, 50 + R() * 90, 20 + R() * 30, 0, 0, TAU); c.fill(); }
    const k = Math.round((w * h) / (n === 't_grass' ? 7000 : 16000));
    for (let i = 0; i < k; i++) llProp(c, D[(R() * D.length) | 0], x + 14 + R() * (w - 28), y + 22 + R() * (h - 30), 0.2 + R() * 0.08, R() < 0.5);
    c.restore(); INK_ON = o; return true;
  }
  const a = sprOK && ATLAS[n]; c.save(); rrect(c, x, y, w, h, r); c.clip();
  if (a) { const th = (ts * a[3]) / a[2]; for (let yy = y; yy < y + h; yy += th) for (let xx = x; xx < x + w; xx += ts) c.drawImage(SPR, a[0] + 1, a[1] + 1, a[2] - 2, a[3] - 2, xx, yy, ts + 0.6, th + 0.6); }
  if (dark) { c.fillStyle = dark > 0 ? `rgba(0,0,0,${dark})` : `rgba(255,255,255,${-dark})`; c.fillRect(x, y, w, h); }
  c.restore(); return !!a;
}
function edgeShade(c, x, y, w, h, r, a = 0.35) { // ظل داخلي للأرضية بيعطي عمق
  c.save(); rrect(c, x, y, w, h, r); c.clip(); c.lineWidth = 18; c.strokeStyle = `rgba(0,0,0,${a})`; rrect(c, x - 4, y - 4, w + 8, h + 8, r + 4); c.stroke();
  const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, 'rgba(255,255,255,.10)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.18)'); c.fillStyle = g; c.fillRect(x, y, w, h); c.restore();
}
// خلفيات LayerLab الجانبية (خرائط Simple Sidescroll)
const LLM = {}; if (typeof LL_NAMES !== 'undefined' && typeof LL_MAPS !== 'undefined') for (const n in LL_MAPS) { const im = new Image(); im.onload = () => { LLM[n] = im; for (const k in _layers) delete _layers[k]; }; im.src = LL_MAPS[n]; }
const LL_SCENE = { grass: 1, forest: 4, desert: 6, fall: 2, castles: 5, empty: 3, beach: 3, snow: 11, marsh: 13, wreck: 8, pine: 9 };
// gy = خط الأرض اللي بيوقفوا عليه اللاعبين، منحرّك الصورة لتركب عليه
function llMap(c, n, gy = H * 0.72) {
  const im = LLM[n]; if (!im) return false; const a = 0.72;
  const s = Math.max(1, gy / (a * H), (H - gy) / (H * (1 - a))), w = W * s, h = H * s, y = gy - a * h;
  c.drawImage(im, (W - w) / 2, y, w, h); return true;
}
function scene(c, k, sy = 220, tint, gy) { // خلفية منظر كاملة
  if (USE_LL && LL_SCENE[k] && llMap(c, LL_SCENE[k], gy)) { if (tint) { c.fillStyle = 'rgba(30,15,70,.18)'; c.fillRect(0, 0, W, H); } return 'll'; }
  const im = BGI[k]; if (!im || !im.complete || !im.naturalWidth) return false;
  const sc = im.naturalWidth / 768, sw = im.naturalWidth, sh = (sw * H) / W; c.drawImage(im, 0, Math.min(sy * sc, im.naturalHeight - sh), sw, sh, 0, 0, W, H);
  if (tint) { c.fillStyle = tint; c.fillRect(0, 0, W, H); }
  return true;
}
// مؤثرات بالصور: انفجار، غبرة، لمعة
const fxs = [];
function boomFx(x, y, s = 80) { flashA = Math.max(flashA, Math.min(0.45, s / 300)); fxs.push({ k: 'ex', x, y, s, t: 0, d: 0.45 }); fxs.push({ k: 'puff', x, y, s: s * 1.3, t: 0, d: 0.9, vy: -30 }); }
function puff(x, y, s = 26, d = 0.5, col) { if (fxs.length < 140) fxs.push({ k: 'puff', x, y, s, t: 0, d, vy: -20, col }); }
function hitFx(x, y, s = 40) { if (fxs.length < 140) { fxs.push({ k: 'hit', x, y, s, t: 0, d: 0.32 }); fxs.push({ k: 'spark', x, y, s: s * 0.9, t: 0, d: 0.35, r: Math.random() * 3 }); } }
function sparkle(x, y, s = 40) { fxs.push({ k: 'spark', x, y, s, t: 0, d: 0.45, r: Math.random() * 3 }); }
function updFx(dt) { for (let i = fxs.length - 1; i >= 0; i--) { const f = fxs[i]; f.t += dt; if (f.vy) f.y += f.vy * dt; if (f.t >= f.d) fxs.splice(i, 1); } }
function drawFx(c) {
  if (!sprOK) return;
  for (const f of fxs) {
    const k = f.t / f.d;
    if (f.k === 'ex') { const fr = Math.min(4, Math.floor(k * 5)); spr(c, 'ex' + fr, f.x, f.y, f.s * (0.7 + k * 0.6)); }
    else if (f.k === 'puff') { c.globalAlpha = (1 - k) * 0.55; spr(c, 'x_smoke_04', f.x, f.y, f.s * (0.6 + k)); c.globalAlpha = 1; }
    else if (f.k === 'hit') { const o = INK_ON; INK_ON = false; c.save(); c.globalAlpha = 1 - k; c.strokeStyle = '#fff'; c.lineWidth = 6 * (1 - k) + 1; c.beginPath(); c.arc(f.x, f.y, f.s * (0.3 + k * 0.9), 0, TAU); c.stroke(); c.lineCap = 'round'; for (let i = 0; i < 6; i++) { const a = i * 1.047 + 0.3, r1 = f.s * (0.35 + k * 0.6), r2 = r1 + f.s * 0.35 * (1 - k); c.beginPath(); c.moveTo(f.x + Math.cos(a) * r1, f.y + Math.sin(a) * r1); c.lineTo(f.x + Math.cos(a) * r2, f.y + Math.sin(a) * r2); c.stroke(); } c.restore(); INK_ON = o; }
    else if (f.k === 'spark') { c.globalAlpha = 1 - k; spr(c, 'x_star_04', f.x, f.y, f.s * (0.5 + k), null, { rot: f.r + k * 2 }); c.globalAlpha = 1; }
  }
}
const _layers = {};
function layer(key, paint) {
  const k = (typeof K !== 'undefined' ? K : 1), id = key + '@' + k.toFixed(3); let L = _layers[id];
  if (!L) { for (const q in _layers) if (q.startsWith(key + '@')) delete _layers[q]; L = _layers[id] = document.createElement('canvas'); L.width = Math.ceil(W * k); L.height = Math.ceil(H * k); const c = L.getContext('2d'); c.imageSmoothingQuality = 'high'; c.scale(k, k); paint(c); }
  return L;
}
function dropLayer(prefix) { for (const q in _layers) if (q.startsWith(prefix)) delete _layers[q]; }
function drawLayerRect(c, key, paint, x, y, w, h) { const L = layer(key, paint), k = L.width / W; x = Math.max(0, x); y = Math.max(0, y); w = Math.min(W - x, w); h = Math.min(H - y, h); if (w > 0 && h > 0) c.drawImage(L, x * k, y * k, w * k, h * k, x, y, w, h); }
// إضاءة ناعمة للأرضيات: ضو دافي من فوق، وأطراف أغمق (بتنطبع مرة وحدة بالطبقة)
function inGamePh() { return typeof phase !== 'undefined' && ['intro', 'count', 'play', 'result'].includes(phase); }
function lightPass(b) {
  const o = INK_ON; INK_ON = false; b.save(); b.globalCompositeOperation = 'source-atop';
  const g = b.createRadialGradient(W * 0.3, -60, 40, W * 0.3, -60, W * 0.85); g.addColorStop(0, 'rgba(255,244,210,.22)'); g.addColorStop(0.6, 'rgba(255,244,210,.05)'); g.addColorStop(1, 'rgba(255,244,210,0)'); b.fillStyle = g; b.fillRect(0, 0, W, H);
  const v = b.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, W * 0.66); v.addColorStop(0, 'rgba(12,22,60,0)'); v.addColorStop(1, 'rgba(12,22,60,.3)'); b.fillStyle = v; b.fillRect(0, 0, W, H);
  b.restore(); INK_ON = o;
}
// ظلال غيوم بتمشي ببطء فوق الأرض
let _cloudCv = null, _cloudF = -1;
function cloudShadows(c) {
  if (!_cloudCv) { _cloudCv = document.createElement('canvas'); _cloudCv.width = _cloudCv.height = 256; const q = _cloudCv.getContext('2d'); for (const [x, y, r] of [[128, 128, 110], [70, 140, 70], [190, 120, 80], [130, 90, 70]]) { const g = q.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(10,20,50,.5)'); g.addColorStop(1, 'rgba(10,20,50,0)'); q.fillStyle = g; q.fillRect(0, 0, 256, 256); } }
  const t = performance.now() / 1000, o = INK_ON; INK_ON = false; c.save(); c.globalAlpha = 0.16;
  for (let i = 0; i < 3; i++) { const w = 520 + i * 120, x = ((t * (14 + i * 5) + i * 420) % (W + w + 200)) - w - 100, y = -60 + i * 190 + Math.sin(t * 0.1 + i) * 30; c.drawImage(_cloudCv, x, y, w, w * 0.55); }
  c.restore(); INK_ON = o;
}
function drawLayer(c, key, paint) {
  // ستايل LayerLab: إذا اللعبة إلها ساحة، منلبّس اللي برّاها أرض وشجر
  const hk = typeof LL_HOOK !== 'undefined' && LL_HOOK && USE_LL && LLP.img && key.startsWith(LL_HOOK.layer) ? LL_HOOK : null, gm = inGamePh();
  const base = hk ? (b) => { paint(b); llOutside(b, hk); } : paint;
  c.drawImage(layer((hk ? 'llh-' + key + hk.sig : key) + (gm ? '~L' : ''), gm ? (b) => { base(b); lightPass(b); } : base), 0, 0, W, H);
  if (gm && typeof uiFrame !== 'undefined' && _cloudF !== uiFrame) { _cloudF = uiFrame; cloudShadows(c); }
}
let LL_HOOK = null;
// أرض LayerLab برّا الساحة + إطار حوالينها + شجر وصخور
function llOutside(b, o) {
  const a = o.area, pad = o.pad || 0, x = a.x - pad, y = a.y - pad, w = a.w + pad * 2, h = a.h + pad * 2, r = o.r != null ? o.r : 18;
  const hole = () => { b.beginPath(); b.rect(0, 0, W, H); const rr = Math.min(r, w / 2, h / 2); b.moveTo(x + rr, y); b.arcTo(x + w, y, x + w, y + h, rr); b.arcTo(x + w, y + h, x, y + h, rr); b.arcTo(x, y + h, x, y, rr); b.arcTo(x, y, x + w, y, rr); b.closePath(); b.clip('evenodd'); };
  b.save(); hole(); llGround(b, o.bio, o.seed || 5); b.restore();
  if (o.frame !== false) { b.save(); hole(); rrect(b, x - 9, y - 3, w + 18, h + 18, r + 8); b.fillStyle = 'rgba(0,0,0,.2)'; b.fill(); b.restore(); b.save(); hole(); rrect(b, x - 9, y - 9, w + 18, h + 18, r + 8); b.fillStyle = '#f4ead2'; b.fill(); b.lineWidth = 4; b.strokeStyle = '#4a3423'; b.stroke(); b.restore(); rrect(b, x, y, w, h, r); b.lineWidth = 3; b.strokeStyle = '#4a3423'; b.stroke(); }
  llBorder(b, o.bio, (px, py) => px > x - 40 && px < x + w + 40 && py > y - 34 && py < y + h + 36, o.seed || 5);
  if (o.night) { b.save(); hole(); b.fillStyle = 'rgba(14,18,52,.58)'; b.fillRect(0, 0, W, H); b.restore(); }
}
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
function onAnimals(f) { if (typeof USE_PETS !== 'undefined' && USE_PETS) { petPrev(); const im = _prevImg; if (im && im.complete && im.naturalWidth) f(); else _avWait.push(f); return; } const im = animImg(); if (im && im.complete && im.naturalWidth) f(); else _avWait.push(f); }
function normAv(av) { av = av || {}; const o = { a: av.a | 0, hat: av.hat != null ? av.hat | 0 : av.acc | 0 || 0, face: av.face | 0, fit: av.fit | 0 }; const s = typeof amValid === 'function' && av.s ? amValid(av.s) : null; if (s) o.s = s; return o; }
function avKey(av) { av = normAv(av); return [av.a, av.hat, av.face, av.fit, av.s ? av.s.join('.') : ''].join('_'); }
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
  body(); t.lineJoin = 'round'; t.lineWidth = 7; t.strokeStyle = OUTLINE; t.stroke(); t.fillStyle = dk; t.fill(); t.save(); t.translate(0, -2); t.scale(0.93, 0.93); body(); const g = t.createLinearGradient(0, -4, 0, 52); g.addColorStop(0, lt); g.addColorStop(1, color); t.fillStyle = g; t.fill(); t.restore();
  t.save(); t.translate(0, -2); t.scale(0.93, 0.93); body(); t.clip(); drawFit(t, FITS[av.fit], color); t.restore();
  t.save(); body(); t.clip(); t.fillStyle = 'rgba(20,0,40,.16)'; t.beginPath(); t.ellipse(30, 30, 22, 40, 0.2, 0, TAU); t.fill(); t.fillStyle = 'rgba(20,0,40,.14)'; t.fillRect(-40, 42, 80, 14); t.restore();
  t.fillStyle = 'rgba(255,255,255,.32)'; t.beginPath(); t.ellipse(-14, 16, 6, 11, 0.4, 0, TAU); t.fill(); t.beginPath(); t.ellipse(-8, 4, 3, 3, 0, 0, TAU); t.fill();
  const ai = ((av.a % ANIMALS.length) + ANIMALS.length) % ANIMALS.length, fr = ANIMALS[ai], k = 96 / Math.max(fr[3], fr[4]), w = fr[3] * k, h = fr[4] * k;
  const [head, hc] = mk(); hc.drawImage(im, fr[1], fr[2], fr[3], fr[4], -w / 2, -26 - h / 2, w, h);
  const eyes = findEyes(ai, head);
  const [blink, bc] = mk(); bc.drawImage(head, -80, -112);
  if (eyes) { bc.setTransform(1, 0, 0, 1, 0, 0); for (const e of eyes) { bc.fillStyle = e.skin; bc.beginPath(); bc.ellipse(e.x + e.w / 2, e.y + e.h / 2, e.w / 2 + 1.8, e.h / 2 + 1.8, 0, 0, TAU); bc.fill(); bc.strokeStyle = '#2a1a12'; bc.lineWidth = 2.6; bc.lineCap = 'round'; bc.beginPath(); bc.arc(e.x + e.w / 2, e.y + e.h * 0.25, e.w * 0.6, 0.18 * Math.PI, 0.82 * Math.PI); bc.stroke(); } bc.translate(80, 112); }
  for (const c of [hc, bc]) { drawFace(c, FACES[av.face]); drawHat(c, HATS[av.hat], color); }
  return (_parts[key] = { torso, head, blink: eyes ? blink : head, dk, foot: shade(color, -0.5), eyes: eyes ? eyes.map((e) => ({ x: e.x + e.w / 2 - 80, y: e.y + e.h / 2 - 112, r: Math.max(e.w, e.h) / 2 })) : null });
}
function drawLimbs(c, P, color, side, rot, layer) {
  if (layer === 'arm') { c.save(); c.translate(side * 27, 10); c.rotate(rot); c.lineWidth = 5; c.strokeStyle = OUTLINE; c.beginPath(); c.ellipse(side * 4, 11, 9, 13, 0, 0, TAU); c.stroke(); c.fillStyle = P.dk; c.beginPath(); c.ellipse(side * 4, 11, 9, 13, 0, 0, TAU); c.fill(); c.fillStyle = color; c.beginPath(); c.ellipse(side * 4, 9, 7, 11, 0, 0, TAU); c.fill(); c.restore(); }
}
function charCanvas(av, color) { // صورة ثابتة كاملة (للجوال والصور)
  av = normAv(av); const key = avKey(av) + '|' + color; if (_chc[key]) return _chc[key];
  if (AM_IMG) { const S = AM_HD ? 3 : 2, cv = document.createElement('canvas'); cv.width = 160 * S; cv.height = 200 * S; const c = cv.getContext('2d'); c.scale(S, S); c.imageSmoothingQuality = 'high';
    c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(80, 178, 50, 13, 0, 0, TAU); c.fill(); c.strokeStyle = color; c.lineWidth = 6; c.beginPath(); c.ellipse(80, 178, 54, 15, 0, 0, TAU); c.stroke();
    drawAM(c, av, 80, 180, 0.86, false, 'idle', 0.2, null, 0, color); return (_chc[key] = cv); }
  if (RIG_IMG) { const cv = document.createElement('canvas'); cv.width = 160; cv.height = 200; const c = cv.getContext('2d');
    c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(80, 168, 54, 15, 0, 0, TAU); c.fill(); c.strokeStyle = color; c.lineWidth = 7; c.beginPath(); c.ellipse(80, 168, 58, 17, 0, 0, TAU); c.stroke();
    drawRig(c, petIndex(av), 80, 170, 1.32, false, 'idle', 0.3, null, null, color); return (_chc[key] = cv); }
  if (USE_PETS && typeof R3D !== 'undefined' && R3D.portraits[PETS[petBase(av)]]) {
    const P = R3D.portraits[PETS[petBase(av)]], cv = document.createElement('canvas'); cv.width = 160; cv.height = 200; const c = cv.getContext('2d');
    c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(80, 168, 54, 15, 0, 0, TAU); c.fill(); c.strokeStyle = color; c.lineWidth = 7; c.beginPath(); c.ellipse(80, 168, 58, 17, 0, 0, TAU); c.stroke();
    const vh = P.feet[1] - P.top[1], sc = 128 / vh, dw = P.cv.width * sc, top = 168 - vh * sc;
    c.drawImage(P.cv, 80 - P.feet[0] * sc, 168 - P.feet[1] * sc, dw, dw);
    if (av.hat) { const k = 1.6; c.save(); c.translate(80, top + 58 * k); c.scale(k, k); drawHat(c, HATS[av.hat], color); c.restore(); }
    return (_chc[key] = cv);
  }
  if (USE_PETS) {
    const im = petPrev(); if (!im) return null; const i = petBase(av), M = PET_DATA.meta[PETS[i]], S = PET_DATA.size, pc = PET_DATA.pcols;
    const cv = document.createElement('canvas'); cv.width = 160; cv.height = 200; const c = cv.getContext('2d');
    c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(80, 168, 54, 15, 0, 0, TAU); c.fill(); c.strokeStyle = color; c.lineWidth = 7; c.beginPath(); c.ellipse(80, 168, 58, 17, 0, 0, TAU); c.stroke();
    const vh = (M.feet[1] - M.top[1]) * S, sc = 122 / vh, dw = S * sc, top = 168 - vh * sc;
    c.drawImage(im, (i % pc) * S, ((i / pc) | 0) * S, S, S, 80 - dw * M.feet[0], 168 - dw * M.feet[1], dw, dw);
    if (av.hat) { const k = 1.6; c.save(); c.translate(80, top + 58 * k); c.scale(k, k); drawHat(c, HATS[av.hat], color); c.restore(); }
    return (_chc[key] = cv);
  }
  const P = charParts(av, color); if (!P) return null;
  const cv = document.createElement('canvas'); cv.width = 160; cv.height = 200; const c = cv.getContext('2d'); c.translate(80, 112);
  for (const s of [-1, 1]) { c.fillStyle = P.foot; c.lineWidth = 5; c.strokeStyle = OUTLINE; c.beginPath(); c.ellipse(s * 15, 50, 12, 8, 0, 0, TAU); c.stroke(); c.fill(); }
  for (const s of [-1, 1]) drawLimbs(c, P, color, s, s * -0.45, 'arm');
  c.drawImage(P.torso, -80, -112); c.drawImage(P.head, -80, -112);
  return (_chc[key] = cv);
}
const OUTLINE = 'rgba(28,14,52,.9)';
function drawMood(c, md, eyes, now) { // تعابير الوجه: معصّب، خايف، زعلان، مبسوط
  const E = eyes || [{ x: -17, y: -46, r: 6 }, { x: 17, y: -46, r: 6 }];
  c.save(); c.lineCap = 'round'; c.strokeStyle = '#1f1235'; c.lineWidth = 4.5;
  for (const e of E) {
    const side = e.x < 0 ? -1 : 1, by = e.y - e.r - 6;
    if (md === 'angry') { c.beginPath(); c.moveTo(e.x + side * 9, by - 5); c.lineTo(e.x - side * 7, by + 3); c.stroke(); }
    else if (md === 'scared' || md === 'sad') { c.beginPath(); c.moveTo(e.x + side * 8, by + 2); c.lineTo(e.x - side * 7, by - 5); c.stroke(); }
    if (md === 'happy') { c.fillStyle = 'rgba(255,105,140,.55)'; c.beginPath(); c.ellipse(e.x + side * 4, e.y + e.r + 9, 8, 5, 0, 0, TAU); c.fill(); }
  }
  if (md === 'scared') { const k = (now * 1.5) % 1; c.fillStyle = '#7dd3fc'; c.strokeStyle = '#0369a1'; c.lineWidth = 2; c.beginPath(); const sx = 40, sy = -70 + k * 14; c.moveTo(sx, sy - 9); c.quadraticCurveTo(sx + 7, sy + 1, sx, sy + 5); c.quadraticCurveTo(sx - 7, sy + 1, sx, sy - 9); c.fill(); c.stroke(); }
  if (md === 'sad') { const e = E[0], k = (now * 0.8) % 1; c.globalAlpha = 1 - k; c.fillStyle = '#60a5fa'; c.beginPath(); c.ellipse(e.x, e.y + e.r + 6 + k * 18, 3.5, 5, 0, 0, TAU); c.fill(); c.globalAlpha = 1; }
  if (md === 'angry') emo(c, '💢', 30, -80, 18);
  c.restore();
}
// ---------- شخصيات 3D مصوّرة (Cube Pets) ----------
const USE_PETS = typeof PETS !== 'undefined';
function nAnimals() { return typeof AM !== 'undefined' ? AM_PRESETS.length : typeof RIG !== 'undefined' ? RIG.chars.length : USE_PETS ? PETS.length : ANIMALS.length; }
function petBase(av) { const i = petIndex(av); return typeof RIG !== 'undefined' && RIG.chars[i] ? RIG.chars[i].base : i; }
const _petImg = {}; const _petHooks = [];
function petIndex(av) { const n = nAnimals(); return (((av && av.a) | 0) % n + n) % n; }
function petImg(i) {
  const n = PETS[i]; let im = _petImg[n];
  if (!im) { im = _petImg[n] = new Image(); im.onload = () => { for (const f of _petHooks) f(); }; im.src = typeof PET_SHEETS !== 'undefined' && PET_SHEETS[n] ? PET_SHEETS[n] : 'pets/' + n + '.png'; }
  return im.complete && im.naturalWidth ? im : null;
}
let _prevImg = null;
function petPrev() { if (!_prevImg && typeof IMG_PET_PREV !== 'undefined') { _prevImg = new Image(); _prevImg.onload = () => { for (const k in _chc) delete _chc[k]; _avWait.splice(0).forEach((f) => f()); }; _prevImg.src = IMG_PET_PREV; } return _prevImg && _prevImg.complete && _prevImg.naturalWidth ? _prevImg : null; }
const PET_DIRS = [[2, 0], [1, 0], [0, 0], [1, 1], [2, 1], [3, 1], [4, 0], [3, 0]]; // زاوية الشاشة ← اتجاه الصورة + قلب
// ---------- شخصيات LayerLab ----------
const USE_LL = typeof LL_NAMES !== 'undefined';
const LL_IMG = [], LLP = { img: null };
if (USE_LL) { LL_SHEETS.forEach((u, i) => { const im = new Image(); im.onload = () => { LL_IMG[i] = im; for (const k in _chc) delete _chc[k]; }; im.src = u; }); const pi = new Image(); pi.onload = () => { LLP.img = pi; if (typeof onLLProps === 'function') onLLProps(); }; pi.src = IMG_LL_PROPS; }
// ---------- رسم الشخصيات بالعظام (قطع منفصلة) ----------
let RIG_IMG = null; const RIG_W = []; const RIG_EX = {};
if (typeof RIG !== 'undefined' && typeof document !== 'undefined') { const im = new Image(); im.onload = () => { RIG_IMG = im; for (const k in _chc) delete _chc[k]; if (typeof onRigReady === 'function') onRigReady(); }; im.src = RIG_ATLAS; RIG.bones.forEach(() => RIG_W.push([1, 0, 0, 1, 0, 0])); }
function rigKey(arr, t) { // قيمة خطية بين المفاتيح
  if (!arr || !arr.length) return null; if (t <= arr[0][0]) return arr[0]; const L = arr[arr.length - 1]; if (t >= L[0]) return L;
  for (let i = 1; i < arr.length; i++) if (t < arr[i][0]) { const a = arr[i - 1], b = arr[i], k = (t - a[0]) / (b[0] - a[0] || 1), o = [t]; for (let j = 1; j < a.length; j++) o.push(a[j] + (b[j] - a[j]) * k); return o; }
  return L;
}
const RIG_BN = {}; if (typeof RIG !== 'undefined') ['bone', 'pelvis_bone', 'neck_bone', 'hood_bone', 'head_bone', 'arm_bone', 'arm_bone2', 'arm2_bone2', 'leg1_bone', 'leg2_bone', 'tail_bone'].forEach((n) => (RIG_BN[n] = n));
function rigPose(anim, t, ex) {
  const A = RIG.anims[anim] || RIG.anims.idle, B = RIG.bones, W = RIG_W;
  for (let i = 0; i < B.length; i++) {
    const b = B[i], tl = A.b[i]; let r = b.r, x = b.x, y = b.y, sx = b.sx, sy = b.sy;
    if (tl) { const R = rigKey(tl.r, t), T = rigKey(tl.t, t), S = rigKey(tl.s, t); if (R) r += R[1]; if (T) { x += T[1]; y += T[2]; } if (S) { sx *= S[1]; sy *= S[2]; } }
    if (ex && ex[i]) { const e = ex[i]; r += e.r || 0; x += e.x || 0; y += e.y || 0; if (e.s) { sx *= e.s; sy *= e.s; } }
    const rr = (r * Math.PI) / 180, ca = Math.cos(rr), sa = Math.sin(rr), la = ca * sx, lb = -sa * sy, lc = sa * sx, ld = ca * sy, w = W[i];
    if (b.p < 0) { w[0] = la; w[1] = lb; w[2] = lc; w[3] = ld; w[4] = x; w[5] = y; }
    else { const p = W[b.p]; w[0] = p[0] * la + p[1] * lc; w[1] = p[0] * lb + p[1] * ld; w[2] = p[2] * la + p[3] * lc; w[3] = p[2] * lb + p[3] * ld; w[4] = p[0] * x + p[1] * y + p[4]; w[5] = p[2] * x + p[3] * y + p[5]; }
  }
}
// بيرسم الشخصية ci، القدمين عند (x,y)، s = حجم، flip = تطلّع يسار
// تلوين لبس الشخصية بلون اللاعب (مرة وحدة لكل شخصية+لون)
const RIG_TC = {};
function rigTinted(ch, ci, color) {
  const key = ci + '|' + color; if (RIG_TC[key]) return RIG_TC[key];
  const out = (RIG_TC[key] = {}); if (!ch.t || !color || !/^#[0-9a-f]{6}$/i.test(color)) return out;
  const [sh, tol, rS, rV] = ch.t, tr = parseInt(color.slice(1, 3), 16) / 255, tg = parseInt(color.slice(3, 5), 16) / 255, tb = parseInt(color.slice(5, 7), 16) / 255;
  const mx = Math.max(tr, tg, tb), mn = Math.min(tr, tg, tb), tv = mx, ts = mx ? (mx - mn) / mx : 0; let th = 0;
  if (mx !== mn) { th = mx === tr ? (tg - tb) / (mx - mn) : mx === tg ? 2 + (tb - tr) / (mx - mn) : 4 + (tr - tg) / (mx - mn); th = ((th * 60) + 360) % 360; }
  for (const si in ch.a) for (const k in ch.a[si]) {
    const at = ch.a[si][k]; if (!at[8] || out[at[0]]) continue; const rg = RIG.reg[at[0]];
    const cv = document.createElement('canvas'); cv.width = rg[2]; cv.height = rg[3]; const q = cv.getContext('2d'); q.drawImage(RIG_IMG, rg[0], rg[1], rg[2], rg[3], 0, 0, rg[2], rg[3]);
    let D; try { D = q.getImageData(0, 0, rg[2], rg[3]); } catch (e) { continue; } const d = D.data;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 8) continue; const r = d[i] / 255, g = d[i + 1] / 255, b = d[i + 2] / 255, M = Math.max(r, g, b), m = Math.min(r, g, b), v = M, sat = M ? (M - m) / M : 0;
      let h = 0; if (M !== m) { h = M === r ? (g - b) / (M - m) : M === g ? 2 + (b - r) / (M - m) : 4 + (r - g) / (M - m); h = ((h * 60) + 360) % 360; }
      let ok; if (sh < 0) ok = sat < 0.16 && v > 0.32 && v < 0.98; else { const dh = Math.abs(((h - sh + 540) % 360) - 180); ok = sat > 0.2 && v > 0.18 && dh < tol; }
      if (!ok) continue;
      let ns, nv; if (sh < 0) { ns = ts * 0.85 * Math.min(1, (v - 0.2) * 1.6); nv = Math.min(1, v * (0.45 + 0.6 * tv)); } else { ns = Math.min(1, sat * ts / rS); nv = Math.min(1, v * tv / rV); }
      const H = th / 60, C = nv * ns, X = C * (1 - Math.abs((H % 2) - 1)), mm = nv - C; let R = 0, G = 0, B = 0;
      if (H < 1) { R = C; G = X; } else if (H < 2) { R = X; G = C; } else if (H < 3) { G = C; B = X; } else if (H < 4) { G = X; B = C; } else if (H < 5) { R = X; B = C; } else { R = C; B = X; }
      d[i] = (R + mm) * 255; d[i + 1] = (G + mm) * 255; d[i + 2] = (B + mm) * 255;
    }
    q.putImageData(D, 0, 0); out[at[0]] = cv;
  }
  return out;
}
const RIG_HEAD = new Set(['hood', 'head', 'nose', 'mouth', 'eye', 'eye2', 'eye_', 'eye_2', 'leaf']), RIG_LEGS = new Set(['leg', 'leg2']);
function drawRig(c, ci, x, y, s, flip, anim, t, ex, alpha, color, part) {
  if (!RIG_IMG) return false; const ch = RIG.chars[ci] || RIG.chars[0], A = RIG.anims[anim] || RIG.anims.idle, TC = rigTinted(ch, ci, color);
  rigPose(anim, t, ex);
  c.save(); c.translate(x, y); c.scale(flip ? -s : s, -s); if (alpha != null) c.globalAlpha *= alpha;
  const o = typeof INK_ON !== 'undefined' ? INK_ON : false; if (o) INK_ON = false;
  for (let si = 0; si < RIG.slots.length; si++) {
    const sl = RIG.slots[si]; if (sl.n === 'shadow') continue; if (part === 'head' ? !RIG_HEAD.has(sl.n) : part === 'upper' ? RIG_LEGS.has(sl.n) : false) continue;
    let key = sl.a; const st = A.s[si]; if (st) { let k = null; for (const e of st) if (e[0] <= t) k = e[1]; if (k !== null) key = k; }
    const at = key && ch.a[si] && ch.a[si][key]; if (!at) continue;
    const W = RIG_W[at[1]], ma = at[2], mb = at[3], mc = at[4], md = at[5], me = at[6], mf = at[7];
    const A0 = W[0] * ma + W[1] * mb, B0 = W[2] * ma + W[3] * mb, C0 = W[0] * mc + W[1] * md, D0 = W[2] * mc + W[3] * md, E0 = W[0] * me + W[1] * mf + W[4], F0 = W[2] * me + W[3] * mf + W[5];
    const rg = RIG.reg[at[0]], tc = TC[at[0]]; c.save(); c.transform(A0, B0, C0, D0, E0, F0); if (tc) c.drawImage(tc, 0, 0); else c.drawImage(RIG_IMG, rg[0], rg[1], rg[2], rg[3], 0, 0, rg[2], rg[3]); c.restore();
  }
  if (o) INK_ON = o; c.restore(); return true;
}
let _rigBI = null;
function rigBone(n) { if (!_rigBI) { _rigBI = {}; RIG.bones.forEach((b, i) => (_rigBI[b.n] = i)); } return _rigBI[n] != null ? _rigBI[n] : -1; }
// حركات إضافية فوق حركات الأصل: تلويح، دفش، فرحة، دوخة، زعل
let RIG_HOLD = [160, 6, 56, 24, -80, -20, 46];
function rigExtra(pose, t, w) {
  for (const k in RIG_EX) delete RIG_EX[k]; const set = (n, o) => { const i = rigBone(n); if (i >= 0) RIG_EX[i] = Object.assign(RIG_EX[i] || {}, o); };
  if (pose === 'cheer') { set('arm_bone', { r: -120 + Math.sin(t * 14) * 18 }); set('arm_bone2', { r: -120 + Math.sin(t * 14 + 1) * 18 }); set('arm2_bone2', { r: 60 + Math.sin(t * 14) * 15 }); }
  else if (pose === 'hold') { const a = RIG_HOLD; set('arm_bone', { r: a[0], x: a[1], y: a[2] }); set('arm_bone2', { r: a[0], x: a[1] + a[3], y: a[2] }); set('arm2_bone2', { r: a[4], x: a[5], y: a[6] }); }
  else if (pose === 'push') { set('arm_bone', { r: -70 }); set('arm_bone2', { r: -70 }); set('arm2_bone2', { r: 40 }); set('hood_bone', { r: -10 }); }
  else if (pose === 'wave') { set('arm_bone', { r: -140 + Math.sin(t * 12) * 30 }); set('arm_bone2', { r: -140 + Math.sin(t * 12) * 30 }); }
  else if (pose === 'dizzy') { set('hood_bone', { r: Math.sin(t * 9) * 14 }); set('bone', { r: Math.sin(t * 9 + 1) * 5 }); set('arm_bone', { r: Math.sin(t * 9) * 25 }); }
  else if (pose === 'sad') { set('hood_bone', { r: -14, y: -2 }); set('arm_bone', { r: 15 }); set('arm_bone2', { r: 15 }); }
  if (w) set('bone', { r: (RIG_EX[rigBone('bone')] && RIG_EX[rigBone('bone')].r || 0) - w * 6 }); // ميلان مع الركض
  return RIG_EX;
}
function drawRigChar(c, x, y, r, color, av, o) {
  const now = performance.now() / 1000, seed = o.seed != null ? o.seed : (hashStr(color) % 97) / 9, t = now + seed, w = clamp(o.walk || 0, 0, 1);
  let an = 'idle', tt = t % RIG.anims.idle.d, pose = o.pose || null;
  let hop = 0;
  if (o.dead) { an = 'die2'; const k = (o.deadT != null ? o.deadT : 9); tt = Math.min(RIG.anims.die2.d, k); }
  else if (o.stun) { an = 'die'; tt = 0.3; pose = 'dizzy'; }
  else if (o.sad) { an = 'down'; tt = 0.3; pose = 'sad'; }
  else if (o.happy) { an = 'jump'; tt = 0.2; pose = pose || 'cheer'; hop = Math.abs(Math.sin(t * 7)) * r * 0.35; }
  else if (w > 0.15 && !o.still) { an = 'run'; tt = (t * (0.8 + w * 0.7)) % RIG.anims.run.d; }
  else tt = (t * 1.0) % RIG.anims.idle.d;
  if (o.mood === 'angry' && !pose) pose = 'push';
  const prt = o.part || (o.headOnly ? 'head' : null), sc = (r * (prt === 'head' ? 2.5 : 2.7)) / 100, gy = prt === 'head' ? y + 64 * sc : y + r * 0.98, top = prt === 'head' ? y - 42 * sc : gy - r * 2.72 - hop;
  c.save(); if (o.alpha != null) c.globalAlpha = o.alpha;
  if (!o.noShadow && !prt) { c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(x, gy - 1, r * 0.9, r * 0.28, 0, 0, TAU); c.fill(); }
  if (!prt && o.ring !== false) { c.strokeStyle = color; c.lineWidth = Math.max(2.5, r * 0.14); c.beginPath(); c.ellipse(x, gy - 1, r * 1.0, r * 0.32, 0, 0, TAU); c.stroke(); }
  const sy = o.sy || 1; c.translate(x, gy - hop); c.scale(1 / Math.sqrt(sy), sy);
  const dx = o.dir != null ? Math.cos(o.dir) : (o.lx || 0);
  drawRig(c, petIndex(av), 0, 0, sc, dx < -0.2, an, tt, rigExtra(pose, t, an === 'run' ? w : 0), null, color, prt);
  c.restore();
  return { gy, top };
}
// ---------- شخصيات Art Maker (قطع قابلة للتركيب) ----------
// av.s = [شعر، قبعة، حواجب، عيون، تم، دقن، نظارة، بلوزة، بنطلون، حذا، كفوف، شنطة، لون البشرة، لون الشعر]
const AM_CATS = ['hair', 'helmet', 'brow', 'eyes', 'mouth', 'beard', 'eyewear', 'top', 'bottom', 'boots', 'gloves', 'back'];
const AM_SKIN = ['#f6d7c0', '#f2cdb3', '#e8b48f', '#d49a6a', '#b97a4c', '#8d5a36', '#5e3a22'];
const AM_HAIR = ['#2b2523', '#5a3a26', '#8b5a2b', '#c58c4a', '#e9c46a', '#f1e7d0', '#b0b0b8', '#d94f4f', '#ff8fb8', '#5a7bd8', '#4cc38a', '#9b6bff'];
const AM_REQ = { hair: 0, brow: 1, eyes: 1, mouth: 1 }; // اللي ما بينشالوا (الشعر بيقبل صلعة = 0)
// 25 شخصية جاهزة
const AM_PRESETS = [
  [4, 0, 2, 3, 2, 0, 0, 12, 7, 3, 0, 0, 1, 1], [12, 4, 1, 1, 1, 0, 0, 22, 3, 5, 0, 0, 0, 4], [7, 0, 3, 5, 4, 0, 0, 3, 11, 8, 0, 2, 2, 0],
  [20, 0, 4, 7, 3, 0, 0, 41, 20, 10, 0, 0, 1, 8], [2, 10, 5, 2, 5, 0, 0, 14, 9, 12, 0, 0, 4, 0], [15, 0, 6, 9, 6, 0, 16, 9, 14, 2, 0, 0, 0, 3],
  [9, 55, 2, 12, 7, 0, 0, 37, 25, 4, 0, 0, 1, 2], [25, 0, 7, 4, 2, 3, 0, 5, 16, 6, 0, 0, 3, 1], [3, 15, 1, 15, 8, 0, 0, 8, 2, 14, 0, 0, 2, 9],
  [28, 0, 8, 6, 9, 0, 0, 39, 31, 18, 0, 0, 0, 5], [11, 23, 3, 8, 1, 0, 0, 27, 4, 9, 0, 0, 5, 0], [18, 0, 9, 11, 10, 0, 20, 15, 18, 20, 0, 5, 1, 7],
  [6, 14, 4, 13, 3, 0, 0, 24, 6, 11, 0, 0, 2, 3], [22, 0, 10, 10, 4, 0, 0, 53, 22, 16, 0, 0, 0, 2], [1, 52, 2, 14, 5, 0, 0, 36, 13, 7, 0, 0, 6, 0],
  [26, 0, 5, 16, 6, 6, 0, 13, 28, 22, 0, 0, 3, 6], [14, 28, 6, 17, 7, 0, 0, 4, 10, 15, 0, 0, 1, 1], [30, 0, 7, 18, 2, 0, 29, 42, 34, 24, 0, 0, 0, 11],
  [5, 9, 1, 19, 8, 0, 0, 60, 19, 26, 0, 0, 4, 1], [17, 0, 8, 20, 9, 0, 0, 23, 12, 3, 0, 20, 2, 10], [10, 47, 9, 2, 10, 0, 0, 45, 27, 5, 0, 0, 1, 4],
  [24, 0, 10, 5, 1, 1, 0, 16, 5, 13, 0, 0, 5, 0], [8, 56, 3, 3, 3, 0, 0, 31, 15, 19, 0, 0, 0, 3], [19, 0, 2, 1, 4, 0, 0, 55, 21, 21, 0, 0, 2, 8],
  [13, 36, 4, 9, 5, 0, 0, 20, 24, 23, 0, 0, 3, 2],
  [16, 0, 6, 12, 2, 0, 13, 48, 30, 27, 0, 0, 2, 7], [21, 44, 1, 6, 9, 4, 0, 33, 35, 8, 0, 0, 5, 1], [27, 0, 3, 17, 7, 0, 0, 51, 40, 11, 0, 9, 0, 9],
  [29, 18, 5, 8, 3, 0, 8, 26, 17, 28, 0, 0, 1, 0], [23, 0, 9, 14, 6, 0, 0, 57, 45, 30, 0, 12, 4, 6],
];
let AM_IMG = null;
if (typeof AM !== 'undefined' && typeof document !== 'undefined') { const im = new Image(); im.onload = () => { AM_IMG = im; for (const k in _chc) delete _chc[k]; if (typeof onRigReady === 'function') onRigReady(); }; im.src = AM_ATLAS; }
// أطلس عالي الدقة (×2، مكبّر بالذكاء) — للجوال: الشخصية الكبيرة والأيقونات
let AM_HD = null; const AM_DPR = typeof window !== 'undefined' ? Math.min(3, Math.max(1, window.devicePixelRatio || 1)) : 1;
function amLoadHD() {
  if (AM_HD || typeof document === 'undefined' || amLoadHD.busy) return; amLoadHD.busy = 1; const im = new Image();
  im.onload = () => { AM_HD = im; for (const k in _amTC) delete _amTC[k]; for (const k in _amTh) delete _amTh[k]; for (const k in _amIt) delete _amIt[k]; for (const k in _chc) delete _chc[k]; if (typeof onRigReady === 'function') onRigReady(); };
  im.src = typeof AM_HD_SRC !== 'undefined' ? AM_HD_SRC : 'am_hd.webp';
}
function amSpec(av) {
  const n = AM_PRESETS.length; if (av && Array.isArray(av.s) && av.s.length === 14) return av.s;
  return AM_PRESETS[(((av && av.a) | 0) % n + n) % n];
}
function amValid(s) {
  if (!Array.isArray(s) || s.length !== 14 || typeof AM === 'undefined') return null; const o = [];
  for (let i = 0; i < 12; i++) { const c = AM_CATS[i], L = AM.cat[c]; let v = s[i] | 0; if (v < 0 || v > L.length || (v && !L[v - 1])) v = 0; if (!v && AM_REQ[c]) v = 1; o.push(v); }
  o.push(clamp(s[12] | 0, 0, AM_SKIN.length - 1), clamp(s[13] | 0, 0, AM_HAIR.length - 1)); return o;
}
const _amP = {};
function amParts(s) { // القطع مرتبة حسب ترتيب السلوتات
  const k = s.join(','); if (_amP[k]) return _amP[k]; const by = {};
  const put = (rows) => { for (const r of rows) by[r[0]] = r; };
  put(AM.cat.base);
  for (let i = 0; i < 12; i++) { const c = AM_CATS[i], v = s[i]; if (!v) continue; const e = AM.cat[c][v - 1]; if (!e) continue; put(c === 'hair' ? (s[1] ? e.h : e.n) : e); }
  return (_amP[k] = Object.keys(by).map(Number).sort((a, b) => a - b).map((i) => by[i]));
}
const AM_W = []; const _amTC = {};
function amRegion(ri, kind, col) { // نسخة ملوّنة من القطعة (بشرة/شعر = ضرب، لبس = تبديل اللون)
  const H = AM_HD ? 2 : 1, key = ri + '|' + kind + '|' + col + '|' + H; if (_amTC[key]) return _amTC[key];
  const r0 = AM.reg[ri], rg = [r0[0] * H, r0[1] * H, r0[2] * H, r0[3] * H], SRC = AM_HD || AM_IMG, cv = document.createElement('canvas'); cv.width = rg[2]; cv.height = rg[3]; const q = cv.getContext('2d');
  q.drawImage(SRC, rg[0], rg[1], rg[2], rg[3], 0, 0, rg[2], rg[3]);
  if (kind === 1 || kind === 2) { q.globalCompositeOperation = 'multiply'; q.fillStyle = col; q.fillRect(0, 0, rg[2], rg[3]); q.globalCompositeOperation = 'destination-in'; q.drawImage(SRC, rg[0], rg[1], rg[2], rg[3], 0, 0, rg[2], rg[3]); }
  else if (kind === 3) {
    const tc = AM.tint[ri]; if (tc && /^#[0-9a-f]{6}$/i.test(col)) try {
      const D = q.getImageData(0, 0, rg[2], rg[3]), d = D.data, [sh, tol, rS, rV] = tc, tr = parseInt(col.slice(1, 3), 16) / 255, tg = parseInt(col.slice(3, 5), 16) / 255, tb = parseInt(col.slice(5, 7), 16) / 255;
      const mx = Math.max(tr, tg, tb), mn = Math.min(tr, tg, tb), tv = mx, ts = mx ? (mx - mn) / mx : 0; let th = 0;
      if (mx !== mn) { th = mx === tr ? (tg - tb) / (mx - mn) : mx === tg ? 2 + (tb - tr) / (mx - mn) : 4 + (tr - tg) / (mx - mn); th = ((th * 60) + 360) % 360; }
      for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] < 8) continue; const r = d[i] / 255, g = d[i + 1] / 255, b = d[i + 2] / 255, M = Math.max(r, g, b), m = Math.min(r, g, b), v = M, sat = M ? (M - m) / M : 0;
        let h = 0; if (M !== m) { h = M === r ? (g - b) / (M - m) : M === g ? 2 + (b - r) / (M - m) : 4 + (r - g) / (M - m); h = ((h * 60) + 360) % 360; }
        let ns, nv;
        if (sh < 0) { if (!(sat < 0.16 && v > 0.3)) continue; ns = ts * 0.9 * Math.min(1, (v - 0.2) * 1.5); nv = Math.min(1, v * (0.4 + 0.65 * tv)); }
        else { const dh = Math.abs(((h - sh + 540) % 360) - 180); if (!(sat > 0.2 && v > 0.18 && dh < tol)) continue; ns = Math.min(1, sat * ts / Math.max(0.2, rS)); nv = Math.min(1, v * tv / Math.max(0.25, rV)); }
        const H = th / 60, C = nv * ns, X = C * (1 - Math.abs((H % 2) - 1)), mm = nv - C; let R = 0, G = 0, B = 0;
        if (H < 1) { R = C; G = X; } else if (H < 2) { R = X; G = C; } else if (H < 3) { G = C; B = X; } else if (H < 4) { G = X; B = C; } else if (H < 5) { R = X; B = C; } else { R = C; B = X; }
        d[i] = (R + mm) * 255; d[i + 1] = (G + mm) * 255; d[i + 2] = (B + mm) * 255;
      }
      q.putImageData(D, 0, 0);
    } catch (e) {}
  }
  return (_amTC[key] = cv);
}
let AM_HOLD = [45, 113];
const AM_NORUN = new Set(['fly', 'float', 'skate', 'sit', 'drive', 'pull', 'aim', 'ride']);
// الوضعيات: زوايا بالعالم (0 = لورا، 90 = لفوق، 180 = لقدّام، -90 = لتحت). الشخصية بتطلّع لقدّام (-x)
function amPose(anim, t, pose, pt, lean, flip) {
  const A = AM.anims[anim] || AM.anims.idle, F = A.f, n = F.length, nb = AM.nb;
  const u = clamp(t / (A.d || 1), 0, 1) * (n - 1), i0 = Math.min(n - 2, Math.floor(u)), k = u - i0, f0 = F[i0], f1 = F[i0 + 1];
  for (let b = 0; b < nb; b++) { const w = AM_W[b] || (AM_W[b] = [1, 0, 0, 1, 0, 0]); for (let j = 0; j < 6; j++) w[j] = f0[b * 6 + j] + (f1[b * 6 + j] - f0[b * 6 + j]) * k; }
  const G = AM.groups, P = G.pivot, BI = G.bi, LN = G.len, D2R = Math.PI / 180;
  const rot = (g, deg) => { if (!deg) return; const pv = AM_W[P[g]], px = pv[4], py = pv[5], a = deg * D2R, ca = Math.cos(a), sa = Math.sin(a);
    for (const b of G[g]) { const w = AM_W[b], x0 = w[0], y0 = w[1], x1 = w[2], y1 = w[3], ex = w[4] - px, ey = w[5] - py;
      w[0] = ca * x0 - sa * y0; w[1] = sa * x0 + ca * y0; w[2] = ca * x1 - sa * y1; w[3] = sa * x1 + ca * y1; w[4] = px + ca * ex - sa * ey; w[5] = py + sa * ex + ca * ey; } };
  const tip = (bn) => { const w = AM_W[BI[bn]], L = LN[bn] || 0; return [w[4] + w[0] * L, w[5] + w[1] * L]; };
  const norm = (d) => ((d % 360) + 540) % 360 - 180;
  const armTo = (sd, deg) => { const pv = AM_W[P['Shoulder_' + sd]], h = tip('Arm_' + sd + '_'); rot('Shoulder_' + sd, norm(deg - Math.atan2(h[1] - pv[5], h[0] - pv[4]) / D2R)); };
  const legTo = (sd, deg) => { const pv = AM_W[P['leg_' + sd]], f = AM_W[BI['Foot_' + sd]]; rot('leg_' + sd, norm(deg - Math.atan2(f[5] - pv[5], f[4] - pv[4]) / D2R)); };
  const shift = (dx, dy) => { for (let b = 0; b < nb; b++) { AM_W[b][4] += dx; AM_W[b][5] += dy; } };
  const pk = pose && typeof pose === 'object' ? pose.k : pose, po = pose && typeof pose === 'object' ? pose : {}, sn = Math.sin(pt * 3);
  if (lean) rot('Center', lean);
  if (pk === 'cheer') { armTo('l', 62 + Math.sin(pt * 14) * 16); armTo('r', 118 + Math.sin(pt * 14 + 1) * 16); }
  else if (pk === 'hold') { armTo('l', AM_HOLD[0]); armTo('r', AM_HOLD[1]); }
  else if (pk === 'push') { armTo('l', 186); armTo('r', 176); rot('Head', 8); }
  else if (pk === 'wave') armTo('l', 62 + Math.sin(pt * 12) * 25);
  else if (pk === 'dizzy') { rot('Head', Math.sin(pt * 9) * 12); rot('Budy', Math.sin(pt * 9 + 1) * 4); }
  else if (pk === 'sad') { rot('Head', 12); armTo('l', -95); armTo('r', -85); }
  else if (pk === 'aim') { // قوس: الإيد الأمامية لجهة الهدف، والتانية بتشد الوتر
    const a = po.a || 0, th = Math.atan2(-Math.sin(a), Math.cos(a) * (flip ? -1 : 1)) / D2R, pull = clamp(po.pull || 0, 0, 1);
    armTo('r', th); armTo('l', th - 8); rot('Arm_l_', -150 * pull); rot('Head', clamp(norm(th - 180), -25, 25) * 0.4);
  }
  else if (pk === 'drive') { armTo('l', 200 + Math.sin(pt * 2) * 4); armTo('r', 196 - Math.sin(pt * 2) * 4); rot('Arm_l_', -25); rot('Arm_r_', -25); }
  else if (pk === 'fly') { const fl = Math.sin(pt * 10); legTo('l', -62 + fl * 6); legTo('r', -74 - fl * 6); armTo('l', 8 + fl * 14); armTo('r', 172 - fl * 14); rot('Center', 6); }
  else if (pk === 'float') { legTo('l', -100 + sn * 9); legTo('r', -76 - sn * 9); armTo('l', -28 + sn * 12); armTo('r', -152 - sn * 12); rot('Center', sn * 4); }
  else if (pk === 'throw') { const ph = clamp(po.ph || 0, 0, 1), d = ph < 0.35 ? -100 + (160 * ph) / 0.35 : 60 + (150 * (ph - 0.35)) / 0.65; armTo('l', d); armTo('r', -60); rot('Budy', ph < 0.35 ? -8 * (ph / 0.35) : 10); }
  else if (pk === 'kick') { const ph = clamp(po.ph || 0, 0, 1), e = Math.sin(ph * Math.PI); legTo('l', -90 - 70 * e); legTo('r', -80); armTo('l', -40); armTo('r', -150 + 40 * e); }
  else if (pk === 'pull') { rot('Center', -14 + Math.sin(pt * 6) * 3); armTo('l', 192); armTo('r', 186); legTo('l', -120); legTo('r', -70); }
  else if (pk === 'skate') { const g = Math.sin(pt * 2.4); legTo('l', -112 - g * 14); legTo('r', -66 - g * 14); armTo('l', -10 + g * 18); armTo('r', -170 + g * 18); rot('Center', 9); }
  else if (pk === 'sit') { legTo('l', 186); legTo('r', 176); shift(0, -28); armTo('l', -70); armTo('r', -110); }
  else if (pk === 'ride') { legTo('l', -60); legTo('r', -120); shift(0, -16); armTo('l', 200); armTo('r', 196); }
  else if (pk === 'balance') { armTo('l', 6 + sn * 12); armTo('r', 174 + sn * 12); rot('Center', sn * 5); }
  else if (pk === 'sack') { armTo('l', 105); rot('Arm_l_', 70); }
  else if (pk === 'jump') { legTo('l', -40); legTo('r', -55); armTo('l', 70); armTo('r', 115); }
  else if (pk === 'dig') { const e = (Math.sin(pt * 9) + 1) / 2; armTo('l', 222 + e * 24); armTo('r', 214 + e * 24); rot('Budy', 8 + e * 10); rot('Head', 6); }
  else if (pk === 'peek') { armTo('l', 150); rot('Arm_l_', -120); armTo('r', 132); rot('Arm_r_', -118); rot('Head', 6); }
  else if (pk === 'grip') { armTo('l', 200 + sn * 4); }
  else if (pk === 'chute') { armTo('l', 72 + sn * 3); armTo('r', 108 - sn * 3); legTo('l', -100 + sn * 7); legTo('r', -80 - sn * 7); }
  else if (pk === 'dive') { armTo('l', 18 + sn * 6); armTo('r', 162 - sn * 6); legTo('l', -60 + sn * 5); legTo('r', -120 - sn * 5); rot('Center', 10); }
  else if (pk === 'pump') { const e = po.p != null ? po.p : Math.abs(Math.sin(pt * 9)); armTo('l', 208 + e * 30); armTo('r', 202 + e * 30); rot('Budy', 4 + e * 10); }
}
// نقاط مهمة بالشاشة (الإيدين، الصدر، الضهر...) بعد آخر رسمة، لترسم الألعاب أغراض بالإيد
let AM_PT = null;
function amPoints(x, y, s, flip) {
  const BI = AM.groups.bi, LN = AM.groups.len, fx = flip ? -s : s;
  const S = (wx, wy) => ({ x: x + fx * wx, y: y - s * wy });
  const tip = (bn) => { const w = AM_W[BI[bn]], L = LN[bn] || 0; return S(w[4] + w[0] * L, w[5] + w[1] * L); };
  const at = (bn, dx = 0, dy = 0) => { const w = AM_W[BI[bn]]; return S(w[4] + dx, w[5] + dy); };
  return (AM_PT = { hl: tip('Arm_l_'), hr: tip('Arm_r_'), chest: at('Budy', 0, 18), back: at('Back'), head: at('Head', -4, 26), pelvis: at('Pelvis'), fl: at('Foot_l'), fr: at('Foot_r'), s, flip, fwd: flip ? 1 : -1 });
}
const AM_HEADS = new Set(['head', 'Mouth', 'eye', 'beard', 'brow', 'hair', 'helmet_hair', 'helmet_', 'eyewear', 'helmet', 'helmet_back', 'hair_long']);
const AM_LEGS = new Set(['leg_l', 'leg_r', 'boots_l', 'boots_r', 'bottom_l', 'bottom_r']);
// بيرسم الشخصية: القدمين عند (x,y)، s = حجم (وحدة الهيكل)، flip = تطلّع يمين
function drawAM(c, av, x, y, s, flip, anim, t, pose, pt, color, part, lean, hk) {
  if (!AM_IMG) return false; const sp = amSpec(av), parts = amParts(sp), skin = AM_SKIN[sp[12]] || AM_SKIN[1], hair = AM_HAIR[sp[13]] || AM_HAIR[0];
  amPose(anim, t, pose, pt || 0, lean, flip); const PT = amPoints(x, y, s, flip);
  if (hk && hk.behind) { c.save(); hk.behind(c, PT); c.restore(); }
  c.save(); c.translate(x, y); c.scale(flip ? -s : s, -s);
  const o = typeof INK_ON !== 'undefined' ? INK_ON : false; if (o) INK_ON = false;
  for (const r of parts) {
    const sn = AM.slots[r[0]]; if (part === 'head' ? !AM_HEADS.has(sn) : part === 'upper' ? AM_LEGS.has(sn) : false) continue;
    const W = AM_W[r[2]], ma = r[3], mb = r[4], mc = r[5], md = r[6], me = r[7], mf = r[8], kd = r[9];
    c.save(); c.transform(W[0] * ma + W[2] * mb, W[1] * ma + W[3] * mb, W[0] * mc + W[2] * md, W[1] * mc + W[3] * md, W[0] * me + W[2] * mf + W[4], W[1] * me + W[3] * mf + W[5]);
    const rg = AM.reg[r[1]];
    if (kd === 1) c.drawImage(amRegion(r[1], 1, skin), 0, 0, rg[2], rg[3]); else if (kd === 2) c.drawImage(amRegion(r[1], 2, hair), 0, 0, rg[2], rg[3]);
    else if (kd === 3 && color && AM.tint[r[1]]) c.drawImage(amRegion(r[1], 3, color), 0, 0, rg[2], rg[3]);
    else if (AM_HD) c.drawImage(AM_HD, rg[0] * 2, rg[1] * 2, rg[2] * 2, rg[3] * 2, 0, 0, rg[2], rg[3]);
    else c.drawImage(AM_IMG, rg[0], rg[1], rg[2], rg[3], 0, 0, rg[2], rg[3]);
    c.restore();
  }
  if (o) INK_ON = o; c.restore();
  if (hk && hk.front) { c.save(); hk.front(c, PT); c.restore(); }
  return true;
}
// صورة مصغرة لقطعة (راس أو جسم كامل) للمحرّر على الجوال
const _amTh = {};
function amThumb(spec, color, mode) {
  const k = spec.join('.') + '|' + color + '|' + mode; if (_amTh[k]) return _amTh[k]; if (!AM_IMG) return '';
  const T = AM_HD ? AM_DPR : 1, cv = document.createElement('canvas'); cv.width = cv.height = Math.round(96 * T); const c = cv.getContext('2d'); c.scale(T, T); c.imageSmoothingQuality = 'high';
  if (mode === 'head') drawAM(c, { s: spec }, 53, 136, 0.62, false, 'idle', 0.2, null, 0, color, 'head');
  else if (mode === 'face') drawAM(c, { s: spec }, 54, 166, 0.8, false, 'idle', 0.2, null, 0, color, 'head');
  else if (mode === 'feet') drawAM(c, { s: spec }, 48, 78, 1.25, false, 'idle', 0.2, null, 0, color);
  else if (mode === 'legs') drawAM(c, { s: spec }, 48, 86, 1.0, false, 'idle', 0.2, null, 0, color);
  else if (mode === 'back') drawAM(c, { s: spec }, 48, 118, 0.62, true, 'idle', 0.2, null, 0, color);
  else drawAM(c, { s: spec }, 48, 106, 0.8, false, 'idle', 0.2, null, 0, color);
  return (_amTh[k] = cv.toDataURL('image/png'));
}
function amRandom() {
  const r = (n) => 1 + Math.floor(Math.random() * n), L = (c) => AM.cat[c].length, ok = (c, v) => (v && AM.cat[c][v - 1] ? v : 0);
  return amValid([r(L('hair')), Math.random() < 0.4 ? r(L('helmet')) : 0, r(L('brow')), r(L('eyes')), r(L('mouth')), Math.random() < 0.2 ? r(L('beard')) : 0, Math.random() < 0.2 ? r(L('eyewear')) : 0, r(L('top')), r(L('bottom')), r(L('boots')), 0, Math.random() < 0.15 ? ok('back', r(L('back'))) : 0, Math.floor(Math.random() * AM_SKIN.length), Math.floor(Math.random() * AM_HAIR.length)]);
}
// منصة صغيرة تحت اللاعب بألعاب الأسئلة والصف (ما يضل واقف بالهوا)
function podium(c, x, fy, r, col) {
  const o = INK_ON; INK_ON = false; const w = r * 1.55, h = Math.max(18, 600 - fy), e = r * 0.42;
  c.save();
  c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(x, fy + h * 0.15 + 6, w * 1.08, e * 1.2, 0, 0, TAU); c.fill();
  const g = c.createLinearGradient(x - w, 0, x + w, 0); g.addColorStop(0, '#8d7f66'); g.addColorStop(0.35, '#d9ccb0'); g.addColorStop(1, '#7a6c55');
  c.beginPath(); c.moveTo(x - w, fy); c.lineTo(x - w, fy + h); c.lineTo(x + w, fy + h); c.lineTo(x + w, fy); c.ellipse(x, fy, w, e, 0, 0, Math.PI); c.closePath(); c.fillStyle = g; c.fill();
  c.lineWidth = 2.5; c.strokeStyle = '#2a2418'; c.stroke();
  c.fillStyle = col; c.beginPath(); c.moveTo(x - w, fy + e * 0.9); c.ellipse(x, fy + e * 0.9, w, e, 0, Math.PI, 0, true); c.lineTo(x + w, fy + e * 0.9 + 7); c.ellipse(x, fy + e * 0.9 + 7, w, e, 0, 0, Math.PI); c.closePath(); c.fill();
  c.beginPath(); c.ellipse(x, fy, w, e, 0, 0, TAU); const t = c.createLinearGradient(0, fy - e, 0, fy + e); t.addColorStop(0, '#fff8e6'); t.addColorStop(1, '#e4d6b8'); c.fillStyle = t; c.fill(); c.lineWidth = 2.5; c.stroke();
  c.restore(); INK_ON = o;
}
// قنبلة كرتونية: كرة سودا لامعة، غطا معدني، فتيل وشرارة
function drawBomb(c, x, y, R, flash) {
  const o = INK_ON; INK_ON = false; c.save();
  c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(x + R * 0.1, y + R * 0.95, R * 0.85, R * 0.28, 0, 0, TAU); c.fill();
  const g = c.createRadialGradient(x - R * 0.35, y - R * 0.35, R * 0.1, x, y, R); g.addColorStop(0, flash ? '#ff8a8a' : '#5b6275'); g.addColorStop(0.55, flash ? '#e23b3b' : '#2a2f3d'); g.addColorStop(1, flash ? '#8f1212' : '#12141b');
  c.beginPath(); c.arc(x, y, R, 0, TAU); c.fillStyle = g; c.fill(); c.lineWidth = Math.max(2, R * 0.12); c.strokeStyle = '#0b0c10'; c.stroke();
  c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(x - R * 0.38, y - R * 0.4, R * 0.22, R * 0.13, -0.7, 0, TAU); c.fill();
  c.save(); c.translate(x + R * 0.5, y - R * 0.68); c.rotate(0.6); rrect(c, -R * 0.26, -R * 0.2, R * 0.52, R * 0.36, R * 0.08); c.fillStyle = '#9aa3b2'; c.fill(); c.lineWidth = Math.max(1.5, R * 0.08); c.strokeStyle = '#0b0c10'; c.stroke(); c.restore();
  c.strokeStyle = '#c9a36b'; c.lineWidth = Math.max(2, R * 0.14); c.lineCap = 'round'; c.beginPath(); c.moveTo(x + R * 0.62, y - R * 0.86); c.quadraticCurveTo(x + R * 0.95, y - R * 1.25, x + R * 1.15, y - R * 1.15); c.stroke();
  const sp = R * (0.22 + Math.random() * 0.18); c.fillStyle = '#ffd23f'; starPath(c, x + R * 1.18, y - R * 1.18, sp, Math.random() * 3); c.fill(); circle(c, x + R * 1.18, y - R * 1.18, sp * 0.45, '#fff');
  c.restore(); INK_ON = o;
}
// لبس خاص باللعبة (قبعة شرطي، قناع حرامي...) فوق شخصية اللاعب
function amDress(av, ov) { if (typeof AM === 'undefined') return av; const sp = amSpec(av).slice(); for (const k in ov) { const i = AM_CATS.indexOf(k); if (i >= 0) sp[i] = ov[k]; } return Object.assign({}, av, { s: amValid(sp) }); }
// ---------- أغراض بالإيد وإكسسوارات حسب اللعبة ----------
// جناحين بيرفرفوا (للطيران)
function amWings(c, P, t, col) {
  const s = P.s, b = P.back, f = Math.sin(t * 12), o = INK_ON; INK_ON = false;
  for (const sd of [0, 1]) {
    c.save(); c.translate(b.x - P.fwd * 2 * s, b.y - 8 * s); c.scale(-P.fwd, 1);
    c.rotate(-0.45 - sd * 0.45 + f * 0.38); const L = 118 * s * (sd ? 0.85 : 1); c.globalAlpha = sd ? 0.85 : 1;
    c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(L * 0.2, -L * 0.55, L * 0.75, -L * 0.75, L * 1.08, -L * 0.62);
    const fe = [[0.98, -0.36], [0.82, -0.2], [0.62, -0.08], [0.4, 0.02]];
    let px = L * 1.08, py = -L * 0.62; for (const [fx, fy] of fe) { const nx = L * fx, ny = L * fy; c.quadraticCurveTo((px + nx) / 2 + L * 0.06, (py + ny) / 2 + L * 0.06, nx, ny); px = nx; py = ny; }
    c.quadraticCurveTo(L * 0.15, L * 0.12, 0, 0); c.closePath();
    c.fillStyle = sd ? '#eef3fb' : '#ffffff'; c.fill(); c.lineWidth = Math.max(1.4, 4 * s); c.strokeStyle = '#1e1e28'; c.lineJoin = 'round'; c.stroke();
    c.strokeStyle = 'rgba(140,180,230,.6)'; c.lineWidth = Math.max(1, 2.5 * s); c.beginPath(); c.moveTo(L * 0.25, -L * 0.3); c.quadraticCurveTo(L * 0.55, -L * 0.5, L * 0.9, -L * 0.52); c.stroke();
    c.restore();
  }
  INK_ON = o;
}
// شنطة صاروخ على الضهر، ونار لما يتحرك (للفضاء)
function amJet(c, P, t, thrust) { // بوط صاروخ: نار تحت الرجلين
  const s = P.s, o = INK_ON; INK_ON = false; c.save();
  for (const f of [P.fl, P.fr]) {
    const fl = (0.3 + thrust * 0.9) * (0.75 + Math.random() * 0.5), y0 = f.y + 4 * s;
    const g = c.createLinearGradient(0, y0, 0, y0 + 46 * fl * s); g.addColorStop(0, 'rgba(255,250,190,1)'); g.addColorStop(0.45, 'rgba(255,150,40,.95)'); g.addColorStop(1, 'rgba(255,60,40,0)');
    c.fillStyle = g; c.beginPath(); c.moveTo(f.x - 7 * s, y0); c.quadraticCurveTo(f.x, y0 + 60 * fl * s, f.x + 7 * s, y0); c.fill();
  }
  c.restore(); INK_ON = o;
}
// خوذة فضاء شفافة حوالين الراس
function amBubble(c, P) {
  const s = P.s, h = P.head, R = 74 * s, o = INK_ON; INK_ON = false;
  c.save(); c.beginPath(); c.arc(h.x, h.y, R, 0, TAU); c.fillStyle = 'rgba(190,230,255,.22)'; c.fill(); c.lineWidth = Math.max(1.5, 4 * s); c.strokeStyle = 'rgba(230,245,255,.95)'; c.stroke();
  c.beginPath(); c.arc(h.x, h.y, R * 0.82, -2.5, -1.7); c.lineWidth = Math.max(2, 7 * s); c.lineCap = 'round'; c.strokeStyle = 'rgba(255,255,255,.75)'; c.stroke();
  rrect(c, h.x - R * 0.62, h.y + R * 0.78, R * 1.24, 12 * s, 5 * s); c.fillStyle = '#d7dce6'; c.fill(); c.lineWidth = Math.max(1, 2.5 * s); c.strokeStyle = '#1e1e28'; c.stroke();
  c.restore(); INK_ON = o;
}
// قوس بالإيد الأمامية، والوتر مشدود للإيد التانية
function amBow(c, P, a, pull, ready) {
  const s = P.s, h = P.hr, d = { x: Math.cos(a), y: Math.sin(a) }, n = { x: -d.y, y: d.x }, L = 40 * s, o = INK_ON; INK_ON = false;
  const t1 = { x: h.x + n.x * L - d.x * L * 0.25, y: h.y + n.y * L - d.y * L * 0.25 }, t2 = { x: h.x - n.x * L - d.x * L * 0.25, y: h.y - n.y * L - d.y * L * 0.25 };
  const sh = pull > 0.05 ? P.hl : { x: h.x - d.x * L * 0.25, y: h.y - d.y * L * 0.25 };
  c.save(); c.lineCap = 'round';
  c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = Math.max(1, 1.6 * s); c.beginPath(); c.moveTo(t1.x, t1.y); c.lineTo(sh.x, sh.y); c.lineTo(t2.x, t2.y); c.stroke();
  if (ready) { const tipx = h.x + d.x * 14 * s, tipy = h.y + d.y * 14 * s; c.strokeStyle = '#6b3f1d'; c.lineWidth = Math.max(1.5, 3.5 * s); c.beginPath(); c.moveTo(sh.x, sh.y); c.lineTo(tipx, tipy); c.stroke(); c.fillStyle = '#d9dde6'; c.beginPath(); c.moveTo(tipx + d.x * 8 * s, tipy + d.y * 8 * s); c.lineTo(tipx + n.x * 5 * s, tipy + n.y * 5 * s); c.lineTo(tipx - n.x * 5 * s, tipy - n.y * 5 * s); c.closePath(); c.fill(); c.fillStyle = '#ff4d6d'; c.beginPath(); c.moveTo(sh.x, sh.y); c.lineTo(sh.x - d.x * 7 * s + n.x * 5 * s, sh.y - d.y * 7 * s + n.y * 5 * s); c.lineTo(sh.x - d.x * 7 * s - n.x * 5 * s, sh.y - d.y * 7 * s - n.y * 5 * s); c.closePath(); c.fill(); }
  c.strokeStyle = '#1e1e28'; c.lineWidth = Math.max(2.5, 8 * s); c.beginPath(); c.moveTo(t1.x, t1.y); c.quadraticCurveTo(h.x + d.x * L * 0.55, h.y + d.y * L * 0.55, t2.x, t2.y); c.stroke();
  c.strokeStyle = '#a0612b'; c.lineWidth = Math.max(1.5, 5 * s); c.stroke();
  c.restore(); INK_ON = o;
}
// زلاجات جليد تحت الرجلين
function amSkates(c, P) {
  const s = P.s, o = INK_ON; INK_ON = false; c.save(); c.lineCap = 'round';
  for (const f of [P.fr, P.fl]) {
    const y = f.y + AM_SKY * s, x0 = f.x - 16 * s, x1 = f.x + 16 * s;
    c.strokeStyle = '#1e1e28'; c.lineWidth = Math.max(1.5, 3 * s); c.beginPath(); c.moveTo(f.x - 8 * s, y - 7 * s); c.lineTo(f.x - 8 * s, y); c.moveTo(f.x + 8 * s, y - 7 * s); c.lineTo(f.x + 8 * s, y); c.stroke();
    c.strokeStyle = '#1e1e28'; c.lineWidth = Math.max(3, 7 * s); c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.quadraticCurveTo(x1 + 6 * s, y, x1 + 7 * s, y - 6 * s); c.stroke();
    c.strokeStyle = '#dfe7f2'; c.lineWidth = Math.max(1.5, 3.5 * s); c.stroke();
  }
  c.restore(); INK_ON = o;
}
let AM_SKY = 8;
// مقود قدّام الإيدين
function amWheel(c, P, t) {
  const s = P.s, cx = (P.hl.x + P.hr.x) / 2 + P.fwd * 2 * s, cy = (P.hl.y + P.hr.y) / 2 - 4 * s, R = 21 * s, o = INK_ON; INK_ON = false;
  c.save(); c.translate(cx, cy); c.rotate(-P.fwd * 0.32 + Math.sin(t * 2.2) * 0.06); c.scale(0.5, 1);
  c.lineWidth = Math.max(2.5, 8 * s); c.strokeStyle = '#1e1e28'; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.stroke(); c.lineWidth = Math.max(1.5, 4.5 * s); c.strokeStyle = '#4a4f60'; c.stroke();
  c.lineWidth = Math.max(1.5, 4 * s); c.strokeStyle = '#2b2e38'; c.beginPath(); c.moveTo(-R, 0); c.lineTo(R, 0); c.moveTo(0, 0); c.lineTo(0, R); c.stroke();
  c.beginPath(); c.arc(0, 0, 6 * s, 0, TAU); c.fillStyle = '#ff4d6d'; c.fill();
  c.restore(); INK_ON = o;
}
function drawAMChar(c, x, y, r, color, av, o) {
  const now = performance.now() / 1000, seed = o.seed != null ? o.seed : (hashStr(color) % 97) / 9, t = now + seed, w = clamp(o.walk || 0, 0, 1);
  let an = 'idle', tt = (t * 1.0) % AM.anims.idle.d, pose = o.pose || null, hop = 0, lean = 0;
  const pk = pose && typeof pose === 'object' ? pose.k : pose, hd = o.part === 'head' || o.headOnly;
  if (hd) { if (o.stun) pose = 'dizzy'; }
  else if (o.dead) { an = 'die'; tt = Math.min(AM.anims.die.d, o.deadT != null ? o.deadT : 9); pose = null; }
  else if (o.stun) { an = 'hit'; tt = 0.25; pose = 'dizzy'; }
  else if (o.sad) { pose = 'sad'; }
  else if (o.happy) { pose = pk === 'hold' ? pose : 'cheer'; hop = Math.abs(Math.sin(t * 7)) * r * 0.35; }
  else if (w > 0.15 && !o.still && !AM_NORUN.has(pk)) { an = 'run'; tt = (t * (0.8 + w * 0.7)) % AM.anims.run.d; lean = -(w * 5); }
  if (o.mood === 'angry' && !pose) pose = 'push';
  const prt = o.part || (o.headOnly ? 'head' : null), sc = (r * (prt === 'head' ? 3.1 : 2.75)) / 150;
  const gy = prt === 'head' ? y + 122 * sc : y + r * 0.98, top = prt === 'head' ? y - 50 * sc : gy - r * 2.85 - hop;
  const bob = pk === 'float' ? Math.sin(t * 2.2) * r * 0.12 : pk === 'fly' ? Math.sin(t * 10) * r * 0.06 : 0;
  c.save(); if (o.alpha != null) c.globalAlpha = o.alpha;
  if (!o.noShadow && !prt) { c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(x, gy - 1, r * 0.9, r * 0.28, 0, 0, TAU); c.fill(); }
  if (!prt && o.ring !== false) { c.strokeStyle = color; c.lineWidth = Math.max(2.5, r * 0.14); c.beginPath(); c.ellipse(x, gy - 1, r * 1.0, r * 0.32, 0, 0, TAU); c.stroke(); }
  const sy = o.sy || 1; c.translate(x, gy - hop - (o.lift || 0) + bob); c.scale(1 / Math.sqrt(sy), sy);
  const dx = o.dir != null ? Math.cos(o.dir) : (o.lx || 0), flip = pk === 'aim' && pose.a != null ? Math.cos(pose.a) > 0 : o.face != null ? o.face > 0 : dx > 0.2;
  drawAM(c, av, 0, 0, sc, flip, an, tt, pose, t, color, prt, lean, o.behind || o.front ? { behind: o.behind, front: o.front } : null);
  c.restore();
  if (AM_PT) { const m = 1 / Math.sqrt(sy), oy = gy - hop - (o.lift || 0) + bob; for (const k of ['hl', 'hr', 'chest', 'back', 'head', 'pelvis', 'fl', 'fr']) { const p = AM_PT[k]; p.x = x + p.x * m; p.y = oy + p.y * sy; } }
  return { gy, top, pt: AM_PT };
}
function drawLLChar(c, x, y, r, color, av, o) {
  if (AM_IMG) return drawAMChar(c, x, y, r, color, av, o);
  if (RIG_IMG) return drawRigChar(c, x, y, r, color, av, o);
  if (typeof LL_IMG === 'undefined') return null;
  const i = petIndex(av), im = LL_IMG[i]; if (!im) return null;
  const M = LL_META[LL_NAMES[i]], F = LL_FRAME, now = performance.now() / 1000, seed = o.seed != null ? o.seed : (hashStr(color) % 97) / 9, t = now + seed, w = clamp(o.walk || 0, 0, 1);
  let an = 'idle', fps = 10, once = false;
  if (o.dead) { an = 'die2'; once = true; } else if (o.happy) { an = 'jump2'; fps = 13; } else if (w > 0.15 && !o.still) { an = 'run'; fps = 9 + w * 8; }
  const A = LL_ANIM[an], fi = A[0] + (once ? A[1] - 1 : Math.floor(t * fps) % A[1]);
  const vh = M.fy - M.top, sc = (r * (o.headOnly ? 2.1 : 2.45)) / vh, gy = o.headOnly ? y + r : y + r * 0.98, top = gy - vh * sc;
  c.save(); if (o.alpha != null) c.globalAlpha = o.alpha;
  if (!o.noShadow && !prt) { c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(x, gy - 1, r * 0.9, r * 0.28, 0, 0, TAU); c.fill(); }
  if (!prt && o.ring !== false) { c.strokeStyle = color; c.lineWidth = Math.max(2.5, r * 0.14); c.beginPath(); c.ellipse(x, gy - 1, r * 1.0, r * 0.32, 0, 0, TAU); c.stroke(); }
  c.translate(x, gy); const sy = o.sy || 1; c.scale(1 / Math.sqrt(sy), sy);
  const dx = o.dir != null ? Math.cos(o.dir) : (o.lx || 0);
  if (an === 'run') { const ph = t * fps * 1.047; c.rotate(clamp(o.lx || dx * w, -1, 1) * 0.14 * Math.min(1, w)); const sq = 1 + Math.sin(ph * 2) * 0.035 * Math.min(1, w); c.scale(1 / sq, sq); }
  if (dx < -0.2) c.scale(-1, 1);
  c.drawImage(im, (fi % F.cols) * F.w, Math.floor(fi / F.cols) * F.h, F.w, F.h, -M.fx * sc, -M.fy * sc, F.w * sc, F.h * sc);
  c.restore();
  return { gy, top };
}
// ---------- خرائط LayerLab: أرض + شجر وصخور حوالين الملعب ----------
function onLLProps() { for (const k in _layers) delete _layers[k]; }
function llRng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const LL_BIOME = {
  forest: { ground: '#618650', spot: '#6d9459', trees: ['Tree_Green_01', 'Tree_Green_02', 'Tree_Green_03', 'Tree_Green_04', 'Tree_Green_05', 'Tree_Green_06', 'Tree_Green_07', 'Tree_Green_08', 'Small_Tree_Green_01', 'Small_Tree_Green_02', 'Birch_Green_01', 'Birch_Green_02'], small: ['Bush_Yellow_Green_01', 'Bush_Yellow_Green_02', 'Bush_Yellow_Green_04', 'Bush_Yellow_Green_05', 'Stone_Gray1_01', 'Stone_Gray1_04', 'Stone_Gray1_05', 'Mushroom_Pink_02', 'Mushroom_Wihte_02', 'Ork'], deco: ['Forest_Grass', 'Forest_Grass', 'Forest_Flower_01', 'Forest_Flower_02'] },
  autumn: { ground: '#e3a04e', spot: '#eab062', trees: ['Tree_Orange_01', 'Tree_Orange_02', 'Tree_Orange_03', 'Tree_Orange_04', 'Tree_Yellow_01', 'Tree_Yellow_02', 'Small_Tree_Orange_01', 'Small_Tree_Yellow_01', 'Birch_Yellow_01', 'Birch_Yellow_02'], small: ['Bush_Yellow_02', 'Bush_Yellow_04', 'Stone_Brown_02', 'Stone_Brown_04', 'Mushroom_Yellow_02', 'Ork'], deco: ['Autumn_Flower_01', 'Autumn_Flower_02'] },
  desert: { ground: '#d4bd75', spot: '#dcc788', trees: ['Plam_Green_01', 'Plam_Green_02', 'Plam_Yellow_Green_01', 'Cactus_Green1_04', 'Cactus_Green1_03', 'Dead_Tree_Brown_01'], small: ['Cactus_Green1_01', 'Cactus_Green2_02', 'Stone_Yellow_01', 'Stone_Yellow_04', 'Stone_Red_02', 'Coconut_01'], deco: ['Desert_Dune'] },
  deep: { ground: '#3e623c', spot: '#476e44', trees: ['Tree_Green_09', 'Tree_Green_03', 'Tree_Green_05', 'Small_Tree_Green_03', 'Dead_Tree_Brown_02'], small: ['Stone_Dark_01', 'Stone_Dark_04', 'Stone_Gray2_01', 'Bush_Yellow_Green_03', 'Mushroom_Yellow_03'], deco: ['DeepForest_Grass', 'DeepForest_Flower_01', 'DeepForest_Flower_02'] },
};
function llProp(c, n, x, y, s = 0.3, flip) { const r = LL_PROPS[n]; if (!r || !LLP.img) return 0; const w = (r[2] / LL_PROP_SC) * s, h = (r[3] / LL_PROP_SC) * s; c.save(); c.translate(x, y); if (flip) c.scale(-1, 1); c.drawImage(LLP.img, r[0], r[1], r[2], r[3], -w / 2, -h + 2, w, h); c.restore(); return h; }
function llPropH(n, s) { const r = LL_PROPS[n]; return r ? (r[3] / LL_PROP_SC) * s : 0; }
// أرض بلون الإقليم مع خصل عشب وورود متفرقة
function llGround(b, bio, seed = 7, x = 0, y = 0, w = W, h = H) {
  const B = LL_BIOME[bio], R = llRng(seed), o = INK_ON; INK_ON = false;
  b.fillStyle = B.ground; b.fillRect(x, y, w, h);
  for (let i = 0; i < 14; i++) { b.fillStyle = B.spot; b.beginPath(); b.ellipse(x + R() * w, y + R() * h, 40 + R() * 90, 18 + R() * 30, 0, 0, TAU); b.fill(); }
  const n = Math.round((w * h) / 6500);
  for (let i = 0; i < n; i++) llProp(b, B.deco[(R() * B.deco.length) | 0], x + R() * w, y + R() * h, 0.32 + R() * 0.12, R() < 0.5);
  INK_ON = o;
}
// شجر وصخور حوالين منطقة اللعب (free(x,y) = جوّا الملعب)
function llBorder(b, bio, free, seed = 3, dens = 1) {
  const B = LL_BIOME[bio], R = llRng(seed), items = [];
  for (let gy = -10; gy < H + 70; gy += 46 / dens) for (let gx = -20; gx < W + 30; gx += 58 / dens) {
    const x = gx + (R() - 0.5) * 50, y = gy + (R() - 0.5) * 36; if (free(x, y) || free(x, y - 14) || free(x - 22, y) || free(x + 22, y)) continue;
    const tree = R() < 0.55, n = tree ? B.trees[(R() * B.trees.length) | 0] : B.small[(R() * B.small.length) | 0], s = tree ? 0.17 + R() * 0.06 : 0.28 + R() * 0.08, hh = llPropH(n, s);
    if (tree) { let bad = false; for (let k = 0.25; k <= 1; k += 0.25) if (free(x, y - hh * k) || free(x - hh * 0.25, y - hh * k * 0.8) || free(x + hh * 0.25, y - hh * k * 0.8)) bad = true; if (bad) { if (R() < 0.6) items.push([x, y, B.small[(R() * B.small.length) | 0], 0.3, R() < 0.5]); continue; } }
    if (R() < 0.82) items.push([x, y, n, s, R() < 0.5]);
  }
  items.sort((p, q) => p[1] - q[1]);
  for (const it of items) llProp(b, it[2], it[0], it[1], it[3], it[4]);
}
function drawPet(c, x, y, r, color, av, o) {
  let gy, top, now = performance.now() / 1000;
  const L = (USE_LL || RIG_IMG || AM_IMG) && drawLLChar(c, x, y, r, color, av, o); let sx = x;
  if (L) { gy = L.gy; top = L.top; av = Object.assign({}, normAv(av), { hat: 0 }); if (o.dead && L.pt && !o.headOnly && !o.part) { sx = L.pt.head.x; top = L.pt.head.y - r * 0.75; } } else {
  const i = petBase(av), name = PETS[i], P = typeof R3D !== 'undefined' && R3D.portraits[name]; if (!P) return false;
  const seed = o.seed != null ? o.seed : (hashStr(color) % 97) / 9, t = now + seed, w = clamp(o.walk || 0, 0, 1);
  const vh = P.feet[1] - P.top[1], sc = (r * (o.headOnly ? 2 : 2.3)) / vh, dw = P.cv.width * sc; gy = o.headOnly ? y + r : y + r * 0.98; top = gy - vh * sc;
  let hop = 0, sq = 1, rot = 0;
  if (o.happy) { hop = Math.abs(Math.sin(t * 7)) * r * 0.35; sq = 1 + Math.sin(t * 14) * 0.05; }
  else if (o.dead) rot = Math.sin(t * 9) * 0.12;
  else if (w > 0.18 && !o.still) { hop = Math.abs(Math.sin(t * 13)) * r * 0.16; rot = (o.lx || 0) * 0.12; }
  else sq = 1 + Math.sin(t * 2.6) * 0.025;
  c.save(); if (o.alpha != null) c.globalAlpha = o.alpha;
  if (!o.noShadow || o.ring !== false) { c.fillStyle = 'rgba(0,0,0,.26)'; c.beginPath(); c.ellipse(x, gy, r * 0.95 * (1 - hop / (r * 2)), r * 0.3, 0, 0, TAU); c.fill(); }
  if (!o.headOnly && o.ring !== false) { c.strokeStyle = color; c.lineWidth = Math.max(2, r * 0.13); c.beginPath(); c.ellipse(x, gy, r * 1.02, r * 0.34, 0, 0, TAU); c.stroke(); }
  c.translate(x, gy - hop); c.rotate(rot); const sy = (o.sy || 1) * sq; c.scale(1 / Math.sqrt(sy), sy);
  if ((o.lx || 0) < -0.3 || (o.dir != null && Math.cos(o.dir) < -0.3)) c.scale(-1, 1);
  c.drawImage(P.cv, -P.feet[0] * sc, -P.feet[1] * sc, dw, dw);
  c.restore();
  av = normAv(av); }
  if (av.hat && typeof HATS !== 'undefined') { const k = (r * 1.7) / 96; c.save(); c.translate(x, top + 58 * k); c.scale(k, k); drawHat(c, HATS[av.hat], color); c.restore(); }
  const md = o.mood || (o.dead ? 'dead' : null);
  if (md === 'dead') for (let j = 0; j < 3; j++) { const a = now * 4 + (j * TAU) / 3; starPath(c, sx + Math.cos(a) * r * 0.8, top + (sx !== x ? r * 0.45 : -4) + Math.sin(a) * r * 0.2, Math.max(4, r * 0.2), 0); c.fillStyle = '#ffd23f'; c.fill(); }
  else if (md === 'angry') emo(c, '💢', x + r * 0.8, top + 2, Math.max(12, r * 0.6));
  else if (md === 'scared') { const k = (now * 1.5) % 1; emo(c, '💦', x + r * 0.85, top + 6 + k * 6, Math.max(11, r * 0.55)); }
  else if (md === 'sad') emo(c, '💧', x - r * 0.5, top + r * 0.9 + ((now * 0.8) % 1) * 10, Math.max(9, r * 0.4));
  else if (md === 'happy' || o.happy) { c.fillStyle = 'rgba(255,255,255,.95)'; starPath(c, x + r * 0.9, top - 2, Math.max(4, r * 0.18), now * 3); c.fill(); starPath(c, x - r * 0.9, top + 6, Math.max(3, r * 0.14), -now * 3); c.fill(); }
  if (o.bot) emo(c, '🤖', x + r * 0.95, gy - r * 0.55, Math.max(9, r * 0.42));
  const ny = top - (av.hat ? r * 0.55 : 6) - 6;
  if (o.crown) crown(c, x, ny - (o.name ? 18 : 0), Math.max(7, r * 0.32));
  if (o.name) namePill(c, o.name, sx, ny - (o.dead ? 4 : 0), color, o.nameSize || 13);
  return true;
}
function drawChar(c, x, y, r, color, av, o) {
  if (typeof R3D !== 'undefined' && R3D.cap && R3D.capture(c, x, y, r, color, av, o)) return true;
  if (USE_PETS && drawPet(c, x, y, r, color, av, o)) return true;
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
  for (const sd of [-1, 1]) { const lp = sd < 0 ? ph : ph + Math.PI, lift = Math.max(0, Math.sin(lp)) * 8 * w + hop * 12, dx = Math.cos(lp) * 6 * w; c.fillStyle = P.foot; c.lineWidth = 5; c.strokeStyle = OUTLINE; c.beginPath(); c.ellipse(sd * 15 + dx, 50 - lift, 12, 8, 0, 0, TAU); c.stroke(); c.fill(); }
  c.translate(0, bob);
  for (const sd of [-1, 1]) {
    let rot = sd * -0.45 + Math.sin(ph + (sd > 0 ? 0 : Math.PI)) * 0.8 * w + Math.sin(t * 1.7 + sd) * 0.07;
    if (sd > 0 && wave) rot = lerp(rot, -2.5 + Math.sin(now * 16) * 0.35, wave);
    if (arms) rot = lerp(rot, sd * -2.4 + Math.sin(now * 12 + sd) * 0.2, arms);
    drawLimbs(c, P, color, sd, rot, 'arm');
  }
  c.drawImage(P.torso, -80, -112);
  c.save(); c.translate(0, 6); c.rotate((o.lx || 0) * 0.1 + Math.sin(t * 0.9) * 0.05 + shake * 0.35); c.translate((o.lx || 0) * 2.5, -6 + Math.sin(t * 2.2 + 1) * 1.2);
  const md = o.mood || (o.dead ? 'scared' : o.happy ? 'happy' : null), bk = ((t % 3.3) < 0.13 || o.dead) && md !== 'scared'; c.drawImage(bk ? P.blink : P.head, -80, -112); if (md) drawMood(c, md, P.eyes, now); c.restore();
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
  const o = document.createElement('canvas'); o.width = size; o.height = Math.round(size * 1.25); const q = o.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(cv, 0, 0, o.width, o.height);
  return o.toDataURL('image/png');
}

// الشخصية: حيوان اللاعب، أو كرة ملونة بعيون إذا ما في حيوان
const TEAM_RING = {}; // لون اللاعب -> لون فريقه (بنمط الفرق)
function teamRing(c, x, y, r, color, o) {
  const tc = TEAM_RING[color]; if (!tc || o.noTeam || o.dead || o.part || o.headOnly) return;
  c.save(); if (o.alpha != null) c.globalAlpha *= o.alpha;
  c.lineWidth = Math.max(2.5, r * 0.16); c.strokeStyle = tc; c.fillStyle = tc + '55';
  c.beginPath(); c.ellipse(x, y + r * 0.95, r * 1.05, r * 0.34, 0, 0, TAU); c.fill(); c.stroke(); c.restore();
}
function blob(c, x, y, r, color, o = {}) {
  teamRing(c, x, y, r, color, o);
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
let lastKO = null, flashA = 0;
function flyAway(x, y, r, color, e) {
  lastKO = { x, y, t: performance.now() };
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
    loadSounds();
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
// أصوات حقيقية من Kenney (إذا موجودة)، وإلا الأصوات المولّدة
const SND = {}; let _sndLoading = false;
function loadSounds() {
  if (_sndLoading || !AC || typeof SND_DATA === 'undefined') return; _sndLoading = true;
  for (const k in SND_DATA) { try { const b64 = SND_DATA[k].split(',')[1], bin = atob(b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); const p = AC.decodeAudioData(u.buffer, (buf) => { SND[k] = buf; }, () => {}); if (p && p.catch) p.catch(() => {}); } catch (e) {} }
}
const _sndLast = {};
function sfx(n) {
  try {
    if (AC && !_sndLoading) loadSounds();
    const buf = SND[n];
    if (buf && AC && master) { const now = AC.currentTime; if (_sndLast[n] && now - _sndLast[n] < 0.04) return; _sndLast[n] = now; const s = AC.createBufferSource(); s.buffer = buf; s.playbackRate.value = 0.94 + Math.random() * 0.12; const g = AC.createGain(); g.gain.value = n === 'win' ? 0.9 : 0.75; s.connect(g); g.connect(master); s.start(); return; }
    SFX[n] && SFX[n]();
  } catch (e) {}
}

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
// خلفية اللوبي: منظر غروب احترافي مرسوم بالكود (بيضل حاد بأي دقة)
function drawLobbyScene(b, W, H, o = {}) {
  let sd = o.seed || 55; const R = () => ((sd = (sd * 9301 + 49297) % 233280) / 233280);
  const lg = (y0, y1, st) => { const g = b.createLinearGradient(0, y0, 0, y1); st.forEach(([p, c]) => g.addColorStop(p, c)); return g; };
  // السما
  b.fillStyle = lg(0, H, [[0, '#1c1450'], [0.32, '#3b2a8c'], [0.56, '#8a4fb4'], [0.7, '#f08cae'], [0.8, '#ffc59a']]); b.fillRect(0, 0, W, H);
  // نجوم ناعمة
  for (let i = 0; i < 90; i++) { const x = R() * W, y = R() * H * 0.42, r = 0.4 + R() * 1.3; b.globalAlpha = (0.25 + R() * 0.6) * (1 - y / (H * 0.45)); b.fillStyle = '#fff'; b.beginPath(); b.arc(x, y, r * H / 720, 0, Math.PI * 2); b.fill(); }
  b.globalAlpha = 1;
  // الشمس والوهج
  const sx = W * 0.5, sy = H * 0.66;
  let g = b.createRadialGradient(sx, sy, 0, sx, sy, H * 0.75); g.addColorStop(0, 'rgba(255,236,190,.95)'); g.addColorStop(0.12, 'rgba(255,200,150,.55)'); g.addColorStop(0.4, 'rgba(255,140,170,.18)'); g.addColorStop(1, 'rgba(255,140,170,0)');
  b.fillStyle = g; b.fillRect(0, 0, W, H);
  b.fillStyle = '#fff4dc'; b.beginPath(); b.arc(sx, sy, H * 0.075, 0, Math.PI * 2); b.fill();
  // أشعة
  b.save(); b.translate(sx, sy); b.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 18; i++) { b.rotate(Math.PI * 2 / 18); b.fillStyle = 'rgba(255,220,190,.035)'; b.beginPath(); b.moveTo(0, 0); b.lineTo(-H * 0.07, -H * 1.6); b.lineTo(H * 0.07, -H * 1.6); b.fill(); }
  b.restore();
  // غيوم طويلة
  const cloud = (cx, cy, w, h, a) => { b.save(); b.globalAlpha = a; const cg = b.createLinearGradient(0, cy - h * 1.6, 0, cy + h * 0.5); cg.addColorStop(0, '#fff1f6'); cg.addColorStop(1, '#e98fbc');
    b.fillStyle = cg; b.beginPath(); const n = 6, bh = h * 0.42;
    for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, px = cx - w * 0.4 + u * w * 0.8, r = h * (0.4 + 0.7 * Math.sin(u * Math.PI) * (0.8 + 0.4 * R())), py = cy - r * 0.45; b.moveTo(px + r, py); b.arc(px, py, r, 0, Math.PI * 2); }
    b.moveTo(cx - w / 2 + bh, cy - bh); b.lineTo(cx + w / 2 - bh, cy - bh); b.arc(cx + w / 2 - bh, cy, bh, -Math.PI / 2, Math.PI / 2); b.lineTo(cx - w / 2 + bh, cy + bh); b.arc(cx - w / 2 + bh, cy, bh, Math.PI / 2, Math.PI * 1.5);
    b.fill(); b.restore(); };
  cloud(W * 0.16, H * 0.34, W * 0.2, H * 0.045, 0.55); cloud(W * 0.83, H * 0.27, W * 0.24, H * 0.05, 0.5); cloud(W * 0.62, H * 0.45, W * 0.14, H * 0.03, 0.45); cloud(W * 0.32, H * 0.5, W * 0.12, H * 0.026, 0.4);
  // جبال بعيدة (طبقات بضباب)
  const ridge = (base, amp, f, ph, col, top) => { b.fillStyle = col; b.beginPath(); b.moveTo(0, H);
    for (let x = 0; x <= W; x += W / 160) { const u = x / W; const y = base - amp * (0.55 * Math.sin(u * f + ph) + 0.3 * Math.sin(u * f * 2.3 + ph * 1.7) + 0.15 * Math.sin(u * f * 5.1 + ph * 0.3)); b.lineTo(x, y); }
    b.lineTo(W, H); b.closePath(); b.fill(); if (top) { b.save(); b.clip(); b.fillStyle = top; b.fillRect(0, 0, W, H); b.restore(); } };
  ridge(H * 0.6, H * 0.11, 7, 0.8, lg(H * 0.4, H * 0.75, [[0, '#b763a8'], [1, '#e48aa8']]));
  ridge(H * 0.66, H * 0.09, 9, 2.1, lg(H * 0.5, H * 0.8, [[0, '#8a4a9e'], [1, '#c36d9e']]));
  // تلال قريبة مع شجر
  const hill = (base, amp, f, ph, c0, c1, trees, tc) => {
    const yAt = (x) => base - amp * (0.6 * Math.sin(x / W * f + ph) + 0.4 * Math.sin(x / W * f * 1.9 + ph * 2));
    for (let i = 0; i < trees; i++) { const x = R() * W, y = yAt(x) + 4, s = H * (0.028 + R() * 0.03); b.fillStyle = tc; b.fillRect(x - s * 0.09, y - s * 1.2, s * 0.18, s * 1.3);
      const blobs = [[0, -1.55, 0.62], [-0.42, -1.15, 0.5], [0.42, -1.15, 0.5]]; b.beginPath(); for (const [dx, dy, rr] of blobs) { b.moveTo(x + dx * s + rr * s, y + dy * s); b.arc(x + dx * s, y + dy * s, rr * s, 0, Math.PI * 2); } b.fill();
      b.save(); b.clip(); b.fillStyle = 'rgba(255,170,190,.16)'; b.beginPath(); for (const [dx, dy, rr] of blobs) { b.moveTo(x + dx * s + rr * s + s * 0.18, y + dy * s - s * 0.12); b.arc(x + dx * s + s * 0.18, y + dy * s - s * 0.12, rr * s, 0, Math.PI * 2); } b.fill(); b.restore(); }
    b.fillStyle = lg(base - amp, base + H * 0.25, [[0, c0], [1, c1]]); b.beginPath(); b.moveTo(0, H); for (let x = 0; x <= W; x += W / 160) b.lineTo(x, yAt(x)); b.lineTo(W, H); b.closePath(); b.fill();
    b.strokeStyle = 'rgba(255,200,170,.35)'; b.lineWidth = H * 0.004; b.beginPath(); for (let x = 0; x <= W; x += W / 160) b[x ? 'lineTo' : 'moveTo'](x, yAt(x) + H * 0.003); b.stroke(); };
  hill(H * 0.73, H * 0.05, 5, 1.2, '#5e3487', '#3d2266', 26, '#4e2a78');
  hill(H * 0.82, H * 0.045, 4, 3.3, '#3f2470', '#26154c', 14, '#311a5c');
  // أرضية قريبة
  b.fillStyle = lg(H * 0.86, H, [[0, '#24144a'], [1, '#140a2e']]); b.beginPath(); b.moveTo(0, H); b.lineTo(0, H * 0.9); b.quadraticCurveTo(W * 0.5, H * 0.84, W, H * 0.9); b.lineTo(W, H); b.fill();
  // حبال أضواء
  if (o.lights !== false) {
    const bulbs = ['#ffd75e', '#ff7aa8', '#7fe0ff', '#9dff8a', '#ffb05e'];
    const rope = (x0, y0, x1, y1, sag, n, k) => {
      const P = (t) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + sag * 4 * t * (1 - t)];
      b.strokeStyle = 'rgba(20,10,40,.8)'; b.lineWidth = Math.max(1, H * 0.0025); b.beginPath(); for (let i = 0; i <= 40; i++) { const p = P(i / 40); b[i ? 'lineTo' : 'moveTo'](p[0], p[1]); } b.stroke();
      for (let i = 1; i < n; i++) { const p = P(i / n), c = bulbs[(i + k) % bulbs.length], r = H * 0.009;
        const gg = b.createRadialGradient(p[0], p[1] + r, 0, p[0], p[1] + r, r * 5); gg.addColorStop(0, c + 'aa'); gg.addColorStop(1, c + '00'); b.fillStyle = gg; b.fillRect(p[0] - r * 5, p[1] - r * 4, r * 10, r * 10);
        b.fillStyle = '#2a1d3d'; b.fillRect(p[0] - r * 0.45, p[1] - r * 0.2, r * 0.9, r * 0.7);
        b.fillStyle = c; b.beginPath(); b.ellipse(p[0], p[1] + r * 1.1, r * 0.75, r, 0, 0, Math.PI * 2); b.fill();
        b.fillStyle = 'rgba(255,255,255,.8)'; b.beginPath(); b.arc(p[0] - r * 0.25, p[1] + r * 0.8, r * 0.25, 0, Math.PI * 2); b.fill(); } };
    rope(-W * 0.02, H * 0.07, W * 0.5, H * 0.03, H * 0.1, 11, 0); rope(W * 0.5, H * 0.03, W * 1.02, H * 0.08, H * 0.11, 11, 2);
  }
  // فقاعات ضو (بوكيه)
  b.save(); b.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 26; i++) { const x = R() * W, y = H * (0.15 + R() * 0.75), r = H * (0.006 + R() * 0.02), gg = b.createRadialGradient(x, y, 0, x, y, r); gg.addColorStop(0, 'rgba(255,220,240,.22)'); gg.addColorStop(1, 'rgba(255,220,240,0)'); b.fillStyle = gg; b.beginPath(); b.arc(x, y, r, 0, Math.PI * 2); b.fill(); }
  b.restore();
  // تعتيم الأطراف
  g = b.createRadialGradient(W / 2, H * 0.55, H * 0.35, W / 2, H * 0.55, Math.max(W, H) * 0.8); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(8,2,30,.55)'); b.fillStyle = g; b.fillRect(0, 0, W, H);
}
// منصة دائرية فخمة تحت الشخصية الكبيرة (اللوبي و«ابني شخصيتك»)
function heroPodium(c, x, y, w, col) {
  const h = w * 0.28, d = w * 0.13; c.save();
  let g = c.createRadialGradient(x, y + d, 0, x, y + d, w * 1.25); g.addColorStop(0, 'rgba(0,0,0,.45)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(x, y + d * 1.2, w * 1.25, h * 1.3, 0, 0, TAU); c.fill();
  g = c.createLinearGradient(x - w, 0, x + w, 0); g.addColorStop(0, '#2a1c55'); g.addColorStop(0.45, '#5b4a9c'); g.addColorStop(1, '#22164a');
  c.fillStyle = g; c.beginPath(); c.ellipse(x, y + d, w, h, 0, 0, Math.PI); c.lineTo(x - w, y); c.ellipse(x, y, w, h, 0, Math.PI, 0, true); c.closePath(); c.fill();
  c.fillStyle = col; c.globalAlpha = 0.9; c.beginPath(); c.ellipse(x, y + d * 0.55, w, h, 0, 0, Math.PI); c.lineTo(x - w, y + d * 0.35); c.ellipse(x, y + d * 0.35, w, h, 0, Math.PI, 0, true); c.closePath(); c.fill(); c.globalAlpha = 1;
  g = c.createLinearGradient(0, y - h, 0, y + h); g.addColorStop(0, '#8f7fd6'); g.addColorStop(1, '#4a3a8a'); c.fillStyle = g; c.beginPath(); c.ellipse(x, y, w, h, 0, 0, TAU); c.fill();
  g = c.createRadialGradient(x, y, 0, x, y, w); g.addColorStop(0, col + 'aa'); g.addColorStop(0.7, col + '22'); g.addColorStop(1, col + '00'); c.fillStyle = g; c.beginPath(); c.ellipse(x, y, w * 0.92, h * 0.88, 0, 0, TAU); c.fill();
  c.lineWidth = Math.max(2, w * 0.035); c.strokeStyle = col; c.beginPath(); c.ellipse(x, y, w * 0.8, h * 0.76, 0, 0, TAU); c.stroke();
  c.lineWidth = Math.max(1, w * 0.015); c.strokeStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(x, y, w, h, 0, Math.PI * 1.05, Math.PI * 1.95); c.stroke();
  c.restore();
}
// يرسم الشخصية الكبيرة حيّة (تنفّس خفيف من حركة idle) على كانفاس بدقة الشاشة
function amHero(cv, getAv, getCol, o = {}) {
  amLoadHD(); const dpr = AM_DPR, W = cv.clientWidth || parseFloat(cv.style.width), H = cv.clientHeight || parseFloat(cv.style.height);
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); const c = cv.getContext('2d'); c.imageSmoothingQuality = 'high';
  const t0 = performance.now(); let raf = 0;
  const draw = () => {
    if (!document.body.contains(cv)) { cancelAnimationFrame(raf); return; }
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
    const col = getCol(), fy = H * 0.86, s = H * 0.74 / 190;
    heroPodium(c, W / 2, fy, Math.min(W * 0.42, H * 0.34), col);
    const A = AM.anims.idle, t = ((performance.now() - t0) / 1000) % (A.d || 1);
    if (AM_IMG) drawAM(c, normAv(getAv()), W / 2, fy, s, !!o.flip, 'idle', t, null, 0, col);
    raf = requestAnimationFrame(draw);
  };
  draw(); return () => cancelAnimationFrame(raf);
}
// صورة قطعة لحالها (للمحرّر): القطعة بالنص على خلفية فاضية، وقطع الوجه على راس سادة
const _amIt = {};
const AM_FACE_CATS = { eyes: 1, brow: 1, mouth: 1, beard: 1, hair: 1 };
function amItem(cat, v, color, skinI, hairI, size = 96) {
  const T = AM_HD ? AM_DPR : 1, k = [cat, v, color, skinI, hairI, size, T].join('|'); if (_amIt[k]) return _amIt[k]; if (!AM_IMG) return '';
  const e = v ? AM.cat[cat][v - 1] : null; let rows = e ? (cat === 'hair' ? e.n : e) : []; const face = AM_FACE_CATS[cat];
  const headRow = AM.cat.base.find((r) => AM.slots[r[0]] === 'head');
  if (face) rows = [headRow].concat(rows);
  if (!rows.length) return '';
  amPose('idle', 0.2, null, 0, 0, false);
  const skin = AM_SKIN[skinI] || AM_SKIN[1], hair = AM_HAIR[hairI] || AM_HAIR[0];
  const mat = (r) => { const W = AM_W[r[2]], ma = r[3], mb = r[4], mc = r[5], md = r[6], me = r[7], mf = r[8];
    return [W[0] * ma + W[2] * mb, W[1] * ma + W[3] * mb, W[0] * mc + W[2] * md, W[1] * mc + W[3] * md, W[0] * me + W[2] * mf + W[4], W[1] * me + W[3] * mf + W[5]]; };
  const bb = (r, M) => { const rg = AM.reg[r[1]]; let a = 1e9, b = 1e9, cc = -1e9, d = -1e9;
    for (const [u, w] of [[0, 0], [rg[2], 0], [0, rg[3]], [rg[2], rg[3]]]) { const X = M[0] * u + M[2] * w + M[4], Y = M[1] * u + M[3] * w + M[5]; a = Math.min(a, X); cc = Math.max(cc, X); b = Math.min(b, Y); d = Math.max(d, Y); } return [a, b, cc, d]; };
  const Ms = rows.map(mat);
  if (cat === 'gloves' || cat === 'boots') { // الجوز جنب بعض وقريبين
    const B = rows.map((r, i) => bb(r, Ms[i])), my = B.reduce((m, q) => m + (q[1] + q[3]) / 2, 0) / B.length; let x = 0; const gap = 6;
    B.slice().map((q, i) => [q, i]).sort((p, q) => p[0][0] - q[0][0]).forEach(([q, i]) => { Ms[i] = Ms[i].slice(); Ms[i][4] += x - q[0]; Ms[i][5] += my - (q[1] + q[3]) / 2; x += q[2] - q[0] + gap; }); }
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  rows.forEach((r, i) => { const q = bb(r, Ms[i]); x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[2]); y1 = Math.max(y1, q[3]); });
  const pad = face ? 0.1 : 0.14, s = Math.min(size * (1 - 2 * pad) / (x1 - x0), size * (1 - 2 * pad) / (y1 - y0), face ? 9 : 5);
  const cv = document.createElement('canvas'); cv.width = cv.height = Math.round(size * T); const c = cv.getContext('2d'); c.scale(T, T); c.imageSmoothingQuality = 'high';
  c.translate(size / 2 - (x0 + x1) / 2 * s, size / 2 + (y0 + y1) / 2 * s); c.scale(s, -s);
  rows.forEach((r, i) => { const M = Ms[i], rg = AM.reg[r[1]], kd = r[9]; c.save(); c.transform(M[0], M[1], M[2], M[3], M[4], M[5]);
    if (kd === 1) c.drawImage(amRegion(r[1], 1, skin), 0, 0, rg[2], rg[3]); else if (kd === 2) c.drawImage(amRegion(r[1], 2, hair), 0, 0, rg[2], rg[3]);
    else if (kd === 3 && color && AM.tint[r[1]]) c.drawImage(amRegion(r[1], 3, color), 0, 0, rg[2], rg[3]);
    else if (AM_HD) c.drawImage(AM_HD, rg[0] * 2, rg[1] * 2, rg[2] * 2, rg[3] * 2, 0, 0, rg[2], rg[3]); else c.drawImage(AM_IMG, rg[0], rg[1], rg[2], rg[3], 0, 0, rg[2], rg[3]);
    c.restore(); });
  return (_amIt[k] = cv.toDataURL('image/png'));
}
