/* In-house live voting.
   Anonymous: each phone gets a random id and sends one number (1 to 4) for each question. No names, no accounts.
   Works with any Firebase Realtime Database through its plain web address (no Firebase code is loaded). */
(function (g) {
  const store = k => { try { return localStorage.getItem(k) || ''; } catch { return ''; } };
  const keep = (k, v) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch { } };
  /* the class code lasts as long as this tab: a refresh keeps it, and opening the slides again makes a new one, so
     that votes from a rehearsal or an earlier class are never counted */
  let code = ''; const tab = v => { try { if (v) sessionStorage.setItem('live.room', v); return sessionStorage.getItem('live.room') || code; } catch { return code; } };
  const cfg = g.LIVE || {};
  const L = {
    get db() { return (store('live.db') || cfg.db || '').trim().replace(/\/+$/, ''); },
    set db(v) { keep('live.db', v); },
    get key() { return store('live.key'); }, set key(v) { keep('live.key', v); },
    get room() { let r = tab(); if (!/^[A-Z0-9]{5}$/.test(r)) r = L.newRoom(); return r; },
    newRoom() { const a = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', b = crypto.getRandomValues(new Uint8Array(5)), r = [...b].map(x => a[x % a.length]).join(''); code = r; tab(r); return r; },
    get ready() { return !!(L.db && L.key); },
    url(p) { return L.db + '/rooms/' + p + '.json'; },
    async put(p, v) {
      const r = await fetch(L.url(p) + '?print=silent', { method: 'PUT', body: JSON.stringify(v) });
      if (!r.ok) throw Object.assign(new Error(r.status === 401 || r.status === 403 ? 'denied' : 'network'), { status: r.status });
    },
    /* keep a copy of one path up to date; falls back to asking every 2 seconds if streaming is blocked */
    watch(p, fn) {
      let val = null, es = null, t = 0, dead = false;
      const set = (path, d, merge) => {
        const ks = path.split('/').filter(Boolean);
        if (!ks.length) { val = merge ? { ...(val || {}), ...d } : d; return; }
        val = val && typeof val === 'object' ? val : {};
        let o = val; for (const k of ks.slice(0, -1)) o = o[k] = o[k] && typeof o[k] === 'object' ? o[k] : {};
        const k = ks[ks.length - 1];
        if (merge) o[k] = { ...(o[k] || {}), ...d }; else if (d === null) delete o[k]; else o[k] = d;
      };
      const ask = async () => { try { const r = await fetch(L.url(p), { cache: 'no-store' }); if (r.ok && !dead) { val = await r.json(); fn(val); } else if (!dead) fn(val, 'offline'); } catch { dead || fn(val, 'offline'); } };
      const poll = on => { if (on && !t && !dead) { ask(); t = setInterval(ask, 2000); } if (!on && t) { clearInterval(t); t = 0; } };
      try {
        es = new EventSource(L.url(p));
        const on = m => e => { if (dead) return; poll(false); try { const { path, data } = JSON.parse(e.data); set(path, data, m); fn(val); } catch { } };
        es.addEventListener('put', on(false)); es.addEventListener('patch', on(true));
        es.onerror = () => poll(true);
      } catch { poll(true); }
      return () => { dead = true; es && es.close(); clearInterval(t); };
    },
    /* count votes 1..n from {device: number} */
    tally(o, n) { const c = Array(n).fill(0); for (const v of Object.values(o || {})) if (Number.isInteger(v) && v >= 1 && v <= n) c[v - 1]++; return c; },
    qr(text) {
      const q = g.qrcode(0, 'M'); q.addData(text); q.make(); const n = q.getModuleCount(); let d = '';
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += 'M' + (x + 4) + ' ' + (y + 4) + 'h1v1h-1z';
      return '<svg viewBox="0 0 ' + (n + 8) + ' ' + (n + 8) + '" role="img" aria-label="QR code that opens the voting page. The same address is written below." shape-rendering="crispEdges"><path fill="#fff" d="M0 0h' + (n + 8) + 'v' + (n + 8) + 'H0z"/><path fill="#001A4D" d="' + d + '"/></svg>';
    }
  };
  g.Live = L;
})(window);
