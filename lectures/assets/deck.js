/* Slide engine: presenting view, reading view, votes, timer, presenter notes. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement, body = document.body, slides = $$('.slide');
  const L = window.Live, M = window.M, POLLS = JSON.parse($('#polls').textContent);
  const say = t => { const r = $('#say'); r.textContent = ''; setTimeout(() => r.textContent = t, 60); };
  const ses = (k, v) => { try { if (v === undefined) return sessionStorage.getItem(k); v === null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v); } catch { } };
  let cur = 0, mode = '', input = 'key', labs = new Map(), polls = new Map();

  /* ---------- the progress line across the top: mass spectrometry slides are peaks, infrared slides are bands ---------- */
  const trace = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); trace.setAttribute('class', 'trace'); trace.setAttribute('aria-hidden', 'true'); trace.setAttribute('viewBox', '0 0 1728 40'); trace.setAttribute('preserveAspectRatio', 'none');
  { const n = slides.length, ir = slides.findIndex(s => s.dataset.down === '1'), x = i => 6 + i * (1716 / (n - 1)), m = ir < 0 ? 1728 : (x(ir - 1) + x(ir)) / 2, h = s => ({ live: 34, vote: 24, cover: 34 }[s.dataset.kind] || 14); trace.innerHTML = '<path class="axis" d="M0 38H' + m + (ir < 0 ? '' : 'V2H1728') + '" fill="none"/>' + slides.map((s, i) => '<path class="tk" d="M' + x(i).toFixed(1) + (ir >= 0 && i >= ir ? ' 2v' : ' 38v-') + h(s) + '"/>').join(''); }
  $('#main').prepend(trace); const ticks = $$('.tk', trace);

  /* ---------- labs ---------- */
  slides.forEach(s => { const el = $('[data-lab]', s); if (el && window.Labs[el.dataset.lab]) labs.set(s, window.Labs[el.dataset.lab](el, el.dataset) || {}); });
  const run = (s, on) => { const l = labs.get(s); if (l) (on ? l.show : l.hide)?.(); };
  const seen = new IntersectionObserver(es => { if (mode === 'read') es.forEach(e => run(e.target, e.isIntersecting)); });

  /* ---------- votes ---------- */
  class Poll {
    constructor(s) {
      this.s = s; this.id = s.dataset.poll; this.d = POLLS[this.id]; this.n = this.d.c.length;
      this.rows = $$('.choices li', s); this.join = $('.join', s); this.why = $('.why', s);
      this.round = 1; this.c = { 1: Array(this.n).fill(0), 2: Array(this.n).fill(0) }; this.phase = 'open'; this.how = ''; this.stop = null;
      this.rows.forEach((li, i) => {
        const h = document.createElement('span'); h.className = 'hand'; h.hidden = true;
        h.innerHTML = '<button type="button" aria-label="One fewer for choice ' + (i + 1) + '">−</button><button type="button" aria-label="One more for choice ' + (i + 1) + '">+</button>';
        const [a, b] = h.children; a.onclick = () => this.bump(i, -1); b.onclick = () => this.bump(i, 1);
        $('.ct', li).after(h);
      });
      this.join.addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (b) this[b.dataset.do](); });
      const rd = $('.only-read button', s); if (rd) rd.onclick = () => { this.phase = 'answer'; this.draw(); rd.hidden = true; this.why.tabIndex = -1; this.why.focus(); };
      this.draw();
    }
    bump(i, k) { const c = this.c[this.round]; c[i] = Math.max(0, c[i] + k); this.draw(); say('Choice ' + (i + 1) + ': ' + c[i]); }
    total(r = this.round) { return this.c[r].reduce((a, b) => a + b, 0); }
    pub() { return { id: this.id + '-' + this.round, q: this.d.q, c: this.d.c, open: this.phase === 'open', right: this.phase === 'answer' ? this.d.a : 0, why: this.phase === 'answer' ? this.d.why : '' }; }
    async send() {
      if (this.how !== 'live') return;
      try { await L.put(L.room + '/state', { key: L.key, pub: this.pub() }); this.err = ''; }
      catch (e) { this.err = e.message === 'denied' ? 'The database refused the presenter key. Open Voting setup to check it.' : 'No connection to the vote database. Count hands instead.'; }
      this.draw();
    }
    enter() { if (this.phase !== 'open') return; if (L.ready && this.how !== 'hands' && this.how !== 'practice') this.live(); else this.draw(); }
    leave() { this.stop && this.stop(); this.stop = null; clearInterval(this.sim); }
    live() { this.how = 'live'; this.send(); this.listen(); this.draw(); }
    listen() { this.leave(); const r = this.round; this.stop = L.watch(L.room + '/votes/' + this.id + '-' + r, v => { this.c[r] = L.tally(v, this.n); this.draw(); }); }
    hands() { this.leave(); this.how = 'hands'; this.draw(); $('.hand button', this.s)?.focus(); }
    practice() {
      this.leave(); this.how = 'practice'; this.phase = 'open'; const c = this.c[this.round] = Array(this.n).fill(0); let k = 0; const p = this.round === 2 ? .8 : .42; this.draw();
      this.sim = setInterval(() => { const r = this.d.a - 1; c[this.d.a && Math.random() < p ? r : Math.floor(Math.random() * this.n)]++; this.draw(); if (++k >= 24) clearInterval(this.sim); }, 110);
    }
    results() { if (this.phase !== 'open') return; clearInterval(this.sim); this.phase = 'results'; this.send(); this.draw(); say(this.words()); }
    again() { this.round = 2; this.c[2] = Array(this.n).fill(0); this.phase = 'open'; this.why.hidden = mode === 'present'; if (this.how === 'live') this.live(); else if (this.how === 'practice') this.practice(); else this.draw(); say('Second vote is open.'); }
    reset() { this.leave(); this.round = 1; this.c = { 1: Array(this.n).fill(0), 2: Array(this.n).fill(0) }; this.phase = 'open'; this.how = ''; this.err = ''; if (mode === 'present' && slides[cur] === this.s) this.enter(); this.draw(); }
    setup() { openSetup(); }
    words() { const c = this.c[this.round], t = this.total(); return t ? c.map((x, i) => 'Choice ' + (i + 1) + ': ' + x + (x === 1 ? ' answer, ' : ' answers, ') + Math.round(100 * x / t) + ' percent').join('. ') : 'No answers were counted.'; }
    advance() {
      if (this.phase === 'open' && this.total()) { this.results(); return true; }
      if (this.phase !== 'answer') { this.phase = 'answer'; this.leave(); this.send(); this.draw(); say((this.d.a ? 'Correct answer: choice ' + this.d.a + '. ' : '') + M.say(this.d.why)); return true; }
      return false;
    }
    back() { if (this.phase === 'answer') { this.phase = this.total() ? 'results' : 'open'; this.draw(); return true; } return false; }
    draw() {
      const show = this.phase !== 'open', tot = this.total(), ans = this.phase === 'answer';
      this.rows.forEach((li, i) => {
        const c = this.c[this.round][i];
        $('.ct', li).textContent = (show && tot) || this.how === 'hands' ? c + (tot && show ? ' (' + Math.round(100 * c / tot) + '%)' : '') : '';
        const hs = this.how === 'hands' && this.phase === 'open'; $('.hand', li).hidden = !hs; li.classList.toggle('hs', hs);
        const bars = []; const t1 = this.total(1);
        if (show && this.round === 2 && t1) bars.push(['r1', '1st vote', this.c[1][i] / t1, t1]);
        if (show && tot) bars.push(['r2', this.round === 2 ? '2nd vote' : 'Votes', c / tot, tot]);
        $('.bars', li).innerHTML = bars.map(([k, n, f]) => '<div class="vb ' + k + '"><span>' + n + '</span><i style="width:' + (100 * f).toFixed(1) + '%"></i></div>').join('');
        const right = ans && this.d.a === i + 1; li.classList.toggle('right', right); li.classList.toggle('res', !!bars.length);
        let ok = $('.ok', li); if (right && !ok) { ok = document.createElement('span'); ok.className = 'ok'; ok.textContent = 'Correct answer'; $('.tx', li).append(' ', ok); } if (!right && ok) ok.remove();
      });
      this.why.hidden = !ans;
      const j = this.join, b = (d, t, go) => '<button type="button" data-do="' + d + '"' + (go ? ' class="go"' : '') + '>' + t + '</button>';
      const act = document.activeElement, had = act && j.contains(act) ? act.dataset.do : '';
      let h = '';
      if (this.how === 'live' && this.phase === 'open') {
        const u = voteURL(); h += '<div class="qr">' + L.qr(u.full) + '</div><p>Scan, or go to <span class="url">' + M.esc(u.short) + '</span></p><p>Class code <b class="code">' + L.room + '</b></p>';
      } else if (this.phase === 'open' && this.how !== 'practice') h += '<h3>Hold up 1 to ' + this.n + ' fingers</h3><p>Think first. Then show your number at chest height, all together.</p>';
      if (this.how === 'practice') h += '<h3>Practice votes</h3><p>Made-up answers, for rehearsing.</p>';
      if (this.err) h += '<p><b>' + M.esc(this.err) + '</b></p>';
      if (this.how && this.phase === 'open') h += '<p><span class="n">' + tot + '</span> ' + (tot === 1 ? 'answer' : 'answers') + ' in</p>';
      if (this.phase !== 'open') h += tot ? '<p><span class="n">' + tot + '</span> ' + (tot === 1 ? 'answer' : 'answers') + (this.round === 2 ? ' in the second vote' : '') + '</p>' : '';
      if (this.phase === 'results' && this.round === 1) h += '<h3>Turn to a neighbor</h3><p>Find someone with a different answer. Convince each other, then vote again.</p>';
      h += '<div class="row">';
      if (this.phase === 'open') { if (tot) h += b('results', 'Show results', 1); if (this.how !== 'hands') h += b('hands', 'Count hands'); if (!this.how || this.how === 'hands') h += L.ready ? b('live', 'Use phones') : b('setup', 'Set up phones'); if (!tot && this.how !== 'live') h += b('practice', 'Practice votes'); }
      if (this.phase !== 'open') { if (this.round === 1 && tot && this.phase === 'results') h += b('again', 'Vote again', 1); h += b('reset', 'Start over'); }
      j.innerHTML = h + '</div>';
      if (had) (($('[data-do="' + had + '"]', j)) || $('button', j))?.focus();
    }
  }
  const voteURL = () => {
    const here = /^https?:/.test(location.protocol) && !/claude/.test(location.host) ? new URL('../../vote/', location.href).href : (window.LIVE.site || '') + 'vote/';
    return { full: here + '?c=' + L.room, short: here.replace(/^https?:\/\//, '').replace(/\/$/, '') };
  };
  slides.filter(s => s.dataset.poll).forEach(s => polls.set(s, new Poll(s)));

  /* ---------- moving between slides ---------- */
  const steps = s => $$('.step', s);
  const cutOf = st => st.dataset.cut && document.getElementById(st.dataset.cut);
  const setStep = (st, on) => { st.classList.toggle('on', on); cutOf(st)?.classList.toggle('wait', !on); };
  function go(i, o = {}) {
    i = Math.max(0, Math.min(slides.length - 1, i));
    const old = slides[cur]; if (mode === 'present' && i !== cur) { run(old, false); polls.get(old)?.leave(); }
    cur = i; const s = slides[i]; body.dataset.kind = s.dataset.kind || 'note';
    slides.forEach((x, k) => x.classList.toggle('on', k === i)); ticks.forEach((x, k) => { x.classList.toggle('past', k < i); x.classList.toggle('here', k === i); });
    if (mode === 'present') {
      steps(s).forEach(x => setStep(x, !!o.all)); run(s, true); polls.get(s)?.enter();
      if (!o.quiet) $('h1,h2', s).focus({ preventScroll: true });
    } else if (!o.quiet) { s.scrollIntoView(); $('h1,h2', s).focus({ preventScroll: true }); }
    $('#pos').textContent = (i + 1) + ' of ' + slides.length;
    document.title = (i ? $('h1,h2', s).textContent + ' | ' : '') + body.dataset.title;
    try { history.replaceState(null, '', '#' + s.id); } catch { }
    tell();
  }
  function next() {
    const s = slides[cur], st = steps(s).find(x => !x.classList.contains('on'));
    if (st) { setStep(st, true); const t = st.dataset.say || (st.matches('.ans') ? '' : (st.closest('tr') || st).innerText); if (t) say(t.slice(0, 600)); if (st.matches('.ans')) say((st.closest('.eq') ? $('.sr', st.closest('.eq')) : st).textContent); return tell(); }
    if (polls.get(s)?.advance()) return tell();
    if (cur < slides.length - 1) go(cur + 1);
  }
  function prev() {
    const s = slides[cur], on = steps(s).filter(x => x.classList.contains('on'));
    if (polls.get(s)?.back()) return; if (on.length) { setStep(on[on.length - 1], false); return tell(); }
    if (cur) go(cur - 1, { all: true });
  }
  function view(m, o = {}) {
    if (m === mode) return; const was = mode; mode = m;
    root.classList.toggle('present', m === 'present'); root.classList.toggle('read', m === 'read');
    slides.forEach(s => { run(s, false); polls.get(s)?.leave(); seen.unobserve(s); if (m === 'read') seen.observe(s); });
    if (m === 'read') $$('.eq.wait').forEach(e => e.classList.remove('wait')); else $$('.step[data-cut]').forEach(st => setStep(st, false));
    $('#view').textContent = m === 'present' ? 'Reading view' : 'Present';
    polls.forEach(p => p.draw()); dispatchEvent(new Event('resize')); go(cur, { quiet: !was && !o.focus });
  }
  /* Zooming in switches to the reading view, where text really does get larger and lines rewrap. */
  const fits = () => { let z = 1; try { if (window.top === window && window.outerWidth) z = window.outerWidth / window.innerWidth; } catch { } return matchMedia('(min-width:1000px) and (min-aspect-ratio:5/4)').matches && z < 1.45; };
  const auto = () => { const want = ses('view'); if (want !== 'read' && !fits()) view('read'); else view(want || 'present'); };
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (!matchMedia('print').matches) auto(); }, 200); });

  /* ---------- keys: arrows and Page Up/Page Down, as clickers send ---------- */
  addEventListener('pointerdown', () => input = 'pointer', true);
  addEventListener('keydown', e => {
    if (e.key === 'Tab') input = 'key';
    if (mode !== 'present' || $('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.target, typing = t.matches('input:not([type=range]):not([type=radio]),textarea,select'), range = t.matches('input[type=range],input[type=radio]');
    if (typing) return;
    const page = e.key === 'PageDown' || e.key === 'PageUp', arrow = e.key === 'ArrowRight' || e.key === 'ArrowLeft';
    if (page && range && input === 'key') return; if (arrow && range) return;
    if (e.key === 'PageDown' || e.key === 'ArrowRight') next(); else if (e.key === 'PageUp' || e.key === 'ArrowLeft') prev();
    else if (e.key === 'Home' && !range) go(0); else if (e.key === 'End' && !range) go(slides.length - 1); else return;
    e.preventDefault();
  });

  /* ---------- toolbar ---------- */
  $('#next').onclick = next; $('#prev').onclick = prev;
  $('#view').onclick = () => { const m = mode === 'present' ? 'read' : 'present'; ses('view', m === 'read' ? 'read' : null); view(m, { focus: 1 }); if (m === 'present' && !fits()) { ses('view', 'present'); } };
  $('#print').onclick = () => print();
  $('#full').onclick = () => { try { document.fullscreenElement ? document.exitFullscreen() : root.requestFullscreen().catch(() => say('Full screen is not available here.')); } catch { say('Full screen is not available here.'); } };
  const toc = $('#toc'); $('#menu').onclick = () => {
    $('.toc', toc).innerHTML = slides.map((s, i) => '<li><button type="button" data-i="' + i + '"' + (i === cur ? ' aria-current="true"' : '') + '>' + (i + 1) + '. ' + M.esc($('h1,h2', s).textContent) + ({ vote: ' (vote)', live: ' (live lab)' }[s.dataset.kind] || '') + '</button></li>').join(''); toc.showModal(); $('[aria-current]', toc)?.focus();
  };
  toc.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) { toc.close(); go(+b.dataset.i); } });
  $$('dialog [data-close]').forEach(b => b.onclick = () => b.closest('dialog').close());

  /* one-minute timer: it can be paused, extended or ignored */
  let left = 60, tick = 0; const tb = $('#timer'), tf = () => { tb.textContent = tick ? 'Pause ' + Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0') : left === 60 ? 'Timer 1:00' : 'Resume ' + Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0'); $('#more').hidden = !tick && left === 60; };
  tb.onclick = () => { if (tick) { clearInterval(tick); tick = 0; say('Timer paused.'); } else { say(left + ' seconds.'); tick = setInterval(() => { left--; if (left === 10) say('10 seconds left.'); if (left <= 0) { clearInterval(tick); tick = 0; left = 60; say('Time.'); } tf(); }, 1000); } tf(); };
  $('#more').onclick = () => { left += 30; tf(); say('30 seconds added.'); }; tf();

  /* ---------- voting setup ---------- */
  const set = $('#setup'), f = k => $('#' + k), st = t => f('setmsg').textContent = t;
  function openSetup() { f('sdb').value = L.db; f('skey').value = L.key; f('sroom').textContent = L.room; st(L.ready ? 'This browser is set up for phone votes.' : 'Phone votes are not set up in this browser yet.'); set.showModal(); }
  $('#votes').onclick = openSetup;
  f('sshow').onclick = () => { const k = f('skey'), on = k.type === 'password'; k.type = on ? 'text' : 'password'; f('sshow').textContent = on ? 'Hide key' : 'Show key'; };
  f('snew').onclick = () => { f('sroom').textContent = L.newRoom(); polls.forEach(p => p.reset()); st('New class code. Votes start from zero.'); };
  f('ssave').onclick = async () => {
    L.db = f('sdb').value; L.key = f('skey').value;
    if (!L.ready) return st('Enter both the database address and the presenter key.');
    st('Checking…'); try { await L.put(L.room + '/state', { key: L.key, pub: { id: 'hello', q: 'You are in. The first question will appear here.', c: [], open: false, right: 0, why: '' } }); st((window.LIVE || {}).db ? 'Connected. Phone votes are ready.' : 'Connected from this browser. Phones also need this address saved in config.js.'); polls.forEach(p => p.reset()); }
    catch (e) { st(e.message === 'denied' ? 'The database refused that presenter key. Check it against the key in your database rules.' : 'Could not reach that database address.'); }
  };
  /* private bookmark: …/ch1/#key=YOURKEY stores the key in this browser, then removes it from the address */
  const km = /^#key=(.+)$/.exec(location.hash); if (km) { L.key = decodeURIComponent(km[1]); history.replaceState(null, '', location.pathname); }

  /* ---------- presenter window ---------- */
  const ch = 'BroadcastChannel' in window ? new BroadcastChannel('lecture-' + body.dataset.deck) : null;
  function tell() { const s = slides[cur], n = slides[cur + 1]; ch?.postMessage({ pos: (cur + 1) + ' of ' + slides.length, title: $('h1,h2', s).textContent, notes: $('template.notes', s)?.innerHTML || '', next: n ? $('h1,h2', n).textContent : 'Last slide', steps: steps(s).filter(x => !x.classList.contains('on')).length }); }
  if (ch) ch.onmessage = e => { if (e.data === 'next') next(); else if (e.data === 'prev') prev(); else if (e.data === 'hello') tell(); };
  $('#notes').onclick = () => { const w = window.open('../presenter.html?d=' + body.dataset.deck, 'notes', 'width=760,height=820'); if (!w) say('The notes window was blocked. Allow pop-ups for this site.'); };

  /* ---------- start ---------- */
  if (new URLSearchParams(location.search).get('view') === 'read') ses('view', 'read');
  const at = slides.findIndex(s => s.id === location.hash.slice(1)); cur = at < 0 ? 0 : at; auto();
  window.Deck = { go, next, prev, view, slides, polls, get cur() { return cur; }, get mode() { return mode; } };
})();
