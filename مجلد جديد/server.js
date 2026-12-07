// لمّة - سيرفر خفيف: بيعرض ملفات اللعبة وبيوصل الجوالات بالشاشة
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { WebSocketServer } = require('ws');

let PORT = Number(process.env.PORT) || 3000;
const PUB = path.join(__dirname, 'public');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.json': 'application/json', '.mp4': 'video/mp4', '.woff2': 'font/woff2', '.webp': 'image/webp', '.txt': 'text/plain; charset=utf-8' };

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
  if (url === '/' || url === '') url = '/home.html';
  else if (url === '/tv' || url === '/tv/' || url === '/host') url = '/host.html';
  else if (url === '/play' || url === '/play/') url = '/play.html';
  const fp = path.normalize(path.join(PUB, url));
  if (!fp.startsWith(PUB)) { res.writeHead(403); return res.end(); }
  fs.readFile(fp, (err, data) => {
    if (err) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end('Not found'); }
    const ext = path.extname(fp), type = MIME[ext] || 'application/octet-stream';
    const cache = /\.(mp4|jpg|png|woff2)$/.test(ext) ? 'public, max-age=86400' : 'no-cache';
    const range = req.headers.range && /bytes=(\d*)-(\d*)/.exec(req.headers.range);
    if (range && ext === '.mp4') { // الفيديو لازم يدعم التقطيع (آيفون)
      const size = data.length, start = range[1] ? +range[1] : 0, end = range[2] ? Math.min(+range[2], size - 1) : size - 1;
      if (start >= size || start > end) { res.writeHead(416, { 'Content-Range': `bytes */${size}` }); return res.end(); }
      res.writeHead(206, { 'Content-Type': type, 'Content-Range': `bytes ${start}-${end}/${size}`, 'Accept-Ranges': 'bytes', 'Content-Length': end - start + 1, 'Cache-Control': cache });
      return res.end(data.subarray(start, end + 1));
    }
    res.writeHead(200, { 'Content-Type': type, 'Cache-Control': cache, 'Accept-Ranges': ext === '.mp4' ? 'bytes' : 'none' });
    res.end(data);
  });
});

// ---------- الغرف ----------
const wss = new WebSocketServer({ server, maxPayload: 8192 });
const rooms = new Map(); // code -> room
const send = (ws, o) => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); };
const newCode = () => { let c; do { c = String(1000 + Math.floor(Math.random() * 9000)); } while (rooms.has(c)); return c; };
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
        room = { code: newCode(), key: newKey(), host: null, players: new Map(), names: new Map(), timer: null };
        rooms.set(room.code, room);
      }
      room.host = ws; ws.role = 'host'; ws.room = room;
      send(ws, { t: 'room', code: room.code, key: room.key, base: baseURL(req) });
      for (const [pid] of room.players) send(ws, { t: 'pjoin', pid, name: room.names.get(pid) });
      for (const p of room.players.values()) send(p, { t: 'hostback' });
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
      send(ws, { t: 'joined', code: room.code });
      if (room.host) send(room.host, { t: 'pjoin', pid, name });
      else send(ws, { t: 'hostwait' });
      return;
    }

    const room = ws.room; if (!room) return;
    if (ws.role === 'player') {
      if (m.t === 'in' && room.host) send(room.host, { t: 'in', pid: ws.pid, d: m.d });
      return;
    }
    if (ws.role === 'host' && room.host === ws) {
      if (m.t === 'to') send(room.players.get(m.pid), m.m);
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
      room.timer = setTimeout(() => {
        for (const p of room.players.values()) { send(p, { t: 'hostgone' }); p.room = null; }
        rooms.delete(room.code);
      }, 45000);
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
    console.log('   55 Family Games is running!');
    console.log(`   Open on the big screen:  ${local}/tv`);
    console.log(`   Phones (same Wi-Fi):     http://${lanIP()}:${PORT}/play`);
    console.log('   Keep this window open while playing.');
    console.log('  ==============================================\n');
    if (process.argv.includes("--open")) openBrowser(local + "/tv");
  });
}
listen();
