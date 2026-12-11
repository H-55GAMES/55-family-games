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
  if (url === '/api/suggest' && req.method === 'POST') return handleSuggest(req, res);
  if (url === '/admin/suggestions') return adminPage(req, res);
  if (url === '/suggest' || url === '/suggest/') url = '/suggest.html';
  if (url === '/' || url === '') url = isTV ? '/host.html' : '/home.html';
  else if (url === '/tv' || url === '/tv/' || url === '/host') url = '/host.html';
  else if (url === '/play' || url === '/play/' || url === '/p') url = '/play.html';
  else if (url === '/watch' || url === '/watch/' || url === '/w' || url === '/w/') url = '/watch.html';
  if (url === '/en' || url === '/en/') url = '/home.html', req._en = true;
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
  const key = en ? 'en' : 'ar';
  const deps = (f.deps || []).map((d) => { const q = loadFile(d); return q ? q.tag : ''; }).join(',');
  if (f.html && f.html[key] && f.html[key].deps === deps) return f.html[key];
  let s = f.data.toString('utf8'); const dl = [];
  s = s.replace(/(<script[^>]+src=|<link[^>]+href=)"([^"?#:]+\.(?:js|css))"/g, (m, a, src) => { const d = path.normalize(path.join(path.dirname(fp), src)); const q = d.startsWith(PUB) && loadFile(d); if (!q) return m; dl.push(d); return a + '"' + src + '?v=' + q.tag + '"'; });
  if (en) s = toEnglish(s);
  f.deps = dl; const out = { deps: dl.map((d) => loadFile(d).tag).join(','), data: Buffer.from(s, 'utf8') };
  out.tag = crypto.createHash('sha1').update(out.data).digest('hex').slice(0, 12) + (en ? '-en' : '');
  f.html = f.html || {}; f.html[key] = out; return out;
}
// نسخة إنجليزية من صفحة الهبوط (/en) لمحركات البحث: النصوص بتتبدّل من data-t="EN|AR"
function toEnglish(s) {
  s = s.replace('<html lang="ar" dir="rtl">', '<html lang="en" dir="ltr">');
  s = s.replace(/(data-t="([^"<>|]*)\|([^"<>]*)">)([^<]*)</g, (m, open, en, ar, inner) => (inner.trim() === ar.trim() ? open + en + '<' : m));
  s = s.replace(/<title>[^<]*<\/title>/, '<title>Dar 55 | Party games for the whole family on TV and phone</title>');
  s = s.replace(/<meta name="description" content="[^"]*">/, '<meta name="description" content="Dar 55: free party games for family and friends. Open the game on your TV and everyone plays with their phone. No download, up to 8 players plus an audience.">');
  s = s.replace(/<meta property="og:title" content="[^"]*">/, '<meta property="og:title" content="Dar 55 | Party games for the whole family on TV and phone">');
  s = s.replace(/<meta property="og:description" content="[^"]*">/, '<meta property="og:description" content="Open the game on your TV and everyone plays with their phone. Free, no download.">');
  s = s.replace('<link rel="canonical" href="https://dar55.com/">', '<link rel="canonical" href="https://dar55.com/en">');
  s = s.replace('<meta property="og:url" content="https://dar55.com/">', '<meta property="og:url" content="https://dar55.com/en">');
  s = s.replace('<head>', '<head>\n<script>try{if(!localStorage.getItem(\'lang55\'))localStorage.setItem(\'lang55\',\'en\')}catch(e){}window.LP_FORCE_LANG=\'en\';</script>');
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
  if (ext === '.html') { const h = htmlFor(fp, f, !!req._en); return sendBody(req, res, 200, type, h.data, h.tag, 'no-cache', null, true); }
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
        rooms.set(room.code, room);
      }
      room.host = ws; ws.role = 'host'; ws.room = room;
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
      room.viewers.set(vid, ws); ws.role = 'viewer'; ws.room = room; ws.vid = vid;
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
      const old = room.players.get(pid);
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
