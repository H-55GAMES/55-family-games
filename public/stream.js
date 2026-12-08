// شاشات مشاهدة تانية: الشاشة الرئيسية بتبعت فيديو مباشر (WebRTC) لكل شاشة، بأقل تأخير ممكن
'use strict';
const STREAM = (() => {
  const SW = 1280, SH = 720, FPS = 60;
  const peers = new Map();
  let src = null, sctx = null, stream = null, audioOn = false, ice = [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun1.l.google.com:19302' }];
  const LAT = /[?&]lat\b/.test(location.search); // وضع قياس التأخير (للاختبار)

  function ensure() {
    if (stream) return stream;
    src = document.createElement('canvas'); src.width = SW; src.height = SH;
    sctx = src.getContext('2d', { alpha: false, desynchronized: true });
    sctx.fillStyle = '#0e2350'; sctx.fillRect(0, 0, SW, SH);
    stream = src.captureStream(FPS);
    const vt = stream.getVideoTracks()[0]; if (vt && 'contentHint' in vt) vt.contentHint = 'motion';
    addAudio();
    return stream;
  }
  function addAudio() {
    if (audioOn || !stream) return;
    try { if (typeof AC !== 'undefined' && AC && typeof master !== 'undefined' && master) { const d = AC.createMediaStreamDestination(); master.connect(d); d.stream.getAudioTracks().forEach((t) => stream.addTrack(t)); audioOn = true; } } catch (e) {}
  }
  // نسخة 720p من الشاشة لكل فريم (أخف للترميز من دقة التلفزيون الكاملة)
  function frame() {
    if (!peers.size || !sctx) return;
    sctx.drawImage(cv, 0, 0, SW, SH);
    if (LAT) { const t = Date.now() & 0xffff; for (let i = 0; i < 16; i++) { sctx.fillStyle = (t >> i) & 1 ? '#fff' : '#000'; sctx.fillRect(i * 24, 0, 24, 24); } }
  }
  async function tune(pc) {
    for (const snd of pc.getSenders()) {
      if (!snd.track || snd.track.kind !== 'video') continue;
      try {
        const p = snd.getParameters(); if (!p.encodings || !p.encodings.length) p.encodings = [{}];
        Object.assign(p.encodings[0], { maxBitrate: 3500000, maxFramerate: FPS, priority: 'high', networkPriority: 'high' });
        p.degradationPreference = 'maintain-framerate';
        await snd.setParameters(p);
      } catch (e) {}
    }
  }
  async function join(vid) {
    leave(vid); const s = ensure(); addAudio();
    const pc = new RTCPeerConnection({ iceServers: ice, bundlePolicy: 'max-bundle' });
    peers.set(vid, { pc, vid, rtt: 0 });
    s.getTracks().forEach((t) => pc.addTrack(t, s));
    try { // H.264 أول (ترميز بالهاردوير = أسرع)، وبعدين VP8
      const caps = RTCRtpSender.getCapabilities && RTCRtpSender.getCapabilities('video');
      for (const tr of pc.getTransceivers()) if (tr.sender.track && tr.sender.track.kind === 'video' && tr.setCodecPreferences && caps) {
        const pick = (re) => caps.codecs.filter((c) => re.test(c.mimeType));
        tr.setCodecPreferences([...pick(/h264/i), ...pick(/vp8/i), ...caps.codecs.filter((c) => !/h264|vp8/i.test(c.mimeType))]);
      }
    } catch (e) {}
    pc.onicecandidate = (e) => { if (e.candidate) net.send({ t: 'vsig', vid, d: { c: e.candidate } }); };
    pc.onconnectionstatechange = () => { if (pc.connectionState === 'failed' || pc.connectionState === 'closed') leave(vid); if (pc.connectionState === 'connected') { tune(pc); sfx('join'); } };
    const offer = await pc.createOffer(); await pc.setLocalDescription(offer);
    net.send({ t: 'vsig', vid, d: { sdp: pc.localDescription } });
    tune(pc);
  }
  async function sig(vid, d) {
    const P = peers.get(vid); if (!P || !d) return;
    try { if (d.sdp) await P.pc.setRemoteDescription(d.sdp); else if (d.c) await P.pc.addIceCandidate(d.c); } catch (e) {}
  }
  function leave(vid) { const P = peers.get(vid); if (P) { try { P.pc.close(); } catch (e) {} peers.delete(vid); } }
  function setIce(list) { if (Array.isArray(list) && list.length) { ice = list; if (typeof RTCIN !== 'undefined') RTCIN.setIce(list); } }
  function count() { let n = 0; for (const P of peers.values()) if (P.pc.connectionState === 'connected') n++; return n; }
  return { join, sig, leave, frame, setIce, count, peers };
})();

// تحكم الجوالات بقناة مباشرة (DataChannel) بدل ما يمرق من السيرفر: تأخير أقل، خاصة إذا السيرفر بعيد
const RTCIN = (() => {
  const m = new Map(); let ice = [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun1.l.google.com:19302' }];
  async function sig(pid, d) {
    if (!d || !players.has(pid) && !(typeof audience !== 'undefined' && audience.has(pid))) return;
    let P = m.get(pid);
    try {
      if (d.sdp && d.sdp.type === 'offer') {
        if (P) { try { P.pc.close(); } catch (e) {} }
        const pc = new RTCPeerConnection({ iceServers: ice }); P = { pc, pend: [] }; m.set(pid, P);
        pc.ondatachannel = (e) => { e.channel.onmessage = (ev) => { let x; try { x = JSON.parse(ev.data); } catch (er) { return; } if (x && !x.rtc) handleInput(pid, x); }; };
        pc.onicecandidate = (e) => { if (e.candidate) net.to(pid, { t: 'rtc', d: { c: e.candidate } }); };
        pc.onconnectionstatechange = () => { if ((pc.connectionState === 'failed' || pc.connectionState === 'closed') && m.get(pid) === P) m.delete(pid); };
        await pc.setRemoteDescription(d.sdp);
        for (const c of P.pend) { try { await pc.addIceCandidate(c); } catch (e) {} } P.pend = [];
        const a = await pc.createAnswer(); await pc.setLocalDescription(a);
        net.to(pid, { t: 'rtc', d: { sdp: pc.localDescription } });
      } else if (d.c && P) { if (P.pc.remoteDescription) await P.pc.addIceCandidate(d.c); else P.pend.push(d.c); }
    } catch (e) {}
  }
  function drop(pid) { const P = m.get(pid); if (P) { try { P.pc.close(); } catch (e) {} m.delete(pid); } }
  function direct() { let n = 0; for (const P of m.values()) if (P.pc.connectionState === 'connected') n++; return n; }
  function setIce(l) { if (Array.isArray(l) && l.length) ice = l; }
  return { sig, drop, direct, setIce, m };
})();
