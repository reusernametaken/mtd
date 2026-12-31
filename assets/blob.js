/* A small pink visitor for the map page, only for looks. Every visitor gets it.
   Fisher's is its favorite place. It shrinks to fit there, and goes there after it's caught. "Shoo" on its note keeps it there in that browser.
   /map/?blob=off removes it in one browser. /map/?blob=on sets it loose again.
   To hide it from everyone, set EVERYONE to false.
   Its picture is blob.png, one row per mood. No libraries, no tracking. */
(function () {
  'use strict';
  const EVERYONE = true;
  const LINE = 'Let\u2019s mesh a divide or two.\u00A0\u{1F3F3}\uFE0F\u200D\u{1F308}';
  const AWAY = [.3, 1.3], STAY = [1.5, 4];   // seconds out of sight, seconds in any one place

  const KEY = 'map-blob', ask = new URLSearchParams(location.search).get('blob');
  let kept = ask === null ? null : ask === 'off' ? 'off' : 'on';
  try { if (kept) localStorage.setItem(KEY, kept); else kept = localStorage.getItem(KEY); } catch (e) { /* storage blocked: the link still works, it just isn't remembered */ }
  if (!(EVERYONE ? kept !== 'off' : kept === 'on' || kept === 'home') || !window.PointerEvent || !Element.prototype.animate) return;

  // every frame: where the left pupil may sit, where the right one may (two characters a spot: column, row), then the tip of the straw
  const ROWS = {idle:[0,[["ajbjbkcjckcldjdkdlekel","jkjlkjkkklljlkllmjmknj",23,5],["ajbjbkcjckcldjdkdlekel","jkjlkjkkklljlkllmjmknj",23,5],["akbkblckclcmdkdldmelem","jljmkkklkmlklllmmkmlnk",23,6],["akbkblckclcmdkdldmelem","jljmkkklkmlklllmmkmlnk",23,6],["ajbjbkcjckcldjdkdlekel","jkjlkjkkklljlkllmjmknj",23,5],["aibibjcicjckdidjdkejek","jjjkkikjkkliljlkmimjni",23,4]]],blink:[1,[["","",23,5],["","",23,5],["","",23,6],["","",23,6],["","",23,5],["","",23,4]]],glide:[2,[["akbkblckclcmdkdldmelem","jljmkkklkmlklllmmkmlnk",22,6],["akbkblckclcmdkdldmelem","jljmkkklkmlklllmmkmlnk",22,6],["ajbjbkcjckcldjdkdlekel","jkjlkjkkklljlkllmjmknj",22,5],["akbkblckclcmdkdldmelem","jljmkkklkmlklllmmkmlnk",22,6]]],hop:[3,[["bmcmdm","kmlmmm",28,11],["bhbichcicjdhdidjeiej","jijjkhkikjlhliljmhmi",23,2],["ahbhbichcicjdhdidjeiej","jijjkhkikjlhliljmhminh",23,3],["bmcmdm","kmlmmm",28,11],["aibibjcicjckdidjdkejek","jjjkkikjkkliljlkmimjni",23,4]]],pour:[4,[["akbkblckcldkdlel","jlkkkllkllmkmlnk",23,7],["","",27,13],["","",24,19],["","",0,0],["","",0,0]]],startle:[5,[["ahbhbichcicjdhdidjeiej","jijjkhkikjlhliljmhminh",23,3],["bhbichcicjdhdidjeiej","jijjkhkikjlhliljmhmi",23,2]]],dash:[6,[["ckdkdlekelfkflgl","llmkmlnknlokolpk",20,8],["ckdkdlekelfkflgl","llmkmlnknlokolpk",20,8]]],splat:[7,[["","",27,15],["","",28,12],["bhbichcicjdhdidjeiej","jijjkhkikjlhliljmhmi",23,2],["akbkblckcldkdlel","jlkkkllkllmkmlnk",23,7],["ajbjbkcjckcldjdkdlekel","jkjlkjkkklljlkllmjmknj",23,5]]],tired:[8,[["blcldlel","jlklllml",27,10],["blcldlel","jlklllml",27,10],["blcldlel","jlklllml",27,9],["blcldlel","jlklllml",27,9]]],shiver:[9,[["","",23,5],["","",24,5]]],wave:[10,[["ajbjbkcjckcldjdkdlekel","jkjlkjkkklljlkllmjmknj",23,5],["ajbjbkcjckcldjdkdlekel","jkjlkjkkklljlkllmjmknj",23,5],["akbkblckclcmdkdldmelem","jljmkkklkmlklllmmkmlnk",23,6],["aibibjcicjckdidjdkejek","jjjkkikjkkliljlkmimjni",23,4]]]};
  Object.keys(ROWS).forEach(k => ROWS[k][1].forEach(f => [0, 1].forEach(e => {
    const P = (f[e].match(/../g) || []).map(q => [parseInt(q[0], 36), parseInt(q[1], 36)]), n = P.length || 1;
    f[e] = { at: P, x: P.reduce((a, q) => a + q[0], 0) / n, y: P.reduce((a, q) => a + q[1], 0) / n };
  })));
  const FW = 36, FH = 32, BASE = 29, MID = 17.5, TALL = 27;
  const dpr = window.devicePixelRatio || 1, S = Math.max(1, Math.round(1.8 * dpr)) / dpr;   // whole screen pixels, so it stays crisp
  const DOT = Math.round(S * dpr), TINY = Math.max(1, Math.round(DOT * .42)) / DOT, whole = z => Math.max(1, Math.round(z * DOT)) / DOT;   // it shrinks a screen pixel at a time
  const snap = v => Math.round(v * dpr) / dpr, rnd = (a, b) => a + Math.random() * (b - a), one = a => a[Math.random() * a.length | 0];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * clamp(k, 0, 1), ease = k => 1 - Math.pow(1 - clamp(k, 0, 1), 3);
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = q => document.querySelector(q), all = q => [].slice.call(document.querySelectorAll(q));
  const make = (tag, cls, into) => { const e = document.createElement(tag); e.className = cls; into.appendChild(e); return e; };

  const css = document.createElement('style');
  css.textContent =
    '.blob-layer{position:fixed;inset:0;overflow:hidden;pointer-events:none;z-index:40}' +
    '.blob{position:absolute;left:0;top:0;width:' + FW * S + 'px;height:' + BASE * S + 'px;overflow:hidden;visibility:hidden;transform-origin:' + MID * S + 'px ' + BASE * S + 'px}' +
    '.blob canvas,.blob-ring{display:block;image-rendering:crisp-edges;image-rendering:pixelated}' +
    '.blob canvas{width:' + FW * S + 'px;height:' + FH * S + 'px}' +
    '.blob-hit{position:absolute;left:' + 5 * S + 'px;right:' + 6 * S + 'px;top:' + 7 * S + 'px;height:' + (BASE - 7) * S + 'px;pointer-events:auto;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}' +
    '.blob-d,.blob-ring{position:absolute;left:0;top:0}' +
    '.blob-note{position:absolute;left:0;top:0;max-width:calc(100vw - 20px);padding:11px 13px 8px;background:#fff;color:#0C1413;border:2px solid #0C1413;box-shadow:0 3px 10px rgba(63,93,104,.35);pointer-events:auto;font-family:\'Courier New\',ui-monospace,Consolas,monospace}' +
    '.blob-note p{margin:0;font-size:13.5px;font-weight:700;line-height:1.4}' +
    '.blob-note button{display:block;margin:0 -8px -5px auto;padding:9px 8px 9px 22px;border:0;background:none;color:#3a5052;font:400 11px/1.2 inherit;font-family:inherit;text-decoration:underline;cursor:pointer}' +
    '.blob-tail{position:absolute;width:11px;height:11px;background:#fff;border:solid #0C1413;border-width:0 2px 2px 0;transform:rotate(45deg)}' +
    '.blob-tail.is-up{border-width:2px 0 0 2px}' +
    '@media print{.blob-layer{display:none}}';
  document.head.appendChild(css);

  const layer = document.createElement('div'); layer.className = 'blob-layer'; layer.setAttribute('aria-hidden', 'true');
  const me = make('div', 'blob', layer), inner = make('div', '', me), cv = make('canvas', '', inner), hit = make('div', 'blob-hit', inner), g = cv.getContext('2d');
  cv.width = FW; cv.height = FH;

  // ---- places to be: tops of boxes, tops of the header words, pins on the map, the bottom and sides of the window
  const SPOTS = [
    { id: 'map', w: 2.6, el: '.cmap-box', l: 84, map: 1 },
    { id: 'legend', w: 1.6, el: '.cmap-box', low: 1, l: 110, r: 142, bumpL: '.cmap-zoom', bumpR: '.cmap-full', map: 1 },
    { id: 'zoom', w: .8, el: '.cmap-zoom', map: 1 }, { id: 'full', w: 1, el: '.cmap-full', map: 1 },
    { id: 'title', w: .8, el: '.page-copy h1', text: 1 },
    { id: 'users', w: 1.4, el: '.side-nav--users' }, { id: 'devs', w: 1.4, el: '.side-nav--devs', l: 136 },
    { id: 'floor', w: 2.4, floor: 1 }, { id: 'left', w: 1.6, wall: 1 }, { id: 'right', w: 1.6, wall: -1 },
    { id: 'outL', w: 0, out: -1 }, { id: 'outR', w: 0, out: 1 }      // clean off the side of the page
  ];
  all('.margin-right > a').forEach((e, n) => SPOTS.push({ id: 'banner' + n, w: .7, el: e }));
  all('.side-nav .nav-list li').forEach((e, n) => SPOTS.push({ id: 'row' + n, w: .15, el: e, l: 136 }));
  // the header words, measured off poster.jpg: left, right and top, as shares of the poster's width
  [[.078, .94, .0478], [.1294, .375, .1309], [.4257, .5412, .1581], [.6, .8713, .1324]].forEach((q, n) => SPOTS.push({ id: 'head' + n, w: 1.5, at: q }));
  const ROUTE = ['kNET', 'Bross', 'Chauncey', 'Fisher'];
  ROUTE.forEach(n => SPOTS.push({ id: n, w: .7, pin: n, map: 1 }));
  SPOTS.push({ id: 'home', w: 2.2, pin: 'Fisher', home: 1, map: 1 });
  SPOTS.push({ id: 'deep', w: 0, pin: 'Fisher', deep: 1, map: 1 });
  const spot = id => SPOTS.find(p => p.id === id);

  const ids = {};
  function mark(name) {                          // where a pin is on the screen right now
    if (name === 'kNET') { const c = $('.cmap-box g[data-s] circle + circle'); return c ? c.getBoundingClientRect() : null; }
    if (!ids[name]) { const w = all('.cmap-box text[data-s]').find(e => e.textContent.indexOf(name) === 0); if (w) ids[name] = w.getAttribute('data-s'); }
    const r = ids[name] ? $('.cmap-box g[data-s="' + ids[name] + '"] rect') : null;
    return r ? r.getBoundingClientRect() : null;
  }
  function deep() {                              // has someone zoomed right in on Fraser?
    const sv = $('.cmap-box svg'), v = sv && sv.viewBox.baseVal; if (!v || !v.width || v.width > 265) return false;
    const b = mark('Fisher'), m = sv.getBoundingClientRect();
    return !!b && b.left > m.left + 16 && b.right < m.right - 16 && b.top > m.top + 20 && b.bottom < m.bottom - 6;
  }
  function laneOf(p) {                           // the line it can stand on there, or null if that's out of view
    const vw = document.documentElement.clientWidth, vh = window.innerHeight, dlg = $('dialog[open]'), pad = 10 * S;
    const flat = (l, r, y) => { if (r < l) l = r = (l + r) / 2; return { x: l, y: y, ux: 1, uy: 0, rot: 0, w: r - l }; };
    let el = null, L;
    if (p.out) return flat(p.out < 0 ? -24 * S : vw + 24 * S, p.out < 0 ? -24 * S : vw + 24 * S, outY);
    if (p.floor) L = flat(pad, vw - pad, vh);
    else if (p.wall) {
      const a = 26 * S, b = vh - 14 * S; if (b - a < 60) return null;
      L = p.wall > 0 ? { x: 0, y: a, ux: 0, uy: 1, rot: 90, w: b - a } : { x: vw, y: b, ux: 0, uy: -1, rot: -90, w: b - a };
    } else if (p.at) {
      el = $('.poster-frame'); if (!el) return null;
      const b = el.getBoundingClientRect(); L = flat(b.left + b.width * p.at[0] + 6 * S, b.left + b.width * p.at[1] - 6 * S, b.top + b.width * p.at[2]);
    } else if (p.pin) {
      const b = mark(p.pin); el = $('.cmap-box'); if (!b || !el || (p.deep && !deep())) return null;
      const m = el.getBoundingClientRect(), x = b.left + b.width / 2; L = flat(x, x, p.pin === 'Fisher' ? b.top + b.height / 2 + 7.5 * S * (p.home ? TINY : 1) : b.top + 2);   // right on the diamond at Fisher's, on top of the other pins
      if (x < m.left + 8 || x > m.right - 8 || L.y < m.top + 5 || L.y > m.bottom - 6) return null;
    } else {
      el = typeof p.el === 'string' ? $(p.el) : p.el; if (!el) return null;
      let b = el.getBoundingClientRect(); if (!b.width) return null;
      if (p.text) { const q = document.createRange(); q.selectNodeContents(el); b = q.getBoundingClientRect(); }
      L = flat(b.left + (p.l || pad), b.right - (p.r || pad), p.low ? b.bottom - 2 : p.text ? b.top + b.height * .2 : b.top);
      if (p.low && L.w < 24) return null;
    }
    if (dlg && el && !dlg.contains(el)) return null;
    if (!p.wall && (L.y < 23 * S || L.y > vh + 1 || L.x + L.w < 8 * S || L.x > vw - 8 * S)) return null;
    const copy = el && el.closest('.page-copy');
    if (copy) { const c = copy.getBoundingClientRect(); if (L.y < c.top + c.height * .26 || L.y > c.bottom - 2) return null; }
    return L;
  }

  // ---- state
  let mode = 'away', t = 0, clock = 0, prev = 0, raf = 0, timer = 0, row = 'idle', i = 0;
  let perch = null, lane = null, s = 0, s0 = 0, dir = 1, sink = 0, from = 0, hold = 1, age = 0, stay = 3, goal = 0, exit = '', outY = 0, ran = -9e9, tired = 0, bits = 0, rings = 0, turns = 0, peek = 0;
  let last = ['', '', ''], plan = [], jump = null, air = null, hang = null, busy = -9e9, note = null, look = [0, 0], lookFor = 0, lid = 2, first = true;
  let size = 1, homed = kept === 'home' ? 'keep' : '';   // 'rest': catching its breath at home. 'keep': shooed, so it stays there
  const HOME = spot('home');
  const mouse = { x: -9999, y: -9999, at: -9999, v: 0 };
  const go = (m, h) => { mode = m; t = 0; clock = 0; from = sink; s0 = s; hold = h || 0; bits = 0; };
  const loop = (r, fps) => { row = r; i = Math.floor(clock * fps) % ROWS[r][1].length; };
  const play = (r, fps, back) => { const n = ROWS[r][1].length, k = Math.floor(clock * fps); row = r; i = Math.min(n - 1, k); if (back) i = n - 1 - i; return k >= n; };
  function where() {                             // feet, and which way is up
    const p = hang || air; if (p) return { x: p.x, y: p.y, ux: 1, uy: 0, nx: 0, ny: -1, rot: 0 };
    return { x: lane.x + lane.ux * s, y: lane.y + lane.uy * s, ux: lane.ux, uy: lane.uy, nx: lane.uy, ny: -lane.ux, rot: lane.rot };
  }
  const body = () => { const p = where(), h = (9 * S - sink) * size; return { x: p.x + p.nx * h, y: p.y + p.ny * h }; };
  const gap = b => Math.hypot(mouse.x - b.x, mouse.y - b.y);
  // a slow hand can sneak up on it; a fast one can't
  const spooked = () => performance.now() - mouse.at < 180 && gap(body()) < Math.min(120, (mouse.v - 90) * .2);

  // ---- little effects
  function chip(x0, y0, vx, vy) {                // a bit of ice: flies, bounces once, melts
    const d = make('i', 'blob-d', layer), z = S * one([1, 1, 2]), K = [], G = 1150, T = rnd(.26, .44), U = .2, all_ = T + U + .8; let x = x0, y = y0;
    d.style.cssText = 'width:' + z + 'px;height:' + z + 'px;background:' + one(['#DAEEFC', '#96C2E6', '#F3569C']);
    const key = (px, py, at, o, more) => K.push({ transform: 'translate(' + px.toFixed(1) + 'px,' + py.toFixed(1) + 'px)' + (more || ''), offset: Math.min(1, at / all_), opacity: o });
    for (let k = 0; k <= 5; k++) { const u = k / 5 * T; x = x0 + vx * u; y = y0 + vy * u + G * u * u / 2; key(x, y, u, 1); }
    const up = -(vy + G * T) * .32, bx = x, by = y;
    for (let k = 1; k <= 4; k++) { const u = k / 4 * U; x = bx + vx * .5 * u; y = by + up * u + G * u * u / 2; key(x, y, T + u, 1); }
    key(x, y, T + U + .25, 1); key(x, y, all_, 0, ' scale(1.5,.4)');
    d.animate(K, { duration: all_ * 1000 }).onfinish = () => d.remove();
  }
  const scatter = (n, k) => { const b = body(); for (let q = 0; q < n; q++) chip(b.x + rnd(-7, 7) * S, b.y + rnd(-5, 5) * S, rnd(-140, 140) * k, rnd(-210, -60) * k); };
  function streak() {                            // the wet line it leaves behind when it slides
    const p = where(), d = make('i', 'blob-d', layer), w = one([3, 5]) * S, at = 'translate(' + snap(p.x - p.ux * dir * 10 * S) + 'px,' + snap(p.y - p.uy * dir * 10 * S - (perch.floor ? S : 0)) + 'px) rotate(' + p.rot + 'deg)';
    d.style.cssText = 'width:' + w + 'px;height:' + S + 'px;transform-origin:0 0;background:#FFA4D0';
    d.animate([{ transform: at, opacity: .8 }, { transform: at + ' scaleX(.3)', opacity: 0 }], { duration: 500, easing: 'ease-in' }).onfinish = () => d.remove();
  }
  function ring(x0, y0, whole) {                 // radio arcs off the straw, or a ring round a pin
    const n = 41, c = make('canvas', 'blob-ring', layer), q = c.getContext('2d'); let k = 0;
    c.width = c.height = n; c.style.width = c.style.height = n * S + 'px'; c.style.transform = 'translate(' + snap(x0 - n * S / 2) + 'px,' + snap(y0 - n * S / 2) + 'px)';
    const step = () => {
      q.clearRect(0, 0, n, n); q.fillStyle = '#EC8E43';
      [5, 9, 13].forEach((R, j) => {
        if (k < j || k > j + 2) return; q.globalAlpha = 1 - (k - j) * .25;
        for (let a = 0; a < 360; a += 3) { const z = a * Math.PI / 180; if (whole || Math.abs(Math.cos(z)) > .72) q.fillRect(Math.round(20 + R * Math.cos(z)), Math.round(20 + R * Math.sin(z)), whole ? 1 : 2, 1); }
      });
      if (++k > 5) c.remove(); else setTimeout(step, 85);
    };
    step();
  }
  function call() {
    const f = ROWS[row][1][i]; if (!f[2]) return;
    const p = where(), a = ((dir < 0 ? 34 - f[2] : f[2]) + .5 - MID) * S * size, h = ((BASE - f[3] - .5) * S - sink) * size; ring(p.x + p.ux * a + p.nx * h, p.y + p.uy * a + p.ny * h);
  }
  const nudge = (e, a, b) => { e = typeof e === 'string' ? $(e) : e; if (e) e.animate({ translate: ['0 0', a + 'px ' + b + 'px', '0 0'] }, { duration: 220, easing: 'ease-out' }); };

  // ---- the note
  function say() {
    if (note) return;
    note = make('div', 'blob-note', layer); layer.style.zIndex = 60;   // over the phone menu tabs while it's up
    note.innerHTML = '<i class="blob-tail"></i><p></p><button type="button" tabindex="-1">shoo</button>'; note.querySelector('p').textContent = LINE;
    note.querySelector('button').addEventListener('click', () => { try { localStorage.setItem(KEY, 'home'); } catch (e) { /* home for this visit only */ } drop(); retreat('keep'); });
    pin();
    if (!calm) { const at = note.style.transform; note.animate([{ transform: at + ' scale(.5)', opacity: 0 }, { transform: at + ' scale(1.06)', opacity: 1 }, { transform: at, opacity: 1 }], { duration: 170, easing: 'steps(4)' }); }
  }
  function pin() {                               // keep the note beside it, on screen
    const w = note.offsetWidth, h = note.offsetHeight, vw = document.documentElement.clientWidth, b = body(), tail = note.firstChild;
    const nx = clamp(b.x - w * .42, 8, vw - w - 8), up = b.y - 17 * S - h - 9, over = up > 6, ny = over ? up : Math.min(b.y + 15 * S, window.innerHeight - h - 8);
    note.style.transform = 'translate(' + snap(nx) + 'px,' + snap(ny) + 'px)';
    tail.className = 'blob-tail' + (over ? '' : ' is-up'); tail.style.left = clamp(b.x - nx - 7, 10, w - 26) + 'px'; tail.style.top = over ? h - 9 + 'px' : '-7px';
  }
  const drop = () => { if (note) note.remove(); note = null; layer.style.zIndex = ''; };
  function hush() {
    if (!note) return; drop(); tired = 0;
    if (mode !== 'gone') retreat('rest');
  }
  function retreat(how) {                        // off home, getting smaller all the way
    homed = how; plan = []; tired = 0; exit = '';
    if (calm) return still();
    const L = laneOf(HOME);
    if (hang) {
      const h = hang; hang = null; if (!L) return fall(h.x, h.y);
      const d = Math.hypot(L.x - h.x, L.y - h.y); if (Math.abs(L.x - h.x) > 4) dir = L.x > h.x ? 1 : -1;
      return fly(HOME, 0, { x0: h.x, y0: h.y, T: clamp(d / 560, .8, 1.1), H: clamp(18 + d * .2, 24, 130) });
    }
    if (!L || !leap(HOME)) go('pour', 1);
  }
  function caught() {
    if (calm) { note ? hush() : say(); return; }
    if (mode === 'caught' || mode === 'gone' || mode === 'away' || homed) return;
    if (note) return hush();                     // a second poke lets it go
    if (air) { hang = { x: air.x, y: air.y }; air = null; }                   // caught in midair, it freezes there
    plan = []; scatter(2, .8); go('caught');
  }

  // ---- getting about
  function options() {
    const b = lane || air ? body() : null, now = performance.now();
    return SPOTS.filter(p => p.w && last.indexOf(p.id) < 0 && !(p.map && now - busy < 5000)).map(p => [p, laneOf(p)]).filter(q => {
      if (!q[1]) return false; const L = q[1], mx = L.x + L.ux * L.w / 2, my = L.y + L.uy * L.w / 2;
      return Math.hypot(mouse.x - mx, mouse.y - my) > 90 && (!b || L.w > 200 || Math.hypot(b.x - mx, b.y - my) > 80);
    });
  }
  function pick(list) { let n = list.reduce((a, q) => a + q[0].w, 0) * Math.random(); return list.find(q => (n -= q[0].w) <= 0) || list[0]; }
  function leap(p, at) {                         // crouch, then jump to another place, or to another spot on this one
    const L = laneOf(p); if (!L) return false;
    jump = { to: p, s: at === undefined ? rnd(0, L.w) : clamp(at, 0, L.w) };
    const x1 = L.x + L.ux * jump.s, b = body(); if (Math.abs(x1 - b.x) > 4) dir = x1 > b.x ? 1 : -1;
    go('crouch'); return true;
  }
  function fly(to, at, o) {                      // o: where from, how long, how high, or a straight fall
    air = Object.assign({ to: to, s: at, t: 0, x: o.x0, y: o.y0, x1: o.x0, y1: o.y0, z0: size }, o); go('air');
  }
  function fall(x, y, r) {                       // down to the bottom of the window
    const f = spot('floor'), L = laneOf(f); if (!L) return leave(.3);
    fly(f, clamp(x - L.x, 0, L.w), { x0: x, y0: y, fall: true, T: clamp(Math.sqrt(Math.max(0, L.y - y) * 2 / 2300), .12, .8), row: r });
  }
  function soar(dt) {
    const a = air, L = laneOf(a.to); a.t += dt; const k = Math.min(1, a.t / a.T);
    if (L) { const q = clamp(a.s, 0, L.w); a.x1 = L.x + L.ux * q + L.uy * 9 * S; a.y1 = L.y + L.uy * q - L.ux * 9 * S + 9 * S; }
    a.x = mix(a.x0, a.x1, k); a.y = a.fall ? a.y0 + (a.y1 - a.y0) * k * k : mix(a.y0, a.y1, k) - a.H * 4 * k * (1 - k);
    if (a.row) loop(a.row, 12); else { row = 'hop'; i = k < .4 ? 1 : 2; }
    size = whole(mix(a.z0, a.to.home ? TINY : 1, k * 1.1));
    if (k < 1) return;
    air = null; if (!L || a.to.out) return leave();
    settle(a.to, L, a.s);
  }
  const linger = p => p.home ? homed === 'keep' ? Infinity : homed ? rnd(14, 20) : rnd(4, 7) : p.pin && !p.deep ? rnd(.6, 1.5) : rnd(STAY[0], STAY[1]);
  function settle(p, L, at) {                    // touch down
    const same = p === perch; perch = p; lane = L; s = clamp(at, 0, L.w); sink = 0; size = p.home ? TINY : 1;
    if (!same) { last = [last[1], last[2], p.id]; age = 0; stay = linger(p); turns = 0; }
    go('land'); if (!same && !p.pin) scatter(1, .5);
    if (p.pin && !same) { const b = mark(p.pin); if (b) ring(b.left + b.width / 2, b.top + b.height / 2, true); }
    if (p.el && !p.low && !p.text) nudge(p.el, 0, 2);
  }
  function move() {                              // done here: go somewhere else
    const r = Math.random();
    if (r < .16 && ROUTE.every(n => laneOf(spot(n))) && performance.now() - busy > 5000 && performance.now() - ran > 20000) { ran = performance.now(); plan = ROUTE.slice(perch.id === 'kNET' ? 2 : 1).concat('over'); return leap(spot(perch.id === 'kNET' ? 'Bross' : 'kNET')); }   // hop the route, pin to pin, then over the Divide
    if (perch.floor && r < .4) { goal = s < lane.w / 2 ? -30 * S : lane.w + 30 * S; exit = 'off'; dir = goal > s ? 1 : -1; return go('glide', .3 + Math.abs(goal - s) / 260); }   // out the side of the window
    if (r > .4 && r < .52 && !perch.floor && !perch.wall) { const b = body(); outY = clamp(b.y + rnd(-20, 90), 60, window.innerHeight - 8); if (leap(spot(b.x < document.documentElement.clientWidth / 2 ? 'outL' : 'outR'))) return; }   // hops clean off the side
    if (r < .9) { const q = options(); if (q.length && leap(pick(q)[0])) return; }
    go(perch.floor || perch.pin || perch.at || Math.random() < .5 ? 'pour' : 'duck');
  }
  function decide() {
    if (homed && !perch.home) return retreat(homed);
    if (perch.home) {
      if (age > stay) { homed = ''; return move(); }
      turns++; const n = homed === 'keep' ? 9 : 5;                              // mostly just happy to be there
      if (turns % n === 1) return go('wave', 1.3);
      if (turns % n === 3) return leap(perch, 0);
      return go('idle', rnd(.7, 1.8));
    }
    if (plan.length) {
      const n = plan.shift(); let p = spot(n);
      if (n === 'over') { const q = SPOTS.filter(e => /^banner|^right/.test(e.id)).map(e => [e, laneOf(e)]).filter(e => e[1]); p = q.length ? one(q)[0] : null; }
      if (p && leap(p)) return; plan = [];
    }
    if (perch.deep) { turns++; if (turns % 3 === 1) return go('wave', 1.5); if (turns % 3 === 2) return leap(perch, 0); return go('idle', rnd(.4, .8)); }
    if (age > stay) return Math.random() < .3 ? go('bored', .75) : move();
    const r = Math.random();
    if (r < .52 && lane.w > 30) {
      exit = '';
      if (!perch.floor && !perch.wall && !perch.low && !perch.pin && Math.random() < .16) { goal = Math.random() < .5 ? -7 * S : lane.w + 7 * S; exit = 'slip'; }   // slides right off the end
      else do goal = rnd(0, lane.w); while (Math.abs(goal - s) < Math.min(26, lane.w * .3));
      if (perch.low && Math.random() < .5) goal = Math.random() < .5 ? 0 : lane.w;
      dir = goal > s ? 1 : -1; return go('glide', .3 + Math.abs(goal - s) / 170);
    }
    if (r < .74 && lane.w > 24) return leap(perch, clamp(s + one([-1, 1]) * rnd(24, 80), 0, lane.w));
    if (r < .82) return go('shiver');
    dir = -dir;
    go('idle', rnd(.2, .7));
  }
  function bolt() {
    const b = body(), away = (b.x - mouse.x) * lane.ux + (b.y - mouse.y) * lane.uy < 0 ? -1 : 1, room = away < 0 ? s : lane.w - s; tired++; plan = [];
    if (Math.random() < .1 + .13 * tired) return go('tired', 1.5);          // too slow, or worn out
    if (room > 70 && Math.random() < .55) { dir = away; return go('dash'); }
    const q = options().filter(e => Math.hypot(e[1].x + e[1].ux * e[1].w / 2 - mouse.x, e[1].y + e[1].uy * e[1].w / 2 - mouse.y) > 220);
    if (q.length && leap(pick(q)[0])) return;
    go(perch.floor || perch.pin || perch.at ? 'pour' : 'duck', 1);
  }
  const DO = {
    scope() {                                    // the straw comes up like a periscope, then the eyes
      loop('idle', 8); sink = S * (t < .2 ? mix(TALL, 19, ease(t / .2)) : t < .7 ? 19 : mix(19, 4, ease((t - .7) / .2)));
      if (!peek && t > .45) { peek = 1; dir = -dir; }
      if (t > .15 && spooked()) return go('duck');
      if (t > hold) go(Math.random() < .2 ? 'duck' : 'climb');
    },
    climb() { loop('idle', 8); sink = mix(from, 0, ease(t / .16)); if (t > .16) { sink = 0; go('idle', rnd(.2, .6)); } },
    duck() { loop('startle', 14); sink = mix(from, TALL * S, Math.pow(t / .16, 2)); if (t > .16) leave(); },
    rise() { sink = 0; if (play('pour', 17, true)) go('land'); },
    land() { row = 'hop'; i = t < .08 ? 3 : 4; if (t > .18) go('idle', plan.length ? .16 : rnd(.15, .5)); },
    pour() { sink = 0; if (play('pour', hold ? 26 : 17)) leave(); },
    crouch() { row = 'hop'; i = 0; if (t < .1) return; const p = where(), a = jump, L = laneOf(a.to); if (!L) return go('idle', .2); const x0 = p.x + p.nx * 9 * S, y0 = p.y + p.ny * 9 * S + 9 * S, d = Math.hypot(L.x + L.ux * a.s - x0, L.y + L.uy * a.s - y0); fly(a.to, a.s, { x0: x0, y0: y0, T: clamp(d / 640, a.to.home && !perch.home ? .8 : .34, .95), H: clamp(18 + d * .2, 24, 130) }); },
    idle() { loop('idle', 9); if (!perch.deep && !perch.home && spooked()) return go('startle'); if (t > hold) decide(); },
    bored() { loop('idle', 7); const a = Math.PI * (1 - clamp(t / hold, 0, 1)); look = [Math.cos(a), -Math.sin(a)]; if (spooked()) return go('startle'); if (t > hold) move(); },
    glide() {
      const k = t / hold, was = s; loop('glide', 9); s = mix(s0, goal, 1 - Math.pow(1 - clamp(k, 0, 1), exit ? 1.2 : 2.2)); bits += Math.abs(s - was);
      if (bits > 70 && k < .7) { bits = 0; streak(); }
      if (exit !== 'off' && spooked()) { s = clamp(s, 0, lane.w); return go('startle'); }
      if (k < 1) return;
      if (exit === 'off') { exit = ''; return leave(rnd(.3, .9)); }
      if (exit === 'slip') { exit = ''; const p = where(); return fall(p.x, p.y, 'startle'); }
      const wall = s < 1 ? perch.bumpL : s > lane.w - 1 ? perch.bumpR : null;
      if (wall) { nudge(wall, dir * 4, 0); scatter(1, .6); dir = -dir; return go('land'); }
      go('idle', rnd(.15, .6));
    },
    shiver() { loop('shiver', 24); if (!bits && t > .2) { bits = 1; scatter(1, .7); } if (t > .5) go('idle', rnd(.2, .5)); },
    wave() { loop('wave', 7); if (t > hold) go('idle', .15); },
    startle() { play('startle', 16); if (t > .15) bolt(); },
    dash(dt) {
      loop('dash', 15); s += dir * 330 * dt; bits += dt; if (bits > .16) { bits = 0; streak(); }
      const end = s <= 0 || s >= lane.w; s = clamp(s, 0, lane.w);
      if (end) { nudge(dir < 0 ? perch.bumpL : perch.bumpR, dir * 4, 0); return gap(body()) < 150 ? move() : go('tired', 1.5); }
      if (t > .7) go('tired', 1.5);
    },
    tired() { loop('tired', 7); if (t > hold) { tired = 0; go('idle', rnd(.3, .8)); } },
    caught() { sink = mix(from, 0, t / .08); if (t > .25) say(); if (play('splat', 12)) { rings = 0; go('talk'); } },
    talk() { loop('idle', 8); if (!rings) { rings = 1; call(); } if (t > 9) hush(); }
  };

  function paint(dt, p) {
    const f = ROWS[row][1][i]; let r = row;
    lid -= dt; if (lid < -.12) lid = rnd(1.4, 4.5);
    if (lid < 0 && row === 'idle') r = 'blink';
    const b = body(), dx = mouse.x - b.x, dy = mouse.y - b.y, d = Math.hypot(dx, dy) || 1;
    if (mode === 'bored') { /* rolling its eyes */ }
    else if (air) look = [Math.sign(air.x1 - air.x0), air.y1 > air.y ? .7 : -.5];
    else if (performance.now() - mouse.at < 5000 && d < 620) look = [dx / d, dy / d];
    else if ((lookFor -= dt) < 0) { lookFor = rnd(.5, 1.6); look = Math.random() < .25 ? [0, 0] : [rnd(-1, 1), rnd(-.8, .8)]; }
    if (mode === 'dash') look = [-dir * p.ux, -dir * p.uy];
    const lx = (look[0] * p.ux + look[1] * p.uy) * dir, ly = -(look[0] * p.nx + look[1] * p.ny);
    g.setTransform(dir < 0 ? -1 : 1, 0, 0, 1, dir < 0 ? 35 : 0, 0); g.clearRect(-1, 0, FW + 2, FH);
    g.drawImage(sheet, i * FW, ROWS[r][0] * FH, FW, FH, 0, 0, FW, FH);
    if (r === 'blink') return;
    const pin = r === 'startle' || r === 'splat' && i === 2;
    g.fillStyle = '#220618';
    let near = 1e9, q = null;                    // both pupils on the same row, so his eyes always agree
    f[0].at.forEach(a => f[1].at.forEach(b => {
      if (a[1] !== b[1]) return;
      const d2 = Math.pow(a[0] - f[0].x - lx * 2.4, 2) + Math.pow(b[0] - f[1].x - lx * 2.4, 2) + 2 * Math.pow(a[1] - (f[0].y + f[1].y) / 2 - ly * 1.7, 2);
      if (d2 < near) { near = d2; q = [a, b]; }
    }));
    if (q) q.forEach(c => g.fillRect(c[0] + (pin && lx > 0 ? 1 : 0), c[1] + (pin && ly > 0 ? 1 : 0), pin ? 1 : 2, pin ? 1 : 2));
  }
  function place(dt) {
    const p = where();
    const ox = MID * S * (1 - size), oy = BASE * S * (1 - size);                 // keeps its edges on whole screen pixels at every size
    me.style.transform = 'translate(' + (snap(p.x - MID * S * size) - ox) + 'px,' + (snap(p.y - BASE * S * size) - oy) + 'px)' + (p.rot ? ' rotate(' + p.rot + 'deg)' : '') + (size < 1 ? ' scale(' + size + ')' : '');
    hit.style.pointerEvents = homed || perch.home ? 'none' : '';                 // at home it never gets between a finger and the pin
    inner.style.transform = 'translateY(' + snap(sink) + 'px)'; paint(dt, p); if (note) pin(); me.style.visibility = 'visible';
  }
  const stage = () => $('dialog[open]') || document.body;
  function leave(n) { me.style.visibility = 'hidden'; mode = 'away'; air = hang = null; plan = []; cancelAnimationFrame(raf); clearTimeout(timer); timer = setTimeout(enter, (n || rnd(AWAY[0], AWAY[1])) * 1000); }
  function enter() {
    if (document.hidden) return leave(3);
    if (layer.parentNode !== stage()) stage().appendChild(layer);
    lane = null; let q = homed ? [HOME, laneOf(HOME)] : deep() ? [spot('deep'), laneOf(spot('deep'))] : null;
    if (homed && !q[1]) { if (homed === 'keep') return leave(1); homed = ''; return leave(rnd(4, 8)); }     // home is out of view
   
    if (!q || !q[1]) { const o = options(); q = first && laneOf(SPOTS[0]) ? [SPOTS[0], laneOf(SPOTS[0])] : o.length ? pick(o) : null; }
    if (!q) return leave(1);
    first = false; perch = q[0]; lane = q[1]; last = [last[1], last[2], perch.id]; age = 0; stay = linger(perch); size = perch.home ? TINY : 1; s = rnd(0, lane.w); dir = one([1, -1]); sink = 0; peek = 0; turns = 0; exit = '';
    const r = Math.random();
    if (perch.deep || perch.home) go('rise');
    else if (perch.floor && r < .55) { const L = Math.random() < .5; s = L ? -26 * S : lane.w + 26 * S; dir = L ? 1 : -1; goal = L ? rnd(20, lane.w * .5) : lane.w - rnd(20, lane.w * .5); go('glide', .4 + Math.abs(goal - s) / 260); }   // slides in from the side
    else if (perch.wall || !perch.pin && !perch.at && r < .45) { sink = TALL * S; go('scope', rnd(1.1, 1.9)); }
    else if (r < .6) { const L = Math.random() < .5, vw = document.documentElement.clientWidth, x0 = L ? -24 * S : vw + 24 * S, d = Math.abs(lane.x + s - x0); dir = L ? 1 : -1; fly(perch, s, { x0: x0, y0: clamp(lane.y + rnd(-30, 60), 40, window.innerHeight), T: clamp(d / 640, .34, .95), H: clamp(18 + d * .2, 24, 130) }); }   // hops in from the side
    else if (r < .8 && lane.y > 150) fly(perch, s, { x0: lane.x + s + rnd(-50, 50), y0: -6, fall: true, T: clamp(Math.sqrt(lane.y * 2 / 2300), .25, .8) });                                                      // drops in from above
    else go('rise');
    prev = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
  }
  let watch = 0;
  function tick(now) {
    const dt = clamp((now - prev) / 1000, 0, .05); prev = now; t += dt; clock += dt; age += dt;
    if (layer.parentNode !== stage()) { drop(); return leave(.3); }          // the map went full screen, or came back
    if (!note && !homed && !(perch && (perch.deep || perch.home)) && (watch += dt) > .2) { watch = 0; if (deep()) return leave(.15); }
    if (air) soar(dt);
    else if (hang) DO[mode](dt);
    else {
      const L = laneOf(perch); if (!L) { drop(); return leave(.3); }         // scrolled out of view
      lane = L; if (!exit && mode !== 'glide') s = clamp(s, 0, L.w); DO[mode](dt);
    }
    if (mode === 'away' || mode === 'gone') return;
    place(dt); raf = requestAnimationFrame(tick);
  }

  let grabbed = -999;                            // a mouse catches on the press, because it may be gone by the release; a finger on the tap
  hit.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') return; e.preventDefault(); grabbed = performance.now(); caught(); });
  hit.addEventListener('click', () => { if (performance.now() - grabbed > 700) caught(); });
  window.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    const n = performance.now(), dt = n - mouse.at, d = Math.hypot(e.clientX - mouse.x, e.clientY - mouse.y);
    mouse.v = dt > 200 ? 60 : mouse.v * .75 + d / Math.max(dt, 4) * 250; mouse.x = e.clientX; mouse.y = e.clientY; mouse.at = n;
  }, { passive: true });
  const shift = e => {                           // someone is using the map: get out of the way
    if (!e.target.closest || !e.target.closest('.cmap-box svg')) return; busy = performance.now();
    if (!note && !air && perch && perch.map && !perch.deep && !perch.home && ['idle', 'glide', 'shiver', 'bored', 'tired'].indexOf(mode) >= 0) { plan = []; const o = options(); if (!o.length || !leap(pick(o)[0])) go('pour', 1); }
  };
  document.addEventListener('pointerdown', e => { if (note && !layer.contains(e.target)) hush(); shift(e); }, true);
  document.addEventListener('wheel', shift, { capture: true, passive: true });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') hush(); });
  window.addEventListener('scroll', () => layer.querySelectorAll('.blob-d,.blob-ring').forEach(d => d.remove()), true);

  function sit() {
    if (layer.parentNode !== stage()) stage().appendChild(layer);
    lane = laneOf(perch); if (!lane) { me.style.visibility = 'hidden'; drop(); return; } s = Math.max(0, lane.w - 10); size = perch.home ? TINY : 1; place(0);
  }
  function still() {
    clearTimeout(timer); perch = homed ? HOME : SPOTS[0]; sit();
    if (homed === 'rest') timer = setTimeout(() => { homed = ''; still(); }, 16000);
  }

  const sheet = new Image();
  sheet.onload = () => {
    if (!calm) return leave(.9);
    // reduced motion: it just sits on the map frame, or at home, and never moves in between
    mode = 'still'; still();
    window.addEventListener('scroll', sit, true); window.addEventListener('resize', sit); setInterval(() => { if (perch.home) sit(); }, 200);
  };
  sheet.src = '/assets/blob.png?v=20261231g';
})();
