/* Tap a word: hear it, see what it means. Works on any text inside a [data-words] box or the reader. */
(function () {
  var A = window.GioAuth;
  if (!A || A.mode !== 'live') return;
  var API = (window.GIO_CONFIG.api || '').replace(/\/$/, ''), words = {}, clone = false, grown = false, player = new Audio(), card, list = [];
  function norm(s) { return String(s || '').toLowerCase().replace(/\u2019/g, "'").replace(/'s$/, '').replace(/[^a-z'-]/g, '').replace(/^['-]+|['-]+$/g, ''); }
  function raw(path, opts) { opts = opts || {}; opts.headers = opts.headers || {}; opts.headers.authorization = 'Bearer ' + A.token; return fetch(API + path, opts); }
  function device(t) { try { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(t); u.rate = 0.85; speechSynthesis.speak(u); return true; } catch (e) { return false; } }
  var SILENT = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';
  function unlock() { player.onended = null; player.src = SILENT; player.play().catch(function () {}); } // call during a tap so iPhone allows sound
  // Load a clip and play it. o: {end, fail(message), alive()}
  function load(path, o) {
    return raw(path).then(function (r) {
      if (!r.ok) return r.json().catch(function () { return {}; }).then(function (d) { throw new Error(d.error || 'Sound did not load.'); });
      return r.blob();
    }).then(function (b) {
      if (o.alive && !o.alive()) return;
      player.onended = o.end || null; player.src = URL.createObjectURL(b); return player.play();
    }).catch(function (e) { if (!o.alive || o.alive()) o.fail && o.fail(e.message); });
  }
  function playUrl(path, fallback) { player.pause(); unlock(); return load(path, { fail: function (m) { if (grown) alert(m); if (fallback) device(fallback); } }); }
  var css = document.createElement('style');
  css.textContent = '#gioWord{position:fixed;left:10px;right:10px;bottom:calc(env(safe-area-inset-bottom) + 12px);max-width:460px;margin:auto;z-index:9000;background:#1c1240;color:#fff;border:2px solid #ffd54a;border-radius:20px;padding:16px;font:500 17px/1.45 Figtree,system-ui,sans-serif;box-shadow:0 10px 30px #0008;max-height:70vh;overflow:auto}' +
    '#gioWord h3{margin:0 0 6px;font-size:28px;color:#ffe27a}#gioWord p{margin:6px 0}#gioWord button{border:0;border-radius:12px;padding:11px 16px;margin:8px 8px 0 0;font:800 15px Figtree,system-ui,sans-serif;background:#ffd54a;color:#2a1d52}#gioWord button.q{background:#3b2a7a;color:#fff}#gioWord input{width:100%;box-sizing:border-box;margin-top:6px;padding:10px;border-radius:10px;border:0;font-size:16px}';
  document.head.appendChild(css);
  function el(t, text, cls) { var e = document.createElement(t); if (text) e.textContent = text; if (cls) e.className = cls; return e; }
  function close() { if (card) card.remove(); card = null; }
  function show(word) {
    close();
    api.opening();
    var w = words[word] || (window.GioBookWords && GioBookWords.find(word));
    card = el('div'); card.id = 'gioWord';
    card.appendChild(el('h3', word));
    if (w) { card.appendChild(el('p', w.meaning)); if (w.example) card.appendChild(el('p', '\u201c' + w.example + '\u201d')); }
    else card.appendChild(el('p', 'This word is new to Gio. It is on the list for a grown-up to explain.'));
    var hear = el('button', '\ud83d\udd0a Hear it'); hear.onclick = function () {
      var say = word + (w ? '. ' + w.meaning + ' ' + (w.example || '') : '');
      if (clone && words[word]) playUrl('/api/story/say?word=' + encodeURIComponent(word), say); else device(say);
    };
    card.appendChild(hear);
    var on = list.indexOf(word) >= 0, add = el('button', on ? '\u2713 On my list' : '+ Add to my list', 'q');
    add.onclick = function () {
      on = !on; add.textContent = on ? '\u2713 On my list' : '+ Add to my list';
      A.api('/api/story/list', { body: { word: word, on: on } }).then(function (d) {
        if (!d.ok) { on = !on; add.textContent = 'Not saved. Try again'; return; }
        list = list.filter(function (x) { return x !== word; }); if (on) list.unshift(word); api.changed();
      });
    };
    card.appendChild(add);
    if (grown) {
      var edit = el('button', w ? 'Change meaning' : 'Add meaning', 'q');
      edit.onclick = function () {
        edit.remove();
        var m = el('input'); m.placeholder = 'What it means, in kid words'; m.value = w ? w.meaning : '';
        var x = el('input'); x.placeholder = 'An example sentence'; x.value = w ? w.example || '' : '';
        var ok = el('button', 'Save');
        ok.onclick = function () { A.api('/api/story/word', { body: { word: word, meaning: m.value, example: x.value } }).then(function (d) { if (d.ok) { words[word] = { word: word, meaning: m.value, example: x.value }; api.changed(); show(word); } else ok.textContent = d.error || 'Try again'; }); };
        card.appendChild(m); card.appendChild(x); card.appendChild(ok); m.focus();
      };
      card.appendChild(edit);
    }
    var done = el('button', 'Close', 'q'); done.onclick = close; card.appendChild(done);
    document.body.appendChild(card);
  }
  function wordAt(x, y) {
    var node, off, r, p;
    if (document.caretRangeFromPoint) { r = document.caretRangeFromPoint(x, y); if (r) { node = r.startContainer; off = r.startOffset; } }
    else if (document.caretPositionFromPoint) { p = document.caretPositionFromPoint(x, y); if (p) { node = p.offsetNode; off = p.offset; } }
    if (!node || node.nodeType !== 3) return '';
    var t = node.textContent, a = off, b = off, ch = /[A-Za-z'\u2019-]/;
    while (a > 0 && ch.test(t[a - 1])) a--;
    while (b < t.length && ch.test(t[b])) b++;
    if (a === b) return '';
    var rg = document.createRange(); rg.setStart(node, a); rg.setEnd(node, b);
    var box = rg.getBoundingClientRect(); // ignore taps on blank space beside a word
    if (x < box.left - 8 || x > box.right + 8 || y < box.top - 8 || y > box.bottom + 8) return '';
    return norm(t.slice(a, b));
  }
  document.addEventListener('click', function (e) {
    if (!e.target.closest || e.target.closest('button,a,input,textarea,select,label,#gioWord')) return;
    if (!e.target.closest('#reader,[data-words]')) return;
    var w = wordAt(e.clientX, e.clientY);
    if (w.length < 2) return;
    show(w);
    A.api('/api/story/tap', { body: { word: w } }).then(function () { api.changed(); }).catch(function () {});
  });
  var api = window.GioWords = {
    show: show, play: playUrl, load_clip: load, unlock: unlock, raw: raw, device: device, player: player, changed: function () {}, opening: function () {},
    load: function () { return A.api('/api/story/home').then(function (d) { words = {}; (d.words || []).forEach(function (w) { words[w.word] = w; }); clone = !!d.clone; grown = !!d.grown; list = d.list || []; return d; }); }
  };
  A.ready.then(function () { api.load().catch(function () {}); });
})();
