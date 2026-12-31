/* Gio's Library: login gate, library card, scores, and live rooms.
   Preview mode (no api in config.js): does nothing, the site is open. */
(function () {
  var C = window.GIO_CONFIG || {};
  var API = (C.api || '').replace(/\/$/, '');
  var A = (window.GioAuth = { mode: API ? 'live' : 'preview', token: null, user: null, card: null });
  if (!API) return;

  var KEY = 'gio_token';
  function store(t) { try { t ? sessionStorage.setItem(KEY, t) : sessionStorage.removeItem(KEY); } catch (e) {} }
  function load() { try { return sessionStorage.getItem(KEY) || ''; } catch (e) { return ''; } }

  function api(path, opts) {
    opts = opts || {};
    var h = { 'content-type': 'application/json' };
    if (A.token) h.authorization = 'Bearer ' + A.token;
    return fetch(API + path, { method: opts.method || (opts.body ? 'POST' : 'GET'), headers: h, body: opts.body ? JSON.stringify(opts.body) : undefined })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { d._status = r.status; return d; }); });
  }
  A.api = api;
  A.postScore = function (game, score) { if (!A.token) return; api('/api/score', { body: { game: game, score: score } }).catch(function () {}); };

  // ---------- live rooms ----------
  A.connectRoom = function (name) {
    var ws = null, peers = [], myId = '', mine = {}, wait = 800, closed = false;
    function open() {
      if (closed || !A.token) return;
      try { ws = new WebSocket(API.replace(/^http/, 'ws') + '/api/room/' + name + '?token=' + encodeURIComponent(A.token)); } catch (e) { return; }
      ws.onopen = function () { wait = 800; if (Object.keys(mine).length) ws.send(JSON.stringify({ t: 'pres', p: mine })); };
      ws.onmessage = function (ev) {
        var m; try { m = JSON.parse(ev.data); } catch (e) { return; }
        if (m.t === 'hello') myId = m.id;
        if (m.t === 'peers') peers = m.list.map(function (p) { var me = p.peer === myId; return { peer: p.peer, name: p.name, kind: 'viewer', presence: p.presence, isMe: me, sameTab: me }; });
      };
      ws.onclose = function () { if (closed) return; setTimeout(open, wait); wait = Math.min(8000, wait * 2); };
    }
    open();
    return {
      presence: function (p) { for (var k in p) mine[k] = p[k]; if (ws && ws.readyState === 1) ws.send(JSON.stringify({ t: 'pres', p: p })); return Promise.resolve(); },
      peers: function () { return peers; },
      close: function () { closed = true; try { ws.close(); } catch (e) {} }
    };
  };

  // ---------- look ----------
  var css = document.createElement('style');
  css.textContent =
    '#gioGate{position:fixed;inset:0;z-index:10000;background:#0d0820;color:#fff;display:flex;align-items:center;justify-content:center;font-family:Figtree,system-ui,sans-serif;padding:16px;overflow:auto}' +
    '#gioGate .box{width:100%;max-width:360px;background:#1c1240;border:2px solid #ffd54a;border-radius:22px;padding:22px;box-shadow:0 0 30px #ffd54a44}' +
    '#gioGate h1{margin:0 0 4px;font-size:26px;color:#ffe27a}#gioGate p{margin:6px 0;color:#d9cffc;font-size:15px;line-height:1.4}' +
    '#gioGate .tabs{display:flex;gap:8px;margin:12px 0}#gioGate .tabs button{flex:1;border:0;border-radius:12px;padding:10px;font-weight:800;background:#2e2060;color:#fff}#gioGate .tabs button.on{background:#ffd54a;color:#2a1d52}' +
    '#gioGate label{display:block;margin:10px 0 4px;font-size:13px;font-weight:700;color:#ffe27a}' +
    '#gioGate input{width:100%;box-sizing:border-box;padding:12px;border-radius:12px;border:2px solid #4a3a8a;background:#120a2c;color:#fff;font-size:16px}' +
    '#gioGate .go{margin-top:14px;width:100%;border:0;border-radius:14px;padding:13px;background:#ff8f3b;color:#2a1d52;font-weight:800;font-size:17px}' +
    '#gioGate .msg{min-height:20px;margin-top:10px;font-size:14px;font-weight:700}#gioGate .msg.bad{color:#ff8a8a}#gioGate .msg.ok{color:#7affc2}' +
    '.gcard{background:linear-gradient(135deg,#5a3f9b,#2b1a6b);border:2px solid #ffd54a;border-radius:18px;padding:18px;margin:12px 0;box-shadow:0 8px 20px #0007}' +
    '.gcard .t{font-size:12px;letter-spacing:2px;color:#ffe27a;font-weight:800}.gcard .n{font-size:26px;font-weight:800;letter-spacing:2px;margin:8px 0}.gcard .r{font-size:14px;color:#e8e0ff;margin:3px 0}' +
    '.gcard .warn{margin-top:10px;padding:8px 10px;border-radius:10px;background:#ff8f3b;color:#2a1d52;font-weight:800;font-size:13px}' +
    '#gioChip{position:fixed;right:10px;top:64px;z-index:90;border:0;border-radius:999px;padding:8px 14px;background:#ffd54acc;color:#2a1d52;font-weight:800;font-size:13px;font-family:Figtree,system-ui,sans-serif}';
  document.head.appendChild(css);

  function el(tag, props, kids) { var e = document.createElement(tag); for (var k in (props || {})) { if (k === 'text') e.textContent = props[k]; else if (k === 'cls') e.className = props[k]; else e[k] = props[k]; } (kids || []).forEach(function (c) { e.appendChild(c); }); return e; }
  function fmt(ms) { return new Date(ms).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }); }

  function cardEl(card) {
    var box = el('div', { cls: 'gcard' }, [
      el('div', { cls: 't', text: 'GIO\u2019S LIBRARY  \u00b7  LIBRARY CARD' }),
      el('div', { cls: 'n', text: card.cardNo || '' }),
      el('div', { cls: 'r', text: card.nickname + (card.role === 'guest' ? '  \u00b7  Guest' : card.role === 'kid' ? '  \u00b7  Household reader' : '  \u00b7  Household') })
    ]);
    if (card.role === 'guest') {
      box.appendChild(el('div', { cls: 'r', text: 'Sponsor: ' + (card.sponsor || '') + (card.relation ? ' (' + card.relation + ')' : '') }));
      if (card.expires) {
        box.appendChild(el('div', { cls: 'r', text: 'Valid until ' + fmt(card.expires) + (card.daysLeft != null ? '  (' + Math.max(0, card.daysLeft) + ' days left)' : '') }));
        if (card.daysLeft != null && card.daysLeft <= 14) box.appendChild(el('div', { cls: 'warn', text: 'Your card is almost up. Ask ' + (card.sponsor || 'your sponsor') + ' to confirm you are still welcome and renew it.' }));
      }
    } else box.appendChild(el('div', { cls: 'r', text: 'Household card \u00b7 no expiry' }));
    return box;
  }

  var gate = null;
  function closeGate() { if (gate) { gate.remove(); gate = null; } }
  function showCard(card, then) {
    closeGate();
    gate = el('div', { id: 'gioGate' });
    var go = el('button', { cls: 'go', text: 'Enter the library' });
    go.onclick = function () { closeGate(); then && then(); };
    gate.appendChild(el('div', { cls: 'box' }, [el('h1', { text: 'Welcome back' }), el('p', { text: 'Here is your library card.' }), cardEl(card), go]));
    document.body.appendChild(gate);
  }
  function chip() {
    if (document.getElementById('gioChip')) return;
    var b = el('button', { id: 'gioChip', text: 'My card' });
    b.onclick = function () { api('/api/card').then(function (d) { if (d.card) { A.card = d.card; showCard(d.card); } }); };
    document.body.appendChild(b);
  }

  var resolveReady; A.ready = new Promise(function (r) { resolveReady = r; });
  function finish(d) { A.token = d.token || A.token; store(A.token); A.user = d.user || A.user; if (d.card) A.card = d.card; chip(); resolveReady(); }

  function showLogin(note) {
    closeGate();
    gate = el('div', { id: 'gioGate' });
    var mode = 'login';
    var msg = el('div', { cls: 'msg', text: note || '' });
    var nick = el('input', { type: 'text', autocomplete: 'username', maxLength: 20 });
    var pin = el('input', { type: 'password', inputMode: 'numeric', autocomplete: 'current-password', maxLength: 8 });
    var sponsor = el('input', { type: 'text', maxLength: 20, placeholder: 'Which household member invited you?' });
    var rel = el('input', { type: 'text', maxLength: 40, placeholder: 'For example: aunt, friend, grandparent' });
    var contact = el('input', { type: 'text', maxLength: 80, placeholder: 'Parent\u2019s email or phone (yours if you are an adult)' });
    var extra = el('div', {}, [el('label', { text: 'Sponsor (household member)' }), sponsor, el('label', { text: 'How do you know them?' }), rel, el('label', { text: 'Contact' }), contact]);
    var go = el('button', { cls: 'go', text: 'Log in' });
    var tl = el('button', { text: 'Log in', cls: 'on' }), tr = el('button', { text: 'Request a card' });
    function setMode(m) { mode = m; tl.className = m === 'login' ? 'on' : ''; tr.className = m === 'req' ? 'on' : ''; extra.style.display = m === 'req' ? 'block' : 'none'; go.textContent = m === 'req' ? 'Send my request' : 'Log in'; msg.textContent = ''; msg.className = 'msg'; }
    tl.onclick = function () { setMode('login'); }; tr.onclick = function () { setMode('req'); };
    function bad(t) { msg.className = 'msg bad'; msg.textContent = t; }
    go.onclick = function () {
      msg.className = 'msg'; msg.textContent = 'One moment\u2026';
      if (mode === 'login') {
        api('/api/login', { body: { nickname: nick.value, pin: pin.value } }).then(function (d) {
          if (d.token) { finish(d); showCard(d.card || { nickname: d.user.nickname, role: d.user.role }, null); } else bad(d.error || 'Could not log in.');
        }).catch(function () { bad('Could not reach the library. Try again.'); });
      } else {
        api('/api/card/request', { body: { nickname: nick.value, pin: pin.value, sponsor: sponsor.value, relation: rel.value, contact: contact.value } }).then(function (d) {
          if (d.ok) { setMode('login'); msg.className = 'msg ok'; msg.textContent = d.message; } else bad(d.error || 'Could not send your request.');
        }).catch(function () { bad('Could not reach the library. Try again.'); });
      }
    };
    gate.appendChild(el('div', { cls: 'box' }, [
      el('h1', { text: 'Gio\u2019s Library' }), el('p', { text: 'Log in with your nickname and PIN, or ask a household member to sponsor you for a library card.' }),
      el('div', { cls: 'tabs' }, [tl, tr]),
      el('label', { text: 'Nickname' }), nick, el('label', { text: 'PIN (4 to 8 numbers)' }), pin, extra, go, msg
    ]));
    document.body.appendChild(gate);
    setMode('login');
    if (note) msg.textContent = note;
  }

  // start: reuse a saved login for this browser tab if it still works
  function start() {
    A.token = load();
    if (!A.token) return showLogin();
    api('/api/card').then(function (d) {
      if (d.card) { A.card = d.card; finish({}); }
      else if (d.code === 'expired') { store(''); A.token = ''; showLogin(d.error); }
      else if (d._status === 404) { finish({}); } // admin tokens have no card
      else { store(''); A.token = ''; showLogin(); }
    }).catch(function () { showLogin('Could not reach the library. Try again.'); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
