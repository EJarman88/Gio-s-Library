/* Arcade control deck: a joystick and three buttons that drive a game iframe.
   Sends {gio:'pad', key, code, down} messages; the games turn them into key events.
   Usage: ArcadePad.mount(containerEl, iframeEl, gameKey) -> {destroy()} */
(function () {
  var MAP = {
    bookman: { A: null, B: null, C: null },
    shelfinvaders: { A: [' ', 'Space'], B: [' ', 'Space'], C: [' ', 'Space'] },
    deweykong: { A: [' ', 'Space'], B: [' ', 'Space'], C: null },
    shelffighter: { A: ['f', 'KeyF'], B: ['g', 'KeyG'], C: ['h', 'KeyH'] }
  };
  var LABEL = {
    bookman: { A: '', B: '', C: '' },
    shelfinvaders: { A: 'FIRE', B: 'FIRE', C: 'FIRE' },
    deweykong: { A: 'JUMP', B: 'JUMP', C: '' },
    shelffighter: { A: 'PUNCH', B: 'KICK', C: 'PAGE' }
  };
  var DIRS = { l: ['ArrowLeft', 'ArrowLeft'], r: ['ArrowRight', 'ArrowRight'], u: ['ArrowUp', 'ArrowUp'], d: ['ArrowDown', 'ArrowDown'] };
  var CSS = '.apad{position:relative;display:flex;align-items:center;justify-content:space-between;padding:12px 18px calc(12px + env(safe-area-inset-bottom,0px));background:linear-gradient(#2a1740,#150b26);border-top:3px solid #ff4fa3;box-shadow:0 -6px 18px #ff4fa355 inset;touch-action:none;user-select:none;-webkit-user-select:none}' +
    '.apad:before{content:"";position:absolute;left:0;right:0;top:0;height:3px;background:#4fe3ff;opacity:.5}' +
    '.apad .base{position:relative;width:104px;height:104px;border-radius:50%;background:radial-gradient(#0c0618 55%,#2b1a45 56%,#0c0618 70%);box-shadow:0 0 0 3px #3a2360,0 6px 12px #000a;flex:none}' +
    '.apad .shaft{position:absolute;left:50%;top:50%;width:10px;height:44px;margin:-44px 0 0 -5px;background:linear-gradient(90deg,#999,#eee,#888);border-radius:5px;transform-origin:50% 44px;pointer-events:none}' +
    '.apad .ball{position:absolute;left:50%;top:50%;width:50px;height:50px;margin:-25px 0 0 -25px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ff9a9a,#e0243a 55%,#7a0c1c);box-shadow:0 5px 8px #000a;pointer-events:none}' +
    '.apad .btns{display:flex;gap:12px;align-items:flex-end}' +
    '.apad .b{position:relative;width:58px;height:58px;border:0;border-radius:50%;padding:0;font:800 9px system-ui;color:#0006;box-shadow:0 6px 0 #0008,0 8px 10px #000a,inset 0 4px 6px #fff7;display:flex;align-items:flex-end;justify-content:center;padding-bottom:6px;touch-action:none}' +
    '.apad .b.A{background:radial-gradient(circle at 35% 30%,#ff9a9a,#e0243a 60%);margin-bottom:0}.apad .b.B{background:radial-gradient(circle at 35% 30%,#fff2a0,#f2b705 60%);margin-bottom:14px}.apad .b.C{background:radial-gradient(circle at 35% 30%,#a0f4ff,#12a8c9 60%);margin-bottom:28px}' +
    '.apad .b.on{transform:translateY(5px);box-shadow:0 1px 0 #0008,inset 0 3px 6px #0006}.apad .b.off{opacity:.35}';
  function addCss() { if (document.getElementById('apadcss')) return; var s = document.createElement('style'); s.id = 'apadcss'; s.textContent = CSS; document.head.appendChild(s); }
  function mount(el, fr, game) {
    addCss();
    var map = MAP[game] || MAP.bookman, lab = LABEL[game] || LABEL.bookman;
    el.innerHTML = '<div class="apad"><div class="base"><div class="shaft"></div><div class="ball"></div></div><div class="btns"><button class="b A" aria-label="Button A">' + lab.A + '</button><button class="b B" aria-label="Button B">' + lab.B + '</button><button class="b C" aria-label="Button C">' + lab.C + '</button></div></div>';
    el.style.display = 'block';
    var base = el.querySelector('.base'), shaft = el.querySelector('.shaft'), ball = el.querySelector('.ball');
    function send(m) { try { fr.contentWindow.postMessage(Object.assign({ gio: 'pad' }, m), '*'); } catch (e) {} }
    function hello() { send({ on: true }); }
    fr.addEventListener('load', hello); hello();
    var held = {};
    function setKey(id, k, down) { if (!!held[id] === down) return; held[id] = down; send({ key: k[0], code: k[1], down: down }); }
    // joystick
    var pid = null;
    function stick(e) {
      var r = base.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, R = r.width / 2;
      var dx = e.clientX - cx, dy = e.clientY - cy, d = Math.hypot(dx, dy), m = Math.min(d, R * .6);
      var nx = d ? dx / d * m : 0, ny = d ? dy / d * m : 0;
      ball.style.transform = 'translate(' + nx + 'px,' + ny + 'px)';
      var ang = Math.atan2(nx, -ny); shaft.style.transform = 'rotate(' + ang + 'rad) scaleY(' + (m / 44 + .01) + ')';
      var t = R * .22;
      setKey('l', DIRS.l, nx < -t); setKey('r', DIRS.r, nx > t); setKey('u', DIRS.u, ny < -t); setKey('d', DIRS.d, ny > t);
    }
    function release() { pid = null; ball.style.transform = ''; shaft.style.transform = 'scaleY(.01)'; ['l', 'r', 'u', 'd'].forEach(function (k) { setKey(k, DIRS[k], false); }); }
    release();
    base.addEventListener('pointerdown', function (e) { e.preventDefault(); pid = e.pointerId; try { base.setPointerCapture(pid); } catch (x) {} stick(e); });
    base.addEventListener('pointermove', function (e) { if (e.pointerId === pid) { e.preventDefault(); stick(e); } });
    base.addEventListener('pointerup', function (e) { if (e.pointerId === pid) release(); });
    base.addEventListener('pointercancel', release);
    // buttons
    ['A', 'B', 'C'].forEach(function (n) {
      var b = el.querySelector('.b.' + n), k = map[n]; if (!k) b.classList.add('off');
      function dn(e) { e.preventDefault(); b.classList.add('on'); try { b.setPointerCapture(e.pointerId); } catch (x) {} if (k) setKey(n, k, true); }
      function up(e) { e.preventDefault(); b.classList.remove('on'); if (k) setKey(n, k, false); }
      b.addEventListener('pointerdown', dn); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
      b.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    });
    return { destroy: function () { fr.removeEventListener('load', hello); el.innerHTML = ''; el.style.display = 'none'; } };
  }
  window.ArcadePad = { mount: mount, games: Object.keys(MAP) };
})();
