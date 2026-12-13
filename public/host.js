// لمّة - الشاشة الكبيرة: اللوبي، تسلسل الجولات، النتائج
'use strict';
const cv = document.getElementById('c');
const ctx = cv.getContext('2d');
let K = 1, quality = 1, bg = null, clicked = false;

// ---------- الحجم والجودة (تتأقلم تلقائياً مع الأجهزة الضعيفة) ----------
// جوال واقف بالطول: منلف الشاشة 90° لتعبّي الجوال كله (واللمس بيتحوّل معها)
let ROT = false;
function evPos(e) {
  const r = cv.getBoundingClientRect();
  if (ROT) return [((e.clientY - r.top) / r.height) * W, ((r.right - e.clientX) / r.width) * H];
  return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H];
}
function resize() {
  ROT = innerHeight > innerWidth * 1.15 && matchMedia('(pointer:coarse)').matches;
  document.body.classList.toggle('rot', ROT);
  const aw = ROT ? innerHeight : innerWidth, ah = ROT ? innerWidth : innerHeight;
  const s = Math.min(aw / W, ah / H);
  const cw = Math.floor(W * s), ch = Math.floor(H * s);
  cv.style.width = cw + 'px'; cv.style.height = ch + 'px'; cv.style.transform = ROT ? 'translate(-50%,-50%) rotate(90deg)' : ''; cv.style.position = ROT ? 'fixed' : ''; cv.style.left = ROT ? '50%' : ''; cv.style.top = ROT ? '50%' : '';
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const iw = Math.max(480, Math.min(Math.round(Math.max(cw * dpr, 1280) * quality), 1920));
  K = iw / W; cv.width = iw; cv.height = Math.round(H * K);
  makeBG(); if (typeof R3D !== 'undefined') R3D.size();
}
function makeBG() {
  bg = document.createElement('canvas'); bg.width = cv.width; bg.height = cv.height;
  const b = bg.getContext('2d'); b.scale(K, K);
  const g = b.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3b2296'); g.addColorStop(0.55, '#24135f'); g.addColorStop(1, '#140a36');
  b.fillStyle = g; b.fillRect(0, 0, W, H);
  if (typeof drawLobbyScene === 'function') { // منظر غروب مرسوم بالكود: حاد بأي دقة شاشة
    drawLobbyScene(b, W, H, { seed: 31 });
    const t = b.createLinearGradient(0, 0, 0, H); t.addColorStop(0, 'rgba(10,6,36,.05)'); t.addColorStop(1, 'rgba(10,6,36,.18)'); b.fillStyle = t; b.fillRect(0, 0, W, H);
    return;
  }
  if (gOK() && GUI.bg.lobby) {
    // خلفية LayerLab: جرف أزرق وحلبة حجرية، مع تعتيم ناعم لتبيّن اللوحات
    b.drawImage(GUI.bg.lobby, 0, 0, W, H);
    const t = b.createLinearGradient(0, 0, 0, H); t.addColorStop(0, 'rgba(10,30,80,.35)'); t.addColorStop(0.6, 'rgba(8,24,66,.25)'); t.addColorStop(1, 'rgba(6,16,46,.6)'); b.fillStyle = t; b.fillRect(0, 0, W, H);
    const v = b.createRadialGradient(W / 2, H / 2, H * 0.4, W / 2, H / 2, H * 1.0); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,8,30,.5)'); b.fillStyle = v; b.fillRect(0, 0, W, H);
    return;
  }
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
  else if (typeof STREAM !== 'undefined') {
    if (m.t === 'vjoin') STREAM.join(m.vid); else if (m.t === 'vleave') STREAM.leave(m.vid); else if (m.t === 'vsig') STREAM.sig(m.vid, m.d);
  }
  if (m.t === 'room' && m.ice && typeof STREAM !== 'undefined') STREAM.setIce(m.ice);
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
function freeChar() { const used = new Set([...players.values()].map((q) => q.av && q.av.a)), free = []; for (let i = 0; i < nAnimals(); i++) if (!used.has(i)) free.push(i); return free.length ? pick(free) : randi(0, nAnimals() - 1); }
function addBot() {
  if (players.size >= 8 || (phase !== 'lobby' && !BETWEEN.includes(phase))) return false;
  const used = new Set([...players.values()].map((q) => q.name));
  const name = BOT_NAMES.find((n) => !used.has(n)) || TR('بوت');
  const pid = 'bot' + Math.random().toString(36).slice(2, 8);
  const usedC = new Set([...players.values()].map((q) => q.ci)); let ci = 0; while (usedC.has(ci)) ci++;
  const b = { pid, name, ci, color: COLORS[ci], online: true, bot: true, score: 0, prev: 0, join: 1e6 + joinOrder++, in: { x: 0, y: 0, a: 0 }, lastUI: null, bounce: 1, poke: 0, ai: {}, av: { a: freeChar(), hat: Math.random() < 0.7 ? randi(1, HATS.length - 1) : 0, face: Math.random() < 0.4 ? randi(1, FACES.length - 1) : 0, fit: Math.random() < 0.6 ? randi(1, FITS.length - 1) : 0 } };
  players.set(pid, b); AVT[b.color] = b.av;
  sfx('join'); return true;
}
function removeBot() {
  if (phase !== 'lobby' && !BETWEEN.includes(phase)) return false;
  const bots = [...players.values()].filter((p) => p.bot).sort((a, b) => b.join - a.join);
  if (!bots.length) return false; delete AVT[bots[0].color]; players.delete(bots[0].pid); sfx('poke'); return true;
}

function addPlayer(pid, name) {
  if (audience.has(pid)) return addAudience(pid, name);
  let p = players.get(pid);
  if (p) {
    p.name = name; p.online = true; p.bounce = 1; sfx('join');
    if (phase === 'lobby') lobbyUIAll(); else if (p.lastUI) net.to(pid, p.lastUI);
    return;
  }
  if (players.size >= 8 && !(phase === 'lobby' && removeBot())) { if (audience.size < 60) addAudience(pid, name); else net.send({ t: 'kick', pid, e: 'full' }); return; }
  const used = new Set([...players.values()].map((q) => q.ci)); let ci = 0; while (used.has(ci)) ci++;
  p = { pid, name, ci, color: COLORS[ci], online: true, score: 0, prev: 0, join: joinOrder++, in: { x: 0, y: 0, a: 0 }, lastUI: null, bounce: 1, poke: 0, av: { a: freeChar(), hat: 0, face: 0, fit: 0 } };
  AVT[p.color] = p.av;
  players.set(pid, p); sfx('join');
  if (phase === 'lobby') lobbyUIAll();
  else setUI(p, { layout: 'info', title: TR('أهلاً ') + name + '! 👋', text: TR('في لعبة شغالة هلق، رح تدخل معنا بالجولة الجاية'), avatar: true });
  if (typeof BETWEEN !== 'undefined' && BETWEEN.includes(phase)) vipBetween();
}
function playerLeft(pid) {
  if (typeof RTCIN !== 'undefined') RTCIN.drop(pid);
  if (audience.has(pid)) { audience.delete(pid); return; }
  const p = players.get(pid); if (!p) return;
  p.online = false; p.in = { x: 0, y: 0, a: 0 };
  if (BETWEEN.includes(phase)) vipBetween();
  if (phase === 'lobby') { delete AVT[p.color]; players.delete(pid); promoteAud(); lobbyUIAll(); }
}
// ---------- نمط الفرق: أحمر ضد أزرق ----------
const TEAMS = [{ n: 'الفريق الأحمر', c: '#ff3b5c', d: '#a3122e', e: '🔴' }, { n: 'الفريق الأزرق', c: '#2f8bff', d: '#14479c', e: '🔵' }];
let teamMode = false; const teamSc = [0, 0], teamPrev = [0, 0];
function ensureTeams() {
  for (const k in TEAM_RING) delete TEAM_RING[k];
  if (!teamMode) return;
  const L = [...players.values()].sort((a, b) => a.join - b.join), cnt = [0, 0];
  for (const p of L) if (p.team === 0 || p.team === 1) cnt[p.team]++;
  for (const p of L) if (p.team !== 0 && p.team !== 1) { p.team = cnt[0] <= cnt[1] ? 0 : 1; cnt[p.team]++; }
  for (const p of L) TEAM_RING[p.color] = TEAMS[p.team].c;
}
function setTeams(on) { teamMode = !!on; if (teamMode) online().forEach((p, i) => (p.team = i % 2)); ensureTeams(); sfx(teamMode ? 'whoosh' : 'tick'); lobbyUIAll(); }
function switchTeam(p) { if (!teamMode) return; p.team = p.team === 1 ? 0 : 1; p.bounce = 1; sfx('poke'); ensureTeams(); lobbyUIAll(); }
function shuffleTeams() { shuffle(online().slice()).forEach((p, i) => { p.team = i % 2; p.bounce = 1; }); sfx('whoosh'); ensureTeams(); lobbyUIAll(); }
function teamName(t) { return TR(TEAMS[t].n); }
function takenColors(p) { return [...players.values()].filter((q) => q !== p).map((q) => q.ci); }
function lobbyUIAll() {
  const v = vip(); const nb = online().filter((p) => p.bot).length; ensureTeams();
  for (const p of online()) {
    const hum = online().filter((q) => !q.bot), base = { layout: 'lobby', ci: p.ci, taken: takenColors(p), title: TR('أنت جوّا! 🎉'), ready: !!p.ready, nReady: hum.filter((q) => q.ready).length, nHum: hum.length, teams: teamMode, team: teamMode ? p.team : null, teamName: teamMode ? TEAMS[p.team].e + ' ' + teamName(p.team) : '' };
    setUI(p, p === v
      ? Object.assign(base, { vip: true, bots: nb, free: 8 - players.size, text: TR('أنت المسؤول 👑 لما الكل يدخل، اضغط «اختيار الألعاب»') })
      : Object.assign(base, { text: TR('اختار لونك، واستنى ') + (v ? v.name : '') + TR(' يختار الألعاب') }));
  }
}
function setColor(p, i) {
  i = i | 0; if (i < 0 || i >= COLORS.length || i === p.ci) return;
  if ([...players.values()].some((q) => q !== p && q.ci === i)) return;
  delete AVT[p.color]; p.ci = i; p.color = COLORS[i]; AVT[p.color] = p.av; p.bounce = 1; sfx('poke'); ensureTeams();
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
  const picks = Array.isArray(d.picks) ? d.picks.map((x) => x | 0).filter((x) => x >= 0 && x < GAMES.length).slice(0, GAMES.length) : [];
  const f = (d.f | 0) >= 0 && (d.f | 0) < GAMES.length ? d.f | 0 : -1;
  if (m === 'rand' && (sel.m !== 'rand' || sel.n !== n || sel.r !== (d.r | 0))) { randList = buildRandom(n); randAt = T; sfx('whoosh'); }
  if (m === 'pick' && picks.length > sel.picks.length) sfx('coin');
  if (f !== sel.f && f >= 0) sfx('tick');
  sel = { m, n, picks, f, r: d.r | 0 };
}

function handleInput(pid, d) {
  if (d && d.rtc) { if (typeof RTCIN !== 'undefined') RTCIN.sig(pid, d.rtc); return; }
  const au = audience.get(pid); if (au && d && typeof d === 'object') return audInput(au, d);
  const p = players.get(pid); if (!p || !d || typeof d !== 'object') return;
  if (typeof d.x === 'number') p.in.x = clamp(d.x, -1, 1);
  if (typeof d.y === 'number') p.in.y = clamp(d.y, -1, 1);
  if (d.a != null) p.in.a = d.a ? 1 : 0;
  if (d.b != null) p.in.b = d.b ? 1 : 0;
  if (d.pg) { net.to(pid, { t: 'pong', v: d.pg }); return; }
  if (okLang(d.lang)) { if (p.lang !== d.lang) { p.lang = d.lang; sendUI(p); } return; }
  if (phase === 'lobby') {
    if (d.poke) { p.bounce = 1; p.poke = 1; sfx('poke'); }
    if (d.ready != null) { p.ready = !!d.ready; p.bounce = 1; sfx(p.ready ? 'ding' : 'poke'); lobbyUIAll(); }
    if (d.color != null) { setColor(p, d.color); lobbyUIAll(); }
    if (d.animal != null) { const a = d.animal | 0; if (a >= 0 && a < nAnimals()) { p.av.a = a; delete p.av.s; p.bounce = 1; sfx('poke'); lobbyUIAll(); } }
    if (d.s && typeof amValid === 'function') { const sp = amValid(d.s); if (sp) { p.av.s = sp; p.bounce = 1; if (!d.quiet) sfx('poke'); lobbyUIAll(); } }
    for (const [k, L] of [['hat', HATS], ['face', FACES], ['fit', FITS]]) if (d[k] != null) { const a = d[k] | 0; if (a >= 0 && a < L.length) { p.av[k] = a; p.bounce = 1; sfx('poke'); lobbyUIAll(); } }
    if (d.bot && isVip(p)) { if (d.bot > 0 ? addBot() : removeBot()) lobbyUIAll(); }
    if (d.pickGames && isVip(p)) openSelect();
    if (d.teams != null && isVip(p)) setTeams(!teamMode);
    if (d.shuffleTeams && isVip(p)) shuffleTeams();
    if (d.team) switchTeam(p);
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
let phase = 'lobby', pt = 0, party = null, T = 0, slowT = 0, zoomF = null;
const ORD = [TR('الأول'), TR('الثاني'), TR('الثالث'), TR('الرابع'), TR('الخامس'), TR('السادس'), TR('السابع'), TR('الثامن')];
const CTRL_TXT = { stick: TR('عصا تحكم + زر'), tap: TR('زر كبير'), lr: TR('زرّين: يمين ويسار'), choice: TR('أزرار ملونة'), draw: TR('لوحة رسم أو إيموجي'), write: TR('كتابة من الجوال') };
function setPhase(ph) { if (WIPE_PH.includes(ph) && ph !== phase) trans = 0.5; phase = ph; pt = 0; if (typeof audience !== 'undefined' && audience.size) setTimeout(audUIAll, 0); }

// إحصائيات: شو عم ينلعب (بدون أسماء ولا معلومات شخصية)
function ev(e, d) { try { if (typeof TEST_BUILD !== 'undefined' || !/^https?:$/.test(location.protocol) || /claude/.test(location.hostname)) return; const b = JSON.stringify(Object.assign({ e }, d || {})); navigator.sendBeacon ? navigator.sendBeacon('/api/ev', b) : fetch('/api/ev', { method: 'POST', body: b, keepalive: true }); } catch (x) {} }
function evGameEnd(kind) { if (!party || !party.game || !party.gT) return; ev(kind, { g: party.game.id, s: Math.round((Date.now() - party.gT) / 1000) }); party.gT = 0; }
function startParty(list) {
  if (!humans().length || !list.length) return;
  ev('party', { n: humans().length, k: list.length });
  for (const p of players.values()) { p.score = 0; p.prev = 0; p.prevRank = 0; }
  teamSc[0] = teamSc[1] = teamPrev[0] = teamPrev[1] = 0; ensureTeams();
  party = { rounds: list.length, i: 0, list, game: null, ps: [], res: [] };
  sfx('whoosh'); startGame();
}
function startGame() {
  const g = GAMES[party.list[party.i]];
  flyers.length = 0; parts.length = 0; fxs.length = 0;
  party.game = g; party.ps = online(); party.hyped = false; party.gT = Date.now(); ev('gs', { g: g.id, n: online().length }); slowT = 0; ensureTeams(); party.mr = 1; party.mrSc = null;
  for (const p of party.ps) { p.in = { x: 0, y: 0, a: 0 }; p.ai = {}; }
  g.over = false; g.ranking = null; g.init(party.ps);
  setPhase('intro');
  for (const p of players.values()) {
    if (party.ps.includes(p)) setUI(p, { layout: 'howto', tag: TR('جولة ') + (party.i + 1) + '/' + party.rounds, title: g.title, goal: g.desc, how: g.hint, ctrl: g.layout || g.controls, ctrlTxt: CTRL_TXT[g.controls] || '', text: g.hint, btn: isVip(p) ? TR('جاهزين! يلا 🚀') : null });
    else setUI(p, { layout: 'info', title: TR('استنى شوي ⏳'), text: TR('رح تدخل معنا بالجولة الجاية'), avatar: true });
  }
}
function beginCount() {
  if (phase !== 'intro') return;
  if (introVid) { try { introVid.pause(); } catch (e) {} }
  setPhase('count'); sfx('tick');
  const g = party.game;
  for (const p of party.ps) setUI(p, g.ui ? g.ui(p) : { layout: g.controls, label: g.label, title: g.title, counter: g.counter });
}
// ألعاب الإقصاء قصيرة: منلعبها كذا جولة ومنجمع النقاط
const MULTI = { sumo: 3, meteor: 3, bumper: 3, potato: 3, floor: 3, snake: 3, monster: 3, highway: 3, arrows: 3, balance: 3, bombs: 2, frogs: 3, rope: 2, dino: 2, race: 2, maze: 2, park: 2, koth: 2, noodle: 2, bowling: 2 };
function mrNext() {
  const g = party.game, M = MULTI[g.id]; if (!M || !g.ranking || !g.ranking.length) return false;
  party.mr = party.mr || 1; party.mrSc = party.mrSc || {}; const n = party.ps.length;
  for (const r of g.ranking) party.mrSc[r.pid] = (party.mrSc[r.pid] || 0) + (n - r.rank + 1) * 10;
  party.mrLast = g.ranking;
  if (party.mr < M) {
    party.mr++; flyers.length = 0; parts.length = 0; fxs.length = 0;
    for (const p of party.ps) { p.in = { x: 0, y: 0, a: 0 }; p.ai = {}; }
    g.over = false; g.ranking = null; g.endAt = null; g.init(party.ps); setPhase('count');
    for (const p of party.ps) setUI(p, g.ui ? g.ui(p) : { layout: g.controls, label: g.label, title: g.title + ' • ' + TR('جولة ') + party.mr + '/' + M, counter: g.counter });
    return true;
  }
  const last = {}; party.mrLast.forEach((r) => (last[r.pid] = r.rank));
  g.ranking = rankBy(party.ps, (p) => (party.mrSc[p.pid] || 0) * 100 - (last[p.pid] || 9));
  party.mr = 1; party.mrSc = null; return false;
}
function finishGame() {
  musicStop(); evGameEnd('ge');
  const g = party.game; const rk = g.ranking || [];
  const res = [];
  [...players.values()].sort((a, b) => b.score - a.score).forEach((p, i) => (p.prevRank = i));
  for (const r of rk) { const p = players.get(r.pid); if (!p) continue; const pts = POINTS[r.rank - 1] || 1; p.prev = p.score; p.score += pts; res.push({ p, rank: r.rank, pts }); }
  res.sort((a, b) => a.rank - b.rank);
  party.res = res; sfx('win'); audJudge(res);
  party.teamRes = null;
  if (teamMode) { // نقاط الفريق = معدّل نقاط أعضائه × نص عدد اللاعبين (عادل إذا الفرق مش متساوية)
    const tp = [0, 1].map((t) => { const m = res.filter((r) => r.p.team === t); return m.length ? Math.round((m.reduce((a, r) => a + r.pts, 0) / m.length) * (res.length / 2)) : 0; });
    teamPrev[0] = teamSc[0]; teamPrev[1] = teamSc[1]; teamSc[0] += tp[0]; teamSc[1] += tp[1]; party.teamRes = tp;
  }
  for (const r of res) {
    const top = r.rank === 1, tl = teamMode ? '  •  ' + TEAMS[r.p.team].e + ' +' + party.teamRes[r.p.team] : '';
    setUI(r.p, { layout: 'info', mood: top ? 'good' : null, title: top ? TR('ربحت! 🏆') : TR('المركز ') + (ORD[r.rank - 1] || r.rank), text: '+' + r.pts + TR(' نقاط  •  المجموع ') + r.p.score + tl, avatar: true });
  }
  setPhase('result'); vipBetween();
}
// ---------- الجمهور: اللي بيدخل بعد الـ8 بيشجّع ويتوقّع مين رح يربح ----------
const audience = new Map();
const AUD_REACT = ['👏', '😂', '😱', '🔥', '❤️', '🎉'];
const audFx = [];
function addAudience(pid, name) {
  let a = audience.get(pid); if (!a) { a = { pid, name, online: true, vote: null, pts: 0, right: null }; audience.set(pid, a); sfx('join'); }
  a.name = name; a.online = true; audUI(a);
}
function audCanVote() { return party && party.game && ['intro', 'count'].includes(phase); }
function audUI(a) {
  if (!a.online) return; const l = a.lang || LANG, ps = audCanVote() ? party.ps : null, vp = a.vote && players.get(a.vote);
  let text = TR('شجّعوا من جوالكم! كل ضغطة بتطلع عالشاشة');
  if (ps) text = a.vote ? TR('توقّعك: ') + (vp ? vp.name : '') + ' 🤞' : TR('مين رح يربح هالجولة؟ توقّع!');
  else if (phase === 'result' && a.right != null) text = a.right ? TR('توقّعت صح! 🎉 +1') : TR('مش هالمرة 😅');
  else if (phase === 'lobby') text = TR('الغرفة مليانة، فإنت من الجمهور. إذا فضي مكان بتدخل تلعب');
  const u = { t: 'ui', layout: 'audience', title: TR('أنت من الجمهور 🎉'), text, pts: a.pts, react: AUD_REACT, vote: ps ? ps.map((p) => ({ pid: p.pid, name: p.name, color: p.color })) : null, voted: a.vote };
  net.to(a.pid, Object.assign(trDeep(u, l), { lang: l }));
}
function audUIAll() { for (const a of audience.values()) audUI(a); }
function audInput(a, d) {
  if (d.pg) { net.to(a.pid, { t: 'pong', v: d.pg }); return; }
  if (okLang(d.lang)) { a.lang = d.lang; audUI(a); return; }
  if (d.react != null) {
    const e = AUD_REACT[d.react | 0]; if (!e) return; const now = performance.now(); if (now - (a.lastR || 0) < 220) return; a.lastR = now;
    audFx.push({ e, x: rand(70, W - 70), y: H + 24, vx: rand(-25, 25), vy: rand(-230, -170), life: 2.4, s: rand(30, 42), wob: rand(0, 6) }); if (audFx.length > 45) audFx.shift();
    return;
  }
  if (d.vote && audCanVote() && players.has(String(d.vote))) { a.vote = String(d.vote); audUI(a); }
}
function audJudge(res) {
  const w = res[0] && res[0].p; let n = 0, voters = 0;
  for (const a of audience.values()) { if (a.vote) { voters++; a.right = !!(w && a.vote === w.pid); if (a.right) { a.pts++; n++; } } else a.right = null; a.vote = null; }
  party.aud = { n, voters }; setTimeout(audUIAll, 50);
}
function promoteAud() {
  if (phase !== 'lobby') return;
  for (const a of [...audience.values()]) { if (players.size >= 8) break; if (!a.online) continue; audience.delete(a.pid); addPlayer(a.pid, a.name); }
}
function updAud(dt) { for (let i = audFx.length - 1; i >= 0; i--) { const f = audFx[i]; f.life -= dt; f.x += (f.vx + Math.sin((2.4 - f.life) * 5 + f.wob) * 30) * dt; f.y += f.vy * dt; if (f.life <= 0) audFx.splice(i, 1); } }
function drawAud(c) {
  for (const f of audFx) { c.globalAlpha = Math.min(1, f.life * 1.5); emo(c, f.e, f.x, f.y, f.s); } c.globalAlpha = 1;
  if (audience.size && !['final'].includes(phase)) { const n = [...audience.values()].filter((a) => a.online).length; if (n) { const x = phase === 'lobby' ? 180 : 74, y = phase === 'lobby' ? 522 : H - 22; if (phase === 'play' || phase === 'scores') { rrect(c, x - 62, y - 14, 124, 28, 14); c.fillStyle = 'rgba(6,18,52,.72)'; c.fill(); txt(c, '👥 ' + TR('الجمهور: ') + n, x, y, 14, '#fff', 'center', null); } } }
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
  if (teamMode) { const w = teamSc[0] === teamSc[1] ? -1 : teamSc[0] > teamSc[1] ? 0 : 1; party.teamWin = w; for (const p of ranked) setUI(p, { layout: 'info', mood: p.team === w ? 'good' : null, title: w < 0 ? TR('تعادل! 🤝') : p.team === w ? TR('فريقك ربح! 🏆') : TR('فريقك خسر 😅'), text: TEAMS[0].e + ' ' + teamSc[0] + '  —  ' + teamSc[1] + ' ' + TEAMS[1].e, avatar: true, btn: isVip(p) ? TR('رجوع للبداية') : null }); }
  sfx('win'); setTimeout(() => sfx('win'), 700);
  setPhase('final');
}
function toLobby() {
  musicStop(); evGameEnd('gq');
  for (const [pid, p] of players) if (!p.online) { delete AVT[p.color]; players.delete(pid); }
  for (const p of players.values()) { p.score = 0; p.prev = 0; }
  hold = false; showJoin = false; party = null; for (const p of players.values()) p.ready = false; setPhase('lobby'); lobbyUIAll();
}

function update(dt) {
  flashA = Math.max(0, flashA - dt * 2.2);
  T += dt; pt += dt; updParts(dt); updFlyers(dt); updFx(dt); trans = Math.max(0, trans - dt); updAud(dt);
  shakeAmt = Math.max(0, shakeAmt - dt * 40);
  for (const p of players.values()) { p.bounce = Math.max(0, p.bounce - dt * 2); p.poke = Math.max(0, p.poke - dt * 1.5); }
  if (tvMenu && phase !== 'play') { pt -= dt; return; }
  if (phase === 'intro' && pt > 12) beginCount();
  else if (phase === 'count') {
    const n = Math.floor(pt);
    if (n !== Math.floor(pt - dt) && n < 3) sfx('tick');
    if (pt >= 3) { setPhase('play'); sfx('go'); musicStart(); party.game.start && party.game.start(); }
  } else if (phase === 'play') {
    if (tvMenu) return;
    if (!party.hyped && party.game.endAt != null) { party.hyped = true; if (lastKO && performance.now() - lastKO.t < 800) { slowT = 1.4; zoomF = { x: lastKO.x, y: lastKO.y }; sfx('whoosh'); } }
    const gdt = slowT > 0 ? dt * 0.35 : dt; slowT = Math.max(0, slowT - dt);
    if (party.game.bot) for (const p of party.ps) if (p.bot) party.game.bot(p, gdt);
    party.game.update(gdt);
    if (party.game.over && !mrNext()) finishGame();
  } else if (phase === 'result' && pt > 5) setPhase('scores');
  else if (phase === 'scores' && pt > 6) { if (hold || showJoin) setPhase('paused'); else nextRound(); }
  else if (phase === 'final') {
    if (Math.random() < 0.5) confetti(2);
    if (Math.random() < dt * 2.4) { const x = rand(90, 870), y = rand(70, 250), cols = [pick(COLORS), pick(COLORS), '#fff']; burst(x, y, cols, 34, 330, 1, 5); sparkle(x, y, 110); if (Math.random() < 0.5) sfx('plop'); }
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
let last3d = performance.now();
function draw() {
  const g = party && party.game, inGame = ['intro', 'count', 'play', 'result'].includes(phase);
  const use3d = !!(g && inGame && R3D.on && R3D.ready);
  const ovl3d = !use3d && R3D.on && R3D.ready && ['lobby', 'scores', 'final'].includes(phase) && !newsOpen && !tvMenu && !(trans > 0) && !showJoin;
  R3D.show(use3d || ovl3d);
  ctx.setTransform(1, 0, 0, 1, 0, 0); if (use3d) ctx.clearRect(0, 0, cv.width, cv.height); else ctx.drawImage(bg, 0, 0);
  const sx = shakeAmt ? rand(-1, 1) * shakeAmt : 0, sy = shakeAmt ? rand(-1, 1) * shakeAmt : 0;
  ctx.setTransform(K, 0, 0, K, sx * K, sy * K);
  UIB = []; uiFrame++;
  emoRaw = !!(g && (g.controls === 'choice' || g.controls === 'draw') && inGame);
  if (['lobby', 'select', 'scores', 'paused', 'final'].includes(phase)) ambient();
  const cam = phase === 'play' && slowT > 0 && zoomF;
  const camT = (c) => { if (!cam) return; const k = Math.min(1, (1.4 - slowT) * 5) * Math.min(1, slowT * 4), z = 1 + 0.32 * k, hw = W / (2 * z), hh = H / (2 * z), fx = lerp(W / 2, clamp(zoomF.x, hw, W - hw), k), fy = lerp(H / 2, clamp(zoomF.y, hh, H - hh), k); c.save(); c.translate(W / 2, H / 2); c.scale(z, z); c.translate(-fx, -fy); };
  if (use3d) {
    // العالم بينرسم عاللوح، والشخصيات بتنسحب لتصير 3D
    const w = R3D.begin(ctx, g); w.setTransform(K, 0, 0, K, sx * K, sy * K); camT(w);
    drawTheme(g, w); g.draw(w); drawParts(w); drawFx(w); drawFlyers(w); if (cam) w.restore();
    R3D.end(); const now = performance.now(), dt3 = (window.R3D_DT || Math.min(0.05, (now - last3d) / 1000)) * (slowT > 0 ? 0.35 : 1); last3d = now;
    R3D.render(g, dt3); R3D.overlay(ctx);
    if (phase === 'intro') { dim(0.62); drawIntro(g); }
    else if (phase === 'count') { dim(0.3); drawCount(); }
    else if (phase === 'play') { drawAtmos(g); roundPill(); }
    else if (phase === 'result') { dim(0.62); drawResult(g); }
    emoRaw = false;
  } else {
  if (ovl3d) R3D.beginOverlay(ctx);
  camT(ctx);
  if (phase === 'lobby') drawLobby();
  else if (phase === 'select') drawSelect();
  if (inGame) { drawTheme(g); llTD(g); }
  if (phase === 'lobby') {} else if (phase === 'intro') { inked(() => g.draw(ctx)); dim(0.62); drawIntro(g); }
  else if (phase === 'count') { inked(() => g.draw(ctx)); dim(0.3); drawCount(); if (party.mr > 1) title(ctx, TR('الجولة ') + party.mr + TR(' من ') + MULTI[g.id], 480, 150, 40, '#ffd23f', '#1b2a57'); }
  else if (phase === 'play') { inked(() => g.draw(ctx)); drawAtmos(g); roundPill(); }
  else if (phase === 'result') { inked(() => g.draw(ctx)); dim(0.62); drawResult(g); }
  else if (phase === 'scores' || phase === 'paused') { if (showJoin) { ctx.save(); ctx.translate(190, 40); ctx.scale(0.8, 0.8); drawScores(); ctx.restore(); } else drawScores(); }
  else if (phase === 'final') drawFinal();
  if (ovl3d) { R3D.end(); const now = performance.now(), dt3 = window.R3D_DT || Math.min(0.05, (now - last3d) / 1000); last3d = now; R3D.render(null, dt3); R3D.overlay(ctx); } else last3d = performance.now();
  drawParts(ctx); drawFx(ctx); drawFlyers(ctx); drawAud(ctx); emoRaw = false; LL_HOOK = null;
  if (cam) ctx.restore();
  }
  if (cam) { const k = Math.min(1, (1.4 - slowT) * 5) * Math.min(1, slowT * 4); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, 34 * k); ctx.fillRect(0, H - 34 * k, W, 34 * k); }
  if (flashA > 0.01 && phase === 'play') { ctx.fillStyle = `rgba(255,250,230,${flashA * 0.55})`; ctx.fillRect(0, 0, W, H); }
  drawBetween();
  if (trans > 0) drawWipe();
  if (['play', 'count'].includes(phase)) drawPauseBtn();
  if (tvMenu) drawTvMenu();
  if (newsOpen) { UIB = []; drawNews(); tvZone('newsX', 0, 0, W, H, () => { newsOpen = false; }); }
  else if (labOpen && phase === 'lobby') { UIB = []; drawLab(); }
  if (tvFocusId && !UIB.some((b) => b.id === tvFocusId)) tvFocusId = null;
  if (!netOK) { ctx.fillStyle = 'rgba(242,84,91,.95)'; ctx.fillRect(0, H - 34, W, 34); txt(ctx, TR('انقطع الاتصال بالسيرفر… عم نحاول نرجع'), W / 2, H - 17, 17); }
}
// ألعاب الملعب بستايل LayerLab: وين الساحة، وأي إقليم حواليها
const LL_TD = {
  race: (g) => ({ layer: 'race-bg', area: { x: 40, y: g.y0, w: 880, h: g.lh * g.rs.length }, bio: 'forest', r: 10 }),
  bumper: (g) => ({ area: g.A0, pad: 10, bio: 'autumn' }), golf: (g) => ({ layer: 'golf-', area: g.A, pad: 10, bio: 'forest' }),
  potato: (g) => ({ area: g.A, pad: 12, bio: 'autumn' }),
  snake: (g) => ({ area: g.A, bio: 'forest', frame: false }), monster: (g) => ({ layer: 'monster', area: g.A, bio: 'deep', night: true }),
  maze: (g) => ({ area: { x: g.ox, y: g.oy, w: g.TW * g.ts, h: g.TH * g.ts }, pad: 6, bio: 'forest', r: 8 }), 
  cake: (g) => ({ area: g.A, bio: 'forest' }), bombs: (g) => ({ layer: 'bombs', area: { x: g.ox, y: g.oy, w: g.C * g.TS, h: g.R * g.TS }, pad: 4, bio: 'forest', r: 8 }),
  noodle: (g) => ({ layer: 'noodle', area: g.A, bio: 'autumn' }), chef: (g) => ({ layer: 'chef', area: g.A, bio: 'autumn' }),
  dino: (g) => ({ layer: 'dino', area: g.A, bio: 'desert' }), bowling: (g) => ({ layer: 'bowling', area: g.A, bio: 'forest' }),
};
function llTD(g) {
  LL_HOOK = null; const f = USE_LL && LLP.img && g && LL_TD[g.id]; if (!f) return; let o; try { o = f(g); } catch (e) { return; } if (!o || !o.area) return;
  o.sig = [o.area.x, o.area.y, o.area.w, o.area.h].map((v) => Math.round(v)).join('_'); o.seed = (g.id.length * 7) % 13 + 1;
  if (o.layer) { LL_HOOK = o; return; }
  drawLayer(ctx, 'llbd-' + g.id + o.sig, (b) => llOutside(b, o));
}
// جو اللعبة: إضاءة ناعمة وجزيئات طايرة (رخيصة: صورة وحدة محفوظة + 30 نقطة)
const AMB = { sumo: 'ember', meteor: 'dust', soccer: 'leaf', golf: 'leaf', koth: 'leaf', chicken: 'leaf', basket: 'leaf', tug: 'leaf', cake: 'leaf', snake: 'firefly', monster: 'firefly', frogs: 'firefly',
  skate: 'snow', bombs: 'leaf', balance: 'dust', dino: 'dust', race: 'dust', hurdles: 'leaf', bumper: 'spark', potato: 'dust', balloons: 'leaf', soap: 'bubble', noodle: 'dust', chairs: 'dust', bowling: 'spark', pump: 'leaf', stars: 'spark' };
const ambP = []; let ambKind = null;
function drawAtmos(g, dt) {
  if (!g) return; const kind = AMB[g.id];
  drawLayer(ctx, 'light', (b) => { const v = b.createRadialGradient(W * 0.32, -60, 40, W * 0.5, H * 0.55, W * 0.85); v.addColorStop(0, 'rgba(255,240,200,.16)'); v.addColorStop(0.45, 'rgba(255,240,200,0)'); v.addColorStop(1, 'rgba(10,0,30,.32)'); b.fillStyle = v; b.fillRect(0, 0, W, H); });
  if (!kind) return;
  if (ambKind !== kind) { ambKind = kind; ambP.length = 0; for (let i = 0; i < 28; i++) ambP.push({ x: rand(0, W), y: rand(0, H), s: rand(0.5, 1), p: rand(0, TAU) }); }
  for (const q of ambP) {
    q.p += 0.016 * 1.5;
    if (kind === 'leaf') { q.x += 0.5 + q.s * 0.6; q.y += 0.25 + Math.sin(q.p) * 0.4; } else if (kind === 'snow') { q.x += Math.sin(q.p) * 0.4; q.y += 0.5 + q.s * 0.6; } else if (kind === 'ember') { q.y -= 0.5 + q.s; q.x += Math.sin(q.p) * 0.4; } else if (kind === 'bubble') { q.y -= 0.3 + q.s * 0.4; q.x += Math.sin(q.p) * 0.3; } else { q.x += Math.sin(q.p * 0.7) * 0.3; q.y += Math.cos(q.p * 0.5) * 0.25; }
    if (q.x > W + 20) q.x = -20; if (q.x < -20) q.x = W + 20; if (q.y > H + 20) q.y = -20; if (q.y < -20) q.y = H + 20;
    const a = 0.35 + 0.35 * Math.sin(q.p * 2);
    if (kind === 'leaf') { ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.p); ctx.globalAlpha = 0.55; ctx.fillStyle = q.s > 0.75 ? '#a3e635' : '#4ade80'; ctx.beginPath(); ctx.ellipse(0, 0, 5 * q.s + 2, 2.2 * q.s + 1, 0, 0, TAU); ctx.fill(); ctx.restore(); }
    else if (kind === 'snow') { ctx.globalAlpha = 0.8; circle(ctx, q.x, q.y, 1.5 + q.s * 2, '#fff'); }
    else if (kind === 'ember') { ctx.globalAlpha = a; circle(ctx, q.x, q.y, 1.5 + q.s * 2, '#ffb347'); }
    else if (kind === 'firefly') { ctx.globalAlpha = a; circle(ctx, q.x, q.y, 5 * q.s, 'rgba(250,240,120,.25)'); circle(ctx, q.x, q.y, 1.6 * q.s + 0.6, '#fef9c3'); }
    else if (kind === 'bubble') { ctx.globalAlpha = 0.45; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(q.x, q.y, 3 + q.s * 5, 0, TAU); ctx.stroke(); }
    else if (kind === 'spark') { ctx.globalAlpha = a * 0.8; starPath(ctx, q.x, q.y, 2 + q.s * 2, q.p); ctx.fillStyle = '#fff'; ctx.fill(); }
    else { ctx.globalAlpha = a * 0.6; circle(ctx, q.x, q.y, 1 + q.s * 1.6, '#fff7e0'); }
  }
  ctx.globalAlpha = 1;
}
// خلفيات للألعاب الهادية (اللي ما إلها أرضية خاصة)
const THEME = { react: ['castles', 160], math: ['grass', 200], draw: ['fall', 200], simon: ['forest', 200], count: ['desert', 220], odd: ['grass', 160], stop10: ['empty', 180], darts: ['forest', 160], gauge: ['fall', 160],
  colortap: ['castles', 200], memory: ['empty', 200], missing: ['forest', 220], shells: ['desert', 160], pattern: ['fall', 220], sizes: ['grass', 220], puzzle: ['castles', 120], artist: ['empty', 160], maze: ['forest', 180] };
function drawTheme(g, c = ctx) {
  const th = g && THEME[g.id]; if (!th || !sprOK) return;
  drawLayer(c, 'theme-' + g.id, (b) => { const sc = scene(b, th[0], th[1]); if (!sc) return; if (sc === 'll') { b.fillStyle = USE_GUI ? 'rgba(8,24,64,.28)' : 'rgba(30,15,70,.32)'; b.fillRect(0, 0, W, H); return; } const t = b.createLinearGradient(0, 0, 0, H); t.addColorStop(0, USE_GUI ? 'rgba(14,40,100,.6)' : 'rgba(40,20,110,.62)'); t.addColorStop(1, USE_GUI ? 'rgba(6,18,52,.78)' : 'rgba(20,10,54,.78)'); b.fillStyle = t; b.fillRect(0, 0, W, H); });
}
function drawWipe() { // انتقال بين الشاشات
  if (gOK()) { // ستايل LayerLab: دائرة بتنفتح من النص، بإطار كريمي وحافة بنية ونجمة
    const k = ease(1 - trans / 0.5), R = k * Math.hypot(W, H) * 0.56;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.arc(W / 2, H / 2, Math.max(0.1, R), 0, TAU, true); ctx.fillStyle = '#163a78'; ctx.fill('evenodd');
    ctx.globalAlpha = 0.12; for (let i = 0; i < 14; i++) { const a = i * 0.9 + T; starPath(ctx, W / 2 + Math.cos(a) * (R + 120 + (i % 3) * 60), H / 2 + Math.sin(a) * (R + 120 + (i % 3) * 60), 16, a); ctx.fillStyle = '#fff'; ctx.fill(); } ctx.globalAlpha = 1;
    if (R > 1) { ctx.beginPath(); ctx.arc(W / 2, H / 2, R + 5, 0, TAU); ctx.lineWidth = 10; ctx.strokeStyle = '#f4ead2'; ctx.stroke(); ctx.lineWidth = 3; ctx.strokeStyle = '#4a3423'; ctx.beginPath(); ctx.arc(W / 2, H / 2, R + 11, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.arc(W / 2, H / 2, R, 0, TAU); ctx.stroke(); }
    const st = 1 - k; if (st > 0.05) { ctx.globalAlpha = Math.min(1, st * 2); gIcon(ctx, 'star_l', W / 2, H / 2, 140 * (0.6 + st * 0.6)); ctx.globalAlpha = 1; }
    ctx.restore(); return;
  }
  const k = ease(trans / 0.5), x0 = lerp(-200, W + 200, 1 - k);
  const cols = ['#ffd23f', '#ff4d6d', '#6b47d6'];
  cols.forEach((col, i) => { ctx.fillStyle = col; ctx.beginPath(); const o = (i - 1) * 46; ctx.moveTo(x0 + o - 120, 0); ctx.lineTo(W + 400, 0); ctx.lineTo(W + 400, H); ctx.lineTo(x0 + o + 120, H); ctx.fill(); });
  ctx.fillStyle = '#1b1140'; ctx.beginPath(); ctx.moveTo(x0 + 92 - 120, 0); ctx.lineTo(W + 400, 0); ctx.lineTo(W + 400, H); ctx.lineTo(x0 + 92 + 120, H); ctx.fill();
}
function drawBetween() {
  hostBtns = [];
  if (!party || !BETWEEN.includes(phase)) return;
  if (phase === 'paused' || hold) {
    panel(ctx, 14, 10, 260, 42, 21, '#21468a');
    kicon(ctx, hold ? 'pause' : 'multiplayer', 248, 31, 22);
    txt(ctx, hold ? TR('اللعبة متوقفة مؤقتاً') : TR('ناطرين اللاعبين الجداد…'), 130, 31, 16, '#ffd23f', 'center', null);
  } else if (phase === 'scores') {
    const k = clamp(pt / 6, 0, 1); rrect(ctx, 330, 468, 300, 8, 4); ctx.fillStyle = 'rgba(255,255,255,.15)'; ctx.fill(); rrect(ctx, 330, 468, 300 * (1 - k), 8, 4); ctx.fillStyle = '#ffd23f'; ctx.fill();
  }
  if (showJoin) {
    panel(ctx, 16, 64, 230, 404, 24, '#21468a');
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
function onGuiReady() { for (const k in _layers) delete _layers[k]; for (const k in _chc) delete _chc[k]; if (cv.width) makeBG(); }
function dim(a) { ctx.fillStyle = gOK() ? `rgba(6,18,52,${a})` : `rgba(6,18,52,${a})`; ctx.fillRect(-20, -20, W + 40, H + 40); }
// ---------- أزرار الشاشة الكبيرة (ماوس + ريموت التلفزيون) ----------
let UIB = [], tvFocusId = null, tvKeyT = -99, tvMenu = false, tvConfirm = null, tvConfirmT = 0;
function tvRing(id, x, y, w, h, r) { if (tvFocusId === id && T - tvKeyT < 12) { const k = 1 + Math.sin(T * 8) * 0.5; rrect(ctx, x - 6 - k, y - 6 - k, w + 12 + 2 * k, h + 14 + 2 * k, r + 6); ctx.lineWidth = 4; ctx.strokeStyle = '#fff'; ctx.stroke(); } }
function tvZone(id, x, y, w, h, act, r = 16) { UIB.push({ id, x, y, w, h, act }); tvRing(id, x, y, w, h, r); if (hoverId === id && !BTS[id + '']?.f) { rrect(ctx, x - 3, y - 3, w + 6, h + 6, r + 3); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.stroke(); } }
// حركة موحّدة لكل الأزرار: بتنطّ لما تطلع، بتكبر لما تأشّر عليها، وبتنضغط لما تكبسها
const BTS = {}; let uiFrame = 0, hoverId = null;
function btnAnim(id, w, h) {
  let b = BTS[id]; if (!b || uiFrame - b.f > 2) b = BTS[id] = { born: T, s: 1, f: uiFrame, press: -9 };
  b.f = uiFrame;
  const on = hoverId === id || (tvFocusId === id && T - tvKeyT < 12);
  b.s = lerp(b.s, on ? 1.07 : 1, 0.25);
  const a = clamp((T - b.born) / 0.32, 0, 1), pop = a < 1 ? back(a) : 1;
  const pr = T - b.press, sq = pr < 0.18 ? 1 - Math.sin((pr / 0.18) * Math.PI) * 0.1 : 1;
  return pop * b.s * sq;
}
function tvBtn(id, x, y, w, h, color, label, icon, act, size = 16, confirm) {
  const ask = confirm && tvConfirm === id && T - tvConfirmT < 3;
  const k = btnAnim(id, w, h) * (color === '#6cc644' && !ask ? 1 + Math.sin(T * 4) * 0.018 : 1);
  ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.scale(k, k); ctx.translate(-x - w / 2, -y - h / 2);
  if (hoverId === id) { rrect(ctx, x - 3, y - 3, w + 6, h + 11, h / 2.4 + 3); ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fill(); }
  gbtn(ctx, x, y, w, h, ask ? '#f2545b' : color, ask ? TR('متأكد؟ اضغط كمان') : label, ask ? null : icon, ask ? Math.min(size, 14) : size);
  tvZone(id, x, y, w, h, confirm ? () => { if (ask) { tvConfirm = null; act(); } else { tvConfirm = id; tvConfirmT = T; sfx('tick'); } } : act, h / 2.4);
  ctx.restore();
}
function tvPress(b) { if (!b) return; audioInit(); clicked = true; sfx('tap'); if (BTS[b.id]) BTS[b.id].press = T; b.act(); }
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
  if (labOpen) { labOpen = false; return; }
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
  dim(0.75); panel(ctx, 300, 70, 360, 400, 28, '#1d3f7a');
  title(ctx, TR('اللعبة متوقفة مؤقتاً'), 480, 120, 28);
  const B = [['m_go', TR('كمّل'), 'forward', '#6cc644', () => closeTvMenu()], ['m_skip', TR('تخطّي هاللعبة'), 'fastForward', '#2ba5e8', () => { tvMenu = false; party.game.over = true; party.game.ranking = []; finishGame(); }],
    ['m_end', TR('إنهاء اللعبة'), 'trophy', '#f59e0b', () => { tvMenu = false; toFinal(); }], ['m_home', TR('رجوع للبداية'), 'home', '#f2545b', () => { tvMenu = false; toLobby(); }]];
  B.forEach(([id, l, ic, col, act], i) => tvBtn(id, 340, 160 + i * 72, 280, 52, col, l, ic, act, 19, id === 'm_home'));
}
function drawPauseBtn() {
  if (tvMenu) return; const x = 8, y = 8;
  if (gOK()) { gImg(ctx, 'circle', x, y, 42, 42); gIcon(ctx, 'i_pause', x + 21, y + 20, 22); } else { ctx.globalAlpha = 0.75; rrect(ctx, x, y, 40, 40, 14); ctx.fillStyle = 'rgba(6,18,52,.6)'; ctx.fill(); kicon(ctx, 'pause', x + 20, y + 20, 22); ctx.globalAlpha = 1; }
  tvZone('pauseBtn', x, y, 40, 40, openTvMenu, 14);
}
function roundPill() {
  rrect(ctx, W - 124, 12, 112, 34, 17); ctx.fillStyle = 'rgba(6,18,52,.6)'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.stroke();
  kicon(ctx, 'gamepad', W - 30, 29, 20);
  txt(ctx, (party.i + 1) + '/' + party.rounds, W - 74, 29, 16, '#fff', 'center', null);
}
function codeTiles(cx, cy, s = 1) {
  const d = room.code.split('');
  d.forEach((ch, i) => {
    const x = cx + (i - 1.5) * 52 * s, w = 44 * s, h = 58 * s;
    if (gPill(ctx, x - w / 2, cy - h / 2, w, h, 'Yellow')) { txt(ctx, ch, x, cy - 1 * s, 36 * s, '#fff', 'center', 'rgba(120,60,0,.9)'); return; }
    rrect(ctx, x - w / 2, cy - h / 2 + 5 * s, w, h, 12 * s); ctx.fillStyle = '#c98f00'; ctx.fill();
    rrect(ctx, x - w / 2, cy - h / 2, w, h, 12 * s); ctx.fillStyle = '#ffd23f'; ctx.fill();
    rrect(ctx, x - w / 2 + 4 * s, cy - h / 2 + 4 * s, w - 8 * s, h * 0.35, 8 * s); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fill();
    txt(ctx, ch, x, cy + 2 * s, 38 * s, '#3b1f00', 'center', null);
  });
}

// ---------- زر اللغة (فوق عاليمين) ----------
const LANG_BTN = { x: 24, y: 14, w: 128, h: 38 };
function toggleLang() {
  saveLang(nextLang(LANG)); _trCache.clear();
  for (const k in _thumbCache) delete _thumbCache[k]; for (const k in _layers) delete _layers[k];
  setDir(); transDOM(); sfx('tap');
  for (const p of players.values()) if (!p.lang) sendUI(p);
}
function transDOM() { const m = document.getElementById('mob'); if (m) m.innerHTML = L3('هذه صفحة الشاشة الكبيرة. إذا تبغى تلعب من الجوال <a href="play">اضغط هنا</a>', 'This is the big screen page. To play from a phone <a href="play">tap here</a>', 'Bu büyük ekran sayfası. Telefondan oynamak için <a href="play">buraya dokun</a>'); }
function drawFlag(c, l, x, y, w, h) {
  c.save(); rrect(c, x, y, w, h, 4); c.clip();
  if (l === 'en') {
    c.fillStyle = '#012169'; c.fillRect(x, y, w, h); c.lineCap = 'butt';
    const X = (lw, col) => { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y + h); c.moveTo(x + w, y); c.lineTo(x, y + h); c.stroke(); };
    const P = (lw, col) => { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(x + w / 2, y); c.lineTo(x + w / 2, y + h); c.moveTo(x, y + h / 2); c.lineTo(x + w, y + h / 2); c.stroke(); };
    X(h * 0.2, '#fff'); X(h * 0.08, '#C8102E'); P(h * 0.3, '#fff'); P(h * 0.17, '#C8102E');
  } else if (l === 'tr') {
    c.fillStyle = '#E30A17'; c.fillRect(x, y, w, h); const r = h * 0.27, cx = x + w * 0.4, cy = y + h / 2;
    c.fillStyle = '#fff'; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fill(); c.fillStyle = '#E30A17'; c.beginPath(); c.arc(cx + r * 0.27, cy, r * 0.8, 0, 7); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.18 : r * 0.42; c.lineTo(cx + r * 1.12 + Math.cos(a) * q, cy + Math.sin(a) * q); } c.fill();
  } else { c.fillStyle = '#16a34a'; c.fillRect(x, y, w, h); c.restore(); txt(c, 'ع', x + w / 2, y + h / 2 + 1, h * 0.8, '#fff', 'center', null); return; }
  c.restore();
}
function drawLangBtn() {
  const b = LANG_BTN; tvZone('lang', b.x, b.y, b.w, b.h, toggleLang, 20);
  if (!gPill(ctx, b.x, b.y, b.w, b.h, 'White')) { rrect(ctx, b.x, b.y + 4, b.w, b.h, 20); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fill(); rrect(ctx, b.x, b.y, b.w, b.h, 20); ctx.fillStyle = '#fff'; ctx.fill(); }
  drawFlag(ctx, LANG, b.x + 12, b.y + 8, 34, 21);
  txt(ctx, LANG_NAME[LANG], b.x + 84, b.y + b.h / 2 - 1, 15, '#16326a', 'center', null);
}
// زر 2D / 3D
const MODE_BTN = { x: 546, y: 12, w: 100, h: 40 };
function drawModeBtn() {
  if (!R3D.has) return; const b = MODE_BTN, on3 = R3D.on;
  tvZone('mode3d', b.x, b.y, b.w, b.h, () => { R3D.set(!R3D.on); sfx('ding'); for (const k in _chc) delete _chc[k]; if (typeof lobbyUIAll === 'function') lobbyUIAll(); }, 20);
  rrect(ctx, b.x, b.y + 4, b.w, b.h, 20); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fill();
  rrect(ctx, b.x, b.y, b.w, b.h, 20); ctx.fillStyle = on3 ? '#22d3ee' : '#fff'; ctx.fill();
  txt(ctx, on3 ? '3D ✨' : '2D', b.x + b.w / 2, b.y + b.h / 2, 18, '#1b1140', 'center', null);
}
function onPortraits() { for (const k in _chc) delete _chc[k]; if (typeof thumbs !== 'undefined') for (const k in thumbs) delete thumbs[k]; }
// ---------- شو الجديد؟ ----------
const NEWS_BTN = { x: 162, y: 14, w: 138, h: 38 };
let newsOpen = false;
function drawNewsBtn() {
  const b = NEWS_BTN; tvZone('news', b.x, b.y, b.w, b.h, () => { newsOpen = true; markNews(); sfx('ding'); }, 20);
  if (gPill(ctx, b.x, b.y, b.w, b.h, 'Yellow')) txt(ctx, L3('الجديد', "What's new?", 'Yenilikler'), b.x + b.w / 2, b.y + b.h / 2 - 2, 16, '#fff', 'center', 'rgba(120,60,0,.9)');
  else { rrect(ctx, b.x, b.y + 4, b.w, b.h, 20); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fill(); rrect(ctx, b.x, b.y, b.w, b.h, 20); ctx.fillStyle = '#ffd23f'; ctx.fill();
  txt(ctx, L3('🆕 الجديد', "🆕 What's new?", '🆕 Yenilikler'), b.x + b.w / 2, b.y + b.h / 2, 15, '#16326a', 'center', null); }
  if (!newsSeen()) { const p = 1 + Math.sin(T * 6) * 0.15; circle(ctx, b.x + b.w - 6, b.y + 4, 9 * p, '#ff4d6d'); txt(ctx, '!', b.x + b.w - 6, b.y + 5, 13, '#fff', 'center', null); }
}
function drawNews() {
  if (phase !== 'lobby') { newsOpen = false; return; }
  dim(0.7); const x = 150, y = 40, w = 660, h = 460; panel(ctx, x, y, w, h, 26, '#16326a');
  title(ctx, L3('🆕 الجديد', "🆕 What's new?", '🆕 Yenilikler'), 480, y + 40, 34);
  let yy = y + 86; const rtl = LANG === 'ar', tx = rtl ? x + w - 34 : x + 34, al = rtl ? 'right' : 'left';
  for (const [i, n] of NEWS.entries()) {
    if (yy > y + h - 70) break;
    rrect(ctx, rtl ? x + w - 120 : x + 26, yy - 13, 94, 26, 13); ctx.fillStyle = i ? 'rgba(255,255,255,.15)' : '#3ee08f'; ctx.fill();
    txt(ctx, 'v' + n.v, rtl ? x + w - 73 : x + 73, yy, 15, i ? '#fff' : '#0b3d24', 'center', null); yy += 28;
    for (const l of (n[LANG] || n.en)) { const lines = wrapLines(ctx, l, w - 80, 15); for (const ln of lines) { if (yy > y + h - 40) break; txt(ctx, ln, tx, yy, 15, i ? '#cdd5ff' : '#fff', al, null, 600); yy += 22; } }
    yy += 10;
  }
  txt(ctx, L3('اضغط في أي مكان للإغلاق', 'Click anywhere to close', 'Kapatmak için herhangi bir yere tıkla'), 480, y + h - 16, 13, '#9fa8da', 'center', null, 600);
}
// لوحة زجاجية غامقة فوق منظر اللوبي (فخمة وما بتخبي الخلفية كلها)
function glassPanel(c, x, y, w, h, r) {
  c.save(); c.shadowColor = 'rgba(6,0,24,.55)'; c.shadowBlur = 26; c.shadowOffsetY = 10;
  rrect(c, x, y, w, h, r); const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, 'rgba(36,24,88,.86)'); g.addColorStop(1, 'rgba(16,10,44,.9)'); c.fillStyle = g; c.fill(); c.restore();
  c.save(); rrect(c, x, y, w, h, r); c.lineWidth = 1.5; c.strokeStyle = 'rgba(255,255,255,.24)'; c.stroke(); c.clip();
  const hl = c.createLinearGradient(0, y, 0, y + 60); hl.addColorStop(0, 'rgba(255,255,255,.12)'); hl.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = hl; c.fillRect(x, y, w, 60);
  c.fillStyle = 'rgba(255,215,106,.9)'; c.fillRect(x + w * 0.3, y, w * 0.4, 2); c.restore();
}
// زر زجاجي للوبي (نفس ستايل الجوال)
// ---- قسم التجربة (صفحة التجربة بس): الألعاب الجديدة اللي لسا ما نزلت عالموقع ----
const LAB_IDS = ['spin', 'dodge', 'tanks', 'knot', 'redlight', 'bridge', 'lumber', 'lava', 'snowball', 'chute', 'laser'];
let labOpen = false;
function labPlay(ids) { const list = ids.map((id) => GAMES.findIndex((g) => g.id === id)).filter((i) => i >= 0); if (!humans().length) { sfx('wrong'); tvWarnT = T; return; } labOpen = false; startParty(list); }
function drawLab() {
  ctx.fillStyle = 'rgba(8,4,28,.72)'; ctx.fillRect(0, 0, W, H);
  glassPanel(ctx, 40, 22, 880, 496, 28);
  title(ctx, '🧪 ' + TR('ألعاب جديدة للتجربة'), 480, 58, 30, '#ffd23f', '#2a1660');
  txt(ctx, T - tvWarnT < 2.5 ? TR('لازم يدخل لاعب واحد على الأقل من جواله') : TR('اختار لعبة لتجربها لحالها، أو العبهم كلهم ورا بعض'), 480, 92, 13, T - tvWarnT < 2.5 ? '#ffd23f' : 'rgba(255,255,255,.75)', 'center', null, 700);
  const ids = LAB_IDS.filter((id) => GAMES.some((g) => g.id === id)), cols = 4, cw = 196, ch = 108, gx = 480 - (cols * cw + (cols - 1) * 14) / 2;
  ids.forEach((id, i) => { const g = GAMES.find((q) => q.id === id), x = gx + (i % cols) * (cw + 14), y = 110 + ((i / cols) | 0) * (ch + 12), key = 'lab_' + id;
    const k = btnAnim(key, cw, ch); ctx.save(); ctx.translate(x + cw / 2, y + ch / 2); ctx.scale(k, k); ctx.translate(-x - cw / 2, -y - ch / 2);
    ctx.save(); rrect(ctx, x, y, cw, ch, 16); ctx.clip(); try { ctx.drawImage(gameThumb(g.meta, 320, 180), x, y, cw, ch); } catch (e) { ctx.fillStyle = g.meta.c1; ctx.fillRect(x, y, cw, ch); } ctx.restore();
    rrect(ctx, x, y, cw, ch, 16); ctx.lineWidth = hoverId === key || tvFocusId === key ? 4 : 2; ctx.strokeStyle = hoverId === key || tvFocusId === key ? '#ffd23f' : 'rgba(255,255,255,.35)'; ctx.stroke();
    rrect(ctx, x + cw - 50, y + 6, 44, 20, 10); ctx.fillStyle = '#ff4d6d'; ctx.fill(); txt(ctx, TR('جديد'), x + cw - 28, y + 16, 11, '#fff', 'center', null);
    ctx.restore(); tvZone(key, x, y, cw, ch, () => labPlay([id]), 16); });
  lobBtn('lab_all', 300, 470, 240, 40, '▶ ' + TR('العبهم كلهم ورا بعض'), { fn: () => labPlay(ids), size: 16, fill: ['#7ff09a', '#18a558'] });
  lobBtn('lab_x', 556, 470, 104, 40, '✕ ' + TR('سكّر'), { fn: () => { labOpen = false; }, size: 15 });
}
function lobBtn(id, x, y, w, h, label, o = {}) {
  const k = btnAnim(id, w, h) * (o.pulse ? 1 + Math.sin(T * 4) * 0.018 : 1);
  ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.scale(k, k); ctx.translate(-x - w / 2, -y - h / 2);
  if (o.off) ctx.globalAlpha = 0.45;
  ctx.save(); ctx.shadowColor = o.glow || 'rgba(6,0,24,.5)'; ctx.shadowBlur = o.glow ? 18 : 12; ctx.shadowOffsetY = 5;
  rrect(ctx, x, y, w, h, h / 2); let g;
  if (o.fill) { g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, o.fill[0]); g.addColorStop(1, o.fill[1]); } else { g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, 'rgba(44,32,100,.92)'); g.addColorStop(1, 'rgba(22,14,56,.92)'); }
  ctx.fillStyle = g; ctx.fill(); ctx.restore();
  rrect(ctx, x, y, w, h, h / 2); ctx.lineWidth = 1.5; ctx.strokeStyle = o.fill ? 'rgba(255,255,255,.6)' : 'rgba(255,255,255,.26)'; ctx.stroke();
  ctx.save(); rrect(ctx, x, y, w, h, h / 2); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.fillRect(x, y, w, h * 0.42); ctx.restore();
  if (hoverId === id) { rrect(ctx, x, y, w, h, h / 2); ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fill(); }
  if (o.icon) kicon(ctx, o.icon, x + w / 2, y + h / 2, h * 0.5);
  if (label) txt(ctx, label, x + w / 2, y + h / 2 - 1, o.size || 16, o.ink || '#fff', 'center', o.fill && !o.ink ? 'rgba(0,0,0,.25)' : null);
  ctx.restore();
  if (!o.off && o.fn) tvZone(id, x, y, w, h, o.fn, h / 2);
}
function drawLobby() {
  const list = online(), v = vip(), rtl = LANG === 'ar';
  // ---- فوق: اللغة والجديد ----
  { const b = LANG_BTN; lobBtn('lang', b.x, b.y, b.w, b.h, '', { fn: toggleLang }); drawFlag(ctx, LANG, b.x + 14, b.y + 9, 30, 19); txt(ctx, LANG_NAME[LANG], b.x + 84, b.y + b.h / 2 - 1, 15, '#fff', 'center', null); }
  { const b = NEWS_BTN; lobBtn('news', b.x, b.y, b.w, b.h, L3('الجديد', "What's new?", 'Yenilikler'), { fill: ['#ffe58a', '#f3a51c'], ink: '#3b2200', size: 15, fn: () => { newsOpen = true; markNews(); sfx('ding'); } });
    if (!newsSeen()) { const q = 1 + Math.sin(T * 6) * 0.15; circle(ctx, b.x + b.w - 6, b.y + 4, 9 * q, '#ff4d6d'); txt(ctx, '!', b.x + b.w - 6, b.y + 5, 13, '#fff', 'center', null); } }
  drawModeBtn();
  if (typeof window.lammaBack === 'function') lobBtn('l_back', 312, 14, 120, 38, TR('↩ تغيير الجهاز'), { fn: window.lammaBack, size: 13 });
  if (typeof TEST_BUILD !== 'undefined') lobBtn('l_lab', 442, 14, 176, 38, '🧪 ' + TR('جرّب الجديد') + ' (' + LAB_IDS.length + ')', { fn: () => { labOpen = true; sfx('ding'); }, size: 14, fill: ['#b18cff', '#6d3bff'] });
  if (typeof H55_IMG !== 'undefined' && H55_IMG.complete && H55_IMG.naturalWidth) { const lw = 132, lh = lw * H55_IMG.naturalHeight / H55_IMG.naturalWidth, lx = 936 - lw, ly = 30;
    txt(ctx, TR('من تطوير'), lx + lw / 2, 20, 11, 'rgba(255,255,255,.75)', 'center', null);
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4; ctx.drawImage(H55_IMG, lx, ly, lw, lh); ctx.restore(); }
  // ---- العنوان بالنص ----
  const CX = 610, wob = Math.sin(T * 2) * 2;
  title(ctx, appName(), CX, 70 + wob, 52, '#ffd23f', '#2a1660');
  txt(ctx, TR('ميني جيمز وتحديات للعيلة والأصحاب'), CX, 108, 16, 'rgba(255,255,255,.9)', 'center', 'rgba(20,8,50,.6)', 600);
  // ---- بطاقة الدخول ----
  const JX = 24, JY = 66, JW = 236, JH = 452;
  glassPanel(ctx, JX, JY, JW, JH, 24);
  txt(ctx, TR('ادخل من جوالك'), JX + JW / 2, JY + 28, 19, '#ffd76a', 'center', null);
  const qs = 176, qx = JX + (JW - qs) / 2, qy = JY + 52;
  ctx.save(); ctx.shadowColor = 'rgba(255,200,80,.35)'; ctx.shadowBlur = 22; rrect(ctx, qx - 7, qy - 7, qs + 14, qs + 14, 20); ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore();
  if (qrCv) { ctx.imageSmoothingEnabled = false; ctx.drawImage(qrCv, qx + 4, qy + 4, qs - 8, qs - 8); ctx.imageSmoothingEnabled = true; } else txt(ctx, TR('عم نجهّز…'), qx + qs / 2, qy + qs / 2, 16, '#2a1660', 'center', null);
  txt(ctx, TR('امسح الرمز بكاميرا جوالك'), JX + JW / 2, qy + qs + 26, 14, '#fff', 'center', null, 600);
  const short = base ? base.replace(/^https?:\/\//, '') + '/play' : '…';
  txt(ctx, TR('أو افتح ') + short, JX + JW / 2, qy + qs + 46, 11, 'rgba(200,190,255,.85)', 'center', null, 600);
  ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(JX + 24, qy + qs + 62, JW - 48, 1.5);
  txt(ctx, TR('رمز الغرفة'), JX + JW / 2, qy + qs + 80, 12, 'rgba(255,255,255,.7)', 'center', null);
  if (room) { const d = room.code.split(''), cy = qy + qs + 118; d.forEach((ch, i) => { const x = JX + JW / 2 + (i - 1.5) * 48, w = 40, h = 50;
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 3; rrect(ctx, x - w / 2, cy - h / 2, w, h, 12); const g = ctx.createLinearGradient(0, cy - h / 2, 0, cy + h / 2); g.addColorStop(0, '#ffe58a'); g.addColorStop(1, '#f3a51c'); ctx.fillStyle = g; ctx.fill(); ctx.restore();
    rrect(ctx, x - w / 2, cy - h / 2, w, h, 12); ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.stroke(); txt(ctx, ch, x, cy, 30, '#3b2200', 'center', null); }); }
  if (typeof STREAM !== 'undefined' && base) { const nv = STREAM.count(); txt(ctx, '📺 ' + TR('شاشة تانية: ') + base.replace(/^https?:\/\//, '') + '/w' + (nv ? '  (' + nv + ')' : ''), JX + JW / 2, JY + JH - 16, 10, nv ? '#8dff9b' : 'rgba(255,255,255,.55)', 'center', null, 600); }
  // ---- الحالة ----
  const aN = typeof audience !== 'undefined' ? [...audience.values()].filter((a) => a.online).length : 0;
  { let s = '👥 ' + list.length + ' / 8'; if (aN) s += '   •   ' + TR('الجمهور: ') + aN;
    if (teamMode) { const c0 = list.filter((p) => p.team === 0).length, c1 = list.filter((p) => p.team === 1).length; s += '   •   ' + TEAMS[0].e + ' ' + c0 + '  ' + TEAMS[1].e + ' ' + c1; }
    ctx.font = '700 13px ' + (typeof FONT !== 'undefined' ? FONT : 'sans-serif'); const w = Math.max(110, ctx.measureText(s).width + 36);
    rrect(ctx, CX - w / 2, 126, w, 26, 13); ctx.fillStyle = 'rgba(16,10,44,.72)'; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,255,255,.2)'; ctx.stroke(); txt(ctx, s, CX, 139, 13, '#fff', 'center', null); }
  // ---- اللاعبين واقفين بالمنظر: صفين (ورا أصغر، قدّام أكبر) ----
  const SLOTS = [[350, 412, 36], [520, 412, 36], [700, 412, 36], [870, 412, 36], [435, 312, 28], [555, 312, 28], [665, 312, 28], [785, 312, 28]];
  const slotXY = (i) => { const s = SLOTS[i]; return [rtl ? 2 * CX - s[0] : s[0], s[1], s[2]]; };
  for (let i = 7; i >= 0; i--) {
    const [x, fy, r] = slotXY(i), p = list[i];
    if (!p) { const pulse = 0.4 + 0.25 * Math.sin(T * 2.5 + i);
      ctx.save(); ctx.globalAlpha = pulse; ctx.setLineDash([6, 6]); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.ellipse(x, fy, r * 1.35, r * 0.42, 0, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fill(); txt(ctx, '+', x, fy - r * 0.9, r * 0.9, 'rgba(255,255,255,.8)', 'center', null); ctx.restore(); continue; }
    heroPodium(ctx, x, fy, r * 1.45, p.color);
    const bob = Math.sin(p.bounce * Math.PI) * -16;
    blob(ctx, x, fy - r * 1.12 + bob, r, p.color, { noShadow: true, sy: 1 + p.poke * 0.12 * Math.sin(T * 30), happy: p.poke > 0, bot: p.bot });
    namePill(ctx, p.name, x, fy + r * 0.62 + 6, p.color, r > 28 ? 13 : 12);
    if (p === v) crown(ctx, x, fy - r * 3.75 + bob, 10);
    if (p.ready || p.bot) { const bx = x + r * 1.25, by = fy - r * 2.6; circle(ctx, bx, by, 11, '#22c55e'); ctx.lineWidth = 2.5; ctx.strokeStyle = '#fff'; ctx.stroke(); txt(ctx, '✓', bx, by + 1, 13, '#fff', 'center', null); }
    if (p.bot) { const bx = x - r * 1.25, by = fy - r * 2.6; circle(ctx, bx, by, 12, 'rgba(16,10,44,.8)'); emo(ctx, '🤖', bx, by, 13); }
    if (teamMode && (p.team === 0 || p.team === 1)) { const tc = TEAMS[p.team]; circle(ctx, x - r * 1.25, fy - r * 1.7, 11, tc.c); emo(ctx, tc.e, x - r * 1.25, fy - r * 1.7, 11);
      tvZone('l_tm' + i, x - r * 1.4, fy - r * 3.6, r * 2.8, r * 4.2, () => switchTeam(p), 16); }
  }
  // ---- شريط التحكم تحت ----
  const bots = list.filter((p) => p.bot).length, ok = !!v, DY = 466, DH = 50, DX = 284, DW = 652;
  glassPanel(ctx, DX, DY - 8, DW, DH + 16, 33);
  lobBtn('l_minus', DX + 14, DY, 46, DH - 2, '', { icon: 'minus', off: !bots, fn: () => { if (removeBot()) lobbyUIAll(); } });
  emo(ctx, '🤖', DX + 82, DY + DH / 2 - 1, 20); txt(ctx, String(bots), DX + 108, DY + DH / 2 - 1, 18, '#fff', 'center', null);
  lobBtn('l_plus', DX + 128, DY, 46, DH - 2, '', { icon: 'plus', off: list.length >= 8, fn: () => { if (addBot()) lobbyUIAll(); } });
  lobBtn('l_teams', DX + 190, DY, 138, DH - 2, teamMode ? TR('🔴🔵 فرق') : TR('👤 فردي'), { fn: () => setTeams(!teamMode), size: 16, fill: teamMode ? ['#ffb36b', '#f07a1e'] : null });
  if (teamMode) lobBtn('l_shuf', DX + 336, DY, 50, DH - 2, '🔀', { fn: shuffleTeams, size: 18 });
  const sx = DX + (teamMode ? 398 : 344);
  lobBtn('l_start', sx, DY - 4, DX + DW - 12 - sx, DH + 6, TR('▶ يلا نلعب!'), { fn: tvStart, size: 22, pulse: ok, fill: ok ? ['#7ff09a', '#18a558'] : ['#8a8a99', '#5d5d6b'], glow: ok ? 'rgba(40,200,110,.5)' : null });
  // ---- رسالة ----
  let msg;
  if (!room) msg = TR('عم نجهّز الغرفة…');
  else if (!list.length) msg = TR('بانتظار اللاعبين… امسحوا الرمز 📱');
  else if (!v) msg = TR('لازم يدخل لاعب واحد على الأقل من جواله');
  else msg = v.name + TR(' هو المسؤول، بيبدأ من جواله  •  ') + list.length + TR(' لاعبين');
  const warn = T - tvWarnT < 2.5;
  txt(ctx, warn ? TR('لازم يدخل لاعب واحد على الأقل من جواله') : !clicked ? TR('اضغط على الشاشة لتشغيل الصوت وملء الشاشة') : teamMode && !aN ? TR('اضغط على لاعب لتبدّل فريقه') : msg, CX, 532, warn ? 14 : 12, warn ? '#ffd23f' : 'rgba(255,255,255,.7)', 'center', 'rgba(10,4,30,.6)', 600);
}

const CTRL_ICON = { stick: 'joystick', tap: 'target', lr: 'previous', choice: 'menuGrid', draw: 'larger', write: 'menuGrid' };
// فيديو قصير بيوري كيف بتنلعب اللعبة (بنسخة الموقع بس)
let introVid = null, introVidId = null;
const CLIPS_OK = typeof PET_SHEETS === 'undefined' && /^https?:/.test(location.protocol);
function clipFor(g) {
  if (!CLIPS_OK || !g) return null;
  const vk = g.id + '|' + LANG; if (introVidId !== vk) { introVidId = vk; if (introVid) { try { introVid.pause(); } catch (e) {} } introVid = document.createElement('video'); introVid.muted = true; introVid.loop = true; introVid.playsInline = true; introVid.setAttribute('playsinline', ''); introVid.preload = 'auto'; introVid.src = 'media/clips/' + (LANG === 'ar' ? '' : LANG + '/') + g.id + '.mp4'; /* فيديو الشرح بلغة الشاشة */ introVid.play().catch(() => {}); }
  return introVid.readyState >= 2 && introVid.videoWidth ? introVid : null;
}
function drawIntroVideo(g, v) {
  const s = back(pt * 2.4);
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(s, s); ctx.translate(-W / 2, -H / 2);
  panel(ctx, 120, 22, 720, 496, 30, '#1d3f7a');
  const vx = 232, vy = 40, vw = 496, vh = 279;
  rrect(ctx, vx - 6, vy - 6, vw + 12, vh + 12, 22); ctx.fillStyle = USE_GUI ? '#0b1d45' : '#1b1140'; ctx.fill();
  ctx.save(); rrect(ctx, vx, vy, vw, vh, 18); ctx.clip(); ctx.drawImage(v, vx, vy, vw, vh); ctx.restore();
  rrect(ctx, vx + 10, vy + 10, 112, 30, 15); ctx.fillStyle = 'rgba(6,18,52,.7)'; ctx.fill(); txt(ctx, TR('الجولة ') + (party.i + 1) + '/' + party.rounds, vx + 66, vy + 25, 14, '#ffd23f', 'center', null);
  if (g.meta.tag) { rrect(ctx, vx + vw - 112, vy + 10, 102, 30, 15); ctx.fillStyle = g.meta.c2; ctx.fill(); txt(ctx, g.meta.tag, vx + vw - 61, vy + 25, 14, '#1b1140', 'center', null); }
  emo(ctx, '▶', vx + 26, vy + vh - 22, 18);
  const dn = wrapLines(ctx, TR(g.desc || ''), 600, 15).length, big = dn > 2; // شرح طويل: خط أصغر والعنوان لفوق شوي
  title(ctx, g.title, W / 2, big ? 340 : 349, big ? 36 : 40, '#ffffff', '#1b2a57');
  emo(ctx, '🎯', 168, 378, 20); txtWrap(ctx, g.desc || '', W / 2 + 6, big ? 384 : 378, big ? 650 : 600, big ? 13 : 15, 'rgba(255,255,255,.93)', big ? 1.28 : 1.35);
  emo(ctx, '🎮', 168, 414, 20); txt(ctx, g.hint || '', W / 2 + 6, 414, 15, '#ffe58a', 'center', null, 600);
  kicon(ctx, 'phone', 640, 438, 20); kicon(ctx, CTRL_ICON[g.controls] || 'gamepad', 616, 438, 18); txt(ctx, CTRL_TXT[g.controls] || '', 480, 438, 15, '#cdeeff', 'center', null);
  const prog = clamp(pt / 12, 0, 1);
  rrect(ctx, 250, 454, 460, 8, 4); ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fill(); rrect(ctx, 250, 454, Math.max(8, 460 * (1 - prog)), 8, 4); ctx.fillStyle = '#ffd23f'; ctx.fill();
  ctx.restore();
  if (s > 0.98) tvBtn('i_go', 380, 470, 200, 42, '#6cc644', TR('جاهزين! يلا 🚀'), null, beginCount, 18);
}
function drawIntro(g) {
  const v = clipFor(g); if (v) return drawIntroVideo(g, v);
  const s = back(pt * 2.4);
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(s, s); ctx.translate(-W / 2, -H / 2);
  panel(ctx, 120, 30, 720, 480, 30, '#1d3f7a');
  const th = gameThumb(g.meta, 640, 360);
  ctx.save(); rrect(ctx, 140, 48, 680, 170, 22); ctx.clip(); ctx.drawImage(th, 140, 48 - 120, 680, 383); const sh = ctx.createLinearGradient(0, 150, 0, 220); sh.addColorStop(0, 'rgba(29,63,122,0)'); sh.addColorStop(1, 'rgba(29,63,122,1)'); ctx.fillStyle = sh; ctx.fillRect(140, 150, 680, 70); ctx.restore();
  rrect(ctx, 156, 62, 112, 32, 16); ctx.fillStyle = 'rgba(6,18,52,.65)'; ctx.fill(); txt(ctx, TR('الجولة ') + (party.i + 1) + '/' + party.rounds, 212, 78, 15, '#ffd23f', 'center', null);
  if (g.meta.tag) { rrect(ctx, 700, 62, 104, 32, 16); ctx.fillStyle = g.meta.c2; ctx.fill(); txt(ctx, g.meta.tag, 752, 78, 15, '#1b1140', 'center', null); }
  title(ctx, g.title, W / 2, 232, 54, '#ffffff', shade(g.meta.c1, -0.2));
  txtWrap(ctx, g.desc, W / 2, 318, 640, 20, 'rgba(255,255,255,.93)');
  rrect(ctx, 310, 384, 340, 46, 23); ctx.fillStyle = 'rgba(43,165,232,.25)'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(43,165,232,.7)'; ctx.stroke();
  kicon(ctx, 'phone', 622, 407, 24); kicon(ctx, CTRL_ICON[g.controls] || 'gamepad', 594, 407, 22);
  txt(ctx, CTRL_TXT[g.controls] || '', 450, 407, 18, '#cdeeff', 'center', null);
  const prog = clamp(pt / 12, 0, 1);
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
  title(ctx, n > 0 ? String(n) : TR('يلا!'), 0, 0, 150, n > 0 ? '#ffd23f' : '#6cc644', n > 0 ? '#1b2a57' : '#1f5f17');
  ctx.restore();
}
const MEDAL = ['#ffd23f', '#d7dbe8', '#e09a5b'];
function drawResult(g) {
  const rs = party.res, n = rs.length, tm = !!party.teamRes;
  const ph = Math.min(460, 130 + n * 46) + (tm ? 58 : 0);
  const y0 = (H - ph) / 2;
  panel(ctx, 230, y0, 500, ph, 28, '#1d3f7a');
  if (gRibbon(ctx, 290, y0 - 30, 380, 62)) txt(ctx, TR('نتيجة ') + g.title, W / 2, y0 - 4, 22, '#fff', 'center', 'rgba(110,40,0,.9)');
  else { rrect(ctx, 330, y0 - 18, 300, 44, 22); ctx.fillStyle = '#ff4d6d'; ctx.fill(); rrect(ctx, 334, y0 - 15, 292, 16, 8); ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.fill();
  txt(ctx, TR('نتيجة ') + g.title, W / 2, y0 + 4, 22, '#fff', 'center', null); }
  rs.forEach((r, i) => {
    const appear = (n - 1 - i) * 0.32; if (pt < appear) return;
    const a = ease((pt - appear) * 3); const y = y0 + 76 + i * 46;
    ctx.save(); ctx.globalAlpha = a; ctx.translate((1 - a) * 80, 0);
    rrect(ctx, 260, y - 20, 440, 40, 20); ctx.fillStyle = r.rank === 1 ? 'rgba(255,210,63,.2)' : 'rgba(255,255,255,.06)'; ctx.fill();
    if (gOK() && r.rank <= 3) gIcon(ctx, ['medal_gold', 'medal_silver', 'medal_bronze'][r.rank - 1], 676, y, 38);
    else { circle(ctx, 676, y, 17, r.rank <= 3 ? MEDAL[r.rank - 1] : 'rgba(255,255,255,.18)'); txt(ctx, r.rank, 676, y, 18, r.rank <= 3 ? '#3b1f00' : '#fff', 'center', null); }
    blob(ctx, 630, y + 4, 14, r.p.color, { noShadow: true, happy: r.rank === 1 });
    txt(ctx, r.p.name, 600, y, 20, '#fff', 'right', null);
    if (!gPill(ctx, 272, y - 15, 64, 28, 'Green')) { rrect(ctx, 272, y - 14, 64, 28, 14); ctx.fillStyle = '#6cc644'; ctx.fill(); } txt(ctx, '+' + r.pts, 304, y - 1, 18, '#fff', 'center', 'rgba(20,60,10,.8)');
    ctx.restore();
  });
  if (tm && pt > n * 0.32) { const a = ease((pt - n * 0.32) * 2.5), yb = y0 + ph - 34; ctx.save(); ctx.globalAlpha = a;
    for (const t of [0, 1]) { const x = t === 0 ? 484 : 256, tc = TEAMS[t], win = party.teamRes[t] > party.teamRes[1 - t]; rrect(ctx, x, yb - 22, 220, 44, 22); ctx.fillStyle = tc.d; ctx.fill(); rrect(ctx, x + 3, yb - 20, 214, 38, 19); ctx.fillStyle = tc.c; ctx.fill(); rrect(ctx, x + 10, yb - 17, 200, 11, 6); ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fill();
      txt(ctx, tc.e + ' ' + teamName(t) + '  +' + party.teamRes[t], x + 110, yb + 1, 17, '#fff', 'center', 'rgba(0,0,0,.35)', 210); if (win) crown(ctx, x + 18, yb - 22, 9); }
    ctx.restore(); }
  if (party.aud && party.aud.voters) { const t = '👥 ' + TR('الجمهور: ') + party.aud.n + '/' + party.aud.voters + TR(' توقّعوا صح'); rrect(ctx, 340, y0 + 34, 280, 24, 12); ctx.fillStyle = 'rgba(6,18,52,.75)'; ctx.fill(); txt(ctx, t, W / 2, y0 + 46, 13, '#ffe58a', 'center', null); }
}
function drawScores() {
  const list = [...players.values()].sort((a, b) => b.score - a.score);
  const n = list.length, max = Math.max(1, ...list.map((p) => p.score));
  { const tw = LANG === 'ar' ? 160 : 175; kicon(ctx, 'trophy', 480 + tw, 46, 34); title(ctx, TR('الترتيب العام'), 480, 46, 40, '#ffd23f', '#1b2a57'); kicon(ctx, 'trophy', 480 - tw, 46, 34); }
  const R = party.rounds, done = party.i + 1, dg = Math.min(22, 640 / R);
  for (let i = 0; i < R; i++) { const x = W / 2 + (i - (R - 1) / 2) * dg; circle(ctx, x, 90, i < done ? 6 : 4, i < done - 1 ? '#ffd23f' : i === done - 1 ? '#fff' : 'rgba(255,255,255,.2)'); }
  txt(ctx, done >= R ? TR('آخر جولة خلصت… مين البطل؟ 🥁') : TR('الجولة ') + done + TR(' من ') + R, W / 2, 112, 15, 'rgba(255,255,255,.75)', 'center', null, 600);
  const k = ease((pt - 0.3) / 1.3), m = ease((pt - 1.8) / 0.8);
  if (teamMode) drawTeamCards(128, k);
  const rowH = Math.min(50, (teamMode ? 330 : 390) / n), y0 = teamMode ? 196 : 130;
  const order = list.slice().sort((a, b) => lerp(a.prevRank, list.indexOf(a), m) - lerp(b.prevRank, list.indexOf(b), m));
  for (const p of order.reverse()) {
    const ni = list.indexOf(p), oi = p.prevRank != null ? p.prevRank : ni;
    const y = y0 + lerp(oi, ni, m) * rowH + rowH / 2, h = rowH - 6;
    const rank = m < 0.5 ? oi : ni; const lead = rank === 0 && p.score > 0;
    if (gOK()) { g9(ctx, 'list01', 110, y - h / 2, 740, h + 4, h / 44); if (lead) { rrect(ctx, 110, y - h / 2, 740, h, 10); ctx.lineWidth = 3; ctx.strokeStyle = '#ffd23f'; ctx.stroke(); } }
    else {
    rrect(ctx, 110, y - h / 2 + 4, 740, h, h / 2.4); ctx.fillStyle = 'rgba(2,10,30,.35)'; ctx.fill();
    rrect(ctx, 110, y - h / 2, 740, h, h / 2.4); ctx.fillStyle = lead ? '#5a3fa8' : '#352673'; ctx.fill();
    if (lead) { ctx.lineWidth = 3; ctx.strokeStyle = '#ffd23f'; ctx.stroke(); } }
    if (gOK() && rank < 3) gIcon(ctx, ['medal_gold', 'medal_silver', 'medal_bronze'][rank], 822, y, h * 0.9);
    else { circle(ctx, 822, y, h * 0.36, rank < 3 ? MEDAL[rank] : gOK() ? '#3b5b9a' : 'rgba(255,255,255,.15)'); txt(ctx, rank + 1, 822, y, h * 0.4, rank < 3 ? '#3b1f00' : '#fff', 'center', null); }
    blob(ctx, 776, y + h * 0.12, h * 0.26, p.color, { noShadow: true, crown: lead && h > 36, happy: lead });
    const G = gOK();
    txt(ctx, p.name, 748, y, Math.min(19, h * 0.45), G ? (p.online ? '#1b2a57' : 'rgba(27,42,87,.45)') : p.online ? '#fff' : 'rgba(255,255,255,.45)', 'right', null);
    const sc = lerp(p.prev, p.score, k), bw = 330 * (sc / max);
    rrect(ctx, 250, y - h * 0.2, 330, h * 0.4, h * 0.2); ctx.fillStyle = G ? 'rgba(27,42,87,.18)' : 'rgba(0,0,0,.25)'; ctx.fill();
    if (bw > 2) { const ww = Math.max(bw, h * 0.4); rrect(ctx, 580 - ww, y - h * 0.2, ww, h * 0.4, h * 0.2); ctx.fillStyle = p.color; ctx.fill(); rrect(ctx, 580 - ww + 3, y - h * 0.2 + 2, ww - 6, h * 0.12, h * 0.06); ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fill(); }
    txt(ctx, Math.round(sc), 205, y, Math.min(24, h * 0.55), G ? '#1b2a57' : '#fff', 'center', null);
    const d = p.score - p.prev;
    if (d > 0) { const s = back((pt - 0.2) * 3); if (s > 0) { ctx.save(); ctx.translate(146, y); ctx.scale(s, s); rrect(ctx, -27, -h * 0.29, 54, h * 0.58, h * 0.29); ctx.fillStyle = '#6cc644'; ctx.fill(); txt(ctx, '+' + d, 0, 0, Math.min(16, h * 0.38), '#fff', 'center', null); ctx.restore(); } }
    if (m >= 1 && oi !== ni) { ctx.fillStyle = ni < oi ? '#6cc644' : '#f2545b'; ctx.beginPath(); const dy = ni < oi ? -1 : 1; ctx.moveTo(866, y + dy * 8); ctx.lineTo(874, y - dy * 6); ctx.lineTo(858, y - dy * 6); ctx.closePath(); ctx.fill(); }
  }
}

function drawSelect() {
  const v = vip();
  title(ctx, TR('اختيار الألعاب'), W / 2, 40, 38, '#ffd23f', '#1b2a57');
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
      rrect(ctx, 0, 0, cw, chh, 12); ctx.save(); ctx.clip(); ctx.drawImage(gameThumb(GAMES[gi].meta, 320, 180, { noTitle: true }), 0, (chh - cw * 0.5625) / 2, cw, cw * 0.5625); ctx.fillStyle = 'rgba(6,18,52,.55)'; ctx.fillRect(0, chh - 22, cw, 22); ctx.restore();
      circle(ctx, cw - 13, 13, 11, 'rgba(6,18,52,.7)'); txt(ctx, i + 1, cw - 13, 13, 12, '#fff', 'center', null);
      txt(ctx, GAMES[gi].title, cw / 2, chh - 11, Math.min(13, cw / 9), '#fff', 'center', null);
      ctx.restore();
    });
    tvBtn('r_back', 250, 484, 140, 44, '#64748b', TR('رجوع'), 'previous', tvBack, 16);
    tvBtn('r_mix', 402, 484, 170, 44, '#8b5cf6', TR('🔀 خلط جديد'), null, () => tvSel('rand', sel.n), 16);
    tvBtn('r_go', 584, 480, 170, 52, '#6cc644', TR('ابدأ'), 'forward', tvGo, 20);
    return;
  }
  drawLib(sel.f, sel.picks, 76, 1, true);
  const n = sel.picks.length;
  rrect(ctx, 40, 476, 880, 54, 27); ctx.fillStyle = 'rgba(6,18,52,.55)'; ctx.fill();
  tvBtn('p_go', 48, 481, 130, 44, '#6cc644', TR('ابدأ') + (n ? ' ' + n : ''), 'forward', tvGo, 17);
  tvBtn('p_back', 190, 481, 120, 44, '#64748b', TR('رجوع'), 'previous', tvBack, 15);
  if (!n) txt(ctx, TR('اختار الألعاب اللي بدك ياها'), 695, 503, 16, 'rgba(255,255,255,.55)', 'center', null, 600);
  const tw = Math.min(40, 430 / Math.max(1, n));
  sel.picks.forEach((gi, i) => { const x = 900 - i * tw - tw / 2; emo(ctx, GAMES[gi].meta.emoji, x, 503, Math.min(28, tw * 0.72)); });
}
function drawLib(focus, picks, y0, alpha, zones) {
  const all = !!zones, cols = all ? 10 : 6, gap = all ? 8 : 10, cw = (920 - (cols - 1) * gap) / cols, rowsN = all ? Math.ceil(GAMES.length / cols) : 3, chh = all ? Math.min(cw * 0.5625 + 20, (392 - (rowsN - 1) * gap) / rowsN) : cw * 0.72, tw = cols * cw + (cols - 1) * gap;
  const per = all ? GAMES.length : cols * 3, page = all ? 0 : focus >= 0 ? Math.floor(focus / per) : 0, rad = all ? 10 : 14, th = all ? 20 : 26;
  ctx.globalAlpha = alpha;
  GAMES.slice(page * per, page * per + per).forEach((g, k) => {
    const i = page * per + k, col = k % cols, row = (k / cols) | 0;
    if (alpha < 1 && row > 0) return;
    const x = W / 2 + tw / 2 - (col + 1) * cw - col * gap, y = y0 + row * (chh + gap);
    const f = zones ? tvFocusId === 'g' + i && T - tvKeyT < 12 : i === focus, cnt = picks.filter((q) => q === i).length;
    if (zones) tvZone('g' + i, x, y, cw, chh, () => { sel.f = i; const j = sel.picks.indexOf(i); if (j >= 0) sel.picks.splice(j, 1); else if (sel.picks.length < GAMES.length) { sel.picks.push(i); sfx('coin'); } }, 14);
    const s = f ? 1.07 + Math.sin(T * 6) * 0.02 : 1;
    ctx.save(); ctx.translate(x + cw / 2, y + chh / 2); ctx.scale(s, s); ctx.translate(-cw / 2, -chh / 2);
    rrect(ctx, 0, 4, cw, chh, rad); ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fill();
    rrect(ctx, 0, 0, cw, chh, rad); ctx.save(); ctx.clip();
    const ih = chh - th + 2, iw = ih / 0.5625; ctx.drawImage(gameThumb(g.meta, 320, 180, { noTitle: true }), (cw - Math.max(cw, iw)) / 2, 0, Math.max(cw, iw), Math.max(ih, cw * 0.5625));
    const tg = ctx.createLinearGradient(0, chh - th, 0, chh); tg.addColorStop(0, '#2a1f63'); tg.addColorStop(1, '#1a1342'); ctx.fillStyle = tg; ctx.fillRect(0, chh - th, cw, th);
    ctx.fillStyle = g.meta.c2; ctx.fillRect(0, chh - th, cw, 2); ctx.restore();
    rrect(ctx, 1, 1, cw - 2, chh - 2, rad); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.stroke();
    txt(ctx, g.title, cw / 2, chh - th / 2, all ? 11.5 : 13, '#fff', 'center', null, cw - 6);
    if (f || cnt) { rrect(ctx, 0, 0, cw, chh, rad); ctx.lineWidth = f ? 4 : 3.5; ctx.strokeStyle = f ? '#fff' : '#6cc644'; ctx.stroke(); }
    if (cnt) { circle(ctx, 13, 13, 11, '#6cc644'); kicon(ctx, 'checkmark', 13, 13, 13); }
    ctx.restore();
  });
  ctx.globalAlpha = 1;
}
function drawTeamCards(y, k) {
  const lead = teamSc[0] === teamSc[1] ? -1 : teamSc[0] > teamSc[1] ? 0 : 1;
  for (const t of [0, 1]) {
    const tc = TEAMS[t], x = t === 0 ? 505 : 110, w = 345, h = 58, sc = Math.round(lerp(teamPrev[t], teamSc[t], k)), mem = [...players.values()].filter((p) => p.team === t);
    rrect(ctx, x, y + 5, w, h, 18); ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fill();
    rrect(ctx, x, y, w, h, 18); const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, shade(tc.c, 0.12)); g.addColorStop(1, tc.d); ctx.fillStyle = g; ctx.fill();
    if (lead === t) { rrect(ctx, x, y, w, h, 18); ctx.lineWidth = 4; ctx.strokeStyle = '#ffd23f'; ctx.stroke(); crown(ctx, x + w - 22, y + 4, 12); }
    txt(ctx, tc.e + ' ' + teamName(t), x + w - 20, y + 20, 18, '#fff', 'right', 'rgba(0,0,0,.3)');
    mem.forEach((p, i) => blob(ctx, x + w - 34 - i * 30, y + 44, 10, p.color, { noShadow: true, noTeam: true, happy: lead === t }));
    title(ctx, String(sc), x + 62, y + h / 2 + 2, 36, '#fff', tc.d);
  }
  txt(ctx, TR('ضد'), 480, y + 29, 16, '#ffd23f', 'center', null);
}
function drawFinalTeams() {
  const w = party.teamWin, col = w < 0 ? '#ffd23f' : TEAMS[w].c;
  for (let i = 0; i < 3; i++) { const a = Math.sin(T * 0.7 + i * 2) * 0.35; ctx.save(); ctx.translate(W / 2 + (i - 1) * 220, -40); ctx.rotate(a); ctx.globalAlpha = 0.12; ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(20, 0); ctx.lineTo(140, 620); ctx.lineTo(-140, 620); ctx.fill(); ctx.restore(); }
  title(ctx, w < 0 ? TR('تعادل! 🤝') : TEAMS[w].e + ' ' + teamName(w) + TR(' ربح!'), W / 2, 62, 50, '#ffd23f', w < 0 ? '#1b2a57' : TEAMS[w].d);
  const a = ease(pt * 1.5);
  for (const t of [0, 1]) {
    const tc = TEAMS[t], won = w === t || w < 0, cx = t === 0 ? 690 : 270, mem = [...players.values()].filter((p) => p.team === t), top = won ? 250 : 320;
    const ph = (470 - top) * a;
    rrect(ctx, cx - 190, 470 - ph + 6, 380, ph, 22); ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fill();
    rrect(ctx, cx - 190, 470 - ph, 380, ph, 22); const g = ctx.createLinearGradient(0, 470 - ph, 0, 470); g.addColorStop(0, shade(tc.c, 0.15)); g.addColorStop(1, tc.d); ctx.fillStyle = g; ctx.fill();
    rrect(ctx, cx - 180, 470 - ph + 8, 360, 14, 7); ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fill();
    title(ctx, String(teamSc[t]), cx, 470 - ph + 52, 40, '#fff', tc.d);
    txt(ctx, teamName(t), cx, 470 - ph + 88, 17, 'rgba(255,255,255,.9)', 'center', null);
    const n = mem.length, gap = Math.min(76, 340 / Math.max(1, n));
    mem.forEach((p, i) => { const x = cx + (i - (n - 1) / 2) * gap, jump = won ? Math.abs(Math.sin(T * 4 + i)) * 18 : 0, r = won ? 30 : 24, y = 470 - ph - r - 4 - jump;
      blob(ctx, x, y, r, p.color, { happy: won, dead: !won && w >= 0 && false, noTeam: true, crown: won && w >= 0 && i === 0 && false });
      namePill(ctx, p.name, x, y - r * 1.9, p.color, 12); });
  }
  if (pt > 2) { tvBtn('f_again', 250, 486, 220, 44, '#6cc644', TR('العب كمان'), 'forward', () => { toLobby(); openSelect(); }, 17); tvBtn('f_home', 490, 486, 220, 44, '#2ba5e8', TR('رجوع للبداية'), 'home', toLobby, 17); }
}
function drawFinal() {
  if (teamMode && party.teamWin != null) return drawFinalTeams();
  const r = party.final || [];
  for (let i = 0; i < 3; i++) { const a = Math.sin(T * 0.7 + i * 2) * 0.35; ctx.save(); ctx.translate(W / 2 + (i - 1) * 220, -40); ctx.rotate(a); ctx.globalAlpha = 0.1; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(20, 0); ctx.lineTo(120, 620); ctx.lineTo(-120, 620); ctx.fill(); ctx.restore(); }
  ctx.globalAlpha = 1;
  title(ctx, TR('بطل السهرة!'), W / 2, 58, 58, '#ffd23f', '#1b2a57');
  const spots = [[W / 2, 170, 0], [W / 2 - 210, 118, 1], [W / 2 + 210, 84, 2]];
  for (const [x, h, i] of spots) {
    const p = r[i]; if (!p) continue;
    const a = ease((pt - (2 - i) * 0.5) * 2); if (a <= 0) continue;
    const top = 470 - h * a, col = MEDAL[i];
    rrect(ctx, x - 86, top + 8, 172, 470 - top + 60, 16); ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fill();
    rrect(ctx, x - 86, top, 172, 470 - top + 60, 16); const g = ctx.createLinearGradient(0, top, 0, 540); g.addColorStop(0, shade(col, 0.2)); g.addColorStop(1, shade(col, -0.35)); ctx.fillStyle = g; ctx.fill();
    rrect(ctx, x - 80, top + 6, 160, 16, 8); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fill();
    if (!spr(ctx, ['medalGold', 'medalBronze', 'medalSilver'][i], x, top + 50, 34, 62, { rot: Math.sin(T * 3 + i) * 0.12 })) title(ctx, i + 1, x, top + 48, 44, '#fff', shade(col, -0.45));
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
  draw(); if (typeof STREAM !== 'undefined') STREAM.frame();
}

cv.addEventListener('mousemove', (e) => {
  const [mx, my] = evPos(e);
  const u = [...UIB].reverse().find((q) => mx >= q.x && mx <= q.x + q.w && my >= q.y && my <= q.y + q.h);
  const id = u ? u.id : null; if (id !== hoverId) { hoverId = id; cv.style.cursor = id ? 'pointer' : ''; }
});
cv.addEventListener('mouseleave', () => { hoverId = null; });
cv.addEventListener('click', (e) => {
  audioInit(); clicked = true;
  const [mx, my] = evPos(e);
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
resize(); if (R3D.has) R3D.init(); connect(); requestAnimationFrame(frame);
