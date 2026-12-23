// Shared building blocks for every chapter. Each chapter calls kit('ids of slides that get larger type').
const M = require('../assets/math.js'), { N, EQ, esc } = M, SP = require('../assets/spectra.js'), C = SP.C;
// inline markup: {math}, **bold**, [[14 6 C]] for a nuclear symbol. m/z is always set in italics
const nuc = s => { const q = s.split(' '); return q.length === 3 ? M.nuc(...q) : M.nuc(q[0], '', q[1]); };
const t = s => s.split(/(\[\[[^\]]+\]\]|\{[^}]+\}|\*\*[^*]+\*\*)/).map(p => p.startsWith('[[') ? nuc(p.slice(2, -2)) : p[0] === '{' && p.endsWith('}') ? N(p.slice(1, -1)) : p.startsWith('**') ? '<b>' + t(p.slice(2, -2)) + '</b>' : esc(p).replace(/m\/z ?(?=\d)/g, '<i class="mz">m/z</i>&nbsp;').replace(/(?<!>)m\/z/g, '<i class="mz">m/z</i>')).join('');
const wide = (l, st = '') => `<figure class="wide" tabindex="0" role="group" aria-label="${l}"${st ? ` style="${st}"` : ''}>`;
const p = (s, c = '') => `<p${c ? ` class="${c}"` : ''}>${t(s)}</p>`;
const pts = a => `<ul class="pts">${a.map(x => `<li>${t(x)}</li>`).join('')}</ul>`;
const steps = a => `<ul class="pts">${a.map(x => `<li class="step">${t(x)}</li>`).join('')}</ul>`;
const box = (h, b, c = '') => `<div class="box ${c}">${h ? `<h3>${t(h)}</h3>` : ''}${b}</div>`;
const svg = (w, h, label, body) => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">${body}</svg>`;
const tx = (x, y, s, sz = 30, o = '') => `<text x="${x}" y="${y}" font-size="${sz}" fill="${C.ink}" ${o}>${M.pw(esc(s), sz)}</text>`; // ^ raises and _ lowers
const table = (cap, head, rows, o = {}) => `<div class="scroll" tabindex="0" role="region" aria-label="${esc(cap)}"><table><caption${o.hide ? ' class="sr"' : ''}>${t(cap)}</caption><thead><tr>${head.map(h => `<th scope="col">${t(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr${r.hi ? ' class="hi"' : ''}>${(r.c || r).map((c, i) => i ? `<td>${o.reveal && i >= o.reveal ? `<span class="${i === o.reveal ? 'step' : 'mate'}">${t(c)}</span>` : t(c)}</td>` : `<th scope="row">${t(c)}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const cut = (id, say) => `<span class="step" data-cut="${id}" data-say="${esc(say || 'The matching units cancel.')}"></span>`;
const hand = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3 21h4V10H3v11zm6 0h4V3H9v18zm6 0h4v-8h-4v8z"/></svg>', bolt = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M13 2 4 14h6l-1 8 9-12h-6z"/></svg>';
function cutInline(id, say) { return cut(id, say); }

module.exports = large => {
  const S = [], POLLS = {}, LG = new Set(large.split(' ')); const go = { down: 0 }; // set go.down = 1 where the second half of the chapter begins
  const slide = (id, sec, title, body, o = {}) => S.push({ id, sec, title, body, kind: o.kind || 'note', notes: o.notes || '', poll: o.poll, lg: LG.has(id), down: go.down });
  const live = (id, sec, title, lead, lab, notes, extra = '') => slide(id, sec, title, `${p(lead, 'lead')}<div data-lab="${lab}" ${extra}></div>`, { kind: 'live', notes });
  const vote = (id, sec, title, q) => { POLLS[id] = { q: title, c: q.c, a: q.a, why: q.why }; slide('vote-' + id, sec, title, `${q.lead ? p(q.lead, 'lead') : ''}<div class="vgrid"><ol class="choices">${q.c.map((c, i) => `<li><span class="no" aria-hidden="true">${i + 1}</span><span class="tx">${N(c)}</span><div class="bars"></div><span class="ct"></span></li>`).join('')}</ol><div class="join only-present" role="group" aria-label="Voting controls"></div></div><div class="only-read"><button type="button">Show the answer</button></div><p class="why" hidden>${q.a ? `<b>Answer: ${q.a}.</b> ` : ''}${t(q.why)}</p>`, { kind: 'vote', poll: id, notes: q.notes }); };
  return { go, SP, M, N, EQ, esc, C, t, wide, p, pts, steps, box, svg, tx, table, cut, cutInline, hand, bolt, S, POLLS, slide, live, vote };
};
