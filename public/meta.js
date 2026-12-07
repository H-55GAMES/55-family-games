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
  { id: 'bumper', title: TR('سيارات التصادم'), emoji: '🚗', c1: '#7c2d12', c2: '#facc15', tag: TR('أكشن') },
  { id: 'golf', title: TR('أنا طابة جولف'), emoji: '⛳', c1: '#166534', c2: '#86efac', tag: TR('دقّة') },
  { id: 'koth', title: TR('ملك التلة'), emoji: '👑', c1: '#713f12', c2: '#fde047', tag: TR('أكشن') },
  { id: 'potato', title: TR('القنبلة الساخنة'), emoji: '💣', c1: '#450a0a', c2: '#f97316', tag: TR('نجاة') },
  { id: 'floor', title: TR('الأرض اللي بتختفي'), emoji: '🟦', c1: '#1e3a8a', c2: '#38bdf8', tag: TR('نجاة') },
  { id: 'balloons', title: TR('فقّع البالونات'), emoji: '🎈', c1: '#831843', c2: '#f9a8d4', tag: TR('أكشن') },
  { id: 'snake', title: TR('الأفاعي'), emoji: '🐍', c1: '#052e16', c2: '#84cc16', tag: TR('نجاة') },
  { id: 'monster', title: TR('اهرب من الوحش'), emoji: '👹', c1: '#3b0764', c2: '#ef4444', tag: TR('نجاة') },
  { id: 'skate', title: TR('سباق الجليد'), emoji: '⛸️', c1: '#1e40af', c2: '#e0f2fe', tag: TR('سباق') },
  { id: 'basket', title: TR('لمّ الفواكه'), emoji: '🧺', c1: '#166534', c2: '#fbbf24', tag: TR('أكشن') },
  { id: 'stop10', title: TR('وقّف على 10'), emoji: '⏱️', c1: '#1f2937', c2: '#f59e0b', tag: TR('توقيت') },
  { id: 'darts', title: TR('رمي السهام'), emoji: '🎯', c1: '#7f1d1d', c2: '#fca5a5', tag: TR('توقيت') },
  { id: 'gauge', title: TR('وقّف المؤشر'), emoji: '🎚️', c1: '#312e81', c2: '#a78bfa', tag: TR('توقيت') },
  { id: 'hurdles', title: TR('قفز الحواجز'), emoji: '🏃', c1: '#9a3412', c2: '#fdba74', tag: TR('سباق') },
  { id: 'colortap', title: TR('اضغط اللون'), emoji: '🟥', c1: '#0f172a', c2: '#f43f5e', tag: TR('رد فعل') },
  { id: 'tug', title: TR('شدّ الحبل'), emoji: '🪢', c1: '#78350f', c2: '#fcd34d', tag: TR('فرق') },
  { id: 'memory', title: TR('كروت الذاكرة'), emoji: '🃏', c1: '#4c1d95', c2: '#f0abfc', tag: TR('ذاكرة') },
  { id: 'missing', title: TR('مين اختفى؟'), emoji: '👀', c1: '#134e4a', c2: '#5eead4', tag: TR('ذاكرة') },
  { id: 'shells', title: TR('لعبة الكاسات'), emoji: '🥤', c1: '#7c2d12', c2: '#fb7185', tag: TR('تركيز') },
  { id: 'pattern', title: TR('كمّل النمط'), emoji: '🔁', c1: '#1e3a8a', c2: '#facc15', tag: TR('ذكاء') },
  { id: 'sizes', title: TR('الأكبر والأصغر'), emoji: '🐘', c1: '#365314', c2: '#bef264', tag: TR('تركيز') },
  { id: 'maze', title: TR('المتاهة'), emoji: '🌀', c1: '#164e63', c2: '#a855f7', tag: TR('سباق') },
  { id: 'puzzle', title: TR('ركّب الصورة'), emoji: '🧩', c1: '#701a75', c2: '#22d3ee', tag: TR('ذكاء') },
  { id: 'artist', title: TR('مين أحسن رسّام؟'), emoji: '🖌️', c1: '#be185d', c2: '#fde68a', tag: TR('رسم') },
  { id: 'chairs', title: TR('الكراسي الموسيقية'), emoji: '🪑', c1: '#581c87', c2: '#fb923c', tag: TR('أكشن') },
  { id: 'cake', title: TR('تحدّي الفريق'), emoji: '🎂', c1: '#9d174d', c2: '#fbcfe8', tag: TR('تعاون') },
  { id: 'balance', title: TR('الخشبة المتوازنة'), emoji: '🪵', c1: '#7c2d12', c2: '#fb923c', tag: TR('توازن') },
  { id: 'stack', title: TR('برج المكعبات'), emoji: '🧱', c1: '#1e3a8a', c2: '#60a5fa', tag: TR('دقّة') },
  { id: 'bombs', title: TR('حرب القنابل'), emoji: '🧨', c1: '#14532d', c2: '#f97316', tag: TR('أكشن') },
  { id: 'noodle', title: TR('النودلز اللزقة'), emoji: '🍜', c1: '#9a3412', c2: '#fcd34d', tag: TR('فرق') },
  { id: 'soap', title: TR('الأرض الصابون'), emoji: '🧼', c1: '#0e7490', c2: '#a5f3fc', tag: TR('أكشن') },
  { id: 'pump', title: TR('البالون المنفوخ'), emoji: '🎈', c1: '#1d4ed8', c2: '#f472b6', tag: TR('توقيت') },
  { id: 'chicken', title: TR('الدجاجة المجنونة'), emoji: '🐔', c1: '#3f6212', c2: '#facc15', tag: TR('سرعة') },
  { id: 'chef', title: TR('الطباخ المستعجل'), emoji: '👨‍🍳', c1: '#78350f', c2: '#fb923c', tag: TR('سرعة') },
  { id: 'faces', title: TR('قلّد الوجه'), emoji: '🤪', c1: '#be185d', c2: '#fde047', tag: TR('ضحك') },
  { id: 'dino', title: TR('الديناصور الدايخ'), emoji: '🦖', c1: '#c2410c', c2: '#86efac', tag: TR('سباق') },
  { id: 'bowling', title: TR('البولينغ البشري'), emoji: '🎳', c1: '#312e81', c2: '#f59e0b', tag: TR('أكشن') },
  { id: 'frogs', title: TR('الضفادع'), emoji: '🐸', c1: '#155e75', c2: '#4ade80', tag: TR('نجاة') },
];

const _thumbCache = {};
function hashStr(s) { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }
// صورة عريضة للعبة، بتنرسم مرة وحدة وبتنحفظ (بعد ما تتحمّل صور الحيوانات)
function gameThumb(meta, w = 320, h = 180) {
  const key = meta.id + w + 'x' + h; if (_thumbCache[key]) return _thumbCache[key];
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d'); c.scale(w / 320, h / 180); w = 320; h = 180;
  const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, meta.c1); g.addColorStop(1, meta.c2);
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.save(); c.globalAlpha = 0.1; c.fillStyle = '#fff'; for (let x = -200; x < w; x += 36) { c.beginPath(); c.moveTo(x, h); c.lineTo(x + 18, h); c.lineTo(x + 18 + h, 0); c.lineTo(x + h, 0); c.fill(); } c.restore();
  let seed = hashStr(meta.id); const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
  for (let i = 0; i < 8; i++) { c.globalAlpha = 0.08 + rnd() * 0.1; circle(c, rnd() * w, rnd() * h, 8 + rnd() * 40, '#fff'); }
  c.globalAlpha = 1;
  const rg = c.createRadialGradient(w * 0.66, h * 0.45, 4, w * 0.66, h * 0.45, h * 0.62);
  rg.addColorStop(0, 'rgba(255,255,255,.5)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = rg; c.fillRect(0, 0, w, h);
  c.save(); c.translate(w * 0.66, h * 0.46); c.rotate(-0.12);
  c.globalAlpha = 0.25; emo(c, meta.emoji, 5, 9, h * 0.6); c.globalAlpha = 1; emo(c, meta.emoji, 0, 0, h * 0.58); c.restore();
  const ready = typeof charCanvas === 'function' && charCanvas({ a: 0 }, '#888');
  const cols = [COLORS[(seed >> 2) % 12], COLORS[(seed >> 5) % 12]];
  const av = (k) => ({ a: (seed >> k) % 30, hat: (seed >> (k + 2)) % HATS.length, face: (seed >> (k + 4)) % 3, fit: (seed >> (k + 1)) % FITS.length });
  if (ready) { drawChar(c, w * 0.15, h * 0.7, 26, cols[0], av(3), { noShadow: false, happy: true }); drawChar(c, w * 0.31, h * 0.78, 19, cols[1], av(6), { lx: 0.6 }); }
  const sh = c.createLinearGradient(0, h * 0.6, 0, h); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.3)');
  c.fillStyle = sh; c.fillRect(0, 0, w, h);
  if (ready) _thumbCache[key] = cv;
  return cv;
}
