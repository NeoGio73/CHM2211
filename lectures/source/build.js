const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..');
const { esc } = require(R + '/assets/math.js');
for (const ch of ['ch12', 'ch13', 'ch14']) {
if (!fs.existsSync(path.join(__dirname, ch + '.js'))) continue;
const { S, POLLS, hand, bolt, title, about, scripts } = require('./' + ch + '.js');
const TAG = { note: '', vote: `<span class="tag">${hand}Vote</span>`, live: `<span class="tag">${bolt}Live lab</span>` };
const sec = S.map(s => s.kind === 'cover'
  ? `<section class="slide cover" id="${s.id}" data-kind="cover" aria-labelledby="h-${s.id}">\n${s.body}\n<template class="notes"><p>${esc(s.notes)}</p></template>\n</section>`
  : `<section class="slide ${s.kind}${s.lg ? ' lg' : ''}" id="${s.id}" data-kind="${s.kind}"${s.poll ? ` data-poll="${s.poll}"` : ''}${s.down ? ' data-down="1"' : ''} aria-labelledby="h-${s.id}">\n<header><p class="kick">${TAG[s.kind]}<span>${esc(s.sec)}</span></p><h2 id="h-${s.id}" tabindex="-1">${esc(s.title)}</h2></header>\n${s.body}\n<template class="notes"><p>${esc(s.notes)}</p></template>\n</section>`).join('\n\n');
const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<meta name="description" content="${about}">
<link rel="icon" href="data:,">
<link rel="stylesheet" href="../assets/deck.css">
</head>
<body data-deck="${ch}" data-title="${title}" data-kind="cover">
<a class="skip" href="#main">Skip to the slide</a>
<header class="bar" role="banner"><nav aria-label="Slides" style="display:contents">
<button type="button" id="prev" class="only-present">Previous</button>
<button type="button" id="next" class="only-present go">Next</button>
<button type="button" id="menu">Contents</button>
<button type="button" id="timer" class="only-present timer">Timer 1:00</button><button type="button" id="more" class="only-present" hidden>+30 s</button>
<span class="sp only-present" id="pos"></span>
<button type="button" id="votes" class="only-present">Voting setup</button>
<button type="button" id="notes" class="only-present">Notes</button>
<button type="button" id="full" class="only-present">Full screen</button>
<button type="button" id="print">Print</button>
<button type="button" id="view">Reading view</button>
</nav></header>
<main id="main" tabindex="-1">
<noscript><p>These slides need JavaScript. Please turn it on, or ask your instructor for a printed copy.</p></noscript>

${sec}

</main>
<footer class="only-read" style="text-align:center;padding:2rem 2rem 6rem"><p><a href="../accessibility.html">Accessibility of these slides</a></p></footer>
<div id="say" class="sr" role="status" aria-live="polite"></div>

<dialog id="toc" aria-labelledby="toch"><h2 id="toch">Contents</h2><ol class="toc"></ol><div class="row" style="margin-top:2rem"><button type="button" data-close>Close</button></div></dialog>

<dialog id="setup" aria-labelledby="seth"><h2 id="seth">Voting setup</h2>
<div class="stack"><p>Phone votes are anonymous. Each phone sends only a number from 1 to 4.</p>
<div><label for="sdb"><b>Database address</b></label><input type="url" id="sdb" placeholder="https://your-project-default-rtdb.firebaseio.com" autocomplete="off" spellcheck="false"></div>
<div><label for="skey"><b>Presenter key</b></label><div class="row" style="flex-wrap:nowrap"><input type="password" id="skey" autocomplete="off" spellcheck="false"><button type="button" id="sshow" style="flex:none">Show key</button></div></div>
<p>Class code: <b id="sroom"></b> <button type="button" id="snew">New class code</button></p>
<p id="setmsg" role="status"></p>
<div class="row"><button type="button" id="ssave" class="go">Save and test</button><button type="button" data-close>Close</button></div></div></dialog>

<script type="application/json" id="polls">${JSON.stringify(POLLS).replace(/</g, '\\u003c')}</script>
<script src="../config.js"></script>
${scripts.map(s => `<script src="../assets/${s}.js"></script>`).join('\n')}
</body>
</html>
`;
fs.mkdirSync(R + '/' + ch, { recursive: true }); fs.writeFileSync(R + '/' + ch + '/index.html', html);
console.log(ch, S.length, 'slides', (html.length / 1024).toFixed(0) + ' KB', 'kinds', JSON.stringify(S.reduce((a, s) => (a[s.kind] = (a[s.kind] || 0) + 1, a), {})));
}
