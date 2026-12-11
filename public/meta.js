// لمّة - قائمة الألعاب وصورها العريضة (مشتركة بين الشاشة والجوال)
'use strict';
const GAME_META = [
  { id: 'sumo', title: TR('حلبة الدفع'), emoji: '🥊', c1: '#7b3fe4', c2: '#ff4d6d', tag: TR('أكشن') },
  { id: 'meteor', title: TR('مطر النيازك'), emoji: '☄️', c1: '#1b1446', c2: '#ff8c42', tag: TR('نجاة') },
  { id: 'stars', title: TR('صيد النجوم'), emoji: '⭐', c1: '#0f5c63', c2: '#f5b700', tag: TR('أكشن') },
  { id: 'race', title: TR('سباق الأصابع'), emoji: '🏁', c1: '#147a4a', c2: '#3ee08f', tag: TR('سرعة') },
  { id: 'react', title: TR('لا تستعجل!'), emoji: '⚡', c1: '#0e6f72', c2: '#2de2e6', tag: TR('رد فعل') },
  { id: 'math', title: TR('حسبة سريعة'), emoji: '🧮', c1: '#1e4fa8', c2: '#4dabff', tag: TR('ذكاء') },
  { id: 'draw', title: TR('ارسم وخمّن'), emoji: '🎨', c1: '#c2185b', c2: '#ffd23f', tag: TR('رسم') },
  { id: 'simon', title: TR('ذاكرة الألوان'), emoji: '🧠', c1: '#4a1d96', c2: '#2fc97f', tag: TR('ذاكرة') },
  { id: 'count', title: TR('عدّ بسرعة'), emoji: '🍎', c1: '#9a3412', c2: '#fb923c', tag: TR('تركيز') },
  { id: 'odd', title: TR('وين المختلف؟'), emoji: '🔍', c1: '#334155', c2: '#a3e635', tag: TR('تركيز') },
  { id: 'soccer', title: TR('كرة القدم'), emoji: '⚽', c1: '#14532d', c2: '#4ade80', tag: TR('فرق') },
  { id: 'hide', title: TR('الغميضة'), emoji: '🙈', c1: '#14532d', c2: '#86efac', tag: TR('نجاة') },
  { id: 'rope', title: TR('مربوطين بحبل'), emoji: '🪢', c1: '#1e3a8a', c2: '#fbbf24', tag: TR('تعاون') },
  { id: 'park', title: TR('صفّ السيارة'), emoji: '🅿️', c1: '#334155', c2: '#38bdf8', tag: TR('رد فعل') },
  { id: 'highway', title: TR('دفش عالطريق'), emoji: '🏎️', c1: '#991b1b', c2: '#f97316', tag: TR('سباق') },
  { id: 'arrows', title: TR('معركة الأسهم'), emoji: '🏹', c1: '#713f12', c2: '#fde047', tag: TR('أكشن') },
  { id: 'paint', title: TR('لوّن الأرض'), emoji: '🎨', c1: '#7e22ce', c2: '#f472b6', tag: TR('سرعة') },
  { id: 'answers', title: TR('أهضم جواب'), emoji: '😂', c1: '#6d28d9', c2: '#fbbf24', tag: TR('ضحك') },
  { id: 'trivia', title: TR('مين بيعرف أكتر؟'), emoji: '🧠', c1: '#1d4ed8', c2: '#38bdf8', tag: TR('ذكاء') },
  { id: 'treasure', title: TR('كنز الشط'), emoji: '🏴‍☠️', c1: '#b45309', c2: '#fcd34d', tag: TR('نجاة') },
  { id: 'cops', title: TR('شرطة وحرامية'), emoji: '🚓', c1: '#1e3a8a', c2: '#ef4444', tag: TR('تعاون') },
  { id: 'bumper', title: TR('سيارات التصادم'), emoji: '🚗', c1: '#7c2d12', c2: '#facc15', tag: TR('أكشن') },
  { id: 'golf', title: TR('أنا طابة جولف'), emoji: '⛳', c1: '#166534', c2: '#86efac', tag: TR('دقّة') },
  { id: 'koth', title: TR('ملك التلة'), emoji: '👑', c1: '#713f12', c2: '#fde047', tag: TR('أكشن') },
  { id: 'potato', title: TR('القنبلة الساخنة'), emoji: '💣', c1: '#450a0a', c2: '#f97316', tag: TR('نجاة') },
  { id: 'floor', title: TR('الأرض اللي بتختفي'), emoji: '🧊', c1: '#1e3a8a', c2: '#38bdf8', tag: TR('نجاة') },
  { id: 'balloons', title: TR('فقّع البالونات'), emoji: '🎈', c1: '#831843', c2: '#f9a8d4', tag: TR('أكشن') },
  { id: 'snake', title: TR('الأفاعي'), emoji: '🐍', c1: '#052e16', c2: '#84cc16', tag: TR('نجاة') },
  { id: 'monster', title: TR('اهرب من الوحش'), emoji: '👹', c1: '#3b0764', c2: '#ef4444', tag: TR('نجاة') },
  { id: 'skate', title: TR('سباق الجليد'), emoji: '⛸️', c1: '#1e40af', c2: '#e0f2fe', tag: TR('سباق') },
  { id: 'basket', title: TR('لمّ الفواكه'), emoji: '🧺', c1: '#166534', c2: '#fbbf24', tag: TR('أكشن') },
  { id: 'stop10', title: TR('وقّف على 10'), emoji: '⏱️', c1: '#1f2937', c2: '#f59e0b', tag: TR('توقيت') },
  { id: 'gauge', title: TR('وقّف المؤشر'), emoji: '🎚️', c1: '#312e81', c2: '#a78bfa', tag: TR('توقيت') },
  { id: 'colortap', title: TR('اضغط اللون'), emoji: '🌈', c1: '#0f172a', c2: '#f43f5e', tag: TR('رد فعل') },
  { id: 'tug', title: TR('شدّ الحبل'), emoji: '🪢', c1: '#78350f', c2: '#fcd34d', tag: TR('فرق') },
  { id: 'memory', title: TR('كروت الذاكرة'), emoji: '🃏', c1: '#4c1d95', c2: '#f0abfc', tag: TR('ذاكرة') },
  { id: 'missing', title: TR('مين اختفى؟'), emoji: '👀', c1: '#134e4a', c2: '#5eead4', tag: TR('ذاكرة') },
  { id: 'shells', title: TR('لعبة الكاسات'), emoji: '🥤', c1: '#7c2d12', c2: '#fb7185', tag: TR('تركيز') },
  { id: 'maze', title: TR('المتاهة'), emoji: '🌀', c1: '#164e63', c2: '#a855f7', tag: TR('سباق') },
  { id: 'puzzle', title: TR('ركّب الصورة'), emoji: '🧩', c1: '#701a75', c2: '#22d3ee', tag: TR('ذكاء') },
  { id: 'artist', title: TR('مين أحسن رسّام؟'), emoji: '🖌️', c1: '#be185d', c2: '#fde68a', tag: TR('رسم') },
  { id: 'chairs', title: TR('الكراسي الموسيقية'), emoji: '🪑', c1: '#581c87', c2: '#fb923c', tag: TR('أكشن') },
  { id: 'cake', title: TR('تحدّي الفريق'), emoji: '🎂', c1: '#9d174d', c2: '#fbcfe8', tag: TR('تعاون') },
  { id: 'balance', title: TR('الخشبة المتوازنة'), emoji: '🪵', c1: '#7c2d12', c2: '#fb923c', tag: TR('توازن') },
  { id: 'stack', title: TR('برج المكعبات'), emoji: '🧱', c1: '#1e3a8a', c2: '#60a5fa', tag: TR('دقّة') },
  { id: 'bombs', title: TR('حرب القنابل'), emoji: '🧨', c1: '#14532d', c2: '#f97316', tag: TR('أكشن') },
  { id: 'noodle', title: TR('النودلز اللزقة'), emoji: '🍜', c1: '#9a3412', c2: '#fcd34d', tag: TR('فرق') },
  { id: 'pump', title: TR('البالون المنفوخ'), emoji: '🎈', c1: '#1d4ed8', c2: '#f472b6', tag: TR('توقيت') },
  { id: 'chicken', title: TR('الدجاجة المجنونة'), emoji: '🐔', c1: '#3f6212', c2: '#facc15', tag: TR('سرعة') },
  { id: 'dino', title: TR('الديناصور الدايخ'), emoji: '🦖', c1: '#c2410c', c2: '#86efac', tag: TR('سباق') },
  { id: 'bowling', title: TR('البولينغ البشري'), emoji: '🎳', c1: '#312e81', c2: '#f59e0b', tag: TR('أكشن') },
  { id: 'frogs', title: TR('الضفادع'), emoji: '🐸', c1: '#155e75', c2: '#4ade80', tag: TR('نجاة') },
  { id: 'spin', title: TR('الدويرة'), emoji: '🎯', c1: '#2b1d5c', c2: '#ffd23f', tag: TR('توقيت') },
  { id: 'dodge', title: TR('اهرب من الطابة'), emoji: '⚽', c1: '#7b5a3a', c2: '#ffb020', tag: TR('نجاة') },
  { id: 'tanks', title: TR('حرب الدبابات'), emoji: '🪖', c1: '#3f5a2a', c2: '#a3e635', tag: TR('أكشن') },
  { id: 'knot', title: TR('العقدة'), emoji: '🪢', c1: '#2f6b1f', c2: '#fbbf24', tag: TR('ضحك') },
  { id: 'redlight', title: TR('ضو أحمر ضو أخضر'), emoji: '🚦', c1: '#7a5a20', c2: '#3ee08f', tag: TR('رد فعل') },
  { id: 'bridge', title: TR('الجسر الزجاجي'), emoji: '🌉', c1: '#25124a', c2: '#bfe9ff', tag: TR('مغامرة') },
  { id: 'lumber', title: TR('الحطّاب'), emoji: '🪓', c1: '#5d9a3e', c2: '#8b5a2b', tag: TR('سرعة') },
  { id: 'lava', title: TR('الحمم الطالعة'), emoji: '🌋', c1: '#5a1a12', c2: '#ff7a1a', tag: TR('نجاة') },
  { id: 'snowball', title: TR('حرب التلج'), emoji: '❄️', c1: '#5b7fb8', c2: '#ffffff', tag: TR('أكشن') },
  { id: 'chute', title: TR('هبوط المظلات'), emoji: '🪂', c1: '#2b7bd0', c2: '#ffd23f', tag: TR('دقّة') },
  { id: 'laser', title: TR('الليزر الدوّار'), emoji: '🔴', c1: '#120b2a', c2: '#ff3b5c', tag: TR('نجاة') },
];

const _thumbCache = {};
function hashStr(s) { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }
// صورة عريضة للعبة، بتنرسم مرة وحدة وبتنحفظ (بعد ما تتحمّل صور الحيوانات)
function gameThumb(meta, w = 320, h = 180, opt = {}) {
  const key = meta.id + w + 'x' + h + (opt.noTitle ? 'n' : ''); if (_thumbCache[key]) return _thumbCache[key];
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d'); c.scale(w / 400, h / 225); w = 400; h = 225;
  const im = typeof THUMB_IMG !== 'undefined' && THUMB_IMG[meta.id], ok = im && im.complete && im.naturalWidth;
  // نص ونص: لون اللعبة يسار، واللقطة الحقيقية يمين بقصّة مايلة
  const bg = c.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, shade(meta.c1, 0.12)); bg.addColorStop(1, shade(meta.c1, -0.18)); c.fillStyle = bg; c.fillRect(0, 0, w, h);
  c.save(); c.globalAlpha = 0.08; c.fillStyle = '#fff'; for (let k = 0; k < 6; k++) { c.beginPath(); c.arc(30 + k * 37, 40 + (k % 3) * 70, 10 + (k % 3) * 8, 0, TAU); c.fill(); } c.restore();
  const x0 = w * 0.36, x1 = w * 0.24;
  c.save(); c.beginPath(); c.moveTo(x0, 0); c.lineTo(w, 0); c.lineTo(w, h); c.lineTo(x1, h); c.closePath(); c.clip();
  if (ok) { const sw = w - x1, s = Math.max(sw / im.naturalWidth, h / im.naturalHeight) * 1.05, dw = im.naturalWidth * s, dh = im.naturalHeight * s; c.drawImage(im, x1 + (sw - dw) / 2, (h - dh) / 2, dw, dh); }
  else { c.fillStyle = meta.c2; c.fillRect(0, 0, w, h); }
  const sh = c.createLinearGradient(x1, 0, x1 + 60, 0); sh.addColorStop(0, 'rgba(0,0,0,.35)'); sh.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = sh; c.fillRect(0, 0, w, h);
  c.restore();
  c.strokeStyle = meta.c2; c.lineWidth = 9; c.beginPath(); c.moveTo(x0 + 2, -5); c.lineTo(x1 + 2, h + 5); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x0 + 8, -5); c.lineTo(x1 + 8, h + 5); c.stroke();
  const cx = w * 0.155;
  if (opt.noTitle) { c.save(); c.translate(cx, h * 0.5); emo(c, meta.emoji, 0, 0, 96); c.restore(); }
  else {
    c.save(); c.translate(cx, h * 0.33); emo(c, meta.emoji, 0, 0, 78); c.restore();
    const ttl = String(meta.title), words = ttl.split(' '), one = ttl.length <= 10, half = one ? words.length : Math.ceil(words.length / 2), l1 = words.slice(0, half).join(' '), l2 = words.slice(half).join(' ');
    const T = (s, y, col) => { let sz = 27; c.font = sz + 'px ' + FONT; while (c.measureText(s).width > w * 0.3 && sz > 14) { sz--; c.font = sz + 'px ' + FONT; } c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = sz * 0.32; c.strokeStyle = '#120c33'; c.strokeText(s, cx, y + 2); c.strokeText(s, cx, y); c.fillStyle = col; c.fillText(s, cx, y); };
    if (l2) { T(l1, h * 0.66, '#fff'); T(l2, h * 0.66 + 32, '#ffd23f'); } else T(l1, h * 0.7, '#fff');
  }
  if (ok) _thumbCache[key] = cv;
  return cv;
}
