/* Tools for Chapter 14, shared by the static slides and the live labs.
   orb: Hückel π orbitals of a straight chain. E: π orbital energies in eV (B3LYP/6-31G*, from the instructor's orgo-live-figures).
   balls: ball-and-stick drawing of a 3D shape. seen: the color of white light after a sample takes some of it out. */
(function (g) {
  const node = typeof module !== 'undefined', SP = node ? require('./spectra.js') : g.SP, C = SP.C, r1 = v => Math.round(v * 10) / 10, HC = 1239.84, NAC = 1.196e-4;
  const E = { 1: [-7.25, .51], 2: [-8.7, -6.23, -.61, 2.32], 3: [-9.18, -7.78, -5.69, -1.21, 1.29, 2.78], 4: [-9.39, -8.5, -7.13, -5.36, -1.57, .51, 2.16, 2.92] };
  const NAME = { 1: 'ethylene', 2: '1,3-butadiene', 3: '1,3,5-hexatriene', 4: '1,3,5,7-octatetraene', 11: 'β-carotene' };
  const co = (n, k, j) => { const v = Math.sqrt(2 / (2 * n + 1)) * Math.sin(j * k * Math.PI / (2 * n + 1)); return Math.abs(v) < 1e-9 ? 0 : v; };
  /* one lobe of a p orbital, h tall; up is 1 or -1; a filled lobe and an open lobe are opposite phases */
  const lobe = (x, y, h, up, on) => { const w = h * .42, u = -up; return '<path d="M' + r1(x) + ' ' + r1(y) + 'C' + r1(x - w * 1.25) + ' ' + r1(y + u * h * .5) + ' ' + r1(x - w) + ' ' + r1(y + u * h) + ' ' + r1(x) + ' ' + r1(y + u * h) + 'S' + r1(x + w * 1.25) + ' ' + r1(y + u * h * .5) + ' ' + r1(x) + ' ' + r1(y) + 'Z" fill="' + (on ? C.dsc : '#fff') + '" stroke="' + C.navy + '" stroke-width="3.5"/>'; };
  /* π orbital k of a chain with n C=C, drawn from x0 with dx between atoms */
  function orb(n, k, x0, y, dx, o = {}) {
    const N = 2 * n, big = Math.max(...[...Array(N)].map((_, i) => Math.abs(co(n, k, i + 1)))), H = o.h || 100; let s = '<path d="M' + r1(x0) + ' ' + y + 'H' + r1(x0 + dx * (N - 1)) + '" stroke="' + C.ink + '" stroke-width="5"/>';
    for (let i = 1; i <= N; i++) { const c = co(n, k, i), h = Math.abs(c) / big * H, x = x0 + (i - 1) * dx; if (h > 1) s += lobe(x, y, h, 1, c > 0) + lobe(x, y, h, -1, c < 0); s += '<circle cx="' + r1(x) + '" cy="' + y + '" r="7" fill="' + C.ink + '"/>'; if (o.num) s += '<text x="' + r1(x) + '" y="' + (y + H + 40) + '" font-size="' + (o.z || 28) + '" font-weight="700" text-anchor="middle" fill="' + C.ink + '">C' + i + '</text>'; }
    if (o.nodes) for (let m = 1; m < k; m++) { const x = x0 + (m * (N + 1) / k - 1) * dx; s += '<path d="M' + r1(x) + ' ' + (y - H - 16) + 'V' + (y + H + 16) + '" stroke="' + C.pen + '" stroke-width="5" stroke-dasharray="13 9"/>'; }
    return s;
  }
  /* 3D shapes. P: list of [x,y,z]; ry then rx turn the picture, in degrees */
  const turn = (P, ry = 0, rx = 0, rz = 0) => { const d = Math.PI / 180, a = Math.cos(ry * d), b = Math.sin(ry * d), c = Math.cos(rx * d), e = Math.sin(rx * d), f = Math.cos(rz * d), h = Math.sin(rz * d); return P.map(([x, y, z]) => { [x, y] = [x * f - y * h, x * h + y * f]; const X = x * a + z * b, Z = -x * b + z * a; return [X, y * c - Z * e, y * e + Z * c]; }); };
  const COL = { C: '#26334A', H: '#D9DDE0', O: '#B3261E', N: '#2F55C8' }, RAD = { C: .34, H: .21, O: .33, N: .33 };
  /* bonds: [i, j, order, style]; style d draws a dashed, forming bond; hi: atoms with their own color */
  function balls(el, P, B, o = {}) { // noH leaves the hydrogens out; tint draws everything in one color
    const s = o.s || 70, cx = o.cx || 0, cy = o.cy || 0, px = q => [cx + q[0] * s, cy - q[1] * s, q[2]], Q = P.map(px), it = [], hi = o.hi || {};
    B.forEach(([i, j, n = 1, st]) => {
      if (o.noH && (el[i] === 'H' || el[j] === 'H')) return;
      const a = Q[i], b = Q[j], H = el[i] === 'H' || el[j] === 'H', L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, v = [-(b[1] - a[1]) / L, (b[0] - a[0]) / L], w = (H ? .1 : .13) * s, c = o.tint || (st === 'd' ? C.pen : st === 'n' ? C.dsc : H ? '#8D97A6' : '#4A5872'), l = (d, k = w) => '<path d="M' + r1(a[0] + v[0] * d) + ' ' + r1(a[1] + v[1] * d) + 'L' + r1(b[0] + v[0] * d) + ' ' + r1(b[1] + v[1] * d) + '" stroke="' + c + '" stroke-width="' + r1(k) + '" stroke-linecap="round" fill="none"' + (st === 'd' ? ' stroke-dasharray="' + r1(.03 * s) + ' ' + r1(.22 * s) + '"' : '') + '/>';
      it.push([(a[2] + b[2]) / 2 - .06, n === 2 ? l(.1 * s, w * .8) + l(-.1 * s, w * .8) : n === 3 ? l(0, w * .6) + l(.15 * s, w * .6) + l(-.15 * s, w * .6) : l(0)]);
    });
    Q.forEach((q, i) => (o.noH && el[i] === 'H') || it.push([q[2], '<circle cx="' + r1(q[0]) + '" cy="' + r1(q[1]) + '" r="' + r1((RAD[el[i]] || .32) * s * (1 + q[2] * .025)) + '" fill="' + (hi[i] || o.tint || COL[el[i]]) + '" stroke="' + (o.tint || (el[i] === 'H' && !hi[i] ? '#6B7686' : '#fff')) + '" stroke-width="2.5"/>']));
    return it.sort((a, b) => a[0] - b[0]).map(q => q[1]).join('');
  }
  const dist = (P, i, j) => Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1], P[i][2] - P[j][2]);
  /* color of light, and what is left of daylight after some of it is absorbed (from the instructor's handout, Color from π bonds) */
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n)), spec = w => { let r = 0, G = 0, b = 0; if (w < 440) { r = (440 - w) / 60; b = 1; } else if (w < 490) { G = (w - 440) / 50; b = 1; } else if (w < 510) { G = 1; b = (510 - w) / 20; } else if (w < 580) { r = (w - 510) / 70; G = 1; } else if (w < 645) { r = 1; G = (645 - w) / 65; } else r = 1; return 'rgb(' + [r, G, b].map(c => Math.round(255 * clamp(c, 0, 1))) + ')'; };
  const light = w => w < 400 ? 'ultraviolet' : w < 450 ? 'violet' : w < 495 ? 'blue' : w < 570 ? 'green' : w < 590 ? 'yellow' : w < 620 ? 'orange' : w <= 750 ? 'red' : 'infrared';
  const D65 = [49.98, 54.65, 82.75, 91.49, 93.43, 86.68, 104.86, 117.01, 117.81, 114.86, 115.92, 108.81, 109.35, 107.8, 104.79, 107.69, 104.41, 104.05, 100, 96.33, 95.79, 88.69, 90.01, 89.6, 87.7, 83.29, 83.7, 80.03, 80.21, 82.28, 78.28, 69.72, 71.61, 74.35, 61.6, 69.89, 75.09, 63.59, 46.42, 66.81, 63.38];
  const lg = (w, m, a, b) => Math.exp(-.5 * ((w - m) / (w < m ? a : b)) ** 2), CM = D65.map((s, i) => { const w = 380 + 10 * i; return [w, s * (1.056 * lg(w, 599.8, 37.9, 31) + .362 * lg(w, 442, 16, 26.7) - .065 * lg(w, 501.1, 20.4, 26.2)), s * (.821 * lg(w, 568.8, 46.9, 40.5) + .286 * lg(w, 530.9, 16.3, 31.1)), s * (1.217 * lg(w, 437, 11.8, 36) + .681 * lg(w, 459, 26, 13.8))]; });
  const lin = A => { let X = 0, Y = 0, Z = 0; for (const [w, a, b, c] of CM) { const t = 10 ** -A(w); X += a * t; Y += b * t; Z += c * t; } return [3.2406 * X - 1.5372 * Y - .4986 * Z, -.9689 * X + 1.8758 * Y + .0415 * Z, .0557 * X - .204 * Y + 1.057 * Z]; };
  const W0 = lin(() => 0), seen = A => { const q = lin(A).map((c, i) => Math.max(0, c / W0[i])), mx = Math.max(1, ...q); return 'rgb(' + q.map(c => { c /= mx; return Math.round(255 * (c <= .0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - .055)); }) + ')'; };
  const vib = (p, w) => { const e = HC / w; return p.g.reduce((s, [c, a]) => s + a * Math.exp(-((e - c) ** 2) / (2 * p.s * p.s)), 0) / p.max; };
  const PIG = { bc: { s: .0676, g: [[2.75598, 1], [2.58623, .83315], [2.91728, .6], [3.08728, .22]], max: 1.07045 }, ly: { s: .05494, g: [[2.63737, 1], [2.46785, .84902], [2.79244, .62], [2.96244, .24]], max: 1.01889 } };
  const anth = w => { const d = HC / w - HC / 520; return Math.exp(-(d ** 2) / (2 * (d < 0 ? .13 : .24) ** 2)); };
  /* a smooth absorption band: one peak at m (nm), wider on the short side when s is larger there */
  const band = (m, a = 16, b = 11) => w => lg(w, m, a, b);
  /* a UV-visible spectrum: A(w) from lo to hi, peaks up */
  function uv(A, o = {}) {
    const W = o.W || 1000, H = o.H || 420, L = o.L ?? 90, R = W - 24, T = o.top ?? 24, B = H - 92, lo = o.lo || 200, hi = o.hi || 400, mx = o.max || 1, X = w => L + (w - lo) / (hi - lo) * (R - L), Y = a => B - a / mx * (B - T), z = o.z || 26; let s = '';
    if (hi > 400) { const n = 90; for (let i = 0; i < n; i++) { const a = Math.max(400, lo), l = a + (Math.min(hi, 750) - a) * (i + .5) / n; s += '<rect x="' + r1(X(a + (Math.min(hi, 750) - a) * i / n)) + '" y="' + (B + 2) + '" width="' + r1((X(Math.min(hi, 750)) - X(a)) / n + 1) + '" height="12" fill="' + spec(l) + '"/>'; } }
    s += '<path d="M' + L + ' ' + T + 'V' + B + 'H' + R + '" fill="none" stroke="' + C.navy + '" stroke-width="4"/>';
    for (let w = Math.ceil(lo / (o.dt || 50)) * (o.dt || 50); w <= hi; w += o.dt || 50) s += '<path d="M' + r1(X(w)) + ' ' + (B + (hi > 400 ? 14 : 0)) + 'v10" stroke="' + C.navy + '" stroke-width="4"/><text x="' + r1(X(w)) + '" y="' + (B + (hi > 400 ? 50 : 40)) + '" font-size="' + z + '" font-weight="600" text-anchor="middle" fill="' + C.ink + '">' + w + '</text>';
    const run = (f, c, k = 6, d = '') => { const n = 260, q = []; for (let i = 0; i <= n; i++) { const w = lo + (hi - lo) * i / n; q.push(r1(X(w)) + ' ' + r1(Y(Math.min(mx * 1.02, f(w))))); } return '<path d="M' + q.join('L') + '" fill="none" stroke="' + c + '" stroke-width="' + k + '" stroke-linejoin="round" ' + d + '/>'; };
    s += (Array.isArray(A) ? A : [[A, C.dsc]]).map(a => run(...a)).join('') + '<text x="' + r1((L + R) / 2) + '" y="' + (H - 8) + '" font-size="' + z + '" font-weight="700" text-anchor="middle" fill="' + C.ink + '">Wavelength (nm)</text><text transform="translate(' + (L - 24) + ' ' + r1((T + B) / 2) + ') rotate(-90)" font-size="' + z + '" font-weight="700" text-anchor="middle" fill="' + C.ink + '">Absorbance</text>';
    return { svg: s, X, Y, B, T };
  }
  /* a flask of colored solution */
  const flask = (x, y, k, col, o = '') => '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')"><path d="M-18 -70V-22L-58 52Q-66 72 -46 72H46Q66 72 58 52L18 -22V-70Z" fill="#fff" stroke="' + (o || C.navy) + '" stroke-width="5" stroke-linejoin="round"/><path d="M-32 6L-54 51Q-61 68 -46 68H46Q61 68 54 51L32 6Z" fill="' + col + '"/><path d="M-25 -70H25" stroke="' + (o || C.navy) + '" stroke-width="8" stroke-linecap="round"/></g>';
  /* a polyisoprene chain with n units: Z bends back at every C=C, E runs straight. Turns alternate across single bonds */
  function poly(z, n, x, y, W, H) {
    const P = [[0, 0]], ME = [], DB = []; let a = z ? -1.57 : -.52, sg = 1; const go = () => { const p = P[P.length - 1]; P.push([p[0] + Math.cos(a), p[1] + Math.sin(a)]); }, turn = () => { a += sg * Math.PI / 3; };
    go(); for (let u = 0; u < n; u++) { const i = P.length - 1, a0 = a; turn(); const m = (a0 + Math.PI + a) / 2, v = [Math.cos(m), Math.sin(m)], d = [Math.cos(a) - Math.cos(a0), Math.sin(a) - Math.sin(a0)], q = Math.hypot(...d); ME.push([i, [-d[0] / q, -d[1] / q]]); go(); DB.push([i, i + 1, [d[0] / q, d[1] / q]]); if (!z) sg = -sg; turn(); go(); sg = -sg; turn(); go(); sg = -sg; if (u < n - 1) { turn(); go(); sg = -sg; } }
    const A = P.concat(ME.map(([i, d]) => [P[i][0] + d[0], P[i][1] + d[1]])), c = Math.atan2(P[P.length - 1][1] - P[0][1], P[P.length - 1][0] - P[0][0]), rot = p => [p[0] * Math.cos(c) + p[1] * Math.sin(c), -p[0] * Math.sin(c) + p[1] * Math.cos(c)], Q = A.map(rot), X = Q.map(p => p[0]), Y = Q.map(p => p[1]), x0 = Math.min(...X), y0 = Math.min(...Y), k = Math.min(W / (Math.max(...X) - x0), H / (Math.max(...Y) - y0)), ox = x - k * (x0 + Math.max(...X)) / 2, oy = y - k * (y0 + Math.max(...Y)) / 2, at = p => [ox + p[0] * k, oy + p[1] * k], S = (p, q, w = 5.5) => '<path d="M' + r1(p[0]) + ' ' + r1(p[1]) + 'L' + r1(q[0]) + ' ' + r1(q[1]) + '" stroke="' + C.ink + '" stroke-width="' + w + '" stroke-linecap="round" fill="none"/>'; let s = '';
    for (let i = 0; i < P.length - 1; i++) s += S(at(Q[i]), at(Q[i + 1])); ME.forEach(([i], j) => s += S(at(Q[i]), at(Q[P.length + j]))); DB.forEach(([i, j, d]) => { const v = rot(d), a = at(Q[i]), b = at(Q[j]), L = [b[0] - a[0], b[1] - a[1]], w = .17 * k; s += S([a[0] + v[0] * w + L[0] * .12, a[1] + v[1] * w + L[1] * .12], [b[0] + v[0] * w - L[0] * .12, b[1] + v[1] * w - L[1] * .12]); });
    return s;
  }
  /* the color wheel: the angle of a wavelength, and the name of the color across from it */
  const WH = [['red', '#C5352E', 1], ['orange', '#EE8A2A', 0], ['yellow', '#F5D437', 0], ['green', '#2F7F3B', 1], ['blue', '#2C5FB3', 1], ['violet', '#7A3F99', 1]], WB = [[400, 325], [450, 270], [480, 228], [510, 182], [545, 150], [568, 120], [580, 100], [590, 90], [600, 75], [620, 45], [650, 28], [750, 22]], ang = l => { for (let i = 1; i < WB.length; i++) if (l <= WB[i][0]) { const [a, p] = WB[i - 1], [b, q] = WB[i]; return p + (q - p) * (l - a) / (b - a); } return 22; }, PAIR = ['red-orange', 'yellow-orange', 'yellow-green', 'blue-green', 'blue-violet', 'red-violet'];
  const near = a => { a = ((a % 360) + 360) % 360; const i = Math.floor(a / 60); return Math.abs(a - i * 60 - 30) < 12 ? PAIR[i] : WH[Math.round(a / 60) % 6][0]; }, opp = l => l < 360 || l > 750 ? 'no color' : l < 400 ? 'pale yellow' : near(ang(l) + 180);
  const api = { E, NAME, co, orb, lobe, turn, balls, dist, HC, NAC, spec, light, seen, vib, PIG, anth, band, uv, flask, poly, WH, ang, opp, r1 };
  if (node) module.exports = api; else g.CONJ = api;
})(typeof window !== 'undefined' ? window : globalThis);
