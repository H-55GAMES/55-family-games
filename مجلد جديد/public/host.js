// لمّة - الشاشة الكبيرة: اللوبي، تسلسل الجولات، النتائج
'use strict';
const cv = document.getElementById('c');
const ctx = cv.getContext('2d', { alpha: false });
let K = 1, quality = 1, bg = null, clicked = false;

// ---------- الحجم والجودة (تتأقلم تلقائياً مع الأجهزة الضعيفة) ----------
function resize() {
  const s = Math.min(innerWidth / W, innerHeight / H);
  const cw = Math.floor(W * s), ch = Math.floor(H * s);
  cv.style.width = cw + 'px'; cv.style.height = ch + 'px';
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const iw = Math.max(480, Math.min(Math.round(Math.max(cw * dpr, 1280) * quality), 1920));
  K = iw / W; cv.width = iw; cv.height = Math.round(H * K);
  makeBG();
}
function makeBG() {
  bg = document.createElement('canvas'); bg.width = cv.width; bg.height = cv.height;
  const b = bg.getContext('2d'); b.scale(K, K);
  const g = b.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3b2296'); g.addColorStop(0.55, '#24135f'); g.addColorStop(1, '#140a36');
  b.fillStyle = g; b.fillRect(0, 0, W, H);
  if (scene(b, 'castles', 120)) { const t = b.createLinearGradient(0, 0, 0, H); t.addColorStop(0, 'rgba(59,34,150,.86)'); t.addColorStop(0.6, 'rgba(36,19,95,.80)'); t.addColorStop(1, 'rgba(20,10,54,.9)'); b.fillStyle = t; b.fillRect(0, 0, W, H); }
  // أشعة ناعمة من فوق
  b.save(); b.translate(W / 2, -60); for (let i = 0; i < 14; i++) { b.rotate(TAU / 14); b.fillStyle = i % 2 ? 'rgba(255,255,255,.025)' : 'rgba(255,255,255,0)'; b.beginPath(); b.moveTo(0, 0); b.lineTo(-90, 900); b.lineTo(90, 900); b.fill(); } b.restore();
  // نقوش صغيرة
  const shapes = ['star', 'dot', 'plus'];
  let sd = 7; const r = () => ((sd = (sd * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < 70; i++) {
    const x = r() * W, y = r() * H, z = 3 + r() * 6, t = shapes[i % 3]; b.globalAlpha = 0.05 + r() * 0.08; b.fillStyle = '#fff';
    if (t === 'star') { starPath(b, x, y, z, r() * 3); b.fill(); } else if (t === 'dot') { b.beginPath(); b.arc(x, y, z * 0.5, 0, TAU); b.fill(); } else { b.fillRect(x - z, y - 1.2, z * 2, 2.4); b.fillRect(x - 1.2, y - z, 2.4, z * 2); }
  }
  b.globalAlpha = 1;
  const v = b.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 1.0);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(5,0,20,.55)'); b.fillStyle = v; b.fillRect(0, 0, W, H);
}
addEventListener('resize', resize);

// ---------- الشبكة ----------
let ws = null, room = null, base = '', joinURL = '', netOK = false, qrCv = null;
try { room = JSON.parse(sessionStorage.getItem('lamma_room') || 'null'); } catch {}
function connect() {
  ws = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host);
  ws.onopen = () => { netOK = true; ws.send(JSON.stringify(room ? { t: 'host', code: room.code, key: room.key } : { t: 'host' })); };
  ws.onmessage = (e) => { let m; try { m = JSON.parse(e.data); } catch { return; } onMsg(m); };
  ws.onclose = () => { netOK = false; setTimeout(connect, 1500); };
}
const net = {
  send(o) { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); },
  to(pid, m) { this.send({ t: 'to', pid, m }); },
};
function onMsg(m) {
  if (m.t === 'room') {
    if (!room || room.code !== m.code) { players.clear(); }
    room = { code: m.code, key: m.key }; try { sessionStorage.setItem('lamma_room', JSON.stringify(room)); } catch {}
    base = m.base; joinURL = base + '/play?r=' + m.code; buildQR(joinURL);
  } else if (m.t === 'pjoin') addPlayer(m.pid, m.name);
  else if (m.t === 'pleave') playerLeft(m.pid);
  else if (m.t === 'in') handleInput(m.pid, m.d);
}
function buildQR(text) {
  try {
    const q = qrcode(0, 'M'); q.addData(text); q.make();
    const n = q.getModuleCount(), cell = 8;
    qrCv = document.createElement('canvas'); qrCv.width = qrCv.height = n * cell;
    const c = qrCv.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, n * cell, n * cell); c.fillStyle = '#1a0f3d';
    for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) c.fillRect(k * cell, r * cell, cell, cell);
  } catch (e) { qrCv = null; }
}

// ---------- اللاعبين ----------
const players = new Map();
let joinOrder = 0;
const online = () => [...players.values()].filter((p) => p.online).sort((a, b) => a.join - b.join);
const vip = () => online().filter((p) => !p.bot)[0] || null;
const humans = () => online().filter((p) => !p.bot);
const isVip = (p) => vip() === p;
function setUI(p, u) {
  p.lastUI = Object.assign({ t: 'ui', color: p.color, name: p.name, av: p.av }, u);
  sendUI(p);
}
function sendUI(p) { // كل جوال بياخد النصوص بلغته
  if (p.online && !p.bot && p.lastUI) { const l = p.lang || LANG; net.to(p.pid, Object.assign(trDeep(p.lastUI, l), { lang: l })); }
}
function vibe(p, pat) { if (p.online && !p.bot) net.to(p.pid, { t: 'vib', p: pat }); }
// ---------- البوتات ----------
const BOT_NAMES = [TR('بوت زعتر'), TR('بوت فلفل'), TR('بوت كعكة'), TR('بوت بندق'), TR('بوت سمسم'), TR('بوت لولو'), TR('بوت توتو'), TR('بوت شطّة')];
function addBot() {
  if (players.size >= 8 || (phase !== 'lobby' && !BETWEEN.includes(phase))) return false;
  const used = new Set([...players.values()].map((q) => q.name));
  const name = BOT_NAMES.find((n) => !used.has(n)) || TR('بوت');
  const pid = 'bot' + Math.random().toString(36).slice(2, 8);
  const usedC = new Set([...players.values()].map((q) => q.ci)); let ci = 0; while (usedC.has(ci)) ci++;
  const b = { pid, name, ci, color: COLORS[ci], online: true, bot: true, score: 0, prev: 0, join: 1e6 + joinOrder++, in: { x: 0, y: 0, a: 0 }, lastUI: null, bounce: 1, poke: 0, ai: {}, av: { a: randi(0, ANIMALS.length - 1), hat: Math.random() < 0.7 ? randi(1, HATS.length - 1) : 0, face: Math.random() < 0.4 ? randi(1, FACES.length - 1) : 0, fit: Math.random() < 0.6 ? randi(1, FITS.length - 1) : 0 } };
  players.set(pid, b); AVT[b.color] = b.av;
  sfx('join'); return true;
}
function removeBot() {
  if (phase !== 'lobby' && !BETWEEN.includes(phase)) return false;
  const bots = [...players.values()].filter((p) => p.bot).sort((a, b) => b.join - a.join);
  if (!bots.length) return false; delete AVT[bots[0].color]; players.delete(bots[0].pid); sfx('poke'); return true;
}

function addPlayer(pid, name) {
  let p = players.get(pid);
  if (p) {
    p.name = name; p.online = true; p.bounce = 1; sfx('join');
    if (phase === 'lobby') lobbyUIAll(); else if (p.lastUI) net.to(pid, p.lastUI);
    return;
  }
  if (players.size >= 8 && !(phase === 'lobby' && removeBot())) { net.send({ t: 'kick', pid, e: 'full' }); return; }
  const used = new Set([...players.values()].map((q) => q.ci)); let ci = 0; while (used.has(ci)) ci++;
  p = { pid, name, ci, color: COLORS[ci], online: true, score: 0, prev: 0, join: joinOrder++, in: { x: 0, y: 0, a: 0 }, lastUI: null, bounce: 1, poke: 0, av: { a: randi(0, ANIMALS.length - 1), hat: 0, face: 0, fit: 0 } };
  AVT[p.color] = p.av;
  players.set(pid, p); sfx('join');
  if (phase === 'lobby') lobbyUIAll();
  else setUI(p, { layout: 'info', title: TR('أهلاً ') + name + '! 👋', text: TR('في لعبة شغالة هلق، رح تدخل معنا بالجولة الجاية'), avatar: true });
  if (typeof BETWEEN !== 'undefined' && BETWEEN.includes(phase)) vipBetween();
}
function playerLeft(pid) {
  const p = players.get(pid); if (!p) return;
  p.online = false; p.in = { x: 0, y: 0, a: 0 };
  if (BETWEEN.includes(phase)) vipBetween();
  if (phase === 'lobby') { delete AVT[p.color]; players.delete(pid); lobbyUIAll(); }
}
function takenColors(p) { return [...players.values()].filter((q) => q !== p).map((q) => q.ci); }
function lobbyUIAll() {
  const v = vip(); const nb = online().filter((p) => p.bot).length;
  for (const p of online()) {
    const base = { layout: 'lobby', ci: p.ci, taken: takenColors(p), title: TR('أنت جوّا! 🎉') };
    setUI(p, p === v
      ? Object.assign(base, { vip: true, bots: nb, free: 8 - players.size, text: TR('أنت المسؤول 👑 لما الكل يدخل، اضغط «اختيار الألعاب»') })
      : Object.assign(base, { text: TR('اختار لونك، واستنى ') + (v ? v.name : '') + TR(' يختار الألعاب') }));
  }
}
function setColor(p, i) {
  i = i | 0; if (i < 0 || i >= COLORS.length || i === p.ci) return;
  if ([...players.values()].some((q) => q !== p && q.ci === i)) return;
  delete AVT[p.color]; p.ci = i; p.color = COLORS[i]; AVT[p.color] = p.av; p.bounce = 1; sfx('poke');
}

// ---------- اختيار الألعاب ----------
let sel = { m: 'menu', n: 5, picks: [], f: -1, r: 0 }, randList = [], randAt = 0;
function buildRandom(n) {
  if (n >= 999) n = GAMES.length;
  const out = []; const idx = GAMES.map((_, i) => i);
  while (out.length < n) { const s2 = shuffle(idx.slice()); if (out.length && s2[0] === out[out.length - 1]) s2.push(s2.shift()); out.push(...s2); }
  return out.slice(0, n);
}
function openSelect() {
  if (!humans().length) return;
  sel = { m: 'menu', n: 5, picks: [], f: -1, r: 0 }; randList = [];
  setPhase('select'); sfx('whoosh');
  const v = vip();
  for (const p of online()) setUI(p, p === v ? { layout: 'select', games: GAMES.length } : { layout: 'info', title: '👑', text: v.name + TR(' عم يختار الألعاب… شوف الشاشة الكبيرة'), big: true });
}
function applySel(d) {
  const m = ['menu', 'rand', 'pick'].includes(d.m) ? d.m : 'menu';
  const n = [5, 10, 15, 20, 30, 999].includes(d.n) ? d.n : 5;
  const picks = Array.isArray(d.picks) ? d.picks.map((x) => x | 0).filter((x) => x >= 0 && x < GAMES.length).slice(0, 30) : [];
  const f = (d.f | 0) >= 0 && (d.f | 0) < GAMES.length ? d.f | 0 : -1;
  if (m === 'rand' && (sel.m !== 'rand' || sel.n !== n || sel.r !== (d.r | 0))) { randList = buildRandom(n); randAt = T; sfx('whoosh'); }
  if (m === 'pick' && picks.length > sel.picks.length) sfx('coin');
  if (f !== sel.f && f >= 0) sfx('tick');
  sel = { m, n, picks, f, r: d.r | 0 };
}

function handleInput(pid, d) {
  const p = players.get(pid); if (!p || !d || typeof d !== 'object') return;
  if (typeof d.x === 'number') p.in.x = clamp(d.x, -1, 1);
  if (typeof d.y === 'number') p.in.y = clamp(d.y, -1, 1);
  if (d.a != null) p.in.a = d.a ? 1 : 0;
  if (d.pg) { net.to(pid, { t: 'pong', v: d.pg }); return; }
  if (d.lang === 'ar' || d.lang === 'en') { if (p.lang !== d.lang) { p.lang = d.lang; sendUI(p); } return; }
  if (phase === 'lobby') {
    if (d.poke) { p.bounce = 1; p.poke = 1; sfx('poke'); }
    if (d.color != null) { setColor(p, d.color); lobbyUIAll(); }
    if (d.animal != null) { const a = d.animal | 0; if (a >= 0 && a < ANIMALS.length) { p.av.a = a; p.bounce = 1; sfx('poke'); lobbyUIAll(); } }
    for (const [k, L] of [['hat', HATS], ['face', FACES], ['fit', FITS]]) if (d[k] != null) { const a = d[k] | 0; if (a >= 0 && a < L.length) { p.av[k] = a; p.bounce = 1; sfx('poke'); lobbyUIAll(); } }
    if (d.bot && isVip(p)) { if (d.bot > 0 ? addBot() : removeBot()) lobbyUIAll(); }
    if (d.pickGames && isVip(p)) openSelect();
    return;
  }
  if (phase === 'select' && isVip(p)) {
    if (d.sel) applySel(d.sel);
    if (d.back) { setPhase('lobby'); lobbyUIAll(); }
    if (d.go) {
      const list = sel.m === 'pick' ? shuffle(sel.picks.slice()) : sel.m === 'rand' ? randList : [];
      if (list.length) startParty(list.slice());
    }
    return;
  }
  if (phase === 'intro' && d.btn && isVip(p)) { beginCount(); return; }
  if (phase === 'final' && d.btn && isVip(p)) { toLobby(); return; }
  if (BETWEEN.includes(phase)) { if (d.cmd && isVip(p)) betweenCmd(String(d.cmd), d.arg | 0); return; }
  if (phase === 'play' && party && party.ps.includes(p) && party.game.input) party.game.input(p, d);
}

// ---------- مراحل السهرة ----------
let phase = 'lobby', pt = 0, party = null, T = 0;
const ORD = [TR('الأول'), TR('الثاني'), TR('الثالث'), TR('الرابع'), TR('الخامس'), TR('السادس'), TR('السابع'), TR('الثامن')];
const CTRL_TXT = { stick: TR('عصا تحكم + زر'), tap: TR('زر كبير'), lr: TR('زرّين: يمين ويسار'), choice: TR('أزرار ملونة'), draw: TR('لوحة رسم أو إيموجي') };
function setPhase(ph) { if (WIPE_PH.includes(ph) && ph !== phase) trans = 0.5; phase = ph; pt = 0; }

function startParty(list) {
  if (!humans().length || !list.length) return;
  for (const p of players.values()) { p.score = 0; p.prev = 0; p.prevRank = 0; }
  party = { rounds: list.length, i: 0, list, game: null, ps: [], res: [] };
  sfx('whoosh'); startGame();
}
function startGame() {
  const g = GAMES[party.list[party.i]];
  flyers.length = 0; parts.length = 0; fxs.length = 0;
  party.game = g; party.ps = online();
  for (const p of party.ps) { p.in = { x: 0, y: 0, a: 0 }; p.ai = {}; }
  g.over = false; g.ranking = null; g.init(party.ps);
  setPhase('intro');
  for (const p of players.values()) {
    if (party.ps.includes(p)) setUI(p, { layout: 'info', tag: TR('جولة ') + (party.i + 1) + '/' + party.rounds, title: g.title, text: g.hint, btn: isVip(p) ? TR('جاهزين! يلا 🚀') : null });
    else setUI(p, { layout: 'info', title: TR('استنى شوي ⏳'), text: TR('رح تدخل معنا بالجولة الجاية'), avatar: true });
  }
}
function beginCount() {
  if (phase !== 'intro') return;
  setPhase('count'); sfx('tick');
  const g = party.game;
  for (const p of party.ps) setUI(p, g.ui ? g.ui(p) : { layout: g.controls, label: g.label, title: g.title, counter: g.counter });
}
function finishGame() {
  musicStop();
  const g = party.game; const rk = g.ranking || [];
  const res = [];
  [...players.values()].sort((a, b) => b.score - a.score).forEach((p, i) => (p.prevRank = i));
  for (const r of rk) { const p = players.get(r.pid); if (!p) continue; const pts = POINTS[r.rank - 1] || 1; p.prev = p.score; p.score += pts; res.push({ p, rank: r.rank, pts }); }
  res.sort((a, b) => a.rank - b.rank);
  party.res = res; sfx('win');
  for (const r of res) {
    const top = r.rank === 1;
    setUI(r.p, { layout: 'info', mood: top ? 'good' : null, title: top ? TR('ربحت! 🏆') : TR('المركز ') + (ORD[r.rank - 1] || r.rank), text: '+' + r.pts + TR(' نقاط  •  المجموع ') + r.p.score, avatar: true });
  }
  setPhase('result'); vipBetween();
}
// ---------- تحكم المسؤول بين الجولات ----------
let hold = false, showJoin = false, hostBtns = [];
const BETWEEN = ['result', 'scores', 'paused'];
function vipBetween() {
  const v = vip(); if (!v || !party) return;
  const r = party.res.find((q) => q.p === v);
  setUI(v, { layout: 'between', title: r ? (r.rank === 1 ? TR('ربحت! 🏆') : TR('المركز ') + (ORD[r.rank - 1] || r.rank)) : '👑', text: (r ? '+' + r.pts + ' • ' : '') + TR('المجموع ') + v.score,
    paused: hold, qr: showJoin, left: party.rounds - party.i - 1, bots: online().filter((p) => p.bot).length, free: 8 - players.size });
}
function betweenCmd(cmd, arg) {
  if (!party || !BETWEEN.includes(phase)) return;
  if (cmd === 'pause') { hold = !hold; sfx('tick'); if (!hold && phase === 'paused') nextRound(); }
  else if (cmd === 'go') { hold = false; nextRound(); return; }
  else if (cmd === 'qr') { showJoin = !showJoin; sfx('whoosh'); }
  else if (cmd === 'end') { hold = false; showJoin = false; toFinal(); return; }
  else if (cmd === 'lobby') { hold = false; showJoin = false; toLobby(); return; }
  else if (cmd === 'bot') { if (arg > 0) addBot(); else removeBot(); }
  vipBetween();
}
function nextRound() {
  party.i++; showJoin = false;
  if (party.i >= party.rounds) toFinal(); else startGame();
}
function toFinal() {
  const ranked = online().concat([...players.values()].filter((p) => !p.online)).sort((a, b) => b.score - a.score);
  party.final = ranked;
  ranked.forEach((p, i) => setUI(p, { layout: 'info', mood: i === 0 ? 'good' : null, title: i === 0 ? TR('بطل السهرة! 👑') : TR('المركز ') + (ORD[i] || i + 1), text: TR('مجموعك ') + p.score + TR(' نقطة'), avatar: true, btn: isVip(p) ? TR('رجوع للبداية') : null }));
  sfx('win'); setTimeout(() => sfx('win'), 700);
  setPhase('final');
}
function toLobby() {
  musicStop();
  for (const [pid, p] of players) if (!p.online) { delete AVT[p.color]; players.delete(pid); }
  for (const p of players.values()) { p.score = 0; p.prev = 0; }
  hold = false; showJoin = false; party = null; setPhase('lobby'); lobbyUIAll();
}

function update(dt) {
  T += dt; pt += dt; updParts(dt); updFlyers(dt); updFx(dt); trans = Math.max(0, trans - dt);
  shakeAmt = Math.max(0, shakeAmt - dt * 40);
  for (const p of players.values()) { p.bounce = Math.max(0, p.bounce - dt * 2); p.poke = Math.max(0, p.poke - dt * 1.5); }
  if (tvMenu && phase !== 'play') { pt -= dt; return; }
  if (phase === 'intro' && pt > 9) beginCount();
  else if (phase === 'count') {
    const n = Math.floor(pt);
    if (n !== Math.floor(pt - dt) && n < 3) sfx('tick');
    if (pt >= 3) { setPhase('play'); sfx('go'); musicStart(); party.game.start && party.game.start(); }
  } else if (phase === 'play') {
    if (tvMenu) return;
    if (party.game.bot) for (const p of party.ps) if (p.bot) party.game.bot(p, dt);
    party.game.update(dt);
    if (party.game.over) finishGame();
  } else if (phase === 'result' && pt > 5) setPhase('scores');
  else if (phase === 'scores' && pt > 6) { if (hold || showJoin) setPhase('paused'); else nextRound(); }
  else if (phase === 'final') {
    if (Math.random() < 0.5) confetti(2);
    if (pt > 20) toLobby();
  }
}

// ---------- الرسم ----------
let trans = 0;
const WIPE_PH = ['lobby', 'select', 'intro', 'scores', 'final'];
let _glow = null;
function glowSprite() { if (_glow) return _glow; _glow = document.createElement('canvas'); _glow.width = _glow.height = 256; const c = _glow.getContext('2d'); const g = c.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 256, 256); return _glow; }
function ambient() { // إضاءات ناعمة بتتحرك ببطء (رخيصة)
  if (sprOK) { ctx.globalAlpha = 0.13; for (let i = 0; i < 5; i++) { const x = ((T * (8 + i * 3) + i * 260) % 1260) - 150, y = 70 + ((i * 97) % 300); spr(ctx, 'cloud' + (1 + i), x, y, 170 - i * 14); } }
  const gs = glowSprite(); ctx.globalAlpha = 0.18;
  for (let i = 0; i < 3; i++) { const x = 480 + Math.sin(T * 0.13 + i * 2.1) * 380, y = 270 + Math.cos(T * 0.11 + i * 1.7) * 200, s = 420 + i * 60; ctx.drawImage(gs, x - s / 2, y - s / 2, s, s); }
  ctx.globalAlpha = 1;
}
function draw() {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(bg, 0, 0);
  const sx = shakeAmt ? rand(-1, 1) * shakeAmt : 0, sy = shakeAmt ? rand(-1, 1) * shakeAmt : 0;
  ctx.setTransform(K, 0, 0, K, sx * K, sy * K);
  const g = party && party.game; UIB = [];
  emoRaw = !!(g && (g.controls === 'choice' || g.controls === 'draw') && ['intro', 'count', 'play', 'result'].includes(phase));
  if (['lobby', 'select', 'scores', 'paused', 'final'].includes(phase)) ambient();
  if (phase === 'lobby') drawLobby();
  else if (phase === 'select') drawSelect();
  else if (phase === 'intro') { g.draw(ctx); dim(0.62); drawIntro(g); }
  else if (phase === 'count') { g.draw(ctx); dim(0.3); drawCount(); }
  else if (phase === 'play') { g.draw(ctx); roundPill(); }
  else if (phase === 'result') { g.draw(ctx); dim(0.62); drawResult(g); }
  else if (phase === 'scores' || phase === 'paused') { if (showJoin) { ctx.save(); ctx.translate(190, 40); ctx.scale(0.8, 0.8); drawScores(); ctx.restore(); } else drawScores(); }
  else if (phase === 'final') drawFinal();
  drawParts(ctx); drawFx(ctx); drawFlyers(ctx); emoRaw = false;
  drawBetween();
  if (trans > 0) drawWipe();
  if (['play', 'count'].includes(phase)) drawPauseBtn();
  if (tvMenu) drawTvMenu();
  if (newsOpen) { UIB = []; drawNews(); tvZone('newsX', 0, 0, W, H, () => { newsOpen = false; }); }
  if (tvFocusId && !UIB.some((b) => b.id === tvFocusId)) tvFocusId = null;
  if (!netOK) { ctx.fillStyle = 'rgba(242,84,91,.95)'; ctx.fillRect(0, H - 34, W, 34); txt(ctx, TR('انقطع الاتصال بالسيرفر… عم نحاول نرجع'), W / 2, H - 17, 17); }
}
function drawWipe() { // انتقال بين الشاشات
  const k = ease(trans / 0.5), x0 = lerp(-200, W + 200, 1 - k);
  const cols = ['#ffd23f', '#ff4d6d', '#6b47d6'];
  cols.forEach((col, i) => { ctx.fillStyle = col; ctx.beginPath(); const o = (i - 1) * 46; ctx.moveTo(x0 + o - 120, 0); ctx.lineTo(W + 400, 0); ctx.lineTo(W + 400, H); ctx.lineTo(x0 + o + 120, H); ctx.fill(); });
  ctx.fillStyle = '#1b1140'; ctx.beginPath(); ctx.moveTo(x0 + 92 - 120, 0); ctx.lineTo(W + 400, 0); ctx.lineTo(W + 400, H); ctx.lineTo(x0 + 92 + 120, H); ctx.fill();
}
function drawBetween() {
  hostBtns = [];
  if (!party || !BETWEEN.includes(phase)) return;
  if (phase === 'paused' || hold) {
    panel(ctx, 14, 10, 260, 42, 21, '#3b2a7a');
    kicon(ctx, hold ? 'pause' : 'multiplayer', 248, 31, 22);
    txt(ctx, hold ? TR('اللعبة متوقفة مؤقتاً') : TR('ناطرين اللاعبين الجداد…'), 130, 31, 16, '#ffd23f', 'center', null);
  } else if (phase === 'scores') {
    const k = clamp(pt / 6, 0, 1); rrect(ctx, 330, 468, 300, 8, 4); ctx.fillStyle = 'rgba(255,255,255,.15)'; ctx.fill(); rrect(ctx, 330, 468, 300 * (1 - k), 8, 4); ctx.fillStyle = '#ffd23f'; ctx.fill();
  }
  if (showJoin) {
    panel(ctx, 16, 64, 230, 404, 24, '#3b2a7a');
    rrect(ctx, 40, 52, 182, 34, 17); ctx.fillStyle = '#6cc644'; ctx.fill(); kicon(ctx, 'plus', 196, 69, 18); txt(ctx, TR('ضيف صديق'), 120, 69, 17, '#fff', 'center', null);
    rrect(ctx, 34, 102, 194, 194, 18); ctx.fillStyle = '#fff'; ctx.fill();
    if (qrCv) { ctx.imageSmoothingEnabled = false; ctx.drawImage(qrCv, 43, 111, 176, 176); ctx.imageSmoothingEnabled = true; }
    if (room) codeTiles(131, 340, 0.78);
    txt(ctx, TR('امسح الرمز وادخل'), 131, 392, 16, '#fff', 'center', null, 600);
    txt(ctx, TR('بتبلّش من صفر نقاط'), 131, 420, 14, 'rgba(255,255,255,.6)', 'center', null, 600);
  }
  const B = [['pause', hold ? TR('كمّل') : TR('وقفة'), hold ? 'forward' : 'pause', '#2ba5e8'], ['qr', TR('صديق'), 'plus', '#8b5cf6'], ['go', TR('التالي'), 'fastForward', '#6cc644'], ['end', TR('إنهاء'), 'trophy', '#f59e0b'], ['lobby', TR('من الأول'), 'home', '#f2545b']];
  const w = 116, gap = 10, x0 = W / 2 + (B.length * (w + gap) - gap) / 2;
  B.forEach(([cmd, label, ic, col], i) => { const x = x0 - (i + 1) * w - i * gap; tvBtn('b_' + cmd, x, 484, w, 40, col, label, ic, () => betweenCmd(cmd), 15, cmd === 'lobby' || cmd === 'end'); });
}
function dim(a) { ctx.fillStyle = `rgba(14,6,40,${a})`; ctx.fillRect(-20, -20, W + 40, H + 40); }
// ---------- أزرار الشاشة الكبيرة (ماوس + ريموت التلفزيون) ----------
let UIB = [], tvFocusId = null, tvKeyT = -99, tvMenu = false, tvConfirm = null, tvConfirmT = 0;
function tvRing(id, x, y, w, h, r) { if (tvFocusId === id && T - tvKeyT < 12) { const k = 1 + Math.sin(T * 8) * 0.5; rrect(ctx, x - 6 - k, y - 6 - k, w + 12 + 2 * k, h + 14 + 2 * k, r + 6); ctx.lineWidth = 4; ctx.strokeStyle = '#fff'; ctx.stroke(); } }
function tvZone(id, x, y, w, h, act, r = 16) { UIB.push({ id, x, y, w, h, act }); tvRing(id, x, y, w, h, r); }
function tvBtn(id, x, y, w, h, color, label, icon, act, size = 16, confirm) {
  const ask = confirm && tvConfirm === id && T - tvConfirmT < 3;
  gbtn(ctx, x, y, w, h, ask ? '#f2545b' : color, ask ? TR('متأكد؟ اضغط كمان') : label, ask ? null : icon, ask ? Math.min(size, 14) : size);
  tvZone(id, x, y, w, h, confirm ? () => { if (ask) { tvConfirm = null; act(); } else { tvConfirm = id; tvConfirmT = T; sfx('tick'); } } : act, h / 2.4);
}
function tvPress(b) { if (!b) return; audioInit(); clicked = true; sfx('tap'); b.act(); }
function tvMove(dx, dy) {
  if (!UIB.length) return; tvKeyT = T;
  const cur = UIB.find((b) => b.id === tvFocusId);
  if (!cur) { tvFocusId = UIB[UIB.length - 1].id; sfx('tick'); return; }
  const cx = cur.x + cur.w / 2, cy = cur.y + cur.h / 2; let best = null, bd = 1e9;
  for (const b of UIB) { if (b === cur) continue; const bx = b.x + b.w / 2 - cx, by = b.y + b.h / 2 - cy, along = bx * dx + by * dy; if (along <= 4) continue; const side = Math.abs(bx * dy - by * dx), d = along + side * 2.2; if (d < bd) { bd = d; best = b; } }
  if (best) { tvFocusId = best.id; sfx('tick'); }
}
function tvBack() {
  if (newsOpen) { newsOpen = false; return; }
  if (tvMenu) { closeTvMenu(); return; }
  if (phase === 'select') { if (sel.m !== 'menu') { sel = Object.assign({}, sel, { m: 'menu' }); sfx('tick'); } else { setPhase('lobby'); lobbyUIAll(); } return; }
  if (phase === 'play' || phase === 'count' || phase === 'intro') { openTvMenu(); return; }
}
function openTvMenu() { if (!party) return; tvMenu = true; tvFocusId = 'm_go'; musicStop(); sfx('tick'); }
function closeTvMenu() { tvMenu = false; if (phase === 'play') musicStart(); sfx('tick'); }
function tvStart() { if (!humans().length) { sfx('wrong'); tvWarnT = T; return; } openSelect(); }
let tvWarnT = -9;
function tvSel(m, n) {
  if (m === 'rand') { sel = { m: 'rand', n, picks: [], f: -1, r: (sel.r | 0) + 1 }; randList = buildRandom(n); randAt = T; sfx('whoosh'); }
  else if (m === 'pick') { sel = { m: 'pick', n: sel.n, picks: sel.picks || [], f: 0, r: sel.r }; sfx('tick'); }
  else sel = Object.assign({}, sel, { m: 'menu' });
}
function tvGo() { const list = sel.m === 'pick' ? (sel.picks.length ? shuffle(sel.picks.slice()) : buildRandom(5)) : randList; if (list.length) { tvFocusId = null; startParty(list.slice()); } }
function drawTvMenu() {
  if (!party || !['play', 'count', 'intro'].includes(phase)) { tvMenu = false; return; }
  dim(0.75); panel(ctx, 300, 70, 360, 400, 28, '#33246f');
  title(ctx, TR('اللعبة متوقفة مؤقتاً'), 480, 120, 28);
  const B = [['m_go', TR('كمّل'), 'forward', '#6cc644', () => closeTvMenu()], ['m_skip', TR('تخطّي هاللعبة'), 'fastForward', '#2ba5e8', () => { tvMenu = false; party.game.over = true; party.game.ranking = []; finishGame(); }],
    ['m_end', TR('إنهاء اللعبة'), 'trophy', '#f59e0b', () => { tvMenu = false; toFinal(); }], ['m_home', TR('رجوع للبداية'), 'home', '#f2545b', () => { tvMenu = false; toLobby(); }]];
  B.forEach(([id, l, ic, col, act], i) => tvBtn(id, 340, 160 + i * 72, 280, 52, col, l, ic, act, 19, id === 'm_home'));
}
function drawPauseBtn() {
  if (tvMenu) return; const x = 8, y = 8;
  ctx.globalAlpha = 0.75; rrect(ctx, x, y, 40, 40, 14); ctx.fillStyle = 'rgba(14,6,40,.6)'; ctx.fill(); kicon(ctx, 'pause', x + 20, y + 20, 22); ctx.globalAlpha = 1;
  tvZone('pauseBtn', x, y, 40, 40, openTvMenu, 14);
}
function roundPill() {
  rrect(ctx, W - 124, 12, 112, 34, 17); ctx.fillStyle = 'rgba(14,6,40,.6)'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.stroke();
  kicon(ctx, 'gamepad', W - 30, 29, 20);
  txt(ctx, (party.i + 1) + '/' + party.rounds, W - 74, 29, 16, '#fff', 'center', null);
}
function codeTiles(cx, cy, s = 1) {
  const d = room.code.split('');
  d.forEach((ch, i) => {
    const x = cx + (i - 1.5) * 52 * s, w = 44 * s, h = 58 * s;
    rrect(ctx, x - w / 2, cy - h / 2 + 5 * s, w, h, 12 * s); ctx.fillStyle = '#c98f00'; ctx.fill();
    rrect(ctx, x - w / 2, cy - h / 2, w, h, 12 * s); ctx.fillStyle = '#ffd23f'; ctx.fill();
    rrect(ctx, x - w / 2 + 4 * s, cy - h / 2 + 4 * s, w - 8 * s, h * 0.35, 8 * s); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fill();
    txt(ctx, ch, x, cy + 2 * s, 38 * s, '#3b1f00', 'center', null);
  });
}

// ---------- زر اللغة (فوق عاليمين) ----------
const LANG_BTN = { x: 806, y: 12, w: 140, h: 40 };
function toggleLang() {
  saveLang(LANG === 'ar' ? 'en' : 'ar'); _trCache.clear();
  for (const k in _thumbCache) delete _thumbCache[k]; for (const k in _layers) delete _layers[k];
  setDir(); transDOM(); sfx('tap');
  for (const p of players.values()) if (!p.lang) sendUI(p);
}
function transDOM() { const m = document.getElementById('mob'); if (m) m.innerHTML = LANG === 'ar' ? 'هاي صفحة الشاشة الكبيرة. إذا بدك تلعب من الجوال <a href="play">اضغط هون</a>' : 'This is the big screen page. To play from a phone <a href="play">tap here</a>'; }
function drawFlag(c, l, x, y, w, h) {
  c.save(); rrect(c, x, y, w, h, 4); c.clip();
  if (l === 'en') {
    c.fillStyle = '#012169'; c.fillRect(x, y, w, h); c.lineCap = 'butt';
    const X = (lw, col) => { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y + h); c.moveTo(x + w, y); c.lineTo(x, y + h); c.stroke(); };
    const P = (lw, col) => { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(x + w / 2, y); c.lineTo(x + w / 2, y + h); c.moveTo(x, y + h / 2); c.lineTo(x + w, y + h / 2); c.stroke(); };
    X(h * 0.2, '#fff'); X(h * 0.08, '#C8102E'); P(h * 0.3, '#fff'); P(h * 0.17, '#C8102E');
  } else { c.fillStyle = '#16a34a'; c.fillRect(x, y, w, h); c.restore(); txt(c, 'ع', x + w / 2, y + h / 2 + 1, h * 0.8, '#fff', 'center', null); return; }
  c.restore();
}
function drawLangBtn() {
  const b = LANG_BTN; tvZone('lang', b.x, b.y, b.w, b.h, toggleLang, 20); rrect(ctx, b.x, b.y + 4, b.w, b.h, 20); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fill();
  rrect(ctx, b.x, b.y, b.w, b.h, 20); ctx.fillStyle = '#fff'; ctx.fill();
  drawFlag(ctx, LANG, b.x + 12, b.y + 9, 36, 22);
  txt(ctx, LANG === 'ar' ? 'العربية' : 'English', b.x + 92, b.y + b.h / 2, 16, '#2a1a5e', 'center', null);
}
// ---------- شو الجديد؟ ----------
const NEWS_BTN = { x: 656, y: 12, w: 140, h: 40 };
let newsOpen = false;
function drawNewsBtn() {
  const b = NEWS_BTN; tvZone('news', b.x, b.y, b.w, b.h, () => { newsOpen = true; markNews(); sfx('ding'); }, 20); rrect(ctx, b.x, b.y + 4, b.w, b.h, 20); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fill();
  rrect(ctx, b.x, b.y, b.w, b.h, 20); ctx.fillStyle = '#ffd23f'; ctx.fill();
  txt(ctx, LANG === 'ar' ? '🆕 شو الجديد؟' : "🆕 What's new?", b.x + b.w / 2, b.y + b.h / 2, 15, '#2a1a5e', 'center', null);
  if (!newsSeen()) { const p = 1 + Math.sin(T * 6) * 0.15; circle(ctx, b.x + b.w - 6, b.y + 4, 9 * p, '#ff4d6d'); txt(ctx, '!', b.x + b.w - 6, b.y + 5, 13, '#fff', 'center', null); }
}
function drawNews() {
  if (phase !== 'lobby') { newsOpen = false; return; }
  dim(0.7); const x = 150, y = 40, w = 660, h = 460; panel(ctx, x, y, w, h, 26, '#2a1a5e');
  title(ctx, LANG === 'ar' ? '🆕 شو الجديد؟' : "🆕 What's new?", 480, y + 40, 34);
  let yy = y + 86; const rtl = LANG === 'ar', tx = rtl ? x + w - 34 : x + 34, al = rtl ? 'right' : 'left';
  for (const [i, n] of NEWS.entries()) {
    if (yy > y + h - 70) break;
    rrect(ctx, rtl ? x + w - 120 : x + 26, yy - 13, 94, 26, 13); ctx.fillStyle = i ? 'rgba(255,255,255,.15)' : '#3ee08f'; ctx.fill();
    txt(ctx, 'v' + n.v, rtl ? x + w - 73 : x + 73, yy, 15, i ? '#fff' : '#0b3d24', 'center', null); yy += 28;
    for (const l of n[LANG]) { const lines = wrapLines(ctx, l, w - 80, 15); for (const ln of lines) { if (yy > y + h - 40) break; txt(ctx, ln, tx, yy, 15, i ? '#cdd5ff' : '#fff', al, null, 600); yy += 22; } }
    yy += 10;
  }
  txt(ctx, LANG === 'ar' ? 'اضغط بأي مكان لتسكّر' : 'Click anywhere to close', 480, y + h - 16, 13, '#9fa8da', 'center', null, 600);
}
function drawLobby() {
  drawLangBtn(); drawNewsBtn();
  // بطاقة الدخول
  panel(ctx, 30, 40, 300, 460, 28, '#3b2a7a');
  rrect(ctx, 70, 26, 220, 40, 20); ctx.fillStyle = '#ff4d6d'; ctx.fill(); rrect(ctx, 74, 29, 212, 15, 8); ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fill();
  kicon(ctx, 'phone', 262, 46, 22); txt(ctx, TR('ادخل من جوالك'), 166, 46, LANG === 'en' ? 16 : 19, '#fff', 'center', null);
  rrect(ctx, 62, 86, 236, 236, 22); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#ffd23f'; ctx.stroke();
  if (qrCv) { ctx.imageSmoothingEnabled = false; ctx.drawImage(qrCv, 74, 98, 212, 212); ctx.imageSmoothingEnabled = true; } else txt(ctx, TR('عم نجهّز…'), 180, 204, 20, '#555', 'center', null);
  txt(ctx, TR('امسح الرمز بكاميرا جوالك'), 180, 348, 18, '#fff', 'center', null, 600);
  const short = base ? base.replace(/^https?:\/\//, '') + '/play' : '…';
  txt(ctx, TR('أو افتح ') + short, 180, 376, 14, '#9fd3ff', 'center', null, 600);
  if (room) codeTiles(180, 440, 1);
  // الشعار
  const wob = Math.sin(T * 2) * 3;
  title(ctx, appName(), 640, 92 + wob, LANG === 'ar' ? 52 : 56, '#ffd23f', '#a3245f');
  for (let i = 0; i < 5; i++) { const a = T * 0.8 + i * 1.3, x = 650 + Math.cos(a) * (130 + i * 6), y = 84 + Math.sin(a * 1.3) * 46; ctx.globalAlpha = 0.5 + 0.5 * Math.sin(T * 3 + i); starPath(ctx, x, y, 7, a); ctx.fillStyle = '#fff'; ctx.fill(); } ctx.globalAlpha = 1;
  txt(ctx, TR('ميني جيمز وتحديات للعيلة والأصحاب'), 650, 150, 21, 'rgba(255,255,255,.9)', 'center', null, 600);
  // أماكن اللاعبين
  const list = online(); const v = vip();
  for (let i = 0; i < 8; i++) {
    const col = i % 4, row = (i / 4) | 0, x = 920 - (col + 1) * 130 - col * 10, y = 182 + row * 142, w = 130, h = 132;
    const p = list[i];
    if (!p) {
      rrect(ctx, x, y, w, h, 20); ctx.setLineDash([9, 8]); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,.16)'; ctx.stroke(); ctx.setLineDash([]);
      ctx.globalAlpha = 0.25 + 0.15 * Math.sin(T * 3 + i); circle(ctx, x + w / 2, y + h / 2 - 6, 22, 'rgba(255,255,255,.25)'); kicon(ctx, 'plus', x + w / 2, y + h / 2 - 6, 22); ctx.globalAlpha = 1;
      continue;
    }
    panel(ctx, x, y, w, h, 20, p.bot ? '#2c2560' : '#3d2c86', p === v ? 'rgba(255,210,63,.7)' : 'rgba(255,255,255,.14)');
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(x + w / 2, y + 102, 40, 10, 0, 0, TAU); ctx.fill();
    const bob = Math.sin(T * 3 + i) * 2 + Math.sin(p.bounce * Math.PI) * -18;
    blob(ctx, x + w / 2, y + 76 + bob, 24, p.color, { noShadow: true, sy: 1 + Math.sin(T * 5 + i) * 0.03 + p.poke * 0.12 * Math.sin(T * 30), happy: p.poke > 0, bot: p.bot });
    namePill(ctx, p.name, x + w / 2, y + 118, p.color, 14);
    if (p === v) { crown(ctx, x + 18, y + 16, 11); }
  }
  // الحالة
  let msg;
  if (!room) msg = TR('عم نجهّز الغرفة…');
  else if (!list.length) msg = TR('بانتظار اللاعبين… امسحوا الرمز 📱');
  else if (!v) msg = TR('لازم يدخل لاعب واحد على الأقل من جواله');
  else msg = v.name + TR(' هو المسؤول، بيبدأ من جواله  •  ') + list.length + TR(' لاعبين');
  const bots = list.filter((p) => p.bot).length, ok = !!v;
  tvBtn('l_minus', 380, 466, 120, 44, '#64748b', TR('بوت'), 'minus', () => { if (removeBot()) lobbyUIAll(); }, 16);
  tvBtn('l_plus', 512, 466, 120, 44, '#8b5cf6', TR('بوت'), 'plus', () => { if (addBot()) lobbyUIAll(); }, 16);
  tvBtn('l_start', 644, 462, 276, 52, ok ? '#6cc644' : '#5b5680', TR('▶ يلا نلعب!'), null, tvStart, 21);
  const warn = T - tvWarnT < 2.5;
  txt(ctx, warn ? TR('لازم يدخل لاعب واحد على الأقل من جواله') : !clicked ? TR('اضغط على الشاشة لتشغيل الصوت وملء الشاشة') : msg, 650, 528, warn ? 15 : 13, warn ? '#ffd23f' : 'rgba(255,255,255,.6)', 'center', null, 600);
}

const CTRL_ICON = { stick: 'joystick', tap: 'target', lr: 'previous', choice: 'menuGrid', draw: 'larger' };
function drawIntro(g) {
  const s = back(pt * 2.4);
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(s, s); ctx.translate(-W / 2, -H / 2);
  panel(ctx, 120, 30, 720, 480, 30, '#33246f');
  const th = gameThumb(g.meta, 640, 360);
  ctx.save(); rrect(ctx, 140, 48, 680, 170, 22); ctx.clip(); ctx.drawImage(th, 140, 48 - 120, 680, 383); const sh = ctx.createLinearGradient(0, 150, 0, 220); sh.addColorStop(0, 'rgba(51,36,111,0)'); sh.addColorStop(1, 'rgba(51,36,111,1)'); ctx.fillStyle = sh; ctx.fillRect(140, 150, 680, 70); ctx.restore();
  rrect(ctx, 156, 62, 112, 32, 16); ctx.fillStyle = 'rgba(14,6,40,.65)'; ctx.fill(); txt(ctx, TR('الجولة ') + (party.i + 1) + '/' + party.rounds, 212, 78, 15, '#ffd23f', 'center', null);
  if (g.meta.tag) { rrect(ctx, 700, 62, 104, 32, 16); ctx.fillStyle = g.meta.c2; ctx.fill(); txt(ctx, g.meta.tag, 752, 78, 15, '#1b1140', 'center', null); }
  title(ctx, g.title, W / 2, 232, 54, '#ffffff', shade(g.meta.c1, -0.2));
  txtWrap(ctx, g.desc, W / 2, 318, 640, 20, 'rgba(255,255,255,.93)');
  rrect(ctx, 310, 384, 340, 46, 23); ctx.fillStyle = 'rgba(43,165,232,.25)'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(43,165,232,.7)'; ctx.stroke();
  kicon(ctx, 'phone', 622, 407, 24); kicon(ctx, CTRL_ICON[g.controls] || 'gamepad', 594, 407, 22);
  txt(ctx, CTRL_TXT[g.controls] || '', 450, 407, 18, '#cdeeff', 'center', null);
  const prog = clamp(pt / 9, 0, 1);
  rrect(ctx, 250, 448, 460, 12, 6); ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fill();
  rrect(ctx, 250, 448, Math.max(12, 460 * (1 - prog)), 12, 6); ctx.fillStyle = '#ffd23f'; ctx.fill();
  ctx.restore();
  if (s > 0.98) tvBtn('i_go', 380, 470, 200, 46, '#6cc644', TR('جاهزين! يلا 🚀'), null, beginCount, 18);
}
function drawCount() {
  const n = 3 - Math.floor(pt), f = pt % 1;
  ctx.globalAlpha = clamp(1 - f, 0, 1) * 0.6; ctx.lineWidth = 14; ctx.strokeStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(W / 2, H / 2, 80 + f * 260, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1;
  const s = 1 + (1 - ease(f * 2.5)) * 1.1;
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(s, s); ctx.globalAlpha = clamp(1.4 - f, 0, 1);
  title(ctx, n > 0 ? String(n) : TR('يلا!'), 0, 0, 150, n > 0 ? '#ffd23f' : '#6cc644', n > 0 ? '#a3245f' : '#1f5f17');
  ctx.restore();
}
const MEDAL = ['#ffd23f', '#d7dbe8', '#e09a5b'];
function drawResult(g) {
  const rs = party.res, n = rs.length;
  const ph = Math.min(460, 130 + n * 46);
  const y0 = (H - ph) / 2;
  panel(ctx, 230, y0, 500, ph, 28, '#33246f');
  rrect(ctx, 330, y0 - 18, 300, 44, 22); ctx.fillStyle = '#ff4d6d'; ctx.fill(); rrect(ctx, 334, y0 - 15, 292, 16, 8); ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.fill();
  txt(ctx, TR('نتيجة ') + g.title, W / 2, y0 + 4, 22, '#fff', 'center', null);
  rs.forEach((r, i) => {
    const appear = (n - 1 - i) * 0.32; if (pt < appear) return;
    const a = ease((pt - appear) * 3); const y = y0 + 76 + i * 46;
    ctx.save(); ctx.globalAlpha = a; ctx.translate((1 - a) * 80, 0);
    rrect(ctx, 260, y - 20, 440, 40, 20); ctx.fillStyle = r.rank === 1 ? 'rgba(255,210,63,.2)' : 'rgba(255,255,255,.06)'; ctx.fill();
    circle(ctx, 676, y, 17, r.rank <= 3 ? MEDAL[r.rank - 1] : 'rgba(255,255,255,.18)');
    txt(ctx, r.rank, 676, y, 18, r.rank <= 3 ? '#3b1f00' : '#fff', 'center', null);
    blob(ctx, 630, y + 4, 14, r.p.color, { noShadow: true, happy: r.rank === 1 });
    txt(ctx, r.p.name, 600, y, 20, '#fff', 'right', null);
    rrect(ctx, 272, y - 14, 64, 28, 14); ctx.fillStyle = '#6cc644'; ctx.fill(); txt(ctx, '+' + r.pts, 304, y, 18, '#fff', 'center', null);
    ctx.restore();
  });
}
function drawScores() {
  const list = [...players.values()].sort((a, b) => b.score - a.score);
  const n = list.length, max = Math.max(1, ...list.map((p) => p.score));
  { const tw = LANG === 'en' ? 175 : 160; kicon(ctx, 'trophy', 480 + tw, 46, 34); title(ctx, TR('الترتيب العام'), 480, 46, 40, '#ffd23f', '#a3245f'); kicon(ctx, 'trophy', 480 - tw, 46, 34); }
  const R = party.rounds, done = party.i + 1, dg = Math.min(22, 640 / R);
  for (let i = 0; i < R; i++) { const x = W / 2 + (i - (R - 1) / 2) * dg; circle(ctx, x, 90, i < done ? 6 : 4, i < done - 1 ? '#ffd23f' : i === done - 1 ? '#fff' : 'rgba(255,255,255,.2)'); }
  txt(ctx, done >= R ? TR('آخر جولة خلصت… مين البطل؟ 🥁') : TR('الجولة ') + done + TR(' من ') + R, W / 2, 112, 15, 'rgba(255,255,255,.75)', 'center', null, 600);
  const rowH = Math.min(50, 390 / n), y0 = 130;
  const k = ease((pt - 0.3) / 1.3), m = ease((pt - 1.8) / 0.8);
  const order = list.slice().sort((a, b) => lerp(a.prevRank, list.indexOf(a), m) - lerp(b.prevRank, list.indexOf(b), m));
  for (const p of order.reverse()) {
    const ni = list.indexOf(p), oi = p.prevRank != null ? p.prevRank : ni;
    const y = y0 + lerp(oi, ni, m) * rowH + rowH / 2, h = rowH - 6;
    const rank = m < 0.5 ? oi : ni; const lead = rank === 0 && p.score > 0;
    rrect(ctx, 110, y - h / 2 + 4, 740, h, h / 2.4); ctx.fillStyle = 'rgba(8,3,25,.35)'; ctx.fill();
    rrect(ctx, 110, y - h / 2, 740, h, h / 2.4); ctx.fillStyle = lead ? '#5a3fa8' : '#352673'; ctx.fill();
    if (lead) { ctx.lineWidth = 3; ctx.strokeStyle = '#ffd23f'; ctx.stroke(); }
    circle(ctx, 822, y, h * 0.36, rank < 3 ? MEDAL[rank] : 'rgba(255,255,255,.15)'); txt(ctx, rank + 1, 822, y, h * 0.4, rank < 3 ? '#3b1f00' : '#fff', 'center', null);
    blob(ctx, 776, y + h * 0.12, h * 0.26, p.color, { noShadow: true, crown: lead && h > 36, happy: lead });
    txt(ctx, p.name, 748, y, Math.min(19, h * 0.45), p.online ? '#fff' : 'rgba(255,255,255,.45)', 'right', null);
    const sc = lerp(p.prev, p.score, k), bw = 330 * (sc / max);
    rrect(ctx, 250, y - h * 0.2, 330, h * 0.4, h * 0.2); ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fill();
    if (bw > 2) { const ww = Math.max(bw, h * 0.4); rrect(ctx, 580 - ww, y - h * 0.2, ww, h * 0.4, h * 0.2); ctx.fillStyle = p.color; ctx.fill(); rrect(ctx, 580 - ww + 3, y - h * 0.2 + 2, ww - 6, h * 0.12, h * 0.06); ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fill(); }
    txt(ctx, Math.round(sc), 205, y, Math.min(24, h * 0.55), '#fff', 'center', null);
    const d = p.score - p.prev;
    if (d > 0) { const s = back((pt - 0.2) * 3); if (s > 0) { ctx.save(); ctx.translate(146, y); ctx.scale(s, s); rrect(ctx, -27, -h * 0.29, 54, h * 0.58, h * 0.29); ctx.fillStyle = '#6cc644'; ctx.fill(); txt(ctx, '+' + d, 0, 0, Math.min(16, h * 0.38), '#fff', 'center', null); ctx.restore(); } }
    if (m >= 1 && oi !== ni) { ctx.fillStyle = ni < oi ? '#6cc644' : '#f2545b'; ctx.beginPath(); const dy = ni < oi ? -1 : 1; ctx.moveTo(866, y + dy * 8); ctx.lineTo(874, y - dy * 6); ctx.lineTo(858, y - dy * 6); ctx.closePath(); ctx.fill(); }
  }
}

function drawSelect() {
  const v = vip();
  title(ctx, TR('اختيار الألعاب'), W / 2, 40, 38, '#ffd23f', '#a3245f');
  if (v) { blob(ctx, 880, 44, 16, v.color, { noShadow: true, crown: true }); txt(ctx, v.name + TR(' عم يختار…'), 845, 40, 16, 'rgba(255,255,255,.85)', 'right', null, 600); }
  if (sel.m === 'menu') {
    const opts = [['5', '#8b5cf6'], ['10', '#8b5cf6'], ['15', '#8b5cf6'], ['20', '#8b5cf6'], ['30', '#8b5cf6'], [TR('الكل'), '#2ba5e8'], [TR('بختار'), '#ff4d6d']];
    opts.forEach(([t, col], i) => {
      const w = 112, x = W / 2 + ((opts.length - 1) / 2 - i) * (w + 12) - w / 2, y = 100;
      rrect(ctx, x, y + 7, w, 130, 22); ctx.fillStyle = shade(col, -0.35); ctx.fill(); rrect(ctx, x, y, w, 130, 22); ctx.fillStyle = col; ctx.fill(); rrect(ctx, x + 6, y + 5, w - 12, 40, 16); ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fill();
      tvZone('s_m' + i, x, y, w, 130, () => (i === 6 ? tvSel('pick') : tvSel('rand', [5, 10, 15, 20, 30, 999][i])), 22);
      emo(ctx, i === 6 ? '✋' : '🎲', x + w / 2, y + 48, 44);
      txt(ctx, t, x + w / 2, y + 104, t.length > 3 ? 24 : 34, '#fff', 'center', 'rgba(0,0,0,.25)');
    });
    tvBtn('s_back', 20, 14, 120, 40, '#64748b', TR('رجوع'), 'previous', tvBack, 15);
    txt(ctx, TR('ألعاب عشوائية… أو المسؤول بيختار بإيده'), W / 2, 282, 19, 'rgba(255,255,255,.85)', 'center', null, 600);
    txt(ctx, GAMES.length + TR(' لعبة متوفرة'), W / 2, 312, 15, 'rgba(255,255,255,.5)', 'center', null, 600);
    drawLib(-1, [], 340, 0.55);
    return;
  }
  if (sel.m === 'rand') {
    txt(ctx, '🎲 ' + randList.length + TR(' ألعاب عشوائية'), W / 2, 84, 22, '#fff', 'center', null);
    const n = randList.length, cols = n <= 10 ? 5 : n <= 20 ? 7 : 9, rows = Math.ceil(n / cols);
    const gap = 8, cw = Math.min(160, (900 - (cols - 1) * gap) / cols), chh = Math.min(cw * 0.66, (360 - (rows - 1) * gap) / rows), tw = cols * cw + (cols - 1) * gap;
    randList.forEach((gi, i) => {
      const appear = i * Math.min(0.08, 1.6 / n); if (T - randAt < appear) return;
      const s = back((T - randAt - appear) * 4); const col = i % cols, row = (i / cols) | 0;
      const x = W / 2 + tw / 2 - (col + 1) * cw - col * gap, y = 108 + row * (chh + gap);
      ctx.save(); ctx.translate(x + cw / 2, y + chh / 2); ctx.scale(s, s); ctx.translate(-cw / 2, -chh / 2);
      rrect(ctx, 0, 4, cw, chh, 12); ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fill();
      rrect(ctx, 0, 0, cw, chh, 12); ctx.save(); ctx.clip(); ctx.drawImage(gameThumb(GAMES[gi].meta, 320, 180), 0, (chh - cw * 0.5625) / 2, cw, cw * 0.5625); ctx.fillStyle = 'rgba(14,6,40,.55)'; ctx.fillRect(0, chh - 22, cw, 22); ctx.restore();
      circle(ctx, cw - 13, 13, 11, 'rgba(14,6,40,.7)'); txt(ctx, i + 1, cw - 13, 13, 12, '#fff', 'center', null);
      txt(ctx, GAMES[gi].title, cw / 2, chh - 11, Math.min(13, cw / 9), '#fff', 'center', null);
      ctx.restore();
    });
    tvBtn('r_back', 250, 484, 140, 44, '#64748b', TR('رجوع'), 'previous', tvBack, 16);
    tvBtn('r_mix', 402, 484, 170, 44, '#8b5cf6', TR('🔀 خلط جديد'), null, () => tvSel('rand', sel.n), 16);
    tvBtn('r_go', 584, 480, 170, 52, '#6cc644', TR('ابدأ'), 'forward', tvGo, 20);
    return;
  }
  drawLib(sel.f, sel.picks, 76, 1, true);
  const n = sel.picks.length, per = 18, pages = Math.ceil(GAMES.length / per), page = Math.floor(Math.max(0, sel.f) / per);
  rrect(ctx, 40, 476, 880, 54, 27); ctx.fillStyle = 'rgba(14,6,40,.55)'; ctx.fill();
  tvBtn('p_go', 48, 481, 130, 44, '#6cc644', TR('ابدأ') + (n ? ' ' + n : ''), 'forward', tvGo, 17);
  tvBtn('p_prev', 190, 481, 50, 44, '#2ba5e8', '', 'previous', () => { sel.f = Math.max(0, (page - 1) * per); sfx('tick'); }, 16);
  txt(ctx, (page + 1) + '/' + pages, 268, 503, 16, '#fff', 'center', null);
  tvBtn('p_next', 296, 481, 50, 44, '#2ba5e8', '', 'forward', () => { sel.f = Math.min(GAMES.length - 1, (page + 1) * per); sfx('tick'); }, 16);
  tvBtn('p_back', 358, 481, 110, 44, '#64748b', TR('رجوع'), 'previous', tvBack, 15);
  if (!n) txt(ctx, TR('اختار الألعاب اللي بدك ياها'), 695, 503, 16, 'rgba(255,255,255,.55)', 'center', null, 600);
  const tw = Math.min(40, 430 / Math.max(1, n));
  sel.picks.forEach((gi, i) => { const x = 900 - i * tw - tw / 2; emo(ctx, GAMES[gi].meta.emoji, x, 503, Math.min(28, tw * 0.72)); });
}
function drawLib(focus, picks, y0, alpha, zones) {
  const cols = 6, gap = 10, cw = (900 - (cols - 1) * gap) / cols, chh = cw * 0.72, tw = cols * cw + (cols - 1) * gap;
  const per = cols * 3, page = focus >= 0 ? Math.floor(focus / per) : 0;
  ctx.globalAlpha = alpha;
  GAMES.slice(page * per, page * per + per).forEach((g, k) => {
    const i = page * per + k, col = k % cols, row = (k / cols) | 0;
    if (alpha < 1 && row > 0) return;
    const x = W / 2 + tw / 2 - (col + 1) * cw - col * gap, y = y0 + row * (chh + gap);
    const f = zones ? tvFocusId === 'g' + i && T - tvKeyT < 12 : i === focus, cnt = picks.filter((q) => q === i).length;
    if (zones) tvZone('g' + i, x, y, cw, chh, () => { sel.f = i; const j = sel.picks.indexOf(i); if (j >= 0) sel.picks.splice(j, 1); else if (sel.picks.length < 30) { sel.picks.push(i); sfx('coin'); } }, 14);
    const s = f ? 1.07 + Math.sin(T * 6) * 0.02 : 1;
    ctx.save(); ctx.translate(x + cw / 2, y + chh / 2); ctx.scale(s, s); ctx.translate(-cw / 2, -chh / 2);
    rrect(ctx, 0, 5, cw, chh, 14); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fill();
    rrect(ctx, 0, 0, cw, chh, 14); ctx.save(); ctx.clip();
    ctx.drawImage(gameThumb(g.meta, 320, 180), 0, 0, cw, cw * 0.5625);
    ctx.fillStyle = '#251a55'; ctx.fillRect(0, cw * 0.5625 - 1, cw, chh); ctx.restore();
    txt(ctx, g.title, cw / 2, chh - 13, 13, '#fff', 'center', null);
    if (f || cnt) { rrect(ctx, 0, 0, cw, chh, 14); ctx.lineWidth = f ? 5 : 3; ctx.strokeStyle = f ? '#fff' : '#6cc644'; ctx.stroke(); }
    if (cnt) { circle(ctx, 16, 16, 13, '#6cc644'); kicon(ctx, 'checkmark', 16, 16, 16); }
    ctx.restore();
  });
  ctx.globalAlpha = 1;
}
function drawFinal() {
  const r = party.final || [];
  for (let i = 0; i < 3; i++) { const a = Math.sin(T * 0.7 + i * 2) * 0.35; ctx.save(); ctx.translate(W / 2 + (i - 1) * 220, -40); ctx.rotate(a); ctx.globalAlpha = 0.1; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(20, 0); ctx.lineTo(120, 620); ctx.lineTo(-120, 620); ctx.fill(); ctx.restore(); }
  ctx.globalAlpha = 1;
  title(ctx, TR('بطل السهرة!'), W / 2, 58, 58, '#ffd23f', '#a3245f');
  const spots = [[W / 2, 170, 0], [W / 2 - 210, 118, 1], [W / 2 + 210, 84, 2]];
  for (const [x, h, i] of spots) {
    const p = r[i]; if (!p) continue;
    const a = ease((pt - (2 - i) * 0.5) * 2); if (a <= 0) continue;
    const top = 470 - h * a, col = MEDAL[i];
    rrect(ctx, x - 86, top + 8, 172, 470 - top + 60, 16); ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fill();
    rrect(ctx, x - 86, top, 172, 470 - top + 60, 16); const g = ctx.createLinearGradient(0, top, 0, 540); g.addColorStop(0, shade(col, 0.2)); g.addColorStop(1, shade(col, -0.35)); ctx.fillStyle = g; ctx.fill();
    rrect(ctx, x - 80, top + 6, 160, 16, 8); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fill();
    title(ctx, i + 1, x, top + 48, 44, '#fff', shade(col, -0.45));
    const rr = i === 0 ? 46 : 34; const jump = i === 0 ? Math.abs(Math.sin(T * 4)) * 16 : 0;
    blob(ctx, x, top - rr - jump, rr, p.color, { happy: true, crown: i === 0 });
    namePill(ctx, p.name, x, top - rr * 3.3 - jump - (i === 0 ? 14 : 0), p.color, i === 0 ? 20 : 15);
    txt(ctx, p.score + TR(' نقطة'), x, top + 96, 18, 'rgba(40,20,0,.75)', 'center', null);
  }
  if (pt > 2) { tvBtn('f_again', 250, 486, 220, 44, '#6cc644', TR('العب كمان'), 'forward', () => { toLobby(); openSelect(); }, 17); tvBtn('f_home', 490, 486, 220, 44, '#2ba5e8', TR('رجوع للبداية'), 'home', toLobby, 17); }
}

// ---------- الحلقة الرئيسية ----------
const STEP = 1 / 60;
let last = performance.now(), acc = 0, slow = 0, avg = 16;
function frame(now) {
  requestAnimationFrame(frame);
  let dt = (now - last) / 1000; last = now; if (dt > 0.25) dt = 0.25;
  avg = lerp(avg, dt * 1000, 0.05);
  if (avg > 45 && quality > 0.7) { slow += dt; if (slow > 4) { quality *= 0.85; slow = 0; avg = 16; resize(); } } else slow = 0;
  acc += dt; let n = 0;
  while (acc >= STEP && n < 5) { update(STEP); acc -= STEP; n++; }
  if (n >= 5) acc = 0;
  draw();
}

cv.addEventListener('click', (e) => {
  audioInit(); clicked = true;
  const r = cv.getBoundingClientRect(), mx = ((e.clientX - r.left) / r.width) * W, my = ((e.clientY - r.top) / r.height) * H;
  const u = [...UIB].reverse().find((q) => mx >= q.x && mx <= q.x + q.w && my >= q.y && my <= q.y + q.h);
  if (u) { tvFocusId = u.id; tvPress(u); return; }
  const el = document.documentElement;
  if (!document.fullscreenElement && el.requestFullscreen) el.requestFullscreen().catch(() => {});
});
addEventListener('keydown', (e) => {
  audioInit(); clicked = true;
  const kc = e.keyCode, k = e.key;
  if (k === 'ArrowLeft' || kc === 37) { e.preventDefault(); return tvMove(-1, 0); }
  if (k === 'ArrowRight' || kc === 39) { e.preventDefault(); return tvMove(1, 0); }
  if (k === 'ArrowUp' || kc === 38) { e.preventDefault(); return tvMove(0, -1); }
  if (k === 'ArrowDown' || kc === 40) { e.preventDefault(); return tvMove(0, 1); }
  if ((k === 'Enter' || kc === 13) && tvFocusId) { const b = UIB.find((q) => q.id === tvFocusId); if (b) { e.preventDefault(); tvKeyT = T; return tvPress(b); } }
  if (k === 'Escape' || k === 'Backspace' || k === 'GoBack' || kc === 10009 || kc === 461 || kc === 8) { e.preventDefault(); return tvBack(); }
  if (e.key === 'Enter' && phase === 'lobby' && humans().length) openSelect();
  else if (e.key === 'Enter' && phase === 'select' && sel.m === 'rand' && randList.length) startParty(randList.slice());
  else if ((e.key === '+' || e.key === '=') && phase === 'lobby') { if (addBot()) lobbyUIAll(); }
  else if ((e.key === '-' || e.key === '_') && phase === 'lobby') { if (removeBot()) lobbyUIAll(); }
  else if (e.key === 'Enter' && phase === 'intro') beginCount();
  else if (e.key === 'm' || e.key === 'M') toggleMute();
  else if ((e.key === 'l' || e.key === 'L') && phase === 'lobby') toggleLang();
  else if ((e.key === 'n' || e.key === 'N') && phase === 'lobby') { newsOpen = !newsOpen; markNews(); }
  else if ((e.key === 'p' || e.key === 'P' || e.key === ' ') && BETWEEN.includes(phase)) betweenCmd('pause');
  else if ((e.key === 'p' || e.key === 'P' || e.key === ' ') && ['play', 'count', 'intro'].includes(phase)) { tvMenu ? closeTvMenu() : openTvMenu(); }
  else if ((e.key === 'q' || e.key === 'Q') && BETWEEN.includes(phase)) betweenCmd('qr');
  else if (e.key === 'f' || e.key === 'F') { const el = document.documentElement; if (el.requestFullscreen) el.requestFullscreen().catch(() => {}); }
});
if (matchMedia('(pointer:coarse)').matches && innerWidth < 700) document.getElementById('mob').style.display = 'block';

TR_READY = true; setDir(); transDOM();
onSpr(() => { for (const k in _layers) delete _layers[k]; for (const k in _thumbCache) delete _thumbCache[k]; if (cv.width) makeBG(); }); sprInit();
resize(); connect(); requestAnimationFrame(frame);
