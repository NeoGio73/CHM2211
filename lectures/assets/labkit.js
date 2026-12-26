/* Shared tools for the live labs, the card sorter and the team review board. Every lab runs from ordinary buttons and
   sliders, so it works by mouse, touch or keyboard, and every picture has a text description that changes with it. */
(() => {
  const M = window.M, N = M.N, esc = M.esc, Labs = window.Labs = {};
  const $ = (s, r) => r.querySelector(s), $$ = (s, r) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion:reduce)');
  const C = window.SP.C;
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const press = (bs, on) => bs.forEach(b => b.setAttribute('aria-pressed', b === on));
  const out = '<p class="out" role="status"></p>';
  /* a numbered procedure: each step holds its own controls, and its number turns green when the step is done */
  const proc = items => '<ol class="proc" role="list">' + items.map((h, i) => '<li><span class="pn" aria-hidden="true">' + (i + 1) + '</span><div class="pb"><span class="sr">Step ' + (i + 1) + '<span class="pd"></span>. </span>' + h + '</div></li>').join('') + '</ol>';
  const ticks = root => { const li = $$('.proc > li', root); return (i, on = true) => { if (!li[i]) return; li[i].classList.toggle('done', on); $('.pd', li[i]).textContent = on ? ', done' : ''; }; };
  const T = (x, y, s, o = '') => '<text x="' + x + '" y="' + y + '" font-size="26" font-weight="600" fill="' + C.ink + '" ' + o + '>' + s + '</text>';
  function canvas(root, w, h) {
    const c = $('canvas', root), d = Math.min(2, window.devicePixelRatio || 1); c.width = w * d; c.height = h * d; c.style.aspectRatio = w + '/' + h;
    const x = c.getContext('2d'); x.scale(d, d); return x;
  }
  const loop = fn => { let id = 0, t0; const f = t => { id = requestAnimationFrame(f); fn(Math.min(.05, (t - (t0 || t)) / 1000)); t0 = t; }; return { on() { if (!id) { t0 = 0; id = requestAnimationFrame(f); } }, off() { cancelAnimationFrame(id); id = 0; }, get live() { return !!id; } }; };

  Labs.sets = { chain: {}, board: {} }; // other chapters add their own problems here


  /* ================= card sorter. Chapters add their own decks to Labs.decks ================= */
  const DECK = Labs.decks = {};
  Labs.sort = (root, o0) => {
    const R = DECK[o0.deck]; let r = 0, i = 0, list = [], right = 0, locked = false;
    root.className = 'lab'; root.style.gridTemplateRows = 'auto auto 1fr auto';
    root.innerHTML = '<div class="row" style="justify-content:space-between"><div class="row tabs">' + (R.length > 1 ? R.map((q, k) => '<button type="button" data-r="' + k + '">' + q.n + '</button>').join('') : '') + '</div><p class="prog" style="font-weight:700"></p></div><p class="card1" tabindex="-1"></p><div class="bins" role="group" aria-label="Where does it go?"></div><div class="row" style="flex-wrap:nowrap;align-items:stretch"><p class="out" role="status" style="flex:1"></p><button type="button" class="go" data-n style="flex:none">Next card</button></div>';
    const card = $('.card1', root), bins = $('.bins', root), o = $('.out', root), nx = $('[data-n]', root);
    function show(f) {
      const D = R[r]; locked = false; $('.prog', root).textContent = 'Card ' + (i + 1) + ' of ' + list.length; card.innerHTML = (list[i][3] ? '<span class="cardpic">' + window.SP.fig(list[i][3], { W: 430, H: 190, s: 84, z: 36, w: 5 }) + '</span>' : '') + '<span>' + N(list[i][0]) + '</span>'; o.textContent = ''; nx.disabled = true; nx.textContent = i === list.length - 1 ? 'Start again' : 'Next card';
      bins.innerHTML = D.bins.map(([b, s], k) => '<button type="button" data-k="' + k + '"><span>' + b + '</span><small>' + s + '</small></button>').join('');
      $$('button', bins).forEach(b => b.onclick = () => { if (locked) return; const k = +b.dataset.k, ok = k === list[i][1]; if (ok) { locked = true; press($$('button', bins), b); nx.disabled = false; o.innerHTML = '<b>Yes: ' + (D.proper ? D.bins[k][0] : D.bins[k][0].toLowerCase()) + '.</b> ' + N(list[i][2]); } else o.innerHTML = '<b>Not ' + (D.proper ? D.bins[k][0] : D.bins[k][0].toLowerCase()) + '.</b> Look again. What makes the others different?'; });
      if (f) card.focus({ preventScroll: true });
    }
    const start = k => { r = k; i = 0; list = shuffle(R[r].c); press($$('[data-r]', root), $('[data-r="' + k + '"]', root)); show(); };
    $$('[data-r]', root).forEach(b => b.onclick = () => start(+b.dataset.r)); nx.onclick = () => { if (i === list.length - 1) start(r); else { i++; show(1); } }; start(0); return {};
  };

  /* ================= team review board ================= */
  Labs.showdown = (root, o0 = {}) => {
    const Q = Labs.sets.board[o0.set];
    const key = o0.set + '.showdown'; let S = { used: {}, b: 0, g: 0 }; try { S = JSON.parse(sessionStorage.getItem(key)) || S; } catch { }
    root.className = 'lab'; root.style.gridTemplateRows = 'auto 1fr';
    root.innerHTML = '<div class="row" style="justify-content:space-between"><div class="score">Team Blue <output data-s="b"></output><button type="button" data-m="b" aria-label="−100 points for Team Blue">−100</button></div><button type="button" data-z>New game</button><div class="score">Team Silver <output data-s="g"></output><button type="button" data-m="g" aria-label="−100 points for Team Silver">−100</button></div></div><div class="area"></div>';
    const A = $('.area', root), save = () => { try { sessionStorage.setItem(key, JSON.stringify(S)); } catch { } ['b', 'g'].forEach(t => $('[data-s="' + t + '"]', root).textContent = S[t]); };
    function board(f) { save(); A.innerHTML = '<div class="board">' + Q.map(c => '<h3>' + c[0] + '</h3>').join('') + [0, 1, 2, 3].map(r => Q.map((c, k) => { const id = k + '-' + r, u = S.used[id]; return '<button type="button" data-id="' + id + '"' + (u ? ' disabled' : '') + ' aria-label="' + c[0] + ' for ' + (r + 1) * 100 + (u ? ', done' : '') + '">' + (u ? 'Done' : (r + 1) * 100) + '</button>'; }).join('')).join('') + '</div>'; $$('[data-id]', A).forEach(b => b.onclick = () => ask(b.dataset.id)); if (f) ($('[data-id="' + f + '"]:not(:disabled)', A) || $('[data-id]:not(:disabled)', A) || $('[data-z]', root)).focus({ preventScroll: true }); }
    function ask(id) {
      const [k, r] = id.split('-').map(Number), [q, a] = Q[k][1][r], p = (r + 1) * 100; A.innerHTML = '<div class="stack"><h3>' + Q[k][0] + ' for ' + p + '</h3><p class="card1" tabindex="-1">' + N(q) + '</p><p class="out" role="status" style="font-size:3.4rem"></p><div class="row"><button type="button" class="go" data-a>Show answer</button><button type="button" data-w="b">Blue gets ' + p + '</button><button type="button" data-w="g">Silver gets ' + p + '</button><button type="button" data-w="">No points</button></div></div>';
      $('.card1', A).focus({ preventScroll: true }); $('[data-a]', A).onclick = () => $('.out', A).innerHTML = '<b>Answer:</b> ' + N(a); $$('[data-w]', A).forEach(b => b.onclick = () => { if (b.dataset.w) S[b.dataset.w] += p; S.used[id] = 1; board(id); });
    }
    $$('[data-m]', root).forEach(b => b.onclick = () => { S[b.dataset.m] -= 100; save(); }); $('[data-z]', root).onclick = () => { S = { used: {}, b: 0, g: 0 }; board(); }; board(); return {};
  };
  /* drawing helpers for the later chapters: text with ^ and _ for raised and lowered characters, a picture beside its controls, and a labeled slider */
  const R = 'role="img"', mn = s => String(s).replace(/-/g, '−');
  const pw = M.pw;
  const tx = (x, y, s, z = 26, o = '') => '<text x="' + x + '" y="' + y + '" font-size="' + z + '" font-weight="600" fill="' + C.ink + '" ' + o + '>' + pw(s, z) + '</text>';
  const side = (root, svg, ctl, roomy) => { root.className = 'lab side' + (roomy ? ' roomy' : ''); root.innerHTML = '<div class="pic">' + svg + '</div><div class="ctl">' + ctl + out + '</div>'; };
  const SVG = (w, h) => '<svg viewBox="0 0 ' + w + ' ' + h + '" ' + R + '></svg>';
  const range = (id, label, lo, hi, st, v) => '<label for="' + id + '">' + label + ': <span id="' + id + 'v"></span></label><input id="' + id + '" type="range" min="' + lo + '" max="' + hi + '" step="' + st + '" value="' + v + '">';
  window.LabKit = { R, mn, pw, tx, side, SVG, range, M, N, $, $$, calm, C, shuffle, press, out, canvas, loop, proc, ticks };
})();
