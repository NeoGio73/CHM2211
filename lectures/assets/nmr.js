/* NMR for Chapter 13. Proton spectra are simulated from shifts and coupling constants with the full spin Hamiltonian, so
   leaning and overlap at low field come out by themselves. Carbon spectra are drawn as single lines, the way a
   broadband-decoupled spectrum looks. The same code runs in the page and in the build step. */
(function (g) {
  const node = typeof module !== 'undefined', M = node ? require('./math.js') : g.M, SP = node ? require('./spectra.js') : g.SP, { C, T } = SP, r1 = v => Math.round(v * 10) / 10, fat = 'font-weight="700"', mid = 'text-anchor="middle"';
  /* d: shift. n: hydrogens in the group. m: how many identical copies of this set are in the molecule. w: line width in Hz where it is not sharp.
     j: [[group, group, J in Hz]] */
  const H1 = {
    meoac: { g: [{ d: 2.06, n: 3 }, { d: 3.67, n: 3 }] }, etbr: { g: [{ d: 1.68, n: 3 }, { d: 3.42, n: 2 }], j: [[0, 1, 7]] }, iprbr: { g: [{ d: 1.71, n: 6 }, { d: 4.28, n: 1 }], j: [[0, 1, 6.6]] },
    propbr: { g: [{ d: 1.03, n: 3 }, { d: 1.88, n: 2 }, { d: 3.39, n: 2 }], j: [[0, 1, 7.4], [1, 2, 6.7]] }, butanone: { g: [{ d: 1.06, n: 3 }, { d: 2.45, n: 2 }, { d: 2.14, n: 3 }], j: [[0, 1, 7.3]] },
    etoac: { g: [{ d: 1.26, n: 3 }, { d: 4.12, n: 2 }, { d: 2.05, n: 3 }], j: [[0, 1, 7.1]] }, mep: { g: [{ d: 1.14, n: 3 }, { d: 2.32, n: 2 }, { d: 3.67, n: 3 }], j: [[0, 1, 7.5]] },
    mpiv: { g: [{ d: 1.2, n: 9 }, { d: 3.67, n: 3 }] }, pxyl: { g: [{ d: 2.3, n: 6 }, { d: 7.05, n: 4 }] }, tbme: { g: [{ d: 1.19, n: 9 }, { d: 3.21, n: 3 }] }, dme: { g: [{ d: 3.39, n: 6 }, { d: 3.55, n: 4 }] },
    ether: { g: [{ d: 1.21, n: 3, m: 2 }, { d: 3.48, n: 2, m: 2 }], j: [[0, 1, 7]] }, tol: { g: [{ d: 2.34, n: 3 }, { d: 7.2, n: 5, w: 9 }] },
    cinn: { g: [{ d: 9.69, n: 1 }, { d: 6.73, n: 1 }, { d: 7.49, n: 1 }, { d: 7.57, n: 2, w: 5 }, { d: 7.43, n: 3, w: 5 }], j: [[0, 1, 6], [1, 2, 12]] },
    cyme: { g: [{ d: 3.4, n: 2 }, { d: 1.47, n: 1, w: 22 }, { d: 1.72, n: 6, w: 24 }, { d: 1.2, n: 3, w: 26 }, { d: .93, n: 2, w: 24 }], hump: 1 }, mcol: { g: [{ d: 1.2, n: 3 }, { d: 1.55, n: 8, w: 26 }, { d: 1.35, n: 3, w: 26 }], hump: 1 },
    tamol: { g: [{ d: .92, n: 3 }, { d: 1.2, n: 6 }, { d: 1.5, n: 2 }, { d: 1.64, n: 1, w: 3 }], j: [[0, 2, 7]] },
    mxyl: { g: [{ d: 2.31, n: 6 }, { d: 7.12, n: 1 }, { d: 6.96, n: 2 }, { d: 6.98, n: 1 }], j: [[1, 2, 7.6]] },
    buoh2: { g: [{ d: .92, n: 3 }, { d: 1.47, n: 2 }, { d: 3.71, n: 1 }, { d: 1.18, n: 3 }, { d: 1.8, n: 1, w: 9 }], j: [[0, 1, 7.4], [1, 2, 6.2], [2, 3, 6.2]] },
    etolu: { g: [{ d: 1.38, n: 3 }, { d: 4.36, n: 2 }, { d: 2.4, n: 3 }, { d: 7.23, n: 1, m: 2 }, { d: 7.94, n: 1, m: 2 }], j: [[0, 1, 7.1], [3, 4, 8.2]] }
  };
  /* carbon: [shift, attached hydrogens, relative height] */
  const C13 = {
    meoac: [[20.6, 3, .8], [51.5, 3, .85], [171.3, 0, .35]], butanone: [[9, 3, .8], [32, 3, .75], [38, 2, .9], [208, 0, .35]], pba: [[26, 3, .5], [129, 1, .95], [131, 0, .3], [134, 1, 1], [137, 0, .35], [195, 0, .3]],
    pen1: [[14, 3, .8], [22.5, 2, .95], [28, 2, 1], [32.4, 2, .97], [62.8, 2, .92]], ibuoh: [[19, 3, 1], [31.7, 1, .6], [69.5, 2, .62]], banana: [[21, 3, .5], [22.5, 3, 1], [25.1, 1, .6], [37.3, 2, .65], [63.1, 2, .62], [171.2, 0, .3]],
    hepol: [[17.7, 3, .6], [23.5, 3, .65], [24.5, 2, .8], [25.7, 3, .62], [39.2, 2, .85], [68.1, 1, .8], [124.4, 1, .75], [131.8, 0, .3]], mche: [[22, 2, .9], [23, 2, .95], [24, 3, .6], [26, 2, .92], [30, 2, .9], [122, 1, .8], [135, 0, .3]],
    mep: [[9.2, 3, .8], [27.6, 2, .9], [51.5, 3, .7], [174.9, 0, .3]], mxyl: [[21.3, 3, .85], [126.1, 1, 1], [128.2, 1, .55], [130, 1, .5], [137.7, 0, .4]], buoh2: [[10, 3, .8], [22.7, 3, .78], [32, 2, .9], [69.2, 1, .85]],
    oxyl: [[19.7, 3, .8], [125.8, 1, .95], [129.6, 1, 1], [136.4, 0, .4]], pxyl: [[20.9, 3, .75], [129, 1, 1], [134.7, 0, .35]], etbz: [[15.6, 3, .6], [28.9, 2, .7], [125.6, 1, .6], [127.8, 1, .98], [128.3, 1, 1], [144.2, 0, .3]],
    acryl: [[14.1, 3, .8], [60.5, 2, .85], [128.5, 1, .8], [130.3, 2, .85], [166, 0, .35]], mecy: [[26.4, 2, .7], [28.4, 2, 1], [35.7, 2, 1], [107, 2, .65], [150, 0, .3]],
    etolu: [[14.3, 3, .6], [21.6, 3, .55], [60.7, 2, .65], [127.8, 0, .25], [129, 1, 1], [129.5, 1, .98], [143.3, 0, .28], [166.7, 0, .25]]
  };

  /* ---------------- spin simulation. n equivalent hydrogens act as single particles of spin n/2, n/2 − 1 … , each with a weight ---------------- */
  const binom = (n, k) => { let r = 1; for (let i = 0; i < k; i++) r = r * (n - i) / (i + 1); return k < 0 ? 0 : r; };
  function eig(A) { // Jacobi rotations for a small symmetric matrix
    const n = A.length, V = A.map((_, i) => A.map((_, j) => +(i === j))); A = A.map(r => [...r]);
    for (let s = 0; s < 40; s++) { let off = 0; for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) off += A[i][j] ** 2; if (off < 1e-14) break;
      for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) { if (Math.abs(A[p][q]) < 1e-12) continue; const h = (A[q][q] - A[p][p]) / (2 * A[p][q]), t = (h < 0 ? -1 : 1) / (Math.abs(h) + Math.sqrt(h * h + 1)), c = 1 / Math.sqrt(t * t + 1), z = t * c;
        for (let k = 0; k < n; k++) { const a = A[k][p], b = A[k][q]; A[k][p] = c * a - z * b; A[k][q] = z * a + c * b; } for (let k = 0; k < n; k++) { const a = A[p][k], b = A[q][k]; A[p][k] = c * a - z * b; A[q][k] = z * a + c * b; } for (let k = 0; k < n; k++) { const a = V[k][p], b = V[k][q]; V[k][p] = c * a - z * b; V[k][q] = z * a + c * b; } } }
    return [A.map((r, i) => r[i]), V];
  }
  function spin(G, J) { // G: [[frequency in Hz, n]], J: matrix in Hz. Returns [[frequency, intensity]], intensities adding up to the number of hydrogens
    const parts = G.map(([, n]) => { const o = []; for (let k = 0; k <= n / 2; k++) o.push([n / 2 - k, binom(n, k) - binom(n, k - 1)]); return o; }), L = []; let combos = [[]]; parts.forEach(p => combos = combos.flatMap(c => p.map(q => [...c, q])));
    combos.forEach(c => {
      const S = c.map(q => q[0]), w = c.reduce((t, q) => t * q[1], 1); let B = [[]]; S.forEach(s => { const m = []; for (let v = s; v >= -s - 1e-9; v--) m.push(v); B = B.flatMap(b => m.map(v => [...b, v])); });
      const by = new Map(); B.forEach(b => { const k = b.reduce((x, y) => x + y, 0); by.has(k) ? by.get(k).push(b) : by.set(k, [b]); }); const E = new Map(), up = (s, m) => Math.sqrt(Math.max(0, s * (s + 1) - m * (m + 1)));
      by.forEach((bs, k) => { const ix = new Map(bs.map((b, i) => [b.join(), i])), A = bs.map(() => bs.map(() => 0)); bs.forEach((b, i) => { let d = 0; b.forEach((m, a) => { d += G[a][0] * m; for (let q = a + 1; q < b.length; q++) if (J[a][q]) d += J[a][q] * m * b[q]; }); A[i][i] = d; b.forEach((m, a) => b.forEach((v, q) => { if (a === q || !J[a][q]) return; const f = up(S[a], m) * up(S[q], v - 1); if (!f) return; const c2 = [...b]; c2[a]++; c2[q]--; const j = ix.get(c2.join()); if (j !== undefined) A[j][i] += .5 * J[a][q] * f; })); }); E.set(k, [...eig(A), ix, bs]); });
      by.forEach((_, k) => { const lo = E.get(k), hi = E.get(k + 1); if (!hi) return; const [e0, V0, , b0] = lo, [e1, V1, ix1, b1] = hi, P = b1.map(() => b0.map(() => 0)); b0.forEach((b, i) => b.forEach((m, a) => { const f = up(S[a], m); if (!f) return; const c2 = [...b]; c2[a]++; P[ix1.get(c2.join())][i] += f; }));
        for (let f = 0; f < e1.length; f++) for (let i = 0; i < e0.length; i++) { let t = 0; for (let x = 0; x < b1.length; x++) { if (!V1[x][f]) continue; let q = 0; for (let y = 0; y < b0.length; y++) q += P[x][y] * V0[y][i]; t += V1[x][f] * q; } if (t * t > 1e-5) L.push([e1[f] - e0[i], t * t * w]); } });
    });
    const tot = L.reduce((t, l) => t + l[1], 0), H = G.reduce((t, q) => t + q[1], 0), m = new Map(); L.forEach(([f, a]) => { const k = Math.round(f * 50) / 50; m.set(k, (m.get(k) || 0) + a * H / tot); }); return [...m].filter(l => l[1] > 1e-4).sort((a, b) => a[0] - b[0]);
  }
  const memo = {};
  /* all lines of a compound at a given proton frequency: [[Hz from TMS, area, width in Hz]] */
  function lines(key, mhz, wid = 1.1) {
    const id = key + mhz + '|' + wid; if (memo[id]) return memo[id]; const m = typeof key === 'string' ? H1[key] : key, n = m.g.length, seen = new Set(), out = [], adj = i => (m.j || []).flatMap(([a, b]) => a === i ? [b] : b === i ? [a] : []);
    for (let i = 0; i < n; i++) { if (seen.has(i)) continue; const set = [i]; seen.add(i); for (const q of set) adj(q).forEach(k => { if (!seen.has(k)) { seen.add(k); set.push(k); } }); const J = set.map(() => set.map(() => 0)); (m.j || []).forEach(([a, b, v]) => { const x = set.indexOf(a), y = set.indexOf(b); if (x >= 0 && y >= 0) J[x][y] = J[y][x] = v; });
      spin(set.map(k => [m.g[k].d * mhz, m.g[k].n]), J).forEach(([f, a]) => out.push([f, a * (m.g[i].m || 1), m.g[i].w ? m.g[i].w * (m.hump ? mhz / 300 : 1) : wid])); }
    return memo[id] = out;
  }
  const at = (L, f) => { let y = 0; for (const [c, a, w] of L) { const u = (f - c) / w; if (u < 60 && u > -60) y += a / w / (1 + u * u); } return y; };
  /* path of a stretch of spectrum. from and to in ppm, box x0..x1, base y, height, top: the value drawn at full height */
  function trace(L, mhz, a, b, x0, x1, y, h, top, n = 700) { const V = []; for (let i = 0; i <= n; i++) V.push(a + (b - a) * i / n); L.forEach(([f]) => { const v = f / mhz; if ((v - a) * (v - b) < 0) V.push(v); }); V.sort((p, q) => a > b ? q - p : p - q); return 'M' + V.map(v => r1(x0 + (v - a) / (b - a) * (x1 - x0)) + ' ' + r1(y - Math.min(1.04, at(L, v * mhz) / top) * h)).join('L'); }
  const peak = (L, mhz, a, b) => { let t = 1e-9; L.forEach(([f]) => { const v = f / mhz; if ((v - a) * (v - b) <= 0) t = Math.max(t, at(L, f)); }); return t; };

  /* a proton spectrum. o: W, H, lo, hi (ppm), mhz, ins: [[shift, [text above], half width in ppm]] close-ups, int: true for integral steps, tag: {shift: text} */
  function h1(key, o = {}) {
    const W = o.W || 1400, H = o.H || 560, L0 = 24, R = W - 24, lo = o.lo ?? 0, hi = o.hi ?? 10, mhz = o.mhz || 300, z = o.z || 28, L = lines(key, mhz, o.wid), B = H - (o.bare ? 46 : 84), iz = o.ih || 150, top = o.ins ? iz + 78 + (o.up || 0) : 40, X = v => L0 + (hi - v) / (hi - lo) * (R - L0), pk = peak(L, mhz, hi, lo); let s = '';
    s += '<path d="M' + L0 + ' ' + B + 'H' + R + '" stroke="' + C.navy + '" stroke-width="3"/>'; for (let v = Math.ceil(lo); v <= hi; v++) s += '<path d="M' + r1(X(v)) + ' ' + B + 'v10" stroke="' + C.navy + '" stroke-width="3"/>' + T(X(v), B + 38, v, z * .9, mid); if (!o.bare) s += T((L0 + R) / 2, H - 8, 'Chemical shift (δ, ppm)', z, mid + ' ' + fat);
    const hh = B - top - 8; s += '<path d="' + trace(L, mhz, hi, lo, L0, R, B - 2, hh, pk, 1500) + '" fill="none" stroke="' + (o.col || C.dsc) + '" stroke-width="4" stroke-linejoin="round"/>';
    if (o.ins) { // place the close-ups left to right without overlap
      const iw = o.iw || 210, I = o.ins.map(([d, t, h = .09]) => ({ d, t, h, x: X(d) })).sort((a, b) => a.x - b.x), gap = 16; I.forEach((q, i) => { q.l = Math.max(L0, q.x - iw / 2, i ? I[i - 1].l + iw + gap : 0); }); let lim = R; for (let i = I.length - 1; i >= 0; i--) { I[i].l = Math.min(I[i].l, lim - iw); lim = I[i].l - gap; }
      I.forEach(q => { const a = q.d + q.h, b = q.d - q.h, y = iz + 8 + (o.up || 0), p = peak(L, mhz, a, b), mine = Math.min(1, p / pk) * hh; s += '<path d="M' + r1(q.x) + ' ' + r1(B - mine - 8) + 'L' + r1(q.l + iw / 2) + ' ' + r1(y + 12 + [].concat(q.t || []).length * z * 1.02) + '" stroke="' + C.line + '" stroke-width="2.5" stroke-dasharray="7 7"/><rect x="' + r1(q.l) + '" y="' + (y - iz) + '" width="' + iw + '" height="' + iz + '" rx="12" fill="#fff" stroke="' + C.line + '" stroke-width="2.5"/><path d="' + trace(L, mhz, a, b, q.l + 8, q.l + iw - 8, y - 10, iz - 26, p, 260) + '" fill="none" stroke="' + C.dsc + '" stroke-width="3.5" stroke-linejoin="round"/>'; [].concat(q.t || []).forEach((t, i) => s += T(q.l + iw / 2, y + 30 + i * z * 1.02, t, z * .92, mid + (i ? '' : ' ' + fat))); });
    }
    Object.entries(o.tag || {}).forEach(([v, t]) => { const p = Math.min(1, peak(L, mhz, +v + .12, +v - .12) / pk) * hh; [].concat(t).reverse().forEach((w, i) => s += T(X(+v), B - p - 14 - i * z * 1.05, w, z, mid + ' ' + fat)); });
    return s;
  }
  /* a carbon spectrum. o: dept: 90 or 135 changes which lines show and which way they point. on: highlighted shifts */
  function c13(p, o = {}) {
    const W = o.W || 1400, H = o.H || 420, L0 = 24, R = W - 24, lo = o.lo ?? 0, hi = o.hi ?? 220, z = o.z || 28, D = o.dept, ax = H - (o.noax ? 14 : o.bare ? 46 : 84), LB = o.lab ? p.filter(q => o.lab[q[0]] !== undefined).sort((a, b) => b[0] - a[0]) : [], rows = LB.length ? Math.max(...LB.map(q => [].concat(o.lab[q[0]]).filter(Boolean).length || 1)) : 0, top = o.top ?? (rows ? rows * z * 1.08 + 44 : 24), B = D === 135 ? top + (ax - top) * .58 : ax, X = v => L0 + (hi - v) / (hi - lo) * (R - L0); let s = '';
    s += '<path d="M' + L0 + ' ' + r1(B) + 'H' + R + '" stroke="' + C.navy + '" stroke-width="3"/>'; if (!o.noax) for (let u = hi - lo <= 40 ? 10 : 20, v = Math.ceil(lo / u) * u; v <= hi; v += u) s += '<path d="M' + r1(X(v)) + ' ' + r1(ax) + 'v9" stroke="' + C.navy + '" stroke-width="3"/>' + T(X(v), ax + 38, v, z * .9, v >= hi ? '' : v <= lo ? 'text-anchor="end"' : mid); if (!o.bare && !o.noax) s += T((L0 + R) / 2, H - 8, 'Chemical shift (δ, ppm)', z, mid + ' ' + fat);
    p.forEach(([v, h, a]) => { if ((D === 90 && h !== 1) || (D === 135 && !h)) return; const dn = D === 135 && h === 2, k = a * (dn ? ax - B - 8 : B - top), on = o.on && o.on.includes(v); s += '<path d="M' + r1(X(v)) + ' ' + r1(B) + 'V' + r1(B + (dn ? k : -k)) + '" stroke="' + (on ? C.pen : dn ? C.blue : C.dsc) + '" stroke-width="' + (o.k || 7) + '"/>'; });
    if (LB.length) { // labels in one row on top, spread apart, each with a thin pointer to its line
      const gap = o.gap || 92, xs = LB.map(q => X(q[0])); for (let n = 0; n < 60; n++) for (let i = 1; i < xs.length; i++) { const d = gap - (xs[i] - xs[i - 1]); if (d > 0) { xs[i] += d / 2; xs[i - 1] -= d / 2; } } const over = xs[xs.length - 1] + gap / 2 - W; if (over > 0) { xs[xs.length - 1] -= over; for (let i = xs.length - 2; i >= 0; i--) xs[i] = Math.min(xs[i], xs[i + 1] - gap); }
      LB.forEach((q, i) => { const t = [].concat(o.lab[q[0]]).filter(Boolean), w = t.length ? t : [deci(p)(q[0])], y0 = z; w.forEach((u, k) => s += T(xs[i], y0 + k * z * 1.08, u, z * .95, mid + (k ? '' : ' ' + fat))); const ya = y0 + (w.length - 1) * z * 1.08 + 10, yb = B - q[2] * (B - top) - 5; s += '<path d="M' + r1(xs[i]) + ' ' + r1(ya) + 'v6L' + r1(X(q[0])) + ' ' + r1(Math.min(top - 4, ya + 26)) + 'V' + r1(yb) + '" stroke="' + C.line + '" stroke-width="2" fill="none"/>'; }); }
    return s;
  }
  /* carbon shifts as labels: one decimal place for the whole list if any of them has one */
  const deci = p => p.some(q => q[0] % 1) ? v => v.toFixed(1) : String;
  const NAME = ['singlet', 'doublet', 'triplet', 'quartet', 'quintet', 'sextet', 'septet'];
  const api = { H1, C13, spin, lines, at, trace, peak, h1, c13, NAME, binom, deci };
  if (node) module.exports = api; else g.NMR = api;
})(typeof window !== 'undefined' ? window : globalThis);
