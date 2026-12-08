// ================= وضع الـ3D =================
// الفكرة: منطق الألعاب نفسه ما بيتغيّر. أرض اللعبة (رسمة الـ2D) بتصير لوح بمنظور 3D،
// والشخصيات حيوانات 3D حقيقية (Cube Pets) فيها إضاءة وظلال وحركة، والواجهة بتنرسم فوق.
const FLOOR3D = new Set(['sumo', 'stars', 'race', 'soccer', 'bumper', 'golf', 'koth', 'potato', 'floor', 'snake', 'monster', 'skate', 'maze', 'chairs', 'cake', 'bombs', 'noodle', 'soap', 'chicken', 'chef', 'dino', 'bowling', 'frogs']);
const R3D = (() => {
  const has = typeof THREE !== 'undefined' && typeof PETS !== 'undefined' && (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } })();
  let on = false; try { on = has && localStorage.getItem('mode3d') !== '0'; } catch (e) { on = has; }
  const S = { items: [], on, has, ready: false, cap: false, wcv: null, wctx: null, hud: null, caps: [], portraits: {}, mode: 'floor' };
  let bgTex, table, renderer, scene, cam, sun, cv3, floorTex, floorMesh, shadowMesh, slab, backMesh, backShadow, models = {}, loaded = 0, glbsOK = false;
  const chars = new Map(); let frame = 0;
  const U = 0.01; // بكسل ← متر
  const tmpV = typeof THREE !== 'undefined' ? new THREE.Vector3() : null;

  function texURL(u) { if (typeof PET3D_TEX !== 'undefined' && /colormap\.png$/.test(u)) return PET3D_TEX; return u; }
  function loadAll() {
    const mgr = new THREE.LoadingManager(); mgr.setURLModifier((u) => texURL(u.replace(/^.*Textures\//, 'pets3d/')));
    const ld = new GLTFLoader(mgr);
    PETS.forEach((n) => {
      const done = (g) => { g.scene.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = false; const m = o.material; if (m) { m.metalness = 0; m.roughness = 0.72; if (m.map) { m.map.anisotropy = 4; } } } }); const box = new THREE.Box3().setFromObject(g.scene); models[n] = { g, h: box.max.y - box.min.y, y0: box.min.y }; if (++loaded === PETS.length) { glbsOK = true; makePortraits(); } };
      const fail = () => { if (++loaded === PETS.length) { glbsOK = true; makePortraits(); } };
      if (typeof PET3D_GLB !== 'undefined' && PET3D_GLB[n]) {
        const b = atob(PET3D_GLB[n]), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i);
        ld.parse(a.buffer, 'pets3d/', done, fail);
      } else ld.load('pets3d/' + n + '.glb', done, undefined, fail);
    });
  }
  // صور ثابتة حادّة لكل حيوان (للّوبي والنتائج) مرسومة بالـ3D نفسه
  function makePortraits() {
    try {
      const P = 256, r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
      r.setPixelRatio(1); r.setSize(P, P); r.setClearColor(0, 0); r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.15;
      const sc = new THREE.Scene(); lights(sc, false);
      const c = new THREE.PerspectiveCamera(24, 1, 0.1, 50);
      for (const n of PETS) {
        const M = models[n]; if (!M) continue;
        const o = M.g.scene.clone(true); sc.add(o); o.rotation.y = 0.45;
        const mx = new THREE.AnimationMixer(o), clip = M.g.animations.find((a) => a.name === 'idle'); if (clip) { mx.clipAction(clip).play(); mx.setTime(0.2); }
        const box = new THREE.Box3().setFromObject(o), ctr = box.getCenter(new THREE.Vector3()), size = box.getSize(new THREE.Vector3()), d = Math.max(size.y, size.x) * 2.55;
        c.position.set(ctr.x, ctr.y + d * 0.42, ctr.z + d); c.lookAt(ctr.x, ctr.y - size.y * 0.04, ctr.z);
        r.render(sc, c); const cv = document.createElement('canvas'); cv.width = cv.height = P; cv.getContext('2d').drawImage(r.domElement, 0, 0);
        // نحسب مكان الرجلين والراس بالصورة
        const pj = (v) => { const q = v.clone().project(c); return [((q.x + 1) / 2) * P, ((1 - q.y) / 2) * P]; };
        S.portraits[n] = { cv, feet: pj(new THREE.Vector3(ctr.x, box.min.y, ctr.z)), top: pj(new THREE.Vector3(ctr.x, box.max.y, ctr.z)) };
        sc.remove(o);
      }
      r.dispose(); r.forceContextLoss && r.forceContextLoss();
    } catch (e) { console.warn('portraits', e); }
    S.ready = true; if (typeof onPortraits === 'function') onPortraits();
  }
  function lights(sc, shadows) {
    sc.add(new THREE.HemisphereLight(0xfff8ee, 0x6a5a9a, 1.35));
    const s = new THREE.DirectionalLight(0xfff1dc, 2.6); s.position.set(-3.5, 9, 5.5); sc.add(s); sc.add(s.target);
    const rim = new THREE.DirectionalLight(0xc9d8ff, 0.9); rim.position.set(4, 4, -6); sc.add(rim);
    if (shadows) { s.castShadow = true; s.shadow.mapSize.set(2048, 2048); const sc2 = s.shadow.camera; sc2.left = -7.5; sc2.right = 7.5; sc2.top = 6; sc2.bottom = -6; sc2.near = 0.5; sc2.far = 30; s.shadow.bias = -0.0006; s.shadow.normalBias = 0.02; s.shadow.radius = 4; }
    return s;
  }
  function init() {
    if (!S.has || renderer) return;
    cv3 = document.createElement('canvas'); cv3.id = 'c3'; cv3.style.cssText = 'position:fixed;left:0;top:0;pointer-events:none;display:none;z-index:0';
    document.body.insertBefore(cv3, document.body.firstChild);
    cv.style.position = 'relative'; cv.style.zIndex = '1';
    renderer = new THREE.WebGLRenderer({ canvas: cv3, antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: /pdb/.test(location.search) });
    renderer.setClearColor(0x000000, 0); renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    scene = new THREE.Scene();
    sun = lights(scene, true);
    cam = new THREE.PerspectiveCamera(30, W / H, 0.1, 200);
    S.wcv = document.createElement('canvas'); S.wctx = S.wcv.getContext('2d');
    floorTex = mkTex();
    // اللوح: الأرض فوق، وجوانب سميكة متل لوح لعبة طاولة
    const geo = new THREE.PlaneGeometry(W * U, H * U);
    floorMesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: floorTex, toneMapped: false })); floorMesh.rotation.x = -Math.PI / 2;
    shadowMesh = new THREE.Mesh(geo, new THREE.ShadowMaterial({ opacity: 0.32 })); shadowMesh.rotation.x = -Math.PI / 2; shadowMesh.position.y = 0.002; shadowMesh.receiveShadow = true;
    slab = new THREE.Mesh(new THREE.BoxGeometry(W * U + 0.16, 0.34, H * U + 0.16), new THREE.MeshStandardMaterial({ color: 0x2a1a63, roughness: 0.55 })); slab.position.y = -0.172; slab.receiveShadow = true;
    backMesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: floorTex, toneMapped: false }));
    backShadow = new THREE.Mesh(geo, new THREE.ShadowMaterial({ opacity: 0.22 })); backShadow.position.z = 0.002; backShadow.receiveShadow = true;
    // طاولة كبيرة تحت اللوح عشان ما يطلع طاير بالفضا
    const tc = document.createElement('canvas'); tc.width = tc.height = 512; const tb = tc.getContext('2d'), rg = tb.createRadialGradient(256, 256, 30, 256, 256, 256); rg.addColorStop(0, '#5b3fc4'); rg.addColorStop(0.55, '#2c1a74'); rg.addColorStop(1, '#120a33'); tb.fillStyle = rg; tb.fillRect(0, 0, 512, 512);
    const tt = new THREE.CanvasTexture(tc); tt.colorSpace = THREE.SRGBColorSpace;
    table = new THREE.Mesh(new THREE.CircleGeometry(16, 64), new THREE.MeshStandardMaterial({ map: tt, roughness: 0.9 })); table.rotation.x = -Math.PI / 2; table.position.y = -0.34; table.receiveShadow = true;
    scene.add(floorMesh, shadowMesh, slab, backMesh, backShadow, table);
    // خلفية حول اللوح: تدرّج بنفسجي ناعم
    const bc = document.createElement('canvas'); bc.width = 4; bc.height = 256; const b = bc.getContext('2d'), gr = b.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#3b2296'); gr.addColorStop(0.6, '#1d0f4d'); gr.addColorStop(1, '#0c0720'); b.fillStyle = gr; b.fillRect(0, 0, 4, 256);
    const bt = new THREE.CanvasTexture(bc); bt.colorSpace = THREE.SRGBColorSpace; scene.background = bgTex = bt;
    loadAll(); size();
  }
  function mkTex() { const t = new THREE.CanvasTexture(S.wcv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; return t; }
  function size() {
    if (!renderer) return;
    const r = cv.getBoundingClientRect(); cv3.style.left = r.left + 'px'; cv3.style.top = r.top + 'px'; cv3.style.width = r.width + 'px'; cv3.style.height = r.height + 'px';
    renderer.setPixelRatio(1); renderer.setSize(cv.width, cv.height, false);
    if (S.wcv.width !== cv.width || S.wcv.height !== cv.height) {
      S.wcv.width = cv.width; S.wcv.height = cv.height;
      // لازم نعمل texture جديدة لما يتغيّر الحجم، وإلا بتضل نسخ قديمة بالـmipmaps
      const t = mkTex(); if (floorTex) floorTex.dispose(); floorTex = t; floorMesh.material.map = t; backMesh.material.map = t; floorMesh.material.needsUpdate = backMesh.material.needsUpdate = true;
    }
  }
  // ---------- الالتقاط: الألعاب بترسم عادي، ونحنا منسحب الشخصيات ----------
  let ovl = false;
  function beginOverlay(c) { ovl = true; S.mode = 'stage'; S.items.length = 0; S.cap = true; S.caps.length = 0; S.capCtx = c; S.hud = null; }
  function begin(c, g) { ovl = false; S.capCtx = S.wctx; S.mode = g && FLOOR3D.has(g.id) ? 'floor' : 'stage'; S.items.length = 0; S.cap = true; S.caps.length = 0; S.hud = c; const w = S.wctx; w.setTransform(1, 0, 0, 1, 0, 0); w.clearRect(0, 0, S.wcv.width, S.wcv.height); return w; }
  function end() { S.cap = false; }
  function capture(c, x, y, r, color, av, o) {
    if (!S.cap || c !== S.capCtx) return false;
    const m = c.getTransform(), k = Math.hypot(m.a, m.b) / K, gy = o.headOnly ? y + r : y + r * 0.98;
    if (ovl && !o.headOnly) { c.save(); if (o.alpha != null) c.globalAlpha = o.alpha; c.fillStyle = 'rgba(0,0,0,.26)'; c.beginPath(); c.ellipse(x, gy, r * 0.95, r * 0.3, 0, 0, TAU); c.fill(); if (o.ring !== false) { c.strokeStyle = color; c.lineWidth = Math.max(2, r * 0.13); c.beginPath(); c.ellipse(x, gy, r * 1.02, r * 0.34, 0, 0, TAU); c.stroke(); } c.restore(); }
    S.caps.push({ x: (m.a * x + m.c * gy + m.e) / K, y: (m.b * x + m.d * gy + m.f) / K, r: r * k, color, av: normAv(av), o, alpha: (o.alpha != null ? o.alpha : 1) * c.globalAlpha });
    return true;
  }
  // أغراض الأرض (دجاج، نجوم، قنابل…) بتوقف عاللوح متل مجسّمات
  function item(c, sn, x, y, size) {
    const a = ATLAS[sn]; if (!a) return false;
    const m = c.getTransform(), k = Math.hypot(m.a, m.b) / K, s = (size * 1.08 * k) / Math.max(a[2], a[3]), w = a[2] * s, h = a[3] * s, by = y + (h / k) * 0.32;
    S.items.push({ sn, x: (m.a * x + m.c * by + m.e) / K, y: (m.b * x + m.d * by + m.f) / K, w, h, alpha: c.globalAlpha });
    return true;
  }
  let atlasTex = null; const sprMats = {}, sprPool = [], shPool = [];
  function sprMat(sn) {
    if (sprMats[sn]) return sprMats[sn];
    if (!atlasTex) { atlasTex = new THREE.Texture(SPR); atlasTex.colorSpace = THREE.SRGBColorSpace; atlasTex.anisotropy = 4; atlasTex.needsUpdate = true; }
    const a = ATLAS[sn], iw = SPR.naturalWidth, ih = SPR.naturalHeight, t = atlasTex.clone();
    t.offset.set(a[0] / iw, 1 - (a[1] + a[3]) / ih); t.repeat.set(a[2] / iw, a[3] / ih); t.needsUpdate = true;
    return (sprMats[sn] = new THREE.SpriteMaterial({ map: t, transparent: true, toneMapped: false, alphaTest: 0.08 }));
  }
  const shGeo = typeof THREE !== 'undefined' ? new THREE.CircleGeometry(1, 20) : null; let shMat = null;
  function drawItems(floor) {
    let n = 0;
    if (floor) for (const it of S.items) {
      let sp = sprPool[n], sh = shPool[n];
      if (!sp) { sp = sprPool[n] = new THREE.Sprite(); sp.center.set(0.5, 0.04); scene.add(sp); if (!shMat) shMat = new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.25, depthWrite: false }); sh = shPool[n] = new THREE.Mesh(shGeo, shMat); sh.rotation.x = -Math.PI / 2; scene.add(sh); }
      sp.material = sprMat(it.sn); sp.visible = sh.visible = it.alpha > 0.2;
      const X = (it.x - W / 2) * U, Z = (it.y - H / 2) * U;
      sp.position.set(X, 0.01, Z); sp.scale.set(it.w * U, it.h * U, 1);
      sh.position.set(X, 0.008, Z); sh.scale.set(it.w * U * 0.42, it.w * U * 0.42, 1);
      n++;
    }
    for (let i = n; i < sprPool.length; i++) sprPool[i].visible = shPool[i].visible = false;
  }
  // ---------- الكاميرا ----------
  let swayT = 0;
  function place(floor) {
    swayT += 1 / 60;
    if (floor) {
      const el = 54 * Math.PI / 180, d = 10.3, sx = Math.sin(swayT * 0.21) * 0.18;
      cam.fov = 31; cam.position.set(sx, Math.sin(el) * d, Math.cos(el) * d + 0.42); cam.lookAt(sx * 0.4, 0, 0.42);
    } else {
      const d = (H * U / 2) / Math.tan((30 * Math.PI) / 360);
      cam.fov = 30; cam.position.set(0, 0, d); cam.lookAt(0, 0, 0);
    }
    cam.aspect = W / H; cam.updateProjectionMatrix();
  }
  function angLerp(a, b, t) { let d = b - a; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return a + d * t; }
  function getChar(key, name) {
    let ch = chars.get(key);
    if (ch && ch.name !== name) { scene.remove(ch.root); chars.delete(key); ch = null; }
    if (!ch) {
      const M = models[name]; if (!M) return null;
      const obj = M.g.scene.clone(true), root = new THREE.Group(); root.add(obj); obj.position.y = -M.y0;
      const mixer = new THREE.AnimationMixer(obj), acts = {};
      for (const a of M.g.animations) acts[a.name] = mixer.clipAction(a);
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.78, 1, 40), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95, toneMapped: false })); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.012;
      const blob = new THREE.Mesh(new THREE.CircleGeometry(1, 24), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.28, depthWrite: false })); blob.rotation.x = -Math.PI / 2; blob.position.y = 0.006;
      root.add(ring, blob); scene.add(root);
      ch = { root, obj, mixer, acts, cur: null, rot: 0, ring, blob, name, h: M.h, seen: 0 };
      chars.set(key, ch);
    }
    return ch;
  }
  function play(ch, anim, speed) {
    const a = ch.acts[anim] || ch.acts.idle; if (!a) return;
    if (ch.cur !== a) { a.reset().setEffectiveTimeScale(speed).setEffectiveWeight(1).play(); if (ch.cur) ch.cur.crossFadeTo(a, 0.18, false); ch.cur = a; }
    else a.setEffectiveTimeScale(speed);
  }
  // ---------- الرسم ----------
  const labels = [];
  function render(g, dt) {
    if (!renderer) return;
    const floor = !!g && FLOOR3D.has(g.id); S.mode = floor ? 'floor' : 'stage'; frame++;
    floorMesh.visible = shadowMesh.visible = slab.visible = table.visible = floor; backMesh.visible = backShadow.visible = !floor && !ovl;
    scene.background = ovl ? null : bgTex; cv3.style.zIndex = ovl ? '2' : '0';
    if (!ovl) floorTex.needsUpdate = true; place(floor);
    if (floor) { sun.position.set(-3.5, 9, 5.5); sun.target.position.set(0, 0, 0); } else { sun.position.set(-4, 7, 9); sun.target.position.set(0, 0, 0); }
    labels.length = 0; const used = {};
    const D = (H * U / 2) / Math.tan((30 * Math.PI) / 360);
    for (const c of S.caps) {
      const i = petIndex(c.av), name = PETS[i]; let key = c.o.name ? 'n:' + c.o.name : 'c:' + c.color + i; used[key] = (used[key] || 0) + 1; if (used[key] > 1) key += '#' + used[key];
      const ch = getChar(key, name); if (!ch) continue; ch.seen = frame;
      const o = c.o, w = clamp(o.walk || 0, 0, 1), hpx = c.r * (o.headOnly ? 2.2 : 2.55), sc = (hpx * U) / ch.h;
      let X = (c.x - W / 2) * U, Y = 0, Z = (c.y - H / 2) * U;
      if (!floor) { const z = 0.3 + hpx * U * 0.3, f = (D - z) / D; Y = (H / 2 - c.y) * U * f; X *= f; Z = z; }
      ch.root.position.set(X, Y, Z);
      const sy = o.sy || 1; ch.root.scale.set(sc / Math.sqrt(sy), sc * sy, sc / Math.sqrt(sy));
      let target = 0.35, a = o.dir;
      if (a != null && floor) target = Math.atan2(Math.cos(a), Math.sin(a));
      else { const lx = a != null ? Math.cos(a) : o.lx || 0; target = lx > 0.3 ? 1.1 : lx < -0.3 ? -1.1 : 0.25; }
      ch.rot = angLerp(ch.rot, target, 0.2); ch.root.rotation.y = ch.rot;
      let anim = 'idle', sp = 1;
      if (o.dead) anim = 'gesture-negative'; else if (o.happy) anim = 'dance'; else if (w > 0.18 && !o.still) { anim = w > 0.55 ? 'run' : 'walk'; sp = 0.8 + w * 0.7; }
      play(ch, anim, sp); ch.mixer.update(dt);
      ch.ring.material.color.set(c.color); ch.ring.visible = !ovl && !o.headOnly && o.ring !== false;
      ch.blob.visible = !ovl;
      const al = c.alpha; ch.root.visible = al > 0.25;
      // مكان الراس عالشاشة للأسامي والتاج
      tmpV.set(X, Y + hpx * U * 1.02, Z).project(cam);
      const hx = ((tmpV.x + 1) / 2) * W, hy = ((1 - tmpV.y) / 2) * H;
      tmpV.set(X, Y, Z).project(cam);
      labels.push({ c, hx, hy, fx: ((tmpV.x + 1) / 2) * W, fy: ((1 - tmpV.y) / 2) * H });
    }
    for (const [k, ch] of chars) if (ch.seen !== frame) { scene.remove(ch.root); chars.delete(k); }
    drawItems(floor);
    renderer.render(scene, cam);
  }
  // الأسامي والتاج والوجوه فوق الـ3D
  function overlay(c) {
    const now = performance.now() / 1000;
    for (const L of labels) {
      const { o, r, color, av } = L.c, x = L.hx, top = L.hy; if (L.c.alpha <= 0.25) continue;
      c.save(); if (L.c.alpha < 1) c.globalAlpha = L.c.alpha;
      if (av.hat && typeof HATS !== 'undefined' && !o.headOnly) { const k = (r * 1.5) / 96; c.save(); c.translate(x, top + 50 * k); c.scale(k, k); drawHat(c, HATS[av.hat], color); c.restore(); }
      const md = o.mood || (o.dead ? 'dead' : null);
      if (md === 'dead') for (let j = 0; j < 3; j++) { const a = now * 4 + (j * TAU) / 3; starPath(c, x + Math.cos(a) * r * 0.8, top - 4 + Math.sin(a) * r * 0.2, Math.max(4, r * 0.2), 0); c.fillStyle = '#ffd23f'; c.fill(); }
      else if (md === 'angry') emo(c, '💢', x + r * 0.8, top + 2, Math.max(12, r * 0.6));
      else if (md === 'scared') { const k = (now * 1.5) % 1; emo(c, '💦', x + r * 0.85, top + 6 + k * 6, Math.max(11, r * 0.55)); }
      else if (md === 'sad') emo(c, '💧', x - r * 0.5, top + r * 0.9 + ((now * 0.8) % 1) * 10, Math.max(9, r * 0.4));
      else if (md === 'happy' || o.happy) { c.fillStyle = 'rgba(255,255,255,.95)'; starPath(c, x + r * 0.9, top - 2, Math.max(4, r * 0.18), now * 3); c.fill(); starPath(c, x - r * 0.9, top + 6, Math.max(3, r * 0.14), -now * 3); c.fill(); }
      if (o.bot) emo(c, '🤖', L.fx + r * 0.95, L.fy - r * 0.7, Math.max(9, r * 0.42));
      const ny = top - (av.hat && !o.headOnly ? r * 0.55 : 6) - 6;
      if (o.crown) crown(c, x, ny - (o.name ? 18 : 0), Math.max(7, r * 0.32));
      if (o.name) namePill(c, o.name, x, ny, color, o.nameSize || 13);
      c.restore();
    }
  }
  function show(v) { if (cv3) cv3.style.display = v ? 'block' : 'none'; }
  function set(v) { S.on = v && has; try { localStorage.setItem('mode3d', S.on ? '1' : '0'); } catch (e) {} if (S.on) init(); else show(false); }
  Object.assign(S, { beginOverlay, item, init, size, begin, end, capture, render, overlay, show, set });
  return S;
})();
function hudC(c) { return R3D.cap && c === R3D.wctx && R3D.hud ? R3D.hud : c; }
