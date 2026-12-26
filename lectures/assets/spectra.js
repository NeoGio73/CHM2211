/* Drawing tools for Chapters 12 and 13: line structures with circled formal charges, mass spectra drawn as sticks, and infrared
   spectra drawn from a list of bands. The same code runs in the page and in the build step. */
(function (g) {
  const node = typeof module !== 'undefined', M = node ? require('./math.js') : g.M, D = node ? require('./moldata.js') : g.MOLS;
  const C = { blue: '#002F87', navy: '#001A4D', dsc: '#0079C1', sky: '#7CC3EE', pale: '#BFE0F5', mist: '#E8F3FB', hi: '#D6ECFA', silver: '#A5A8A9', pen: '#B3261E', line: '#6F87A8', ink: '#13223D', green: '#1B6E3C' };
  const r1 = v => Math.round(v * 10) / 10, fat = 'font-weight="700"';
  const T = (x, y, s, z = 30, o = '') => '<text x="' + r1(x) + '" y="' + r1(y) + '" font-size="' + z + '" fill="' + C.ink + '" ' + o + '>' + M.pw(M.esc(s), z) + '</text>';

  /* ---------------- structures. o: s = pixels in one bond, z = label size, all = label every carbon (2: every carbon outside a ring),
     tags = {atom: [letter, color]},
     marks = [[from, to, letter, state]], hide = bonds to leave out, ion = 1 puts the whole thing in brackets as a cation radical ---------------- */
  const WID = { C: .64, H: .74, O: .78, N: .75, B: .65, Br: 1.06, Cl: .92, Si: .95 };
  function mol(key, o = {}) {
    const m = D[key], s = o.s || 78, z = o.z || 32, col = o.col || C.ink, w = o.w || 4.4, pts = m.a.map(a => [a[1] * s, a[2] * s]), nb = m.a.map((_, i) => m.b.filter(b => b[0] === i || b[1] === i).map(b => b[0] === i ? b[1] : b[0]));
    let out = '', box = [1e9, 1e9, -1e9, -1e9]; const grow = (x0, y0, x1, y1) => { box = [Math.min(box[0], x0), Math.min(box[1], y0), Math.max(box[2], x1), Math.max(box[3], y1)]; };
    const lab = m.a.map(([el, , , h, q, rad], i) => {
      if (el === 'C' && (!o.all || (o.all === 2 && m.r.some(r => r.includes(i)))) && nb[i].length && !q && !rad) return null; const [x, y] = pts[i], dx = nb[i].reduce((t, j) => t + pts[j][0] - x, 0), back = nb[i].length && h && dx > .3 * s;
      const we = WID[el] * z, wh = h ? (WID.H + (h > 1 ? .4 : 0)) * z : 0, x0 = back ? x - we / 2 - wh : x - we / 2, x1 = back ? x + we / 2 : x + we / 2 + wh;
      return { el, h, q, rad, x, y, x0, x1, y0: y - .42 * z, y1: y + (h > 1 ? .6 : .42) * z, t: back ? 'H' + (h > 1 ? '_' + h : '') + el : el + (h ? 'H' + (h > 1 ? '_' + h : '') : ''), back };
    });
    const clip = (i, j) => { // where the bond leaving atom i clears its label
      const L = lab[i], [x, y] = pts[i], [X, Y] = pts[j]; if (!L) return [x, y]; const p = 7, dx = X - x, dy = Y - y; let t = 1;
      const tx = dx > 0 ? (L.x1 + p - x) / dx : dx < 0 ? (L.x0 - p - x) / dx : 9, ty = dy > 0 ? (L.y1 + p - y) / dy : dy < 0 ? (L.y0 - p - y) / dy : 9; t = Math.min(tx, ty, .46); return [x + dx * t, y + dy * t];
    };
    const ln = (a, b, c = col, k = w, e = '') => '<path d="M' + r1(a[0]) + ' ' + r1(a[1]) + 'L' + r1(b[0]) + ' ' + r1(b[1]) + '" stroke="' + c + '" stroke-width="' + k + '" stroke-linecap="round" fill="none" ' + e + '/>';
    m.b.forEach(([i, j, n, dir]) => {
      if ((o.hide || []).some(([p, q]) => (p === i && q === j) || (p === j && q === i))) return; const a = clip(i, j), b = clip(j, i), L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], v = [-u[1], u[0]], off = (p, d, c = 0) => [p[0] + v[0] * d + u[0] * c, p[1] + v[1] * d + u[1] * c], G = .15 * s;
      const ring = m.r.find(r => r.includes(i) && r.includes(j));
      if (n === 1 && dir) { // a wedge comes toward you, a dash goes away. Both start at the narrow end
        const f = .115 * s, q = (t, d) => { const c = [a[0] + (b[0] - a[0]) * t + v[0] * d, a[1] + (b[1] - a[1]) * t + v[1] * d]; return r1(c[0]) + ' ' + r1(c[1]); };
        out += dir === 1 ? '<path d="M' + q(0, 0) + 'L' + q(1, f) + 'L' + q(1, -f) + 'Z" fill="' + col + '" stroke="' + col + '" stroke-width="1.5" stroke-linejoin="round"/>' : '<path d="' + [.12, .3, .48, .66, .84, 1].map(t => 'M' + q(t, f * t) + 'L' + q(t, -f * t)).join('') + '" stroke="' + col + '" stroke-width="' + w * .85 + '" fill="none"/>';
      } else if (n === 1) out += ln(a, b); else if (n === 3) out += ln(a, b) + ln(off(a, G * .8), off(b, G * .8)) + ln(off(a, -G * .8), off(b, -G * .8));
      else if (ring) { const c = ring.reduce((t, k) => [t[0] + pts[k][0] / ring.length, t[1] + pts[k][1] / ring.length], [0, 0]), sg = Math.sign((c[0] - a[0]) * v[0] + (c[1] - a[1]) * v[1]); out += ln(a, b) + ln(off(a, sg * G, .13 * s), off(b, sg * G, -.13 * s)); }
      else if (nb[i].length > 1 && nb[j].length > 1) { out += ln(a, b) + ln(off(a, G, .1 * s), off(b, G, -.1 * s)); }
      else out += ln(off(a, G / 2), off(b, G / 2)) + ln(off(a, -G / 2), off(b, -G / 2));
    });
    pts.forEach(p => grow(p[0], p[1], p[0], p[1]));
    lab.forEach((L, i) => {
      if (L) { out += '<text x="' + r1(L.back ? L.x1 : L.x0) + '" y="' + r1(L.y + .36 * z) + '" font-size="' + z + '" fill="' + col + '" ' + fat + (L.back ? ' text-anchor="end"' : '') + '>' + M.pw(L.t, z) + '</text>'; grow(L.x0, L.y0, L.x1, L.y1); }
      if (L && L.q) { const far = c => Math.min(9e9, ...nb[i].map(j => { const [X, Y] = pts[j], dx = X - L.x, dy = Y - L.y, q = Math.max(0, Math.min(1, ((c[0] - L.x) * dx + (c[1] - L.y) * dy) / (dx * dx + dy * dy))); return Math.hypot(c[0] - L.x - q * dx, c[1] - L.y - q * dy); })), spot = [[L.x1 + 9, L.y0 - 9], [L.x, L.y0 - 15], [L.x1 + 9, L.y1 + 9]], [cx, cy] = spot.find(c => far(c) > z * .33 + 6) || spot[0]; out += plus(cx, cy, z * .33, L.q < 0); grow(cx - 14, cy - 14, cx + 14, cy + 14); }
      if (L && L.rad) { const cx = L.back ? L.x1 + 12 : L.x0 - 12; out += '<circle cx="' + r1(cx) + '" cy="' + r1(L.y) + '" r="5.5" fill="' + C.pen + '"/>'; grow(cx - 6, L.y - 6, cx + 6, L.y + 6); }
    });
    const mid = [];
    (o.marks || []).forEach(([i, j, t, st, dn]) => { // dn: 1 puts the letter under the bond, 2 to its left
      const A = pts[i], B = pts[j], x = (A[0] + B[0]) / 2, y = (A[1] + B[1]) / 2, L = Math.hypot(B[0] - A[0], B[1] - A[1]), v = [-(B[1] - A[1]) / L, (B[0] - A[0]) / L], sg = v[1] > 0 ? -1 : 1, k = .56 * s, cut = [[x - v[0] * .34 * s, y - v[1] * .34 * s], [x + v[0] * .34 * s, y + v[1] * .34 * s]];
      out += ln(cut[0], cut[1], C.pen, st ? 7 : 5, st ? '' : 'stroke-dasharray="11 9"'); const up = Math.abs(B[0] - A[0]) < 8 || dn === 2, X = up ? x + (dn === 2 ? -.54 : .56) * s : x, Y = up ? y : y + (dn ? .52 : -.52) * s; mid.push([X, Y, t]);
      if (t) out += '<circle cx="' + r1(X) + '" cy="' + r1(Y) + '" r="21" fill="' + (st ? C.pen : '#fff') + '" stroke="' + C.pen + '" stroke-width="4"/><text x="' + r1(X) + '" y="' + r1(Y + 10) + '" font-size="28" font-weight="800" text-anchor="middle" fill="' + (st ? '#fff' : C.pen) + '">' + t + '</text>'; grow(X - 24, Y - 24, X + 24, Y + 24);
    });
    Object.entries(o.tags || {}).forEach(([i, [t, f]]) => { // a lettered disk on the open side of the atom
      const [x, y] = pts[i], L = lab[i]; const q = nb[i].map(j => Math.atan2(pts[j][1] - y, pts[j][0] - x)).sort((a, b) => a - b); let w = -1, th = 0; q.forEach((v, n) => { const d = n + 1 < q.length ? q[n + 1] - v : q[0] + 2 * Math.PI - v; if (d > w + .01) { w = d; th = v + d / 2; } }); const a = Math.cos(th), b = Math.sin(th); let k = L ? z * .4 + 27 : 30; if (L) { const w = a > 0 ? L.x1 - x : x - L.x0; k = Math.max(k, Math.min(Math.abs(a) < .2 ? 1e9 : (w + 24) / Math.abs(a), Math.abs(b) < .2 ? 1e9 : (.6 * z + 24) / Math.abs(b))); }
      const X = x + a * k, Y = y + b * k; out += '<circle cx="' + r1(X) + '" cy="' + r1(Y) + '" r="21" fill="' + f + '"/><text x="' + r1(X) + '" y="' + r1(Y + 9) + '" font-size="27" font-weight="800" text-anchor="middle" fill="#fff">' + t + '</text>'; grow(X - 22, Y - 22, X + 22, Y + 22);
    });
    if (o.ion) { const [x0, y0, x1, y1] = [box[0] - 22, box[1] - 16, box[2] + 22, box[3] + 16], b = (x, d) => '<path d="M' + (x + d) + ' ' + y0 + 'H' + x + 'V' + y1 + 'H' + (x + d) + '" fill="none" stroke="' + C.ink + '" stroke-width="4"/>'; out += b(x0, 14) + b(x1, -14) + plus(x1 + 22, y0 + 6, z * .33) + '<circle cx="' + (x1 + 44) + '" cy="' + (y0 + 6) + '" r="5.5" fill="' + C.pen + '"/>'; grow(x0 - 3, y0 - 10, x1 + 52, y1 + 3); }
    const P = o.pad ?? 8; return { svg: out, x: box[0] - P, y: box[1] - P, w: box[2] - box[0] + 2 * P, h: box[3] - box[1] + 2 * P, pts };
  }
  /* a formal charge, always circled */
  const plus = (x, y, r = 11, neg) => '<circle cx="' + r1(x) + '" cy="' + r1(y) + '" r="' + r1(r) + '" fill="#fff" stroke="' + C.pen + '" stroke-width="3"/><path d="M' + r1(x - r * .55) + ' ' + r1(y) + 'h' + r1(r * 1.1) + (neg ? '' : 'M' + r1(x) + ' ' + r1(y - r * .55) + 'v' + r1(r * 1.1)) + '" stroke="' + C.pen + '" stroke-width="3"/>';
  /* put a structure into a drawing, centered on x, y, shrunk to fit W by H when they are given */
  const at = (m, x, y, W = 1e9, H = 1e9) => { const k = Math.min(1, W / m.w, H / m.h); return '<g transform="translate(' + r1(x - k * (m.x + m.w / 2)) + ' ' + r1(y - k * (m.y + m.h / 2)) + ') scale(' + (Math.round(k * 1e3) / 1e3) + ')">' + m.svg + '</g>'; };
  const fig = (key, o = {}) => { const m = mol(key, o), W = o.W || m.w, H = o.H || m.h; return '<svg viewBox="0 0 ' + r1(W) + ' ' + r1(H) + '" role="img" aria-label="' + M.esc(o.say || 'Structure of ' + D[key].n) + '"' + (o.st ? ' style="' + o.st + '"' : '') + '>' + at(m, W / 2, H / 2, W, H) + '</svg>'; };

  /* ---------------- mass spectrum. p = [[m/z, height in percent]], o: W, H, lo, hi, lab {m/z: text}, on = highlighted m/z values, seen = only these have been recorded ---------------- */
  function ms(p, o = {}) {
    const W = o.W || 1000, H = o.H || 420, L = o.L ?? 96, B = H - 74, top = o.top ?? 66, lo = o.lo ?? 10, hi = o.hi ?? Math.max(...p.map(q => q[0])) + 12, X = v => L + (v - lo) / (hi - lo) * (W - L - 24), Y = h => B - h / 100 * (B - top), z = o.z || 28, st = (hi - lo) > 130 ? 20 : 10; let s = '';
    [0, 50, 100].forEach(h => s += '<path d="M' + L + ' ' + r1(Y(h)) + 'H' + (W - 24) + '" stroke="' + (h ? '#C9DAEC' : C.navy) + '" stroke-width="' + (h ? 2 : 4) + '"/>' + T(L - 12, Y(h) + 9, h + '%', z * .86, 'text-anchor="end"'));
    for (let v = Math.ceil(lo / st) * st; v <= hi; v += st) s += '<path d="M' + r1(X(v)) + ' ' + B + 'v9" stroke="' + C.navy + '" stroke-width="3"/>' + T(X(v), B + 36, v, z * .86, 'text-anchor="middle"');
    s += '<text x="' + r1((L + W) / 2) + '" y="' + (H - 6) + '" font-size="' + z + '" fill="' + C.ink + '" text-anchor="middle" ' + fat + '><tspan font-style="italic">m/z</tspan></text>';
    p.forEach(([v, h]) => { if (o.seen && !o.seen.has(v)) return; const on = o.on && o.on.includes(v); s += '<path d="M' + r1(X(v)) + ' ' + B + 'V' + r1(Y(h)) + '" stroke="' + (on ? C.pen : C.dsc) + '" stroke-width="' + (o.k || 10) + '"/>'; });
    p.forEach(([v, h]) => { if (o.seen && !o.seen.has(v)) return; const t = o.lab && o.lab[v]; if (t === undefined) return; const a = Array.isArray(t) ? t : [t], [q, ...u] = [String(v), ...a.filter(Boolean)], on = o.on && o.on.includes(v), dx = (o.dx && o.dx[v]) || 0; [q, ...u].reverse().forEach((w, i) => s += '<text x="' + r1(X(v) + dx) + '" y="' + r1(Y(h) - 11 - i * z * 1.08) + '" font-size="' + (w === q ? z * 1.05 : z * .92) + '" fill="' + (on ? C.pen : C.navy) + '" text-anchor="middle" font-weight="' + (w === q ? 800 : 600) + '">' + M.pw(M.esc(w), z) + '</text>'); });
    return s;
  }
  const saySpec = p => 'Peaks, as m over z and height: ' + p.map(([v, h]) => v + ', ' + h + ' percent').join('; ') + '.';

  /* ---------------- infrared spectrum. b = [[center, depth 0 to 1, half width]]; the axis changes scale at 2000, as on printed charts ---------------- */
  const irx = (v, L, R) => { const f = v >= 2000 ? (4000 - v) / 2000 * .46 : .46 + (2000 - v) / 1500 * .54; return L + f * (R - L); };
  const trans = (b, v) => 97 * b.reduce((t, [c, d, w]) => { const u = (v - c) / w; return t * (1 - d * (w > 60 ? Math.exp(-.5 * u * u) : 1 / (1 + u * u))); }, 1);
  function ir(b, o = {}) {
    const W = o.W || 1400, H = o.H || 420, L = o.L ?? 100, R = W - 20, top = o.top ?? 26, B = H - 76, X = v => irx(v, L, R), Y = t => B - t / 100 * (B - top), z = o.z || 26; let s = '';
    (o.zones || []).forEach(([a, c, f]) => s += '<rect x="' + r1(X(a)) + '" y="' + top + '" width="' + r1(X(c) - X(a)) + '" height="' + (B - top) + '" fill="' + f + '"/>');
    [0, 50, 100].forEach(h => s += '<path d="M' + L + ' ' + r1(Y(h)) + 'H' + R + '" stroke="' + (h ? '#C9DAEC' : C.navy) + '" stroke-width="' + (h ? 2 : 4) + '"/>' + T(L - 12, Y(h) + 9, h + '%', z * .88, 'text-anchor="end"'));
    [4000, 3500, 3000, 2500, 2000, 1500, 1000, 500].forEach(v => s += '<path d="M' + r1(X(v)) + ' ' + B + 'v9" stroke="' + C.navy + '" stroke-width="3"/>' + T(X(v), B + 34, v, z * .88, 'text-anchor="' + (v === 500 ? 'end' : 'middle') + '"'));
    if (!o.bare) s += T((L + R) / 2, H - 6, 'Wavenumber (cm^−1)', z, 'text-anchor="middle" ' + fat);
    let d = '', pen = false; const see = v => !o.see || o.see.some(([a, c]) => v <= a && v >= c); for (let v = 4000; v >= 500; v -= v > 2000 ? 6 : 3) { if (!see(v)) { pen = false; continue; } d += (pen ? 'L' : 'M') + r1(X(v)) + ' ' + r1(Y(trans(b, v))); pen = true; }
    s += '<path d="' + d + '" fill="none" stroke="' + (o.col || C.dsc) + '" stroke-width="' + (o.k || 5) + '" stroke-linejoin="round"/>';
    (o.lab || []).forEach(([v, t, dx = 0, up = 0]) => { const y = Math.min(B - 12, Y(trans(b, v)) + 34 + up); s += '<text x="' + r1(X(v) + dx) + '" y="' + r1(y) + '" font-size="' + z + '" fill="' + C.pen + '" text-anchor="middle" font-weight="700">' + M.pw(M.esc(t), z) + '</text>'; });
    return s;
  }
  /* bands placed at the textbook's Table 12.1 positions. Depths and widths are typical, not measured. */
  const CH = [[2960, .62, 22], [2928, .62, 20], [2868, .5, 20], [1462, .38, 13], [1378, .28, 9]];
  const IR = {
    hexane: [...CH, [726, .16, 8]], hexene: [...CH, [3080, .42, 11], [1650, .5, 8], [992, .5, 7], [910, .76, 7]], hexyne: [...CH, [3300, .86, 16], [2120, .32, 9], [632, .7, 26]],
    alcohol: [...CH, [3400, .8, 125], [1110, .62, 22], [950, .25, 14]], amine1: [...CH, [3390, .42, 24], [3305, .36, 24], [1610, .38, 34], [1080, .3, 22], [820, .42, 70]], amine2: [...CH, [3300, .34, 26], [1130, .5, 22], [740, .4, 65]],
    ketone: [...CH, [1715, .94, 13], [1365, .5, 9], [1172, .52, 13], [945, .18, 9]], aldehyde: [...CH, [2850, .35, 13], [2750, .42, 13], [1730, .94, 12], [1390, .3, 9], [1100, .25, 14]],
    acid: [...CH.map(([a, d, w]) => [a, d * .6, w]), [2880, .76, 230], [1710, .94, 17], [1415, .4, 18], [1285, .5, 24], [935, .32, 30]], ester: [...CH, [1735, .93, 12], [1240, .88, 17], [1050, .6, 15]],
    nitrile: [...CH, [2250, .58, 9], [1428, .35, 11]], alkyne: [...CH, [3300, .86, 16], [2120, .32, 9], [632, .7, 26]], bromide: [...CH, [1262, .42, 10], [560, .6, 14]], ether: [...CH, [1120, .88, 18]]
  };
  const api = { C, T, mol, at, fig, plus, ms, saySpec, ir, irx, trans, IR, D };
  if (node) module.exports = api; else g.SP = api;
})(typeof window !== 'undefined' ? window : globalThis);
