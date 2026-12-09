// لمّة - ذراع التحكم على الجوال (بالعرض)
'use strict';
(function () {
  TR_READY = true; setDir(); const play = {};
  const $app = document.getElementById('app');
  const $over = document.getElementById('over');
  const $overTxt = document.getElementById('overTxt');
  const LS = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch { return null; } };

  let pid = LS('lamma_pid');
  if (!pid) { pid = 'p' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4); LS('lamma_pid', pid); }

  const params = new URLSearchParams(location.search);
  let code = params.get('r') || '';
  let name = LS('lamma_name') || '';
  let ws = null, joined = false, wantJoin = false, retry = null;
  let me = { color: '#ffd23f', name: '', av: null };
  let ui = null;
  let cleanup = [];

  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const safeColor = (c) => (/^#[0-9a-fA-F]{3,8}$/.test(String(c)) ? c : '#888');
  const vib = (p) => { try { navigator.vibrate && navigator.vibrate(p); } catch {} };
  const avCache = {};
  function avSrc(av, color) { if (!av) return ''; av = normAv(av); const k = [av.a, av.hat, av.face, av.fit, color].join('_'); if (!avCache[k]) { const u = avatarURL(av, color, 140); if (!u) return ''; avCache[k] = u; } return avCache[k]; }
  const avatar = (size, cls) => { const s = avSrc(me.av, me.color); return s ? `<img class="av ${cls || ''}" src="${s}" style="width:${size * 0.8}px;height:${size}px" alt="">` : `<div style="width:${size}px;height:${size}px;border-radius:50%;background:${safeColor(me.color)}"></div>`; };
  const kic = (k, s = 20) => (typeof KICONS !== 'undefined' && KICONS[k] ? `<img class="ki" src="${KICONS[k]}" style="width:${s}px;height:${s}px" alt="">` : '');
  const icon = (k, s = 22) => (IMG_ICONS[k] ? `<img src="${IMG_ICONS[k]}" style="width:${s}px;height:${s}px" alt="">` : '');

  function overlay(on, txt) { $over.style.display = on ? 'flex' : 'none'; if (txt) $overTxt.textContent = txt; }
  onAnimals(() => { if (ui) render(ui); });

  // ---------- الاتصال ----------
  function connect() {
    clearTimeout(retry);
    try { ws = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host); } catch { retry = setTimeout(connect, 2000); return; }
    ws.onopen = () => { if (wantJoin) send({ t: 'join', code, name, pid }); };
    ws.onmessage = (e) => { let m; try { m = JSON.parse(e.data); } catch { return; } onMsg(m); };
    ws.onclose = () => {
      if (wantJoin) overlay(true, TR('انقطع الاتصال… عم نرجع نتصل'));
      retry = setTimeout(connect, 1500);
    };
  }
  function send(o) { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); }
  // قناة مباشرة جوال ↔ شاشة (WebRTC) لأقل تأخير بالتحكم؛ إذا ما زبطت منرجع للسيرفر
  let rpc = null, dc = null, rpend = [], rice = [{ urls: 'stun:stun.l.google.com:19302' }];
  function stopRTC() { try { rpc && rpc.close(); } catch {} rpc = null; dc = null; rpend = []; }
  function startRTC() {
    if (rpc || typeof RTCPeerConnection === 'undefined') return;
    try {
      const pc = (rpc = new RTCPeerConnection({ iceServers: rice }));
      dc = pc.createDataChannel('in', { ordered: true });
      pc.onicecandidate = (e) => { if (e.candidate) send({ t: 'in', d: { rtc: { c: e.candidate } } }); };
      pc.onconnectionstatechange = () => { if (rpc === pc && (pc.connectionState === 'failed' || pc.connectionState === 'closed')) stopRTC(); };
      pc.createOffer().then((o) => pc.setLocalDescription(o)).then(() => send({ t: 'in', d: { rtc: { sdp: pc.localDescription } } })).catch(stopRTC);
    } catch { stopRTC(); }
  }
  async function onRTC(d) {
    if (!rpc || !d) return;
    try { if (d.sdp) { await rpc.setRemoteDescription(d.sdp); for (const c of rpend) { try { await rpc.addIceCandidate(c); } catch {} } rpend = []; } else if (d.c) { if (rpc.remoteDescription) await rpc.addIceCandidate(d.c); else rpend.push(d.c); } } catch {}
  }
  function input(d) { if (dc && dc.readyState === 'open') { try { dc.send(JSON.stringify(d)); return; } catch {} } send({ t: 'in', d }); }

  function onMsg(m) {
    switch (m.t) {
      case 'joined': joined = true; overlay(false); if (m.ice) rice = m.ice; stopRTC(); setTimeout(startRTC, 300); if (!ui) render({ layout: 'info', title: TR('أهلاً ') + name + '!', text: TR('شوف الشاشة الكبيرة 👀') }); break;
      case 'ui': applyMe(m); render(m); if (m.lang && (m.lang !== LANG || !play.sentLang)) { play.sentLang = 1; input({ lang: LANG }); } break;
      case 'vib': vib(m.p || 60); break;
      case 'pong': showPing(Date.now() - m.v); break;
      case 'hostwait': overlay(true, TR('الشاشة الكبيرة انقطعت… عم نستناها ترجع')); break;
      case 'hostback': overlay(false); stopRTC(); setTimeout(startRTC, 800); break;
      case 'rtc': onRTC(m.d); break;
      case 'hostgone': wantJoin = false; joined = false; overlay(false); joinScreen(TR('الشاشة سكّرت الغرفة. امسح الرمز الجديد.')); break;
      case 'err':
        wantJoin = false; joined = false; overlay(false);
        joinScreen(m.e === 'noroom' ? TR('الرمز غلط أو الغرفة مش موجودة') : m.e === 'full' ? TR('الغرفة مليانة (8 لاعبين)') : TR('صار خطأ، جرّب كمان مرة'));
        break;
    }
  }

  // ---------- شاشة الدخول ----------
  function joinScreen(err) {
    clear(); ui = null; document.body.classList.remove('game');
    $app.innerHTML = `
      <div class="join">
        ${langBtnHTML()}<div class="logo">${esc(appName())}</div>
        <div class="sub">${TR('اكتب رمز الغرفة اللي على الشاشة، واسمك')}</div>
        <input id="fCode" class="field code" inputmode="numeric" pattern="[0-9]*" maxlength="4" placeholder="0000" value="${esc(code)}" autocomplete="off">
        <input id="fName" class="field" maxlength="12" placeholder="${TR('اسمك')}" value="${esc(name)}" autocomplete="off">
        <div class="err">${esc(err || '')}</div>
        <button id="go" class="btn green">${TR('يلا ندخل! 🎮')}</button>
        ${window.lammaBack ? TR('<button id="back" class="btn sm grey">↩ رجوع</button>') : ''}
      </div>`;
    const bk = document.getElementById('back'); if (bk) bk.addEventListener('click', () => window.lammaBack());
    const fc = document.getElementById('fCode'), fn = document.getElementById('fName');
    fc.addEventListener('input', () => { fc.value = fc.value.replace(/[^0-9٠-٩]/g, '').replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)); });
    const go = () => {
      const c = fc.value.trim(), n = fn.value.trim();
      if (c.length !== 4) { fc.focus(); return; }
      if (!n) { fn.focus(); return; }
      code = c; name = n.slice(0, 12); LS('lamma_name', name);
      wantJoin = true; overlay(true, TR('عم ندخل…'));
      try { document.activeElement && document.activeElement.blur(); } catch {}
      goLandscape(); wakeLock();
      if (ws && ws.readyState === 1) send({ t: 'join', code, name, pid });
      else if (!ws || ws.readyState > 1) connect();
    };
    document.getElementById('go').addEventListener('click', go);
    fn.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
    if (!code) fc.focus(); else if (!name) fn.focus();
  }
  function goLandscape() {
    try {
      const el = document.documentElement;
      const p = el.requestFullscreen ? el.requestFullscreen({ navigationUI: 'hide' }) : null;
      const lock = () => { try { screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(() => {}); } catch {} };
      if (p && p.then) p.then(lock).catch(lock); else lock();
    } catch {}
  }

  let lock = null;
  async function wakeLock() { try { if ('wakeLock' in navigator && !lock) { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); } } catch {} }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && wantJoin) wakeLock(); });

  // ---------- الواجهات ----------
  function clear() { cleanup.forEach((f) => f()); cleanup = []; }
  function on(el, ev, fn) { if (!el) return; el.addEventListener(ev, fn, { passive: false }); cleanup.push(() => el.removeEventListener(ev, fn)); }
  let pingTxt = '';
  function showPing(ms) { pingTxt = (ms < 120 ? '🟢 ' : ms < 300 ? '🟡 ' : '🔴 ') + ms + 'ms'; const el = document.getElementById('ping'); if (el) el.textContent = pingTxt; }
  setInterval(() => { if (joined && document.visibilityState === 'visible') input({ pg: Date.now() }); }, 2500);
  function topBar(extra) { const lb = ui && ui.layout === 'lobby' ? `<button class="newsbtn" id="newsBtn" type="button">🆕${newsSeen() ? '' : '<i></i>'}</button>` + langBtnHTML() : ''; return `<div class="top">${LANG === 'ar' ? lb : ''}${avatar(34)}<span>${esc(me.name || name)}</span><span class="sp"></span>${extra || ''}<span class="ping" id="ping">${pingTxt}</span>${LANG === 'en' ? lb : ''}</div>`; }
  const tag = (t) => (t ? `<span class="tag">${esc(t)}</span>` : '');
  function applyMe(m) { me.color = safeColor(m.color || me.color); me.name = m.name || name; if (m.av && typeof m.av === 'object') me.av = normAv(m.av); }

  function render(u) { renderInner(u); trDOM($app); }
  function renderInner(u) {
    clear(); ui = u; document.body.classList.add('game');
    const L = u.layout;
    if (L === 'lobby') return lobby(u);
    if (L === 'stick') return stick(u);
    if (L === 'tap') return tap(u);
    if (L === 'lr') return lr(u);
    if (L === 'choice') return choice(u);
    if (L === 'pick') return pickGrid(u);
    if (L === 'draw') return drawPad(u);
    if (L === 'write') return writePad(u);
    if (L === 'select') return selectScreen(u);
    if (L === 'between') return between(u);
    if (L === 'howto') return howto(u);
    if (L === 'audience') return audienceScreen(u);
    return info(u);
  }

  // شاشة «كيف بتنلعب» قبل كل لعبة: الهدف + التحكم برسمة متحركة
  const DEMO = {
    stick: `<div class="demo d-stick"><i class="pad"><b></b></i><i class="btnr">💥</i></div>`,
    tap: `<div class="demo d-tap"><i class="big">👆</i></div>`,
    lr: `<div class="demo d-lr"><i>◀</i><i>▶</i></div>`,
    choice: `<div class="demo d-ch"><i style="background:#fd4545"></i><i style="background:#057acb"></i><i style="background:#ffdc30"></i><i style="background:#50d500"></i></div>`,
    pick: `<div class="demo d-ch"><i style="background:#fd4545"></i><i style="background:#057acb"></i><i style="background:#ffdc30"></i><i style="background:#50d500"></i></div>`,
    draw: `<div class="demo d-draw"><i>✏️</i></div>`,
    write: `<div class="demo d-draw"><i>⌨️</i></div>`,
  };
  // الجمهور: أزرار تشجيع، وتوقّع مين رح يربح
  function audienceScreen(u) {
    const votes = u.vote ? `<div class="avote">${u.vote.map((p) => `<button class="opt${u.voted === p.pid ? ' sel' : ''}" data-v="${esc(p.pid)}" style="background:${esc(p.color)}"><span>${esc(p.name)}</span></button>`).join('')}</div>` : '';
    const reacts = `<div class="emg areact" style="grid-template-columns:repeat(3,1fr)">${(u.react || []).map((e, i) => `<button data-r="${i}">${esc(e)}</button>`).join('')}</div>`;
    $app.innerHTML = topBar(tag('👥 ' + TR('جمهور') + (u.pts ? ' • ' + u.pts + ' ⭐' : ''))) + `
      <div class="stage" style="flex-direction:column"><div class="sub" style="max-width:none;padding:6px 10px 0;font-weight:800">${esc(u.text || '')}</div>${votes || reacts}</div>`;
    document.querySelectorAll('.avote [data-v]').forEach((b) => on(b, 'click', () => { input({ vote: b.dataset.v }); vib(30); document.querySelectorAll('.avote .opt').forEach((x) => x.classList.toggle('sel', x === b)); }));
    document.querySelectorAll('.areact [data-r]').forEach((b) => on(b, 'pointerdown', (ev) => { ev.preventDefault(); input({ react: +b.dataset.r }); vib(15); b.classList.remove('pulse'); void b.offsetWidth; b.classList.add('pulse'); }));
  }
  function howto(u) {
    $app.innerHTML = topBar(tag(u.tag)) + `
      <div class="stage howto"><div class="col" style="width:38%">${DEMO[u.ctrl] || DEMO.tap}<div class="ctrlname">${esc(u.ctrlTxt || '')}</div></div>
        <div class="col grow" style="align-items:stretch;max-width:560px">
          <div class="big" style="text-align:center">${esc(u.title || '')}</div>
          <div class="hstep"><span>🎯</span><p>${esc(u.goal || '')}</p></div>
          <div class="hstep"><span>🎮</span><p>${esc(u.how || '')}</p></div>
          ${u.btn ? `<button class="btn green" id="ubtn" style="align-self:center">${esc(u.btn)}</button>` : `<div class="sub" style="opacity:.7">${esc(TR('المسؤول رح يبلّش اللعبة…'))}</div>`}
        </div></div>`;
    const b = document.getElementById('ubtn');
    if (b) on(b, 'click', () => { input({ btn: 1 }); b.disabled = true; b.textContent = '👍'; });
  }
  function info(u) {
    $app.innerHTML = topBar(tag(u.tag)) + `
      <div class="stage ${u.mood === 'good' ? 'good' : u.mood === 'bad' ? 'bad' : ''}">
        <div class="col" style="width:40%">${u.big ? `<div class="giant">${esc(u.title || '')}</div>` : avatar(Math.min(170, innerHeight * 0.45), 'bob')}</div>
        <div class="col grow">
          ${u.big ? '' : `<div class="big">${esc(u.title || '')}</div>`}
          <div class="sub">${esc(u.text || '')}</div>
          ${u.btn ? `<button class="btn green" id="ubtn">${esc(u.btn)}</button>` : ''}
        </div>
      </div>`;
    if (u.mood === 'good') vib([40, 40, 80]);
    const b = document.getElementById('ubtn');
    if (b) on(b, 'click', () => { input({ btn: 1 }); b.disabled = true; b.textContent = '👍'; });
  }

  // كتابة جواب (لعبة الأجوبة المضحكة)
  function writePad(u) {
    $app.innerHTML = topBar(tag(u.title)) + `
      <div class="stage" style="flex-direction:column;align-items:stretch;gap:10px;padding:10px 16px">
        <div class="sub" style="font-size:17px;font-weight:800;text-align:center;line-height:1.35">${esc(u.prompt || '')}</div>
        <textarea id="wtxt" maxlength="${Number(u.max) || 60}" rows="2" placeholder="${esc(u.ph || TR('اكتب جوابك هون…'))}" style="width:100%;font:inherit;font-size:20px;padding:12px;border-radius:14px;border:3px solid #1b2a57;resize:none;direction:auto;user-select:text;-webkit-user-select:text;background:#fff;color:#1b2a57"></textarea>
        <div class="row" style="justify-content:center;gap:10px">${(u.ideas || []).map((t, i) => `<button class="btn sm grey" data-idea="${i}">💡</button>`).slice(0, 1).join('')}<button class="btn green" id="wsend">${TR('إرسال ✉️')}</button></div>
      </div>`;
    const ta = document.getElementById('wtxt'), bt = document.getElementById('wsend');
    try { ta.focus(); } catch (e) {}
    document.querySelectorAll('[data-idea]').forEach((b) => on(b, 'click', () => { const L = u.ideas || []; ta.value = L[(Math.random() * L.length) | 0] || ''; vib(10); }));
    on(bt, 'click', () => { const v = (ta.value || '').trim().slice(0, Number(u.max) || 60); if (!v) { vib([30, 30, 30]); ta.focus(); return; } input({ txt: v }); vib(25); bt.disabled = true; ta.disabled = true; bt.textContent = '👍'; });
  }

  // اللوبي: تصميم الشخصية (حيوان، لون، قبعة، وجه، لبس)
  let lobTab = 'a';
  function lobby(u) {
    const taken = new Set(u.taken || []), av = me.av || { a: 0, hat: 0, face: 0, fit: 0 };
    const tabs = USE_PETS ? (typeof PET_NOHAT !== 'undefined' ? [['a', '🙂', TR('شخصية')], ['color', '🎨', TR('لون')]] : [['a', '🐼', TR('حيوان')], ['color', '🎨', TR('لون')], ['hat', '🎩', TR('قبعة')]]) : [['a', '🐼', TR('حيوان')], ['color', '🎨', TR('لون')], ['hat', '🎩', TR('قبعة')], ['face', '🕶️', TR('وجه')], ['fit', '👕', TR('لبس')]];
    const L = { hat: HATS, face: FACES, fit: FITS };
    let grid = '', cols = 6;
    if (lobTab === 'color') grid = COLORS.map((c, i) => `<button data-k="color" data-v="${i}" class="${i === u.ci ? 'sel' : ''}" ${taken.has(i) ? 'disabled' : ''}><div class="sw" style="background:${c}"></div></button>`).join('');
    else if (lobTab === 'a') grid = Array.from({ length: nAnimals() }, (_, i) => i).map((i) => `<button data-k="a" data-v="${i}" class="${av.a === i ? 'sel' : ''}"><img src="${avSrc(Object.assign({}, av, { a: i }), me.color)}" alt=""></button>`).join('');
    else { cols = 5; grid = L[lobTab].map((_, i) => `<button data-k="${lobTab}" data-v="${i}" class="${av[lobTab] === i ? 'sel' : ''}">${i ? `<img src="${avSrc(Object.assign({}, av, { [lobTab]: i }), me.color)}" alt="">` : kic('cross', 26)}</button>`).join(''); }
    $app.innerHTML = topBar(u.vip ? tag(TR('👑 المسؤول')) : '') + `
      <div class="stage">
        <div class="col" style="width:36%;gap:6px">
          ${avatar(Math.min(170, innerHeight * 0.42), 'bob')}
          <div class="sub" style="font-size:14px;line-height:1.3">${esc(u.text || '')}</div>
          ${u.teams ? `<button class="btn sm ${u.team === 1 ? 'blue' : 'red'}" id="tswap">${esc(u.teamName || '')} ⇄</button>` : ''}
          ${u.vip ? `<div class="row"><button class="btn sm ${u.teams ? 'green' : 'grey'}" id="tmode">${u.teams ? TR('🔴🔵 فرق') : TR('👤 فردي')}</button>${u.teams ? `<button class="btn sm purple" id="tshuf">🔀</button>` : ''}</div>` : ''}
          ${u.vip ? `<div class="row"><button class="btn sm grey" id="bminus" ${u.bots ? '' : 'disabled'}>${kic('minus', 16)}🤖</button><span style="font-weight:800;align-self:center">${Number(u.bots) || 0} 🤖</span><button class="btn sm grey" id="bplus" ${u.free ? '' : 'disabled'}>${kic('plus', 16)}🤖</button></div>
          <button class="btn green" id="pickg">${kic('gamepad', 22)} ${TR('اختيار الألعاب')}</button>` : `<button class="btn sm purple" id="poke">${TR('👋 سلّم عالكل')}</button>`}
        </div>
        <div class="col grow" style="align-items:stretch;padding:8px 10px 8px 0">
          <div class="panel" style="flex:1">
            <div class="tabs">${tabs.map(([k, e, t]) => `<button data-t="${k}" class="${k === lobTab ? 'sel' : ''}">${e} ${t}</button>`).join('')}</div>
            <div class="pick" style="grid-template-columns:repeat(${cols},1fr)">${grid}</div>
          </div>
        </div>
      </div>`;
    document.querySelectorAll('.tabs button').forEach((b) => on(b, 'click', () => { lobTab = b.dataset.t; vib(10); lobby(u); }));
    document.querySelectorAll('.pick button').forEach((b) => on(b, 'click', () => {
      if (b.disabled) return; const k = b.dataset.k, v = Number(b.dataset.v); vib(15);
      const sc = document.querySelector('.pick').scrollTop;
      if (k === 'color') { me.color = COLORS[v]; u.ci = v; input({ color: v }); } else { me.av = Object.assign({}, av, { [k]: v }); input(k === 'a' ? { animal: v } : { [k]: v }); }
      lobby(u); const pk = document.querySelector('.pick'); if (pk) pk.scrollTop = sc;
    }));
    on(document.getElementById('poke'), 'click', () => { input({ poke: 1 }); vib(20); });
    on(document.getElementById('tswap'), 'click', () => { input({ team: 1 }); vib(20); });
    on(document.getElementById('tmode'), 'click', () => { input({ teams: 1 }); vib(20); });
    on(document.getElementById('tshuf'), 'click', () => { input({ shuffleTeams: 1 }); vib(20); });
    on(document.getElementById('pickg'), 'click', () => { input({ pickGames: 1 }); vib(30); });
    on(document.getElementById('bplus'), 'click', () => { input({ bot: 1 }); vib(15); });
    on(document.getElementById('bminus'), 'click', () => { input({ bot: -1 }); vib(15); });
  }

  // تحكم المسؤول بين الجولات
  function between(u) {
    $app.innerHTML = topBar(tag(TR('👑 المسؤول'))) + `
      <div class="stage">
        <div class="col" style="width:30%">${avatar(Math.min(120, innerHeight * 0.3))}<div class="big" style="font-size:24px">${esc(u.title || '')}</div><div class="sub" style="font-size:14px">${esc(u.text || '')}${u.left > 0 ? (LANG === 'en' ? '<br>' + u.left + ' games left' : '<br>باقي ' + u.left + ' ألعاب') : ''}</div></div>
        <div class="col grow">
          <div class="cmds">
            <button class="cmd go" data-c="go">${kic('fastForward', 30)}<b>${TR('اللعبة الجاية')}</b></button>
            <button class="cmd" data-c="pause">${u.paused ? icon('play', 30) + TR('<b>كمّل</b>') : icon('pause', 30) + TR('<b>وقفة</b>')}</button>
            <button class="cmd${u.qr ? ' on' : ''}" data-c="qr">${kic('multiplayer', 30)}<b>${u.qr ? TR('خبّي الرمز') : TR('ضيف صديق')}</b></button>
            <button class="cmd" data-c="bot" data-a="1" ${u.free ? '' : 'disabled'}>🤖<b>${TR('➕ بوت')}</b></button>
            <button class="cmd" data-c="bot" data-a="-1" ${u.bots ? '' : 'disabled'}>🤖<b>${TR('➖ بوت')}</b></button>
            <button class="cmd end" data-c="end" data-confirm="1">${kic('trophy', 30)}<b>${TR('إنهاء اللعبة')}</b></button>
            <button class="cmd home" data-c="lobby" data-confirm="1">${kic('home', 30)}<b>${TR('من الأول')}</b></button>
          </div>
          <div class="sub" style="font-size:12px;opacity:.6">${TR('«إنهاء» بيطلّع الفايزين حسب النقاط هلق')}</div>
        </div>
      </div>`;
    document.querySelectorAll('.cmd').forEach((b) => on(b, 'click', () => {
      if (b.disabled) return;
      if (b.dataset.confirm && !b.classList.contains('sure')) { b.classList.add('sure'); b.querySelector('b').textContent = TR('متأكد؟ اضغط كمان'); vib(30); setTimeout(() => { if (document.body.contains(b)) b.classList.remove('sure'); }, 3000); return; }
      input({ cmd: b.dataset.c, arg: Number(b.dataset.a || 0) }); vib(20);
    }));
  }

  // اختيار الألعاب (للمسؤول)
  let selS = { m: 'menu', n: 5, picks: [], f: -1, r: 0 };
  const thumbs = {};
  let thumbsLoading = false;
  function thumbURL(i) {
    if (typeof THUMB_IMG === 'undefined' && !thumbsLoading) { thumbsLoading = true; const sc = document.createElement('script'); sc.src = 'thumbs.js'; sc.onload = () => setTimeout(() => { for (const k in thumbs) delete thumbs[k]; for (const k in _thumbCache) delete _thumbCache[k]; if (ui) render(ui); }, 400); document.head.appendChild(sc); }
    if (thumbs[i]) return thumbs[i];
    try { return (thumbs[i] = gameThumb(GAME_META[i], 320, 180).toDataURL('image/jpeg', 0.8)); } catch (e) { return ''; }
  }
  function sendSel() { input({ sel: { m: selS.m, n: selS.n, picks: selS.picks, f: selS.f, r: selS.r } }); }
  function selectScreen(u) {
    if (u && u.s !== selS.us) { selS = { m: 'menu', n: 5, picks: [], f: -1, r: 0, us: u.s }; }
    const m = selS.m;
    if (m === 'menu') {
      $app.innerHTML = topBar(tag(TR('👑 اختيار الألعاب'))) + `
        <div class="stage"><div class="col grow">
          <div class="big" style="font-size:26px">${TR('كيف بدكم تلعبوا؟')}</div>
          <div class="modes">
            ${[5, 10, 15, 20, 30].map((n) => `<button class="mode" data-n="${n}"><i>🎲</i><b>${n}</b><span>${TR('عشوائية')}</span></button>`).join('')}
            <button class="mode all" data-n="999"><i>🌈</i><b>${TR('الكل')}</b><span>${GAME_META.length} ${TR('لعبة')}</span></button>
            <button class="mode me" data-n="0"><i>✋</i><b>${TR('بختار')}</b><span>${TR('بإيدي')}</span></button>
          </div>
          <button class="btn sm grey" id="back">${TR('↩ رجوع')}</button>
        </div></div>`;
      document.querySelectorAll('.mode').forEach((b) => on(b, 'click', () => {
        const n = Number(b.dataset.n); vib(20);
        if (n) { selS.m = 'rand'; selS.n = n; selS.r = (selS.r || 0) + 1; } else { selS.m = 'pick'; selS.picks = []; selS.f = -1; }
        sendSel(); selectScreen();
      }));
      on(document.getElementById('back'), 'click', () => { input({ back: 1 }); });
      return;
    }
    if (m === 'rand') {
      const nn = selS.n >= 999 ? GAME_META.length : selS.n;
      $app.innerHTML = topBar(tag('🎲 ' + nn + TR(' عشوائية'))) + `
        <div class="stage"><div class="col" style="width:40%"><div class="giant">🎲</div></div>
        <div class="col grow"><div class="big">${nn} ${TR('ألعاب عشوائية')}</div><div class="sub">${TR('شوف القائمة على الشاشة الكبيرة')}</div>
        <button class="btn green" id="go">${icon('play')} ${TR('ابدأ اللعب')}</button>
        <div class="row"><button class="btn sm blue" id="shuf">${TR('🔀 خلط جديد')}</button><button class="btn sm grey" id="bk">${TR('↩ رجوع')}</button></div></div></div>`;
      on(document.getElementById('go'), 'click', () => { input({ go: 1 }); vib(40); });
      on(document.getElementById('shuf'), 'click', () => { selS.r++; sendSel(); vib(15); });
      on(document.getElementById('bk'), 'click', () => { selS.m = 'menu'; sendSel(); selectScreen(); });
      return;
    }
    const cnt = (i) => selS.picks.filter((q) => q === i).length;
    $app.innerHTML = topBar(tag('✋ ' + selS.picks.length + TR(' مختارة'))) + `
      <div class="stage">
        <div class="lib">${GAME_META.map((g, i) => `<button class="gc${cnt(i) ? ' on' : ''}" data-i="${i}"><img alt="" src="${thumbURL(i)}"><b>${esc(g.title)}</b>${cnt(i) ? '<em>✓</em>' : ''}</button>`).join('')}</div>
        <div class="side"><div class="big" style="font-size:30px">${selS.picks.length}</div><div class="sub" style="font-size:13px">${TR('ألعاب مختارة')}</div>
          <button class="btn green" id="go" ${selS.picks.length ? '' : 'disabled'}>${icon('play')} ${TR('ابدأ')}</button>
          <button class="btn sm grey" id="undo">${TR('⌫ تراجع')}</button><button class="btn sm grey" id="bk">${TR('↩ رجوع')}</button></div>
      </div>`;
    const keep = (f) => { const el = document.querySelector('.lib'); const sc = el ? el.scrollTop : 0; f(); const el2 = document.querySelector('.lib'); if (el2) el2.scrollTop = sc; };
    document.querySelectorAll('.gc').forEach((b) => on(b, 'click', () => {
      const i = Number(b.dataset.i); selS.f = i;
      if (cnt(i)) selS.picks = selS.picks.filter((q) => q !== i); else selS.picks.push(i);
      vib(15); sendSel(); keep(() => selectScreen());
    }));
    on(document.getElementById('bk'), 'click', () => { selS.m = 'menu'; sendSel(); selectScreen(); });
    on(document.getElementById('undo'), 'click', () => { selS.picks.pop(); sendSel(); keep(() => selectScreen()); });
    on(document.getElementById('go'), 'click', () => { if (selS.picks.length) { input({ go: 1 }); vib(40); } });
  }

  // المشي: الشاشة كلها عصا تحكم (+ زر إذا اللعبة بدها)
  function stick(u) {
    const hasBtn = !!u.label;
    $app.innerHTML = topBar(tag(u.title)) + `
      <div class="stage" style="direction:ltr">
        <div class="zone" id="zone"><div class="hint">${TR('حط إصبعك بأي مكان وحرّك 👆')}</div><div class="base" id="base" style="left:50%;top:50%;background-image:url(${IMG_UI.joystick_circle_pad_a})"><div class="knob" id="knob" style="background:${me.color}"></div></div></div>
        ${hasBtn ? `<div class="act"><div class="abtn" id="abtn" style="background:${me.color}">${icon('burst', 44)}<span>${esc(u.label)}</span></div></div>` : ''}
      </div>`;
    const zone = document.getElementById('zone'), base = document.getElementById('base'), knob = document.getElementById('knob'), ab = document.getElementById('abtn');
    let sid = null, ox = 0, oy = 0, sx = 0, sy = 0, lastSent = '';
    const R = () => Math.max(45, Math.min(70, zone.clientHeight * 0.22));
    const push = (force) => { const k = sx.toFixed(2) + ',' + sy.toFixed(2); if (k !== lastSent || force) { lastSent = k; input({ x: +sx.toFixed(2), y: +sy.toFixed(2) }); } };
    const iv = setInterval(push, 40); cleanup.push(() => clearInterval(iv));
    on(zone, 'pointerdown', (e) => {
      e.preventDefault(); if (sid !== null) return; sid = e.pointerId;
      try { zone.setPointerCapture(sid); } catch {}
      const r = zone.getBoundingClientRect(); ox = e.clientX; oy = e.clientY;
      base.style.left = (ox - r.left) + 'px'; base.style.top = (oy - r.top) + 'px'; knob.style.transform = ''; zone.firstChild.style.display = 'none';
    });
    on(zone, 'pointermove', (e) => {
      if (e.pointerId !== sid) return; e.preventDefault();
      let dx = e.clientX - ox, dy = e.clientY - oy; const rr = R(); const l = Math.hypot(dx, dy);
      if (l > rr) { dx *= rr / l; dy *= rr / l; }
      knob.style.transform = `translate(${dx}px,${dy}px)`;
      sx = dx / rr; sy = dy / rr; if (Math.hypot(sx, sy) < 0.15) { sx = 0; sy = 0; }
    });
    const end = (e) => { if (e.pointerId !== sid) return; sid = null; sx = 0; sy = 0; knob.style.transform = ''; push(true); };
    on(zone, 'pointerup', end); on(zone, 'pointercancel', end);
    if (ab) {
      const act = ab.parentElement; let aid = null;
      on(act, 'pointerdown', (e) => { e.preventDefault(); aid = e.pointerId; try { act.setPointerCapture(aid); } catch {} ab.classList.add('on'); input({ a: 1 }); vib(15); });
      const aend = (e) => { if (e.pointerId !== aid) return; aid = null; ab.classList.remove('on'); input({ a: 0 }); };
      on(act, 'pointerup', aend); on(act, 'pointercancel', aend);
    }
  }

  // الضغط: الشاشة كلها زر واحد
  function tap(u) {
    let n = 0;
    $app.innerHTML = topBar(tag(u.title)) + `<div class="stage"><div class="tapall" id="tb" style="background:${me.color}">${icon('hand', 90)}<span>${esc(u.label || TR('اضغط!'))}</span><span class="count" id="cnt"></span></div></div>`;
    const tb = document.getElementById('tb'), cnt = document.getElementById('cnt'), st = tb.parentElement;
    on(st, 'pointerdown', (e) => {
      e.preventDefault(); input({ tap: 1 }); vib(8); n++;
      if (u.counter) cnt.textContent = n;
      tb.classList.remove('pulse'); void tb.offsetWidth; tb.classList.add('pulse');
    });
  }

  // يمين ويسار: نص الشاشة لكل جهة
  function lr(u) {
    $app.innerHTML = topBar(tag(u.title)) + `<div class="stage"><div class="lr"><div id="bl" style="background:${me.color}"><img src="${IMG_UI.direction_left}" alt=""></div><div id="br" style="background:${me.color}"><img src="${IMG_UI.direction_right}" alt=""></div></div></div>`;
    const bl = document.getElementById('bl'), br = document.getElementById('br');
    const held = { l: new Set(), r: new Set() };
    const upd = () => { const x = (held.r.size ? 1 : 0) - (held.l.size ? 1 : 0); bl.classList.toggle('on', held.l.size > 0); br.classList.toggle('on', held.r.size > 0); input({ x }); };
    [[bl, 'l'], [br, 'r']].forEach(([el, k]) => {
      on(el, 'pointerdown', (e) => { e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch {} held[k].add(e.pointerId); vib(10); const x = (held.r.size ? 1 : 0) - (held.l.size ? 1 : 0); bl.classList.toggle('on', held.l.size > 0); br.classList.toggle('on', held.r.size > 0); input({ x, lrt: k, both: held.l.size > 0 && held.r.size > 0 ? 1 : 0 }); });
      const end = (e) => { if (held[k].delete(e.pointerId)) upd(); };
      on(el, 'pointerup', end); on(el, 'pointercancel', end);
    });
  }

  // أزرار ملونة جنب بعض
  const CH_SHAPES = ['▲', '●', '■', '◆'];
  function choice(u) {
    const opts = u.options || [];
    $app.innerHTML = topBar(tag(u.title)) + (u.plain ? `<div class="stage" style="direction:ltr"><div class="opts">${opts.map((o, i) => `<div class="opt" data-i="${i}" style="background:#ef4444;font-size:min(22vh,90px)">${esc(o.text)}</div>`).join('')}</div></div>` : `<div class="stage"><div class="opts">${opts.map((o, i) => `<div class="opt${o.text ? '' : ' shp'}" data-i="${i}" style="background:${CH_COLORS[i % 4]}"><small>${CH_SHAPES[i % 4]}</small>${esc(o.text)}</div>`).join('')}</div></div>`);
    let done = false;
    document.querySelectorAll('.opt').forEach((el) => on(el, 'pointerdown', (e) => {
      e.preventDefault();
      if (u.multi) { input({ c: Number(el.dataset.i) }); vib(20); el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); return; }
      if (done) return; done = true;
      input({ c: Number(el.dataset.i) }); vib(25);
      document.querySelectorAll('.opt').forEach((x) => x.classList.add(x === el ? 'sel' : 'dim'));
    }));
  }

  // شبكة إيموجي أو لاعبين للاختيار
  function pickGrid(u) {
    const opts = u.options || []; const n = opts.length;
    const cols = Number(u.cols) || (n <= 4 ? n : n <= 8 ? 4 : n <= 12 ? 6 : 7); const rows = Math.ceil(n / cols);
    const cell = (o) => (o.color ? `<img src="${avSrc(o.av || { a: 0, acc: 0 }, safeColor(o.color))}" alt=""><small>${esc(o.sub || '')}</small>` : esc(o.text));
    $app.innerHTML = topBar(tag(u.title)) + `<div class="stage"><div class="emg" style="grid-template-columns:repeat(${cols},1fr);grid-template-rows:repeat(${rows},1fr)">${opts.map((o, i) => `<button data-i="${i}" ${o.dis ? 'disabled' : ''} class="${o.dis ? 'off' : ''}">${cell(o)}</button>`).join('')}</div></div>`;
    let done = false;
    document.querySelectorAll('.emg button').forEach((el) => on(el, 'pointerdown', (e) => {
      e.preventDefault(); if (done || el.disabled) return; done = true;
      input({ c: Number(el.dataset.i) }); vib(25);
      document.querySelectorAll('.emg button').forEach((x) => x.classList.add(x === el ? 'sel' : 'dim'));
    }));
  }

  // لوحة الرسم
  const DCOL = ['#1a1a1a', '#ff4d6d', '#4dabff', '#2fc97f', '#f5b700', '#8b5a3c', '#b86bff', '#ffffff'];
  const DW = [7, 16, 34];
  function drawPad(u) {
    $app.innerHTML = topBar(tag(TR('🎨 ارسم!'))) + `
      <div class="stage" style="direction:ltr">
        <div class="dwrap"><canvas id="dc"></canvas></div>
        <div class="tools" style="direction:rtl"><div class="dt">${esc(u.target || '')}</div>
          <div class="tgrid">${DCOL.map((c, i) => `<button class="tc${i === 0 ? ' sel' : ''}" data-c="${i}" style="background:${c}">${i === 7 ? '🧽' : ''}</button>`).join('')}</div>
          <div class="row">${DW.map((w, i) => `<button class="tw${i === 1 ? ' sel' : ''}" data-w="${i}"><i style="width:${6 + i * 7}px;height:${6 + i * 7}px"></i></button>`).join('')}</div>
          <button class="btn sm red" id="clr">${TR('🗑️ امسح')}</button></div>
      </div>`;
    const cv = document.getElementById('dc'), wrap = cv.parentElement;
    const r = wrap.getBoundingClientRect(); let w = r.width - 12, h = w * 0.75; if (h > r.height - 12) { h = r.height - 12; w = h / 0.75; }
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.style.width = w + 'px'; cv.style.height = h + 'px'; cv.width = w * dpr; cv.height = h * dpr;
    const c = cv.getContext('2d'); c.scale(dpr, dpr); c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.lineCap = 'round'; c.lineJoin = 'round';
    const k = w / 1000;
    let col = 0, wid = 1, sent = { c: -1, w: -1 }, last = null, pid0 = null;
    const ev = [], base = { s: 0 }; let dirty = false;
    const push = (op, a, b) => { ev.push(op, a, b); if (ev.length > 240) { ev.splice(0, 3); base.s++; } dirty = true; };
    const flush = () => { if (!dirty) return; dirty = false; input({ dw: { s: base.s, e: ev.slice() } }); };
    const iv = setInterval(flush, 60); cleanup.push(() => clearInterval(iv));
    const pos = (e) => { const b = cv.getBoundingClientRect(); return [Math.round(clamp((e.clientX - b.left) / k, 0, 1000)), Math.round(clamp((e.clientY - b.top) / k, 0, 750))]; };
    on(cv, 'pointerdown', (e) => {
      e.preventDefault(); if (pid0 !== null) return; pid0 = e.pointerId; try { cv.setPointerCapture(pid0); } catch (x) {}
      if (sent.c !== col || sent.w !== wid) { push(2, col, wid); sent = { c: col, w: wid }; }
      const [x, y] = pos(e); last = [x, y]; push(0, x, y);
      c.fillStyle = DCOL[col]; c.beginPath(); c.arc(x * k, y * k, DW[wid] * k / 2, 0, Math.PI * 2); c.fill();
    });
    on(cv, 'pointermove', (e) => {
      if (e.pointerId !== pid0) return; e.preventDefault();
      const [x, y] = pos(e); if (Math.hypot(x - last[0], y - last[1]) < 5) return;
      c.strokeStyle = DCOL[col]; c.lineWidth = DW[wid] * k; c.beginPath(); c.moveTo(last[0] * k, last[1] * k); c.lineTo(x * k, y * k); c.stroke();
      last = [x, y]; push(1, x, y);
    });
    const end = (e) => { if (e.pointerId === pid0) { pid0 = null; flush(); } };
    on(cv, 'pointerup', end); on(cv, 'pointercancel', end);
    document.querySelectorAll('.tc').forEach((b) => on(b, 'click', () => { col = Number(b.dataset.c); document.querySelectorAll('.tc').forEach((x) => x.classList.toggle('sel', x === b)); vib(10); }));
    document.querySelectorAll('.tw[data-w]').forEach((b) => on(b, 'click', () => { wid = Number(b.dataset.w); document.querySelectorAll('.tw[data-w]').forEach((x) => x.classList.toggle('sel', x === b)); vib(10); }));
    on(document.getElementById('clr'), 'click', () => { push(3, 0, 0); c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); vib(30); flush(); });
  }

  let rz = null;
  addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (ui && ['lobby', 'info', 'between'].includes(ui.layout)) render(ui); }, 250); });
  document.addEventListener('contextmenu', (e) => e.preventDefault());
  document.addEventListener('gesturestart', (e) => e.preventDefault());

  // زر اللغة: بيقلب بين العربي والإنجليزي
  document.addEventListener('click', (e) => {
    if (e.target.closest && e.target.closest('#newsBtn')) { e.preventDefault(); openNews(); vib(15); const d = document.querySelector('#newsBtn i'); if (d) d.remove(); return; }
    const b = e.target.closest && e.target.closest('#langBtn'); if (!b) return;
    e.preventDefault(); saveLang(LANG === 'ar' ? 'en' : 'ar'); setDir(); vib(15);
    if (ui) { render(ui); if (joined) input({ lang: LANG }); }
    else { const fc = document.getElementById('fCode'), fn = document.getElementById('fName'); if (fc) code = fc.value; if (fn && fn.value) name = fn.value; joinScreen(); }
  });

  connect();
  joinScreen();
  trDOM($app);
})();
