(function () {
  'use strict';
  var D = document, W = window, H = D.documentElement;
  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || D).querySelectorAll(s)); }
  function el(tag, cls, text) { var e = D.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  H.classList.add('js', 'intro'); setTimeout(function () { H.classList.remove('intro'); }, 1400);
  var calm = W.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var COL = ['#f0756d', '#3bb5ea', '#f6e3b8', '#f3b83f'];

  /* ───── 自己用的入口：只存在这台设备的 localStorage，页面源码里没有 ─────
     批量导入：网址后面加 #mine=<base64url 的 JSON [{n,u}]>，打开后先问一句再存。
     这段要在统计脚本之前跑，存完马上把网址里的内容清掉。 */
  var KEY = 'uulili.mine';
  function clean(list) {
    return (Array.isArray(list) ? list : []).filter(function (o) { return o && typeof o.n === 'string' && /^https?:\/\/[^\s]+$/i.test(o.u); })
      .slice(0, 40).map(function (o) { return { n: o.n.slice(0, 24), u: o.u }; });
  }
  function own() { try { return clean(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch (e) { return []; } }
  function keep(list) { try { localStorage.setItem(KEY, JSON.stringify(clean(list))); } catch (e) {} strip(); }
  function strip() {
    var box = $('.mine'), list = own(); box.textContent = ''; box.hidden = !list.length;
    if (!list.length) return;
    box.appendChild(el('small', '', T.mine));
    list.forEach(function (o) { var a = el('a', '', o.n); a.href = o.u; box.appendChild(a); });
  }
  var incoming = null;
  (function () {
    var m = /^#mine=([\w-]+)/.exec(location.hash); if (!m) return;
    history.replaceState(null, '', location.pathname + location.search);
    try {
      var b = atob(m[1].replace(/-/g, '+').replace(/_/g, '/')), u = new Uint8Array(b.length), i;
      for (i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
      incoming = clean(JSON.parse(new TextDecoder().decode(u)));
    } catch (e) { incoming = null; }
  })();
  strip();

  /* ───── 弦 ───── */
  function Board(cv, lines) { this.cv = cv; this.g = cv.getContext('2d'); this.lines = lines; this.v = []; this.live = 0; this.fit(); }
  Board.prototype.fit = function () {
    var w = this.cv.clientWidth, h = this.cv.clientHeight, d = Math.min(W.devicePixelRatio || 1, 2);
    if (!w || !h) return;
    this.w = w; this.h = h; this.cv.width = Math.round(w * d); this.cv.height = Math.round(h * d);
    this.g.setTransform(d, 0, 0, d, 0, 0); this.L = this.lines(); this.draw(performance.now());
  };
  Board.prototype.pluck = function (i, x, a) {
    if (calm || !this.L || !this.L[i]) return;
    this.v[i] = { x: Math.max(40, Math.min(this.w - 40, x)), a: a, t: performance.now() };
    if (this.live) return;
    this.live = 1; var me = this;
    requestAnimationFrame(function f(now) { me.draw(now); if (me.live) requestAnimationFrame(f); });
  };
  Board.prototype.draw = function (now) {
    var g = this.g, w = this.w, v = this.v, live = 0, step = Math.max(10, w / 90);
    g.clearRect(0, 0, w, this.h);
    this.L.forEach(function (s, i) {
      var p = v[i], k = p ? Math.max(0, now - p.t) / 1000 : 0, e = p ? p.a * Math.exp(-k * 2.7) : 0, x, q;
      if (e < .15) {
        v[i] = null; g.globalAlpha = s.o; g.strokeStyle = s.c; g.lineWidth = s.w;
        g.beginPath(); g.moveTo(0, s.y); g.lineTo(w, s.y); g.stroke(); return;
      }
      live = 1;
      function y(x) { return Math.sin(Math.PI / 2 * (x < p.x ? x / p.x : (w - x) / (w - p.x))); }
      g.globalAlpha = Math.min(.34, e / 14); g.fillStyle = s.h; g.beginPath();   // 残影：弦扫过的范围
      for (x = 0; x < w + step; x += step) g.lineTo(x, s.y - e * y(Math.min(x, w)));
      for (x = w; x > -step; x -= step) g.lineTo(x, s.y + e * y(Math.max(x, 0)));
      g.fill();
      q = e * Math.cos(k * 6.283 * s.f); g.globalAlpha = Math.min(1, s.o + e * .1); g.strokeStyle = s.h; g.lineWidth = s.w + Math.min(.4, e * .1); g.beginPath();
      for (x = 0; x < w + step; x += step) g.lineTo(x, s.y + q * y(Math.min(x, w)));
      g.stroke();
    });
    g.globalAlpha = 1; this.live = live;
  };

  var score = $('#score'), slots = $$('.slot', score), notes = $$('.note', score), nextNote = $('.next', score), figure = $('.figure', score);
  function px(name) { return parseFloat(getComputedStyle(score).getPropertyValue(name)); }
  function shown(li) { return li.offsetParent !== null; }
  function heroLines() {
    var top = px('--top'), gap = px('--gap'), base = $('.in', score).offsetTop, rows = [], out = [];
    slots.forEach(function (li) { if (shown(li) && rows.indexOf(li.offsetTop) < 0) rows.push(li.offsetTop); });
    slots.forEach(function (li) { li.row = rows.indexOf(li.offsetTop); });
    rows.forEach(function (r) { [1.3, 1.7, 2.3, 1.7].forEach(function (w, s) { out.push({ y: base + r + top + s * gap, w: w, c: COL[s], o: .8, h: COL[s], f: 17 - s * 1.7 }); }); });
    return out;
  }
  var hero = new Board($('.strings', score), heroLines);
  slots.forEach(function (li, i) { li.style.setProperty('--i', i); });

  /* ───── 琴声：拨弦合成（Karplus–Strong），和李李跟练用的是同一个办法，不下载音频 ───── */
  var AC = null, out = null, cache = {}, sound = false, sndBtn = $('.snd');
  function audio() {
    if (!AC) {
      var C = W.AudioContext || W.webkitAudioContext; if (!C) return null;
      try { AC = new C(); } catch (e) { return null; }
      try { navigator.audioSession.type = 'playback'; } catch (e) {}          // iPhone 拨到静音也能听见，是访客自己点的才会响
      var wet = AC.createConvolver(), g = AC.createGain(), n = Math.round(AC.sampleRate * 1.1), ir = AC.createBuffer(2, n, AC.sampleRate), c, i, d;
      for (c = 0; c < 2; c++) for (d = ir.getChannelData(c), i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.4);
      wet.buffer = ir; g.gain.value = .085;
      out = AC.createGain(); out.gain.value = .5;
      var lim = AC.createDynamicsCompressor(); lim.threshold.value = -12; lim.ratio.value = 4;
      out.connect(lim); out.connect(wet); wet.connect(g); g.connect(lim); lim.connect(AC.destination);
    }
    if (AC.state !== 'running') AC.resume();
    return AC;
  }
  function tone(m) {
    if (cache[m]) return cache[m];
    var sr = AC.sampleRate, f = 440 * Math.pow(2, (m - 69) / 12), N = Math.round(sr / f + .5), len = Math.round(sr * 1.9);
    var b = AC.createBuffer(1, len, sr), o = b.getChannelData(0), l = new Float32Array(N), p = 0, i, j, k = 0, peak = 0, pick = Math.max(1, Math.round(N * .17)), raw = new Float32Array(N);
    for (i = 0; i < N; i++) { p = p * .6 + (Math.random() * 2 - 1) * .4; raw[i] = p; }
    for (i = 0; i < N; i++) l[i] = raw[i] - raw[(i + N - pick) % N];        // 拨弦点靠近音孔，声音更圆
    for (i = 0; i < len; i++) { j = k + 1 === N ? 0 : k + 1; o[i] = l[k]; l[k] = (l[k] + l[j]) * .5 * .9966; k = j; }
    for (i = 0; i < len; i++) peak = Math.max(peak, Math.abs(o[i]));
    for (i = 0; i < len; i++) o[i] *= Math.min(1, i / 40) * Math.min(1, (len - i) / (sr * .08)) / peak;
    b.rate = f * (N - .5) / sr;                                             // 实际周期是 N-.5 个采样，取整带来的音高误差用播放速度补回来
    return (cache[m] = b);
  }
  function ping(m, when, vel, bus) {
    var s = AC.createBufferSource(), g = AC.createGain(), b = tone(m);
    s.buffer = b; s.playbackRate.value = b.rate; g.gain.value = vel; s.connect(g); g.connect(bus || out); s.start(when || 0);
  }
  function setSound(on) {
    sound = on && !!audio(); sndBtn.setAttribute('aria-pressed', sound);
    var t = sndBtn.getAttribute(sound ? 'data-off' : 'data-on'); sndBtn.title = t; sndBtn.setAttribute('aria-label', t);
  }
  sndBtn.addEventListener('click', function () { setSound(!sound); if (sound) chord(0, .5); });
  // 每个小节的和弦，按 A E C G 弦的顺序写 MIDI 音高：C 0003、Am 2000、F 2010、G7 0212
  var SHAPE = [[72, 64, 60, 67], [69, 64, 60, 69], [69, 65, 60, 69], [71, 65, 62, 67]];
  function chord(b, vel, when, bus) { if (!AC) return; [3, 2, 1, 0].forEach(function (s, i) { ping(SHAPE[b][s], (when || AC.currentTime) + i * .016, vel, bus); }); }

  /* ───── 说明栏 ───── */
  var now = $('.now'), pic = $('.now-pic'), nT = $('.now-t'), nGo = $('.now-go'), goIcon = nGo.innerHTML.replace(/^[^<]*/, '');
  function panel(o) {
    now.href = o.u; if (/^https?:/.test(o.u)) { now.target = '_blank'; now.rel = 'noopener'; } else now.removeAttribute('target');
    $('small', nT).textContent = o.k; $('b', nT).textContent = o.n; $('i', nT).textContent = o.l;
    nGo.innerHTML = ''; nGo.appendChild(D.createTextNode(o.go || T.open)); nGo.insertAdjacentHTML('beforeend', goIcon);
    pic.className = 'now-pic s' + o.s; pic.setAttribute('data-mark', o.mark); pic.textContent = '';
    if (o.i) { var im = el('img'); im.alt = ''; im.src = o.i; pic.appendChild(im); }
  }
  var active = null;
  function light(a) { var li = a && a.parentNode; if (active === li) return; if (active) active.classList.remove('on'); active = li; if (li) li.classList.add('on'); }
  function show(a) {
    light(a); var d = a.dataset;
    if (a === nextNote) return panel(solved ? { u: '#hi', k: '', n: T.done_title, l: T.done_line, s: 0, mark: '♪', go: T.done_go } : { u: '#hi', k: '', n: T.end_title, l: T.end_line, s: 0, mark: '?', go: T.done_go });
    panel({ u: a.getAttribute('href'), k: d.y + ' · ' + T.groups[d.s].title, n: d.n, l: d.l, s: d.s, i: d.i, mark: T.groups[d.s].key });
  }
  function hit(a, amp, mute) {
    var li = a.parentNode; li.classList.remove('hit'); void li.offsetWidth; li.classList.add('hit');
    hero.pluck(li.row * 4 + +a.dataset.s, a.getBoundingClientRect().left + a.offsetWidth / 2, amp || 9);
    if (sound && !mute) ping(+a.dataset.m, 0, .85);
  }
  function preload() { if (preload.done) return; preload.done = 1; notes.forEach(function (a) { if (a.dataset.i) new Image().src = a.dataset.i; }); }

  notes.forEach(function (a) {
    a.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse' && !playing) { preload(); show(a); hit(a); } });
    a.addEventListener('focus', function () { if (!playing && a.matches(':focus-visible')) show(a); });
    a.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      if (a === nextNote) { if (!solved) { e.preventDefault(); solve(); } return; }
      // 手指点：第一下看是什么、听个响，第二下才打开；鼠标点直接打开
      if (touch && active !== a.parentNode) { e.preventDefault(); if (playing) stop(); audio(); show(a); hit(a); }
    });
  });
  var touch = false;
  D.addEventListener('pointerdown', function (e) { touch = e.pointerType !== 'mouse'; }, true);

  /* ───── 弹一遍 ───── */
  var playBtn = $('.play'), playing = false, bus = null, solved = false, raf = 0;
  function play() {
    preload(); setSound(true); playing = true; score.classList.add('playing'); score.classList.remove('want'); playBtn.classList.add('playing'); $('span', playBtn).textContent = T.stop;
    var beat = 60 / 84, n = notes.length, last = -1, t0 = 0, useAC = false;
    function clock() { return useAC ? AC.currentTime : performance.now() / 1000; }
    function begin() {
      if (!playing) return;
      useAC = !!AC && AC.state === 'running'; t0 = clock() + .12;
      if (useAC) {
        bus = AC.createGain(); bus.connect(out);
        notes.forEach(function (a, i) { if (a !== nextNote) ping(+a.dataset.m, t0 + i * beat, .95, bus); });
        // 伴奏：每小节第一拍轻扫，后面分解和弦
        for (var i = 0; i < n * 2 - 1; i++) { var b = Math.floor(i / 8) % 4; if (i % 8 === 0) chord(b, .3, t0 + i * beat / 2, bus); else ping(SHAPE[b][[3, 2, 1, 0, 1, 2, 1, 0][i % 8]], t0 + i * beat / 2, .17, bus); }
      }
      raf = requestAnimationFrame(tick);
    }
    function tick() {
      if (!playing) return;
      var i = Math.floor((clock() - t0) / beat);
      if (i !== last && i >= 0 && i < n) { last = i; show(notes[i]); if (notes[i] !== nextNote) { hit(notes[i], 10, true); if (i % 4 === 0) strum(notes[i], 3.5); } else { score.classList.add('want'); } }
      if (i >= n + 1) { stop(true); $('#say').textContent = T.end_title + '。' + T.end_line; return; }
      raf = requestAnimationFrame(tick);
    }
    if (AC && AC.state !== 'running') { var once = false, go = function () { if (!once) { once = true; begin(); } }; AC.resume().then(go, go); setTimeout(go, 400); } else begin();
    var r = score.getBoundingClientRect(); if (r.bottom > innerHeight + 40) scrollBy({ top: Math.min(r.top - 20, r.bottom - innerHeight + 150), behavior: calm ? 'auto' : 'smooth' });
  }
  function stop(natural) {
    playing = false; cancelAnimationFrame(raf); score.classList.remove('playing'); playBtn.classList.remove('playing'); $('span', playBtn).textContent = T.play;
    if (bus && !natural) { bus.gain.setTargetAtTime(0, AC.currentTime, .04); } bus = null;
  }
  function strum(a, amp) { var r = a.parentNode.row * 4, x = a.getBoundingClientRect().left; for (var s = 0; s < 4; s++) if (!hero.v[r + s]) hero.pluck(r + s, x, amp); }
  playBtn.addEventListener('click', function () { if (playing) stop(); else play(); });

  // 访客把最后一个音补上：G7 终于解决到 C
  function solve() {
    if (playing) stop(); solved = true; setSound(true); score.classList.remove('want'); score.classList.add('full');
    nextNote.textContent = '7'; show(nextNote); hit(nextNote, 12, true); strum(nextNote, 7);
    function ring() { if (!AC) return; var t = AC.currentTime + .03; chord(0, .55, t); ping(76, t + .07, 1); ping(84, t + .5, .22); }
    if (AC) AC.state === 'running' ? ring() : AC.resume().then(ring);
    $('#say').textContent = T.done_title + '。' + T.done_line;
  }

  /* ───── 鼠标划过弦就是扫弦，划在哪个小节就是哪个和弦 ───── */
  var py = null;
  score.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') return;
    var r = score.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    if (py !== null && !playing) hero.L.forEach(function (s, i) {
      if ((py - s.y) * (y - s.y) < 0) {
        hero.pluck(i, x, Math.min(9, 3 + Math.abs(y - py) * .25));
        if (sound) { var li = slots.filter(function (q) { return q.row === Math.floor(i / 4) && q.getBoundingClientRect().right >= e.clientX; })[0] || slots[3]; ping(SHAPE[+li.dataset.b][i % 4], 0, .4); }
      }
    });
    py = y;
  });
  score.addEventListener('pointerleave', function () { py = null; });

  /* ───── 每一组前面的那根弦 ───── */
  var OPEN = [69, 64, 60, 67], boards = [hero];
  $$('.line').forEach(function (box) {
    var s = +box.dataset.s, c = s === 2 ? '#1d405a' : COL[s], b = new Board($('canvas', box), function () { return [{ y: box.clientHeight / 2, w: [2, 2.4, 3, 2.4][s], c: c, o: 1, h: c, f: 15 - s }]; }), ly = null;
    boards.push(b);
    box.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var y = e.clientY - box.getBoundingClientRect().top, m = box.clientHeight / 2;
      if (ly !== null && (ly - m) * (y - m) < 0) { b.pluck(0, e.clientX, 11); if (sound) ping(OPEN[s], 0, .6); }
      ly = y;
    });
    box.addEventListener('pointerleave', function () { ly = null; });
    if (W.IntersectionObserver) new IntersectionObserver(function (es, io) { es.forEach(function (e) { if (e.isIntersecting) { io.disconnect(); b.pluck(0, b.w * .3, 14); } }); }, { threshold: 1 }).observe(box);
  });
  var rt; addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { boards.forEach(function (b) { b.fit(); }); }, 80); });
  addEventListener('load', function () { hero.fit(); [3, 2, 1, 0].forEach(function (s, i) { setTimeout(function () { hero.pluck(s, hero.w * .68, 6); }, 260 + i * 60); }); });

  /* ───── 复制、播视频 ───── */
  D.addEventListener('click', function (e) {
    var c = e.target.closest && e.target.closest('.cp');
    if (c) {
      var txt = c.dataset.copy, was = c.textContent, ok = function () { c.textContent = T.copied; setTimeout(function () { c.textContent = was; }, 1600); };
      if (navigator.clipboard) navigator.clipboard.writeText(txt).then(ok, old); else old();
    }
    function old() { var i = el('textarea'); i.value = txt; i.style.position = 'fixed'; D.body.appendChild(i); i.select(); try { D.execCommand('copy'); ok(); } catch (x) {} i.remove(); }
    var v = e.target.closest && e.target.closest('.watch');
    if (v) {
      var m = el('video'); m.src = v.dataset.video; m.controls = m.autoplay = m.playsInline = true; m.setAttribute('playsinline', '');
      m.addEventListener('error', function () { location.href = v.dataset.fallback; });
      v.parentNode.classList.add('go'); v.parentNode.appendChild(m); m.play().catch(function () {}); m.focus();
    }
  });

  /* ───── 找东西：作品、频道、文章，也是自己的导航 ───── */
  var box = $('#find'), input = $('.find-top input'), hits = $('.hits'), posts = null, sel = 0;
  var items = [], seen = {};
  $$('[data-find-item]').forEach(function (a) {
    var g = a.closest('.s0,.s1,.s2,.s3'), s = g ? +/s([0-3])/.exec(g.className)[1] : 0, name = (($('b,.h3', a) || a).firstChild.textContent || a.textContent).trim(), u = a.getAttribute('href') || '', line = ($('span:not(.pic):not(.h3)', a) || {}).textContent || '';
    if (!name || seen[name + u]) return; seen[name + u] = 1; items.push({ n: name, u: u, c: a.dataset.copy, s: s, l: line, k: T.groups[s].title });
  });
  function openFind() { if (box.open) return; if (box.showModal) box.showModal(); else box.setAttribute('open', ''); input.value = ''; list(); input.focus(); if (!posts) fetch(D.body.classList.contains('en') ? '/en/search.json' : '/search.json').then(function (r) { return r.json(); }).then(function (j) { posts = j; list(); }).catch(function () {}); }
  function closeFind() { if (box.close) box.close(); else box.removeAttribute('open'); }
  function unesc(s) { var x = el('textarea'); x.innerHTML = s || ''; return x.value; }
  function row(o, i) {
    var li = el('li', o.s != null ? 's' + o.s : ''), a = el(o.c ? 'button' : 'a', 'row' + (i === sel ? ' sel' : ''), o.n); li.setAttribute('role', 'option');
    if (o.c) { a.type = 'button'; a.classList.add('cp'); a.dataset.copy = o.c; a.style.cssText = 'border:0;margin:0;font-size:inherit'; } else { a.href = o.u; if (/^https?:/.test(o.u) && !o.mine) { a.target = '_blank'; a.rel = 'noopener'; } }
    if (o.k) a.appendChild(el('small', '', o.k)); li.appendChild(a);
    if (o.mine) { var x = el('button', 'del', T.mine_del); x.type = 'button'; x.onclick = function () { keep(own().filter(function (q) { return q.u !== o.u || q.n !== o.n; })); list(); }; li.appendChild(x); }
    return li;
  }
  function list() {
    var q = input.value.trim().toLowerCase().split(/\s+/).filter(Boolean), n = 0;
    function ok(s) { s = s.toLowerCase(); return q.every(function (w) { return s.indexOf(w) >= 0; }); }
    function put(title, arr) { if (!arr.length) return; if (title) hits.appendChild(el('h4', '', title)); arr.forEach(function (o) { hits.appendChild(row(o, n++)); }); }
    hits.textContent = '';
    put(T.mine, own().filter(function (o) { return ok(o.n + ' ' + o.u); }).map(function (o) { return { n: o.n, u: o.u, mine: 1 }; }));
    put('', items.filter(function (o) { return ok(o.n + ' ' + o.l + ' ' + o.k + ' ' + o.u); }).slice(0, q.length ? 12 : 99));
    if (q.length && posts) put(T.find_posts, posts.filter(function (p) { return ok(unesc(p.title) + ' ' + unesc(p.subtitle) + ' ' + p.tags); }).slice(0, 12).map(function (p) { return { n: unesc(p.title), u: p.url, k: (p.date || '').slice(0, 7) }; }));
    if (!n) hits.appendChild(el('li', 'none', T.find_none));
    sel = Math.min(sel, Math.max(0, n - 1));
  }
  $$('[data-find]').forEach(function (b) { b.addEventListener('click', openFind); });
  input.addEventListener('input', function () { sel = 0; list(); });
  box.addEventListener('click', function (e) { if (e.target === box) closeFind(); else if (e.target.closest('.hits a')) setTimeout(closeFind, 0); });
  box.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !e.isComposing) { e.preventDefault(); return closeFind(); }   // 搜索框里按 Esc 默认只清空，这里直接关
    if (e.target !== input) return; var r = $$('.row', hits);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!r.length) return; r[sel] && r[sel].classList.remove('sel'); sel = (sel + (e.key === 'ArrowDown' ? 1 : r.length - 1)) % r.length; r[sel].classList.add('sel'); r[sel].scrollIntoView({ block: 'nearest' }); }
    if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); if (r[sel]) r[sel].click(); }
  });
  D.addEventListener('keydown', function (e) {
    var typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);
    if ((e.key === '/' && !typing && !e.metaKey && !e.ctrlKey) || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) { e.preventDefault(); openFind(); }
  });
  var form = $('.own-form');
  $('.own-add').addEventListener('click', function () { form.hidden = !form.hidden; if (!form.hidden) form.n.focus(); });
  form.addEventListener('submit', function (e) { e.preventDefault(); var o = clean([{ n: form.n.value.trim(), u: form.u.value.trim() }]); if (!o.length) return; keep(own().concat(o)); form.reset(); form.hidden = true; input.value = ''; list(); input.focus(); });

  if (incoming && incoming.length) {
    var d = el('dialog', 'find ask'), ul = el('ul'); d.appendChild(el('b', '', T.mine_ask.replace('{n}', incoming.length)));
    incoming.forEach(function (o) { var li = el('li', '', o.n); li.appendChild(el('small', '', o.u.replace(/^https?:\/\//, '').slice(0, 48))); ul.appendChild(li); }); d.appendChild(ul);
    var yes = el('button', '', T.mine_yes), no = el('button', '', T.mine_no), shut = function () { if (d.close) d.close(); d.remove(); };
    yes.onclick = function () { var cur = own(); keep(cur.concat(incoming.filter(function (o) { return !cur.some(function (c) { return c.u === o.u; }); }))); shut(); }; no.onclick = shut;
    d.appendChild(yes); d.appendChild(no); D.body.appendChild(d); if (d.showModal) d.showModal(); else d.setAttribute('open', '');
  }
})();
