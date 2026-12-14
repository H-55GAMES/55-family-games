// لمّة - سيرفر خفيف: بيعرض ملفات اللعبة وبيوصل الجوالات بالشاشة
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { WebSocketServer } = require('ws');
const https = require('https');
const zlib = require('zlib');
const crypto = require('crypto');

// ---------- اقتراحات الألعاب: بتوصل على تيليغرام (TELEGRAM_TOKEN) + نسخة احتياطية ----------
const SUG_FILE = path.join(__dirname, 'suggestions.jsonl');
const sugList = []; const sugRate = new Map();
try { for (const l of fs.readFileSync(SUG_FILE, 'utf8').split('\n')) if (l.trim()) sugList.push(JSON.parse(l)); } catch {}
let tgChat = process.env.TELEGRAM_CHAT || null;
function tgCall(method, body) {
  return new Promise((resolve) => {
    const tok = process.env.TELEGRAM_TOKEN; if (!tok) return resolve(null);
    const data = JSON.stringify(body || {});
    const rq = https.request({ hostname: 'api.telegram.org', path: `/bot${tok}/${method}`, method: 'POST', headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) }, timeout: 8000 }, (r) => { let b = ''; r.on('data', (c) => (b += c)); r.on('end', () => { try { resolve(JSON.parse(b)); } catch { resolve(null); } }); });
    rq.on('error', () => resolve(null)); rq.on('timeout', () => { rq.destroy(); resolve(null); }); rq.end(data);
  });
}
async function tgSend(text) {
  if (!process.env.TELEGRAM_TOKEN) return false;
  if (!tgChat) { const u = await tgCall('getUpdates', {}); const m = u && u.ok && u.result.reverse().find((x) => x.message && x.message.chat); if (m) tgChat = String(m.message.chat.id); }
  if (!tgChat) return false;
  const r = await tgCall('sendMessage', { chat_id: tgChat, text, disable_web_page_preview: true }); return !!(r && r.ok);
}
function handleSuggest(req, res) {
  const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
  const now = Date.now(), hits = (sugRate.get(ip) || []).filter((t) => now - t < 3600e3);
  const reply = (code, obj) => { res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' }); res.end(JSON.stringify(obj)); };
  if (hits.length >= 6) return reply(429, { ok: false, e: 'rate' });
  let body = '';
  req.on('data', (c) => { body += c; if (body.length > 6000) req.destroy(); });
  req.on('end', async () => {
    let d; try { d = JSON.parse(body); } catch { return reply(400, { ok: false }); }
    const clean = (v, n) => String(v || '').replace(/[\u0000-\u001f]+/g, ' ').trim().slice(0, n);
    const s = { t: new Date().toISOString(), game: clean(d.game, 60), idea: clean(d.idea, 800), name: clean(d.name, 40), contact: clean(d.contact, 80), lang: clean(d.lang, 4) };
    if (s.idea.length < 8 || d.hp) return reply(400, { ok: false, e: 'short' });
    hits.push(now); sugRate.set(ip, hits); sugList.push(s); if (sugList.length > 500) sugList.shift();
    try { fs.appendFileSync(SUG_FILE, JSON.stringify(s) + '\n'); } catch {}
    const msg = `💡 اقتراح لعبة جديد — دار 55\n\n🎮 ${s.game || '—'}\n📝 ${s.idea}\n\n👤 ${s.name || 'بدون اسم'}\n📞 ${s.contact || 'ما ترك تواصل'}\n🕒 ${s.t}`;
    tgSend(msg).then((ok) => { if (!ok) console.log('[suggest]', JSON.stringify(s)); });
    reply(200, { ok: true });
  });
}

// ---------- إحصائيات اللعب (بدون أي معلومات شخصية) ----------
// بتنحفظ بملف، ونسخة احتياطية على تيليغرام (لأن سيرفر Render المجاني بيمسح الملفات لما ينام أو ينعاد تشغيله)
const STATS_FILE = path.join(__dirname, 'stats.json');
let stBk = { ok: false, at: null }, stRestored = false;
let ST = { v: 1, since: null, days: {} }, stDirty = false, stBackupAt = 0, stSalt = crypto.randomBytes(8).toString('hex');
const uniqToday = { day: '', set: new Set() }, evRate = new Map();
const dayKey = (t = Date.now()) => new Date(t + 3 * 3600e3).toISOString().slice(0, 10); // توقيت إسطنبول
function stDay() { const k = dayKey(); if (!ST.since) ST.since = k; return ST.days[k] || (ST.days[k] = { visits: 0, uniq: 0, refs: {}, dev: {}, lang: {}, rooms: 0, players: 0, viewers: 0, parties: 0, starts: 0, finishes: 0, quits: 0, minutes: 0, peak: 0, games: {} }); }
const inc = (o, k, n = 1) => { o[k] = (o[k] || 0) + n; };
function stPrune() { const ks = Object.keys(ST.days).sort(); while (ks.length > 120) delete ST.days[ks.shift()]; }
function stLoadFile() { try { const j = JSON.parse(fs.readFileSync(STATS_FILE, 'utf8')); if (j && j.days) { ST = j; return true; } } catch {} return false; }
function stSave() { if (!stDirty) return; stDirty = false; stPrune(); try { fs.writeFileSync(STATS_FILE, JSON.stringify(ST)); } catch {} }
function liveNow() { let r = 0, pl = 0; for (const room of rooms.values()) if (room.host) { r++; pl += room.players.size; } return { rooms: r, players: pl }; }
function stRoomOpened() { stDay().rooms++; stDirty = true; }
function stPeak() { const d = stDay(); d.peak = Math.max(d.peak, liveNow().rooms); }
function stPlayerJoined() { stDay().players++; stDirty = true; }
function stViewerJoined() { stDay().viewers++; stDirty = true; }
const DEV_OK = /^(mobile|desktop|tv|tablet)$/, REF_OK = /^(direct|google|bing|tiktok|instagram|facebook|youtube|whatsapp|telegram|x|snapchat|reddit|other|internal)$/;
function handleEv(req, res) {
  const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim(), now = Date.now();
  const hits = (evRate.get(ip) || []).filter((t) => now - t < 3600e3); res.writeHead(204, { 'Cache-Control': 'no-store' }); res.end();
  if (hits.length > 400) return; hits.push(now); evRate.set(ip, hits); if (evRate.size > 5000) evRate.clear();
  let body = ''; req.on('data', (c) => { body += c; if (body.length > 2000) req.destroy(); });
  req.on('end', () => {
    let e; try { e = JSON.parse(body); } catch { return; } if (!e || typeof e.e !== 'string') return;
    const d = stDay(), gid = /^[a-z0-9]{2,14}$/.test(String(e.g || '')) ? e.g : null, num = (v, mx) => Math.max(0, Math.min(mx, Number(v) || 0));
    const G = (id) => { if (!d.games[id] && Object.keys(d.games).length > 150) return null; return d.games[id] || (d.games[id] = { s: 0, f: 0, q: 0, m: 0, p: 0 }); };
    if (e.e === 'visit') {
      d.visits++; inc(d.refs, REF_OK.test(e.ref) ? e.ref : 'other'); inc(d.dev, DEV_OK.test(e.dev) ? e.dev : 'desktop'); inc(d.lang, e.lang === 'en' || e.lang === 'tr' ? e.lang : 'ar');
      const k = dayKey(); if (uniqToday.day !== k) { uniqToday.day = k; uniqToday.set = new Set(); }
      uniqToday.set.add(crypto.createHash('sha1').update(stSalt + k + ip + String(req.headers['user-agent'] || '')).digest('base64').slice(0, 12)); d.uniq = uniqToday.set.size;
    } else if (e.e === 'party') { d.parties++; }
    else if (e.e === 'gs' && gid) { const g = G(gid); if (g) { g.s++; g.p += num(e.n, 8); } d.starts++; }
    else if (e.e === 'ge' && gid) { const g = G(gid), m = num(e.s, 1800) / 60; if (g) { g.f++; g.m += m; } d.finishes++; d.minutes += m; }
    else if (e.e === 'gq' && gid) { const g = G(gid), m = num(e.s, 1800) / 60; if (g) { g.q++; g.m += m; } d.quits++; d.minutes += m; }
    else return;
    stDirty = true;
  });
}
// ----- نسخة احتياطية على تيليغرام: ملف stats.json مثبّت بالمحادثة -----
function tgUploadDoc(name, buf, caption) {
  return new Promise((resolve) => {
    const tok = process.env.TELEGRAM_TOKEN; if (!tok || !tgChat) return resolve(null);
    const B = '----dar55' + crypto.randomBytes(6).toString('hex'), parts = [];
    const field = (k, v) => parts.push(Buffer.from(`--${B}\r\nContent-Disposition: form-data; name="${k}"\r\n\r\n${v}\r\n`));
    field('chat_id', tgChat); field('caption', caption); field('disable_notification', 'true');
    parts.push(Buffer.from(`--${B}\r\nContent-Disposition: form-data; name="document"; filename="${name}"\r\nContent-Type: application/json\r\n\r\n`), buf, Buffer.from(`\r\n--${B}--\r\n`));
    const data = Buffer.concat(parts);
    const rq = https.request({ hostname: 'api.telegram.org', path: `/bot${tok}/sendDocument`, method: 'POST', headers: { 'Content-Type': 'multipart/form-data; boundary=' + B, 'Content-Length': data.length }, timeout: 15000 }, (r) => { let t = ''; r.on('data', (c) => (t += c)); r.on('end', () => { try { resolve(JSON.parse(t)); } catch { resolve(null); } }); });
    rq.on('error', () => resolve(null)); rq.on('timeout', () => { rq.destroy(); resolve(null); }); rq.end(data);
  });
}
async function stBackup(force) {
  if (!process.env.TELEGRAM_TOKEN || (!force && Date.now() - stBackupAt < 3 * 3600e3)) return; stBackupAt = Date.now();
  if (!tgChat) { const u = await tgCall('getUpdates', {}); const m = u && u.ok && u.result.reverse().find((x) => x.message && x.message.chat); if (m) tgChat = String(m.message.chat.id); } if (!tgChat) return;
  stPrune(); const r = await tgUploadDoc('dar55-stats.json', Buffer.from(JSON.stringify(ST)), '📊 نسخة احتياطية للإحصائيات (لا تحذفها)');
  stBk = { ok: !!(r && r.ok), at: new Date().toISOString() };
  if (r && r.ok) { const mid = r.result.message_id; const old = ST.backupMsg; ST.backupMsg = mid; stDirty = true;
    await tgCall('pinChatMessage', { chat_id: tgChat, message_id: mid, disable_notification: true }); if (old && old !== mid) tgCall('deleteMessage', { chat_id: tgChat, message_id: old }); }
}
function httpsGet(host, p) { return new Promise((resolve) => { https.get({ hostname: host, path: p, timeout: 15000 }, (r) => { const b = []; r.on('data', (c) => b.push(c)); r.on('end', () => resolve(Buffer.concat(b))); }).on('error', () => resolve(null)); }); }
async function stRestore() {
  if (stLoadFile() || !process.env.TELEGRAM_TOKEN) return;
  try {
    if (!tgChat) { const u = await tgCall('getUpdates', {}); const m = u && u.ok && u.result.reverse().find((x) => x.message && x.message.chat); if (m) tgChat = String(m.message.chat.id); }
    if (!tgChat) return; const c = await tgCall('getChat', { chat_id: tgChat }); const doc = c && c.ok && c.result.pinned_message && c.result.pinned_message.document; if (!doc) return;
    const f = await tgCall('getFile', { file_id: doc.file_id }); if (!f || !f.ok) return;
    const buf = await httpsGet('api.telegram.org', `/file/bot${process.env.TELEGRAM_TOKEN}/${f.result.file_path}`); const j = buf && JSON.parse(buf.toString('utf8'));
    if (j && j.days) { // ندمج مع أي شي انسجّل من وقت التشغيل
      const cur = ST; ST = j; for (const [k, d] of Object.entries(cur.days)) { const t = ST.days[k]; if (!t) { ST.days[k] = d; continue; } for (const f2 of ['visits', 'rooms', 'players', 'viewers', 'parties', 'starts', 'finishes', 'quits', 'minutes']) t[f2] = (t[f2] || 0) + (d[f2] || 0); t.peak = Math.max(t.peak || 0, d.peak || 0); t.uniq = Math.max(t.uniq || 0, d.uniq || 0);
        for (const o of ['refs', 'dev', 'lang']) for (const [a, b] of Object.entries(d[o] || {})) inc(t[o] = t[o] || {}, a, b); for (const [g, v] of Object.entries(d.games || {})) { const x = (t.games = t.games || {})[g] || (t.games[g] = { s: 0, f: 0, q: 0, m: 0, p: 0 }); for (const kk of ['s', 'f', 'q', 'm', 'p']) x[kk] += v[kk] || 0; } }
      stDirty = true; stSave(); stRestored = true; console.log('[stats] restored from telegram'); }
  } catch (e) { console.log('[stats] restore failed', e && e.message); }
}
// ملخص يومي على تيليغرام (بعد نص الليل بتوقيت إسطنبول)
function stDigest(k) {
  const d = ST.days[k]; if (!d) return; const top = Object.entries(d.games || {}).sort((a, b) => b[1].s - a[1].s).slice(0, 5).map(([g, v], i) => `${i + 1}. ${g} — ${v.s}`).join('\n') || '—';
  const refs = Object.entries(d.refs || {}).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([r, n]) => `${r}: ${n}`).join('، ') || '—';
  tgSend(`📊 دار 55 — ملخص ${k}\n\n👀 زيارات الصفحة: ${d.visits} (أشخاص مختلفين: ${d.uniq})\n📺 غرف انفتحت: ${d.rooms}\n📱 لاعبين دخلوا: ${d.players}\n🎉 سهرات: ${d.parties}\n🎮 ألعاب انلعبت: ${d.starts} (كمّلوها: ${d.finishes})\n⏱️ دقايق لعب: ${Math.round(d.minutes)}\n\n🏆 أكتر الألعاب:\n${top}\n\n🔗 من وين إجوا: ${refs}`).catch(() => {});
}
let stLastDay = dayKey();
// إبقاء الموقع صاحي: الخطة المجانية على Render بتنيّم السيرفر بعد 15 دقيقة بدون زيارات،
// فالسيرفر بيزور حاله من برّا كل 10 دقايق (بس على Render)
if (process.env.RENDER) {
  const selfUrl = (process.env.SELF_URL || (process.env.CANON_HOST ? 'https://' + process.env.CANON_HOST : process.env.RENDER_EXTERNAL_URL || 'https://dar55.com')).replace(/\/$/, '') + '/healthz';
  setInterval(() => { fetch(selfUrl, { headers: { 'User-Agent': 'dar55-keepalive' } }).catch(() => {}); }, 10 * 60e3).unref();
}
setInterval(() => { stSave(); const k = dayKey(); if (k !== stLastDay) { stDigest(stLastDay); stLastDay = k; stBackup(true); } else if (stDirty || Date.now() - stBackupAt > 3 * 3600e3) stBackup(false); }, 60e3).unref();
let stExiting = false; for (const sig of ['SIGTERM', 'SIGINT']) process.on(sig, async () => { if (stExiting) return; stExiting = true; stDirty = true; stSave(); try { await Promise.race([stBackup(true), new Promise((r) => setTimeout(r, 8000))]); } catch {} process.exit(0); });
stRestore();
// لوحة الإحصائيات: /stats?key=ADMIN_KEY
function statsPage(req, res) {
  const key = (String(req.url).match(/[?&]key=([^&]+)/) || [])[1];
  if (!process.env.ADMIN_KEY || decodeURIComponent(key || '') !== process.env.ADMIN_KEY) { res.writeHead(403); return res.end('forbidden'); }
  if (/^\/stats\.json/.test(req.url)) { res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); return res.end(JSON.stringify({ st: ST, live: liveNow(), today: dayKey(), backup: { tg: !!process.env.TELEGRAM_TOKEN, chat: tgChat, chatEnv: !!process.env.TELEGRAM_CHAT, last: stBk, restored: stRestored } })); }
  serveFile(req, res, path.join(PUB, 'stats.html'));
}
function adminPage(req, res) {
  const key = (String(req.url).match(/[?&]key=([^&]+)/) || [])[1];
  if (!process.env.ADMIN_KEY || key !== process.env.ADMIN_KEY) { res.writeHead(403); return res.end('forbidden'); }
  const esc = (v) => String(v).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>اقتراحات</title><body dir="rtl" style="font-family:sans-serif;background:#eef6ff;padding:16px"><h2>💡 اقتراحات الألعاب (${sugList.length})</h2>` + sugList.slice().reverse().map((s) => `<div style="background:#fff;border-radius:12px;padding:12px;margin:10px 0;box-shadow:0 2px 6px rgba(0,0,0,.1)"><b>🎮 ${esc(s.game || '—')}</b><p style="white-space:pre-wrap">${esc(s.idea)}</p><small>👤 ${esc(s.name || '—')} · 📞 ${esc(s.contact || '—')} · 🕒 ${esc(s.t)}</small></div>`).join('') + '</body>');
}

let PORT = Number(process.env.PORT) || 3000;
const PUB = path.join(__dirname, 'public');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.json': 'application/json', '.mp4': 'video/mp4', '.woff2': 'font/woff2', '.webp': 'image/webp', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml; charset=utf-8', '.webmanifest': 'application/manifest+json', '.glb': 'model/gltf-binary' };

function lanIP() {
  const nets = os.networkInterfaces();
  let fallback = null;
  for (const name of Object.keys(nets)) {
    for (const n of nets[name] || []) {
      if ((n.family === 'IPv4' || n.family === 4) && !n.internal) {
        if (/^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(n.address)) return n.address;
        fallback = fallback || n.address;
      }
    }
  }
  return fallback || 'localhost';
}

const server = http.createServer((req, res) => {
  let url;
  try { url = decodeURIComponent((req.url || '/').split('?')[0]); } catch { url = '/'; }
  // الدومين الأساسي: أي زيارة على رابط onrender بتتحوّل لـ CANON_HOST (إذا محدد)
  const host = String(req.headers.host || '').toLowerCase(), canon = process.env.CANON_HOST;
  if (canon && host && host !== canon && /onrender\.com$|^www\./.test(host)) { res.writeHead(301, { Location: 'https://' + canon + (req.url || '/') }); return res.end(); }
  // التلفزيون بيفتح الشاشة الكبيرة مباشرة (بدون صفحة الهبوط)، إلا إذا الرابط فيه ?home
  const TV_UA = /SmartTV|SMART-TV|Tizen|Web0S|WebOS|NetCast|BRAVIA|HbbTV|VIDAA|AFT[A-Z]|CrKey|GoogleTV|Android TV|AppleTV|Roku|Opera TV|PhilipsTV|Viera/i;
  const isTV = TV_UA.test(String(req.headers['user-agent'] || '')) && !/[?&]home\b/.test(req.url || '');
  if (url === '/healthz') { res.writeHead(200, { 'Content-Type': 'text/plain', 'Cache-Control': 'no-store' }); return res.end('ok'); }
  if (url === '/api/suggest' && req.method === 'POST') return handleSuggest(req, res);
  if (url === '/admin/suggestions') return adminPage(req, res);
  if (url === '/api/ev' && req.method === 'POST') return handleEv(req, res);
  if (url === '/stats' || url === '/stats.json') return statsPage(req, res);
  if (url === '/stats.html') { res.writeHead(404); return res.end(); }
  if (process.env.GSC_FILE && url === '/' + process.env.GSC_FILE) { res.writeHead(200, { 'Content-Type': 'text/html' }); return res.end('google-site-verification: ' + process.env.GSC_FILE); }
  if (url === '/suggest' || url === '/suggest/') url = '/suggest.html';
  if (url === '/' || url === '') url = isTV ? '/host.html' : '/home.html';
  else if (url === '/tv' || url === '/tv/' || url === '/host') url = '/host.html';
  else if (url === '/play' || url === '/play/' || url === '/p') url = '/play.html';
  else if (url === '/watch' || url === '/watch/' || url === '/w' || url === '/w/') url = '/watch.html';
  if (url === '/en' || url === '/en/') url = '/home.html', req._en = 'en';
  if (url === '/tr' || url === '/tr/') url = '/home.html', req._en = 'tr';
  if (url === '/privacy' || url === '/privacy/') url = '/privacy.html';
  const fp = path.normalize(path.join(PUB, url));
  if (!fp.startsWith(PUB)) { res.writeHead(403); return res.end(); }
  serveFile(req, res, fp);
});

// ---------- الملفات: ضغط (br/gzip) + ETag + كاش طويل للملفات المرقّمة (?v=) — بدون أي تغيير بالمحتوى ----------
const FCACHE = new Map();
const ZIP_EXT = /\.(html|js|css|json|svg|txt|xml|webmanifest)$/;
function loadFile(fp) {
  let st; try { st = fs.statSync(fp); } catch { return null; } if (!st.isFile()) return null;
  let f = FCACHE.get(fp); if (f && f.mtime === st.mtimeMs && f.size === st.size) return f;
  const data = fs.readFileSync(fp); f = { mtime: st.mtimeMs, size: st.size, data, tag: crypto.createHash('sha1').update(data).digest('hex').slice(0, 12) }; FCACHE.set(fp, f); return f;
}
// صفحات HTML: منزيد ?v=بصمة الملف على كل سكربت/ستايل محلي، فالمتصفح بيحفظهم سنة وبيجيب الجديد بس لما يتغيّروا
function htmlFor(fp, f, en) {
  if (en === true) en = 'en';
  const key = en || 'ar';
  const deps = (f.deps || []).map((d) => { const q = loadFile(d); return q ? q.tag : ''; }).join(',');
  if (f.html && f.html[key] && f.html[key].deps === deps) return f.html[key];
  let s = f.data.toString('utf8'); const dl = [];
  s = s.replace(/(<script[^>]+src=|<link[^>]+href=)"([^"?#:]+\.(?:js|css))"/g, (m, a, src) => { const d = path.normalize(path.join(path.dirname(fp), src)); const q = d.startsWith(PUB) && loadFile(d); if (!q) return m; dl.push(d); return a + '"' + src + '?v=' + q.tag + '"'; });
  if (en) s = toLang(s, en);
  if (process.env.GSC_META && /home\.html$/.test(fp)) s = s.replace('<head>', '<head>\n<meta name="google-site-verification" content="' + String(process.env.GSC_META).replace(/[^A-Za-z0-9_-]/g, '') + '">');
  f.deps = dl; const out = { deps: dl.map((d) => loadFile(d).tag).join(','), data: Buffer.from(s, 'utf8') };
  out.tag = crypto.createHash('sha1').update(out.data).digest('hex').slice(0, 12) + (en ? '-' + en : '');
  f.html = f.html || {}; f.html[key] = out; return out;
}
// نسخ إنجليزية وتركية من صفحة الهبوط (/en و /tr) لمحركات البحث: النصوص بتتبدّل من data-t="EN|AR|TR"
const LP_META = {
  en: { title: 'Dar 55 | Party games for the whole family on TV and phone', desc: 'Dar 55: free party games for family and friends. Open the game on your TV and everyone plays with their phone. No download, up to 8 players plus an audience.', og: 'Open the game on your TV and everyone plays with their phone. Free, no download.' },
  tr: { title: 'Dar 55 | Televizyonda ve telefonda tüm aile için parti oyunları', desc: 'Dar 55: aile ve arkadaşlar için ücretsiz parti oyunları. Oyunu televizyonda aç, herkes telefonuyla oynasın. İndirme yok, 8 oyuncuya kadar ve seyirciler.', og: 'Oyunu televizyonda aç, herkes telefonuyla oynasın. Ücretsiz, indirme yok.' },
};
function toLang(s, l) {
  const M = LP_META[l]; if (!M) return s; const idx = l === 'tr' ? 2 : 0;
  s = s.replace('<html lang="ar" dir="rtl">', '<html lang="' + l + '" dir="ltr">');
  s = s.replace(/(data-t="([^"<>]*)">)([^<]*)</g, (m, open, all, inner) => { const p = all.split('|'); const v = p[idx] || p[0]; return inner.trim() === (p[1] || '').trim() ? open + v + '<' : m; });
  s = s.replace(/(<h1 data-t="([^"]*)">)[\s\S]*?(<\/h1>)/, (m, open, all, close) => { const p = all.split('|'); return open + (p[idx] || p[0]) + close; }); // العنوان الكبير فيه <span>
  s = s.replace(/<title>[^<]*<\/title>/, '<title>' + M.title + '</title>');
  s = s.replace(/<meta name="description" content="[^"]*">/, '<meta name="description" content="' + M.desc + '">');
  s = s.replace(/<meta property="og:title" content="[^"]*">/, '<meta property="og:title" content="' + M.title + '">');
  s = s.replace(/<meta property="og:description" content="[^"]*">/, '<meta property="og:description" content="' + M.og + '">');
  s = s.replace('<link rel="canonical" href="https://dar55.com/">', '<link rel="canonical" href="https://dar55.com/' + l + '">');
  s = s.replace('<meta property="og:url" content="https://dar55.com/">', '<meta property="og:url" content="https://dar55.com/' + l + '">');
  s = s.replace('<head>', '<head>\n<script>try{if(!localStorage.getItem(\'lang55\'))localStorage.setItem(\'lang55\',\'' + l + '\')}catch(e){}window.LP_FORCE_LANG=\'' + l + '\';</script>');
  return s;
}
function sendBody(req, res, code, type, body, tag, cache, extra, zip) {
  const h = Object.assign({ 'Content-Type': type, 'Cache-Control': cache, ETag: '"' + tag + '"', Vary: 'Accept-Encoding' }, extra || {});
  if (String(req.headers['if-none-match'] || '').includes(tag)) { res.writeHead(304, h); return res.end(); }
  const ae = String(req.headers['accept-encoding'] || '');
  if (zip && body.length > 1024) {
    const z = sendBody.z || (sendBody.z = new Map()), enc = /\bbr\b/.test(ae) ? 'br' : /\bgzip\b/.test(ae) ? 'gzip' : null;
    if (enc) {
      const k = tag + enc; let buf = z.get(k);
      if (!buf) { buf = enc === 'br' ? zlib.brotliCompressSync(body, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 9, [zlib.constants.BROTLI_PARAM_SIZE_HINT]: body.length } }) : zlib.gzipSync(body, { level: 9 }); z.set(k, buf); if (z.size > 400) z.delete(z.keys().next().value); }
      h['Content-Encoding'] = enc; h['Content-Length'] = buf.length; res.writeHead(code, h); return res.end(req.method === 'HEAD' ? undefined : buf);
    }
  }
  h['Content-Length'] = body.length; res.writeHead(code, h); res.end(req.method === 'HEAD' ? undefined : body);
}
function serveFile(req, res, fp) {
  const f = loadFile(fp);
  if (!f) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end('Not found'); }
  const ext = path.extname(fp), type = MIME[ext] || 'application/octet-stream', versioned = /[?&]v=/.test(req.url || '');
  const cache = versioned ? 'public, max-age=31536000, immutable' : /\.(mp4|jpg|jpeg|png|webp|woff2|ico)$/.test(ext) ? 'public, max-age=86400' : 'no-cache';
  if (ext === '.html') { const h = htmlFor(fp, f, req._en || false); return sendBody(req, res, 200, type, h.data, h.tag, 'no-cache', null, true); }
  const data = f.data, range = req.headers.range && /bytes=(\d*)-(\d*)/.exec(req.headers.range);
  if (range && ext === '.mp4') { // الفيديو لازم يدعم التقطيع (آيفون)
    const size = data.length, start = range[1] ? +range[1] : 0, end = range[2] ? Math.min(+range[2], size - 1) : size - 1;
    if (start >= size || start > end) { res.writeHead(416, { 'Content-Range': `bytes */${size}` }); return res.end(); }
    res.writeHead(206, { 'Content-Type': type, 'Content-Range': `bytes ${start}-${end}/${size}`, 'Accept-Ranges': 'bytes', 'Content-Length': end - start + 1, 'Cache-Control': cache, ETag: '"' + f.tag + '"' });
    return res.end(data.subarray(start, end + 1));
  }
  sendBody(req, res, 200, type, data, f.tag, cache, ext === '.mp4' ? { 'Accept-Ranges': 'bytes' } : null, ZIP_EXT.test(ext));
}

// ---------- الغرف ----------
const wss = new WebSocketServer({ server, maxPayload: 32768 });
const rooms = new Map(); // code -> room
const send = (ws, o) => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); };
const newCode = () => { let c; do { c = String(1000 + Math.floor(Math.random() * 9000)); } while (rooms.has(c)); return c; };
// خوادم ICE: STUN مجاني دائماً، وTURN اختياري من متغيرات البيئة (للشبكات اللي بتمنع الاتصال المباشر)
const ICE = [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun1.l.google.com:19302' }];
if (process.env.TURN_URL) ICE.push({ urls: process.env.TURN_URL.split(','), username: process.env.TURN_USER || '', credential: process.env.TURN_PASS || '' });
const newKey = () => Math.random().toString(36).slice(2) + Date.now().toString(36);

function baseURL(req) {
  const h = req.headers.host || ('localhost:' + PORT);
  if (/^(localhost|127\.|\[::1\])/.test(h)) {
    const port = h.split(':')[1] || PORT;
    return `http://${lanIP()}:${port}`;
  }
  const proto = String(req.headers['x-forwarded-proto'] || 'http').split(',')[0].trim();
  return `${proto}://${h}`;
}

wss.on('connection', (ws, req) => {
  ws.isAlive = true;
  ws.on('pong', () => { ws.isAlive = true; });

  ws.on('message', (raw) => {
    let m; try { m = JSON.parse(raw); } catch { return; }
    if (!m || typeof m !== 'object') return;

    // الشاشة الرئيسية
    if (m.t === 'host') {
      let room = m.code && rooms.get(String(m.code));
      if (room && room.key === m.key) {
        if (room.host && room.host !== ws) { room.host.stale = true; try { room.host.close(); } catch {} }
        clearTimeout(room.timer); room.timer = null;
      } else {
        room = { code: newCode(), key: newKey(), host: null, players: new Map(), names: new Map(), viewers: new Map(), timer: null };
        rooms.set(room.code, room); stRoomOpened();
      }
      room.host = ws; ws.role = 'host'; ws.room = room; stPeak();
      send(ws, { t: 'room', code: room.code, key: room.key, base: baseURL(req), ice: ICE });
      for (const [pid] of room.players) send(ws, { t: 'pjoin', pid, name: room.names.get(pid) });
      for (const p of room.players.values()) send(p, { t: 'hostback' });
      for (const [vid, v] of room.viewers) { send(ws, { t: 'vjoin', vid }); send(v, { t: 'hostback' }); }
      return;
    }

    // شاشة مشاهدة تانية (فيديو مباشر من الشاشة الرئيسية عبر WebRTC)
    if (m.t === 'watch') {
      const room = rooms.get(String(m.code || '').trim());
      if (!room) return send(ws, { t: 'err', e: 'noroom' });
      if (room.viewers.size >= 8) return send(ws, { t: 'err', e: 'full' });
      const vid = 'v' + Math.random().toString(36).slice(2, 9);
      room.viewers.set(vid, ws); ws.role = 'viewer'; ws.room = room; ws.vid = vid; stViewerJoined();
      send(ws, { t: 'watching', code: room.code, vid, ice: ICE, base: baseURL(req) });
      if (room.host) send(room.host, { t: 'vjoin', vid }); else send(ws, { t: 'hostwait' });
      return;
    }

    // لاعب داخل
    if (m.t === 'join') {
      const room = rooms.get(String(m.code || '').trim());
      if (!room) return send(ws, { t: 'err', e: 'noroom' });
      const pid = String(m.pid || '').slice(0, 40);
      if (!pid) return;
      const name = String(m.name || '').replace(/\s+/g, ' ').trim().slice(0, 12) || 'لاعب';
      const old = room.players.get(pid); if (!room.names.has(pid)) stPlayerJoined();
      if (old && old !== ws) { old.replaced = true; try { old.close(); } catch {} }
      room.players.set(pid, ws); room.names.set(pid, name);
      ws.role = 'player'; ws.room = room; ws.pid = pid;
      send(ws, { t: 'joined', code: room.code, ice: ICE });
      if (room.host) send(room.host, { t: 'pjoin', pid, name });
      else send(ws, { t: 'hostwait' });
      return;
    }

    const room = ws.room; if (!room) return;
    if (ws.role === 'viewer') {
      if (m.t === 'sig' && room.host) send(room.host, { t: 'vsig', vid: ws.vid, d: m.d });
      return;
    }
    if (ws.role === 'player') {
      if (m.t === 'in' && room.host) send(room.host, { t: 'in', pid: ws.pid, d: m.d });
      return;
    }
    if (ws.role === 'host' && room.host === ws) {
      if (m.t === 'to') send(room.players.get(m.pid), m.m);
      else if (m.t === 'vsig') send(room.viewers.get(m.vid), { t: 'sig', d: m.d });
      else if (m.t === 'all') for (const p of room.players.values()) send(p, m.m);
      else if (m.t === 'kick') {
        const p = room.players.get(m.pid);
        if (p) { send(p, { t: 'err', e: m.e || 'full' }); room.players.delete(m.pid); room.names.delete(m.pid); p.room = null; }
      }
    }
  });

  ws.on('close', () => {
    const room = ws.room; if (!room) return;
    if (ws.role === 'host') {
      if (ws.stale || room.host !== ws) return;
      room.host = null;
      for (const p of room.players.values()) send(p, { t: 'hostwait' });
      for (const v of room.viewers.values()) send(v, { t: 'hostwait' });
      room.timer = setTimeout(() => {
        for (const p of room.players.values()) { send(p, { t: 'hostgone' }); p.room = null; }
        for (const v of room.viewers.values()) { send(v, { t: 'hostgone' }); v.room = null; }
        rooms.delete(room.code);
      }, 45000);
    } else if (ws.role === 'viewer') {
      if (room.viewers.get(ws.vid) === ws) { room.viewers.delete(ws.vid); if (room.host) send(room.host, { t: 'vleave', vid: ws.vid }); }
    } else if (ws.role === 'player' && !ws.replaced && room.players.get(ws.pid) === ws) {
      room.players.delete(ws.pid);
      if (room.host) send(room.host, { t: 'pleave', pid: ws.pid });
    }
  });
});

setInterval(() => {
  wss.clients.forEach((ws) => {
    if (!ws.isAlive) return ws.terminate();
    ws.isAlive = false; try { ws.ping(); } catch {}
  });
}, 20000);

function openBrowser(url) {
  const { exec } = require('child_process');
  const cmd = process.platform === 'win32' ? `start "" "${url}"` : process.platform === 'darwin' ? `open "${url}"` : `xdg-open "${url}"`;
  exec(cmd, () => {});
}

function listen(tries = 0) {
  server.once('error', (e) => {
    if (e.code === 'EADDRINUSE' && tries < 10 && !process.env.PORT) { PORT++; listen(tries + 1); }
    else { console.error(e); process.exit(1); }
  });
  server.listen(PORT, () => {
    const local = `http://localhost:${PORT}`;
    console.log('\n  ==============================================');
    console.log('   Dar 55 is running!');
    console.log(`   Open on the big screen:  ${local}/tv`);
    console.log(`   Phones (same Wi-Fi):     http://${lanIP()}:${PORT}/play`);
    console.log('   Keep this window open while playing.');
    console.log('  ==============================================\n');
    if (process.argv.includes("--open")) openBrowser(local + "/tv");
  });
}
listen();
