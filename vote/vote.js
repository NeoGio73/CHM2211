/* Student page: shows whatever question the instructor has open, and sends one number. */
(() => {
  const $ = s => document.querySelector(s), L = window.Live, M = window.M;
  const mem = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch { return null; } };
  let dev = mem('vote.id'); if (!/^[a-f0-9]{24}$/.test(dev || '')) { dev = [...crypto.getRandomValues(new Uint8Array(12))].map(b => b.toString(16).padStart(2, '0')).join(''); mem('vote.id', dev); }
  let room = '', pub = null, mine = {}, off = false;
  const rich = s => String(s).split(/(\{[^}]+\}|\*\*[^*]+\*\*)/).map(p => p[0] === '{' ? M.N(p.slice(1, -1)) : p.startsWith('**') ? '<b>' + M.esc(p.slice(2, -2)) + '</b>' : M.esc(p)).join('');
  function join(code) {
    code = code.trim().toUpperCase(); if (!/^[A-Z0-9]{5}$/.test(code)) { $('#err').textContent = 'Enter the five-character code from the screen.'; $('#code').focus(); return; }
    if (!L.db) { $('#err').textContent = 'Phone votes are not open yet. Use your fingers for now.'; return; }
    room = code; $('#join').hidden = true; $('#ask').hidden = false; draw(); L.watch(room + '/state/pub', (v, e) => { off = !!e; if (JSON.stringify(v) !== JSON.stringify(pub)) { const fresh = v && (!pub || v.id !== pub.id); pub = v; draw(fresh); } else if (off) note(); });
  }
  const note = () => {
    const m = pub && mine[pub.id]; $('#msg').textContent = !pub ? 'Waiting for your instructor…' : off ? 'Connection lost. Trying again…' : pub.right ? (m ? (m === pub.right ? 'You chose ' + m + '. That is correct.' : 'You chose ' + m + '. The correct answer is ' + pub.right + '.') : 'The correct answer is ' + pub.right + '.')
      : pub.open ? (m ? 'You chose ' + m + '. You can change it until voting closes.' : 'Choose one answer.') : (pub.c || []).length ? (m ? 'Voting is closed. You chose ' + m + '.' : 'Voting is closed.') : '';
  };
  function draw(fresh) {
    if (!pub) { $('#q').textContent = 'You are in'; $('#c').innerHTML = ''; return note(); }
    const keep = document.activeElement?.dataset?.n; $('#q').innerHTML = M.N(pub.q);
    $('#c').innerHTML = (pub.c || []).map((t, i) => { const n = i + 1, on = mine[pub.id] === n; return '<li><button type="button" data-n="' + n + '" aria-pressed="' + on + '"' + (pub.open ? '' : ' disabled') + '><span class="no">' + n + '</span><span>' + M.N(t) + (pub.right === n ? ' <span class="flag">Correct answer</span>' : '') + '</span></button></li>'; }).join('');
    document.querySelectorAll('#c button').forEach(b => b.onclick = () => send(+b.dataset.n));
    $('#why').hidden = !pub.why; $('#why').innerHTML = pub.why ? rich(pub.why) : ''; note();
    if (fresh) $('#q').focus({ preventScroll: true }); else if (keep && pub.open) $('[data-n="' + keep + '"]')?.focus();
  }
  async function send(n) {
    const id = pub.id, was = mine[id]; mine[id] = n; draw();
    try { await L.put(room + '/votes/' + id + '/' + dev, n); } catch { mine[id] = was; draw(); $('#msg').textContent = 'That did not go through. Tap your answer again.'; }
  }
  $('#join').addEventListener('submit', e => { e.preventDefault(); $('#err').textContent = ''; join($('#code').value); });
  const c = new URLSearchParams(location.search).get('c'); if (c) { $('#code').value = c; join(c); }
})();
