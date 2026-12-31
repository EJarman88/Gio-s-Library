/* Reading scenes: animated backdrops and made-in-the-browser sounds (no audio files). */
(function () {
  var list = [
    ['fire', '\ud83d\udd25 Fireside'], ['camp', '\ud83c\udfd5 Campfire'], ['beach', '\ud83c\udfd6 Beach'], ['meadow', '\ud83c\udf33 Picnic'],
    ['rain', '\ud83c\udf27 Rainy room'], ['spooky', '\ud83c\udf15 Spooky woods'], ['storm', '\ud83d\uddfc Lighthouse']];
  var ac, master, amb, nodes = [], timers = [], cv, ctx, raf, scene = 'fire', sound = true, parts = [], lastCue = 0, noiseBuf;
  function rnd(a, b) { return a + Math.random() * (b - a); }

  // ---------- sound ----------
  function wake() {
    if (!ac) {
      var C = window.AudioContext || window.webkitAudioContext; if (!C) return;
      ac = new C(); master = ac.createGain(); master.connect(ac.destination); amb = ac.createGain(); amb.connect(master);
      noiseBuf = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate);
      var d = noiseBuf.getChannelData(0), last = 0;
      for (var i = 0; i < d.length; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = i % 2 ? last * 3 : Math.random() * 2 - 1; }
    }
    if (ac.state === 'suspended') ac.resume();
    master.gain.value = sound ? 1 : 0;
  }
  function noise(type, freq, vol, dur, when, out) {
    var s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime + (when || 0);
    s.buffer = noiseBuf; s.loop = !dur; f.type = type; f.frequency.value = freq; s.connect(f); f.connect(g); g.connect(out || amb);
    if (dur) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.03, dur / 4)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.start(t, rnd(0, 1)); s.stop(t + dur + 0.05); }
    else { g.gain.value = vol; s.start(t); nodes.push(s); }
    return { f: f, g: g };
  }
  function tone(freq, vol, dur, when, type, to, out) {
    var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + (when || 0);
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(out || amb); o.start(t); o.stop(t + dur + 0.05);
  }
  function swell(n, rate, depth) { var o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = rate; g.gain.value = depth; o.connect(g); g.connect(n.g.gain); o.start(); nodes.push(o); }
  function every(ms, spread, fn) { var me = {}; (function next() { me.t = setTimeout(function () { if (ac && ac.state === 'running') fn(); next(); }, ms + Math.random() * spread); })(); timers.push(me); }
  function silence() { nodes.forEach(function (n) { try { n.stop(); } catch (e) {} }); nodes = []; timers.forEach(function (t) { clearTimeout(t.t); }); timers = []; }
  function ambience() {
    if (!ac) return; silence();
    if (scene === 'fire' || scene === 'camp') { noise('lowpass', 320, 0.12); every(60, 260, function () { noise('highpass', rnd(1200, 4000), rnd(0.03, 0.16), rnd(0.01, 0.05)); }); }
    if (scene === 'camp') every(900, 700, function () { for (var i = 0; i < 3; i++) tone(4200, 0.012, 0.05, i * 0.08); });
    if (scene === 'beach') { var w = noise('lowpass', 650, 0.14); swell(w, 0.11, 0.11); every(7000, 6000, function () { tone(1500, 0.025, 0.25, 0, 'sine', 1100); tone(1600, 0.02, 0.25, 0.35, 'sine', 1150); }); }
    if (scene === 'meadow') { noise('lowpass', 500, 0.03); every(1500, 3000, function () { var f = rnd(2200, 3400); tone(f, 0.02, 0.09, 0, 'sine', f * 1.25); tone(f * 1.1, 0.018, 0.09, 0.13, 'sine', f * 0.9); }); }
    if (scene === 'rain') { noise('highpass', 1800, 0.05); noise('lowpass', 500, 0.07); }
    if (scene === 'spooky') { var s = noise('bandpass', 420, 0.12); swell(s, 0.07, 0.09); every(8000, 9000, function () { tone(420, 0.05, 0.35, 0, 'sine', 360); tone(380, 0.05, 0.7, 0.5, 'sine', 330); }); }
    if (scene === 'storm') { var sea = noise('lowpass', 500, 0.15); swell(sea, 0.14, 0.1); noise('highpass', 2500, 0.025); every(14000, 12000, thunder); }
  }
  function thunder() { noise('lowpass', 140, 0.5, 2.6, 0, amb); noise('lowpass', 400, 0.18, 0.7, 0.1, amb); }
  var CUES = [
    [/\b(chime[ds]?|bells?)\b/i, function () { for (var i = 0; i < 3; i++) { tone(660, 0.12, 1.2, i * 0.55, 'sine', 0, master); tone(1320, 0.04, 0.8, i * 0.55, 'sine', 0, master); } }],
    [/\b(thunder|storm|gales?|lightning)\b/i, thunder],
    [/\b(knock(ed|s)?)\b/i, function () { for (var i = 0; i < 3; i++) noise('lowpass', 300, 0.6, 0.09, i * 0.22, master); }],
    [/\b(climbed|stairs|footsteps|steps|crept)\b/i, function () { for (var i = 0; i < 5; i++) noise('lowpass', 220, 0.35, 0.1, i * 0.42, master); }],
    [/\b(creak(ed|s)?|groaned|door)\b/i, function () { tone(180, 0.05, 0.9, 0, 'sawtooth', 120, master); }],
    [/\b(clock|ticking)\b/i, function () { for (var i = 0; i < 6; i++) tone(i % 2 ? 1400 : 1900, 0.05, 0.04, i * 0.5, 'square', 0, master); }],
    [/\b(heart|trembling|afraid|scared|scream(ed)?)\b/i, function () { for (var i = 0; i < 4; i++) { tone(60, 0.35, 0.14, i * 0.85, 'sine', 40, master); tone(55, 0.25, 0.14, i * 0.85 + 0.2, 'sine', 38, master); } }],
    [/\b(muffin|mystery|clue|secret|letters?)\b/i, function () { [880, 1175, 1568].forEach(function (f, i) { tone(f, 0.05, 0.5, i * 0.11, 'sine', 0, master); }); }]];

  // ---------- picture ----------
  function draw(t) {
    raf = requestAnimationFrame(draw);
    var W = cv.width = cv.clientWidth, H = cv.height = cv.clientHeight, top = Math.min(H * 0.25, 240), x, i; t /= 1000;
    function sky(a, b) { var g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, a); g.addColorStop(1, b); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
    function dot(x, y, r, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
    function rect(x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); }
    function tri(a, b, c, d, e, f, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.lineTo(e, f); ctx.fill(); }
    function stars() { for (i = 0; i < 50; i++) dot((i * 97) % W, (i * 53) % (top * 0.8), 1.1, 'rgba(255,255,255,' + (0.4 + 0.5 * Math.abs(Math.sin(t + i))) + ')'); }
    function flames(cx, by, s) {
      var g = ctx.createRadialGradient(cx, by - 20, 5, cx, by - 20, s * 4); g.addColorStop(0, 'rgba(255,150,40,' + (0.45 + 0.08 * Math.sin(t * 9)) + ')'); g.addColorStop(1, 'rgba(255,150,40,0)'); rect(0, 0, W, H, g);
      if (parts.length < 60) parts.push({ x: rnd(-1, 1), y: 0, v: rnd(0.012, 0.03) });
      parts.forEach(function (p) { p.y += p.v; if (p.y > 1) { p.y = 0; p.x = rnd(-1, 1); } dot(cx + p.x * s * (1 - p.y) + Math.sin(t * 6 + p.x * 9) * 3, by - p.y * s * 2.2, s * 0.34 * (1 - p.y), 'rgba(255,' + Math.round(220 - p.y * 180) + ',40,' + (1 - p.y) + ')'); });
      ctx.save(); ctx.translate(cx, by + 4); [0.35, -0.35].forEach(function (a) { ctx.rotate(a); rect(-s * 1.2, -5, s * 2.4, 11, '#5b3418'); ctx.rotate(-a); }); ctx.restore();
    }
    if (scene === 'fire') {
      sky('#2a1410', '#140a08'); rect(W / 2 - 130, top * 0.22, 260, top * 0.8, '#6e3b2a'); rect(W / 2 - 145, top * 0.18, 290, 14, '#a8744a'); rect(W / 2 - 80, top * 0.42, 160, top * 0.6, '#160b08');
      flames(W / 2, top * 0.95, Math.max(30, top * 0.17));
    } else if (scene === 'camp') {
      sky('#0b1030', '#16261f'); stars(); for (i = 0; i < 9; i++) { x = (i / 8) * W; tri(x - 34, top, x, top * (0.3 + (i % 3) * 0.12), x + 34, top, '#0d1f17'); }
      rect(0, top, W, H - top, '#14201a'); flames(W / 2, top * 0.96, Math.max(28, top * 0.16));
    } else if (scene === 'beach') {
      sky('#5ec4ee', '#f7dfae'); dot(W * 0.78, top * 0.3, 30, '#fff2a8'); rect(0, top * 0.55, W, top * 0.45, '#1f8fb8');
      for (i = 0; i < 4; i++) { ctx.strokeStyle = 'rgba(255,255,255,' + (0.35 + i * 0.15) + ')'; ctx.lineWidth = 3; ctx.beginPath(); for (x = 0; x <= W; x += 8) ctx.lineTo(x, top * (0.62 + i * 0.11) + Math.sin(x / 30 + t * (1 + i * 0.3)) * 5); ctx.stroke(); }
      rect(0, top, W, H - top, '#e8c98a');
    } else if (scene === 'meadow') {
      sky('#8fd0f5', '#e9f8d8'); for (i = 0; i < 3; i++) { x = ((t * (8 + i * 4) + i * 160) % (W + 120)) - 60; [0, 22, 44].forEach(function (d, k) { dot(x + d, top * (0.2 + i * 0.13) - (k === 1 ? 8 : 0), 17, '#fff'); }); }
      dot(W * 0.25, top * 1.5, top * 0.9, '#7fbf5a'); dot(W * 0.8, top * 1.6, top, '#69ad4b'); rect(W * 0.82, top * 0.45, 12, top * 0.5, '#6b4423'); dot(W * 0.83, top * 0.4, 36, '#2f7d3a');
      rect(0, top, W, H - top, '#5d9c42'); x = W * 0.5 + Math.sin(t) * W * 0.3; var y = top * 0.55 + Math.sin(t * 3) * 14; dot(x - 5, y, 6 * Math.abs(Math.sin(t * 9)) + 1, '#ff8c42'); dot(x + 5, y, 6 * Math.abs(Math.sin(t * 9)) + 1, '#ff8c42');
    } else if (scene === 'rain') {
      sky('#2b2340', '#171225'); rect(W / 2 - 120, top * 0.12, 240, top * 0.82, '#3d5273'); rect(W / 2 - 3, top * 0.12, 6, top * 0.82, '#8a6a4a'); rect(W / 2 - 120, top * 0.5, 240, 6, '#8a6a4a');
      ctx.strokeStyle = 'rgba(200,225,255,.6)'; ctx.lineWidth = 1.2; for (i = 0; i < 60; i++) { x = W / 2 - 118 + (i * 61) % 236; var ry = top * 0.12 + ((t * 260 + i * 47) % (top * 0.76)); ctx.beginPath(); ctx.moveTo(x, ry); ctx.lineTo(x - 2, ry + 10); ctx.stroke(); }
      dot(W * 0.12, top * 0.55, 16, '#ffd98a'); rect(W * 0.12 - 3, top * 0.55, 6, top * 0.45, '#5b4a36');
    } else if (scene === 'spooky') {
      sky('#1a1233', '#0a0f14'); stars(); dot(W * 0.72, top * 0.34, 34, '#e9e6c8');
      for (i = 0; i < 6; i++) { x = (i + 0.4) * W / 6; rect(x, top * 0.3, 9, top * 0.8, '#07090b'); tri(x + 4, top * 0.55, x + 40, top * 0.3, x + 4, top * 0.62, '#07090b'); tri(x + 4, top * 0.7, x - 34, top * 0.42, x + 4, top * 0.76, '#07090b'); }
      if (Math.sin(t * 0.7) > 0.3) { dot(W * 0.3, top * 0.72, 3, '#ffe14d'); dot(W * 0.3 + 12, top * 0.72, 3, '#ffe14d'); }
      for (i = 0; i < 5; i++) dot(((t * 12 + i * 130) % (W + 200)) - 100, top * 0.98, 46, 'rgba(190,200,210,.12)');
    } else {
      sky('#141d33', '#24415a'); var lx = W * 0.22; ctx.save(); ctx.translate(lx, top * 0.3); ctx.rotate(Math.sin(t * 0.5) * 0.35); tri(0, 0, W * 1.2, -46, W * 1.2, 46, 'rgba(255,240,170,.18)'); ctx.restore();
      tri(lx - 22, top, lx, top * 0.2, lx + 22, top, '#e9e2d0'); rect(lx - 9, top * 0.24, 18, 16, '#ffe27a'); rect(lx - 13, top * 0.55, 26, 9, '#b83a2e');
      for (i = 0; i < 4; i++) { ctx.fillStyle = ['#1d4560', '#183a52', '#122e43', '#0d2233'][i]; ctx.beginPath(); ctx.moveTo(0, H); for (x = 0; x <= W; x += 10) ctx.lineTo(x, top * (0.72 + i * 0.09) + Math.sin(x / 45 + t * (1.2 + i * 0.35)) * 9); ctx.lineTo(W, H); ctx.fill(); }
      if (t % 11 < 0.15) rect(0, 0, W, H, 'rgba(255,255,255,.35)');
    }
  }

  window.GioScenes = {
    list: list,
    match: function (b) {
      var text = (b.title + ' ' + b.p.join(' ')).toLowerCase();
      var keys = { storm: /lighthouse|storm|ship|harbor|gales?|captain/g, spooky: /ghost|monster|haunt|witch|graveyard|scream|blood|shadow|midnight|creep/g, meadow: /picnic|garden|park|flower|farm|muffin/g, beach: /beach|sand|shell|ocean|island|surf/g, camp: /camp|tent|forest|trail|marshmallow/g, rain: /rain|puddle|umbrella/g, fire: /library|clock|fireplace|winter|snow|grandma|bedtime/g };
      var best = 'fire', top = 0;
      Object.keys(keys).forEach(function (k) { var n = (text.match(keys[k]) || []).length; if (n > top) { top = n; best = k; } });
      return best;
    },
    wake: wake,
    start: function (canvas, id) { cv = canvas; ctx = cv.getContext('2d'); scene = id; parts = []; cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); if (ac) ambience(); },
    stop: function () { cancelAnimationFrame(raf); if (ac) silence(); },
    sound: function (on) { if (on === undefined) return sound; sound = on; if (ac) master.gain.value = on ? 1 : 0; },
    duck: function (on) { if (ac) amb.gain.setTargetAtTime(on ? 0.3 : 1, ac.currentTime, 0.4); },
    turn: function () { if (ac && ac.state === 'running') { noise('bandpass', 2600, 0.22, 0.28, 0, master); noise('highpass', 4000, 0.08, 0.16, 0.1, master); } },
    cue: function (text) { if (!ac || ac.state !== 'running' || Date.now() - lastCue < 2500) return; for (var i = 0; i < CUES.length; i++) if (CUES[i][0].test(text)) { lastCue = Date.now(); CUES[i][1](); return; } }
  };
})();
