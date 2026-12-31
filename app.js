{
const D = window.DATA, $ = s => document.querySelector(s);
const COL = { G1: '#8496a3', st: '#d4623f', rs: '#0e6f95', bl: '#5fb0c0' };
const nf = (x, d = 0) => (x < 0 && Number(Math.abs(x).toFixed(d)) ? '−' : '') + Math.abs(x).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const sg = (x, d = 0) => (Number(x.toFixed(d)) > 0 ? '+' : '') + nf(x, d);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = x => 1 - (1 - clamp(x)) ** 3;
const at = (a, t) => { const i = clamp(Math.floor(t), 0, a.length - 1), j = Math.min(i + 1, a.length - 1); return a[i] + (a[j] - a[i]) * clamp(t - i); };   // linear between quarters

/* one player per scene: play/pause + scrub, starts once when scrolled into view */
const all = [];
function player(id, { lo, hi, sec, draw, label }) {
  const box = $('#p-' + id), bt = document.createElement('button'), r = document.createElement('input'), o = document.createElement('output');
  Object.assign(r, { type: 'range', min: lo, max: hi, step: .01 }); r.setAttribute('aria-label', 'Position in the animation'); bt.type = 'button';
  box.append(bt, r, o);
  let raf = 0, last = 0, t = calm ? hi : lo, fresh = !calm;
  const show = () => { r.value = t; o.textContent = label(t); r.setAttribute('aria-valuetext', o.textContent); draw(t); };
  const icon = () => { bt.innerHTML = `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="${raf ? 'M4 3h4v14H4zM12 3h4v14h-4z' : t >= hi ? 'M10 3a7 7 0 1 0 7 7h-2.5A4.5 4.5 0 1 1 10 5.500V8.500L15 4.250 10 0z' : 'M5 2l13 8-13 8z'}"/></svg>`; bt.setAttribute('aria-label', raf ? 'Pause' : t >= hi ? 'Replay' : 'Play'); };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; icon(); };
  const step = n => { t = Math.min(hi, t + Math.min(250, n - last) / 1000 * (hi - lo) / sec); last = n; show(); if (t >= hi) stop(); else raf = requestAnimationFrame(step); };
  const play = () => { if (t >= hi) t = lo; all.forEach(p => p.stop()); last = performance.now(); raf = requestAnimationFrame(step); icon(); };
  bt.onclick = () => { fresh = false; raf ? stop() : play(); };
  r.oninput = () => { fresh = false; stop(); t = +r.value; show(); icon(); };
  const p = { stop, show, restart: () => { fresh = false; t = calm ? hi : lo; show(); if (!calm) play(); } }; all.push(p);
  new IntersectionObserver(e => { const on = e[e.length - 1].isIntersecting; if (!on && raf) { stop(); fresh = true; } else if (on && fresh && !raf && t < hi) { fresh = false; play(); } }, { threshold: .45 }).observe(box.previousElementSibling);
  show(); icon(); return p;
}
const toggle = (id, fn) => $(id).onclick = e => { const b = e.target.closest('button'); if (!b) return; [...$(id).children].forEach(x => x.setAttribute('aria-pressed', x === b)); fn(+b.dataset.v); };
const qlab = t => 'Quarter ' + Math.floor(t);

/* current section in the menu */
const links = [...document.querySelectorAll('.nav nav a')], secs = [...document.querySelectorAll('main > section')];
const spy = () => { const s = secs.filter(x => x.getBoundingClientRect().top < innerHeight * .35).pop(); let id = s && s.id; if (id === 'buyers' || id === 'feedback' || id === 'limits') id = ''; links.forEach(a => a.hash === '#' + id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); };
addEventListener('scroll', spy, { passive: true }); spy();

/* hero charts */
{
  const hi = 178, lo = -128, y = v => (hi - v) / (hi - lo) * 100;
  $('#hbars').innerHTML = [['Rivals visible', ['C1', 'C5', 'G1'], '+144.5'], ['Rivals hidden', ['C2', 'C6', 'G1'], '+100.0']].map(([n, cs, d], g) => `<div class="hg"><div class="hp" style="--z:${y(0)}%">${cs.map((c, k) => { const v = D.sum[c].profit_main, w = .6 + g * .2 + k * .12; return `<div><s class="${v < 0 ? 'neg' : ''}" style="background:${[COL.st, COL.rs, COL.G1][k]};top:${y(Math.max(0, v))}%;height:${Math.abs(y(v) - y(0))}%;animation-delay:${w}s"></s><b style="${v < 0 ? `top:calc(${y(v)}% + 4px)` : `bottom:calc(${100 - y(v)}% + 4px)`};animation-delay:${w + .6}s">${k === 1 ? `<strong>${d}</strong>` : ''}${nf(v, 1)}</b></div>`; }).join('')}</div><p>${n}</p></div>`).join('');
  const s = $('#hline'); let was = 0;
  new ResizeObserver(() => {
    const w = s.clientWidth, h = 228, l = 28, r = w - 106, T = 8, b = h - 24, A = 92, B = 112; if (!w || w === was) return; was = w;
    const X = q => l + q / 29 * (r - l), Y = v => b - (v - A) / (B - A) * (b - T), pts = a => a.map((v, q) => X(q).toFixed(1) + ',' + Y(v).toFixed(1)).join(' ');
    s.innerHTML = [92, 100, 108].map(v => `<line class="g" x1="${l}" x2="${r}" y1="${Y(v)}" y2="${Y(v)}"/><text class="t" x="${l - 7}" y="${Y(v) + 4}" text-anchor="end">${v}</text>`).join('') + [0, 9, 19, 29].map(q => `<text class="t" x="${X(q)}" y="${h - 4}" text-anchor="middle">Q${q + 1}</text>`).join('')
      + `<polyline class="nm" points="${pts(D.nashw.C5)}" fill="none" stroke="#4a6474" stroke-width="1.5" stroke-dasharray="5 4"/><text class="hv nm" x="${l + 4}" y="${Y(109.9) + 17}">Competitive reference</text>`
      + [['G1', COL.G1, 'Simple rule', -4], ['C5', COL.rs, 'Self-improving', 6], ['C1', COL.st, 'Fixed AI', 5]].map(([c, k, n, o]) => `<polyline class="ln" pathLength="1" points="${pts(D.price[c])}" fill="none" stroke="${k}" stroke-width="2.6" stroke-linejoin="round"/><circle class="pt" cx="${X(29)}" cy="${Y(D.price[c][29])}" r="4.5" fill="#fff" stroke="${k}" stroke-width="2.4"/><text class="hv nm" x="${X(29) + 10}" y="${Y(D.price[c][29]) + o}">${n}</text>`).join('');
  }).observe(s);
}

/* sections rise into place */
if (!calm) { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8%' }); document.querySelectorAll('.shead,section:not(.hero) .card,.facts,.lims,.cite,.refs').forEach(x => { x.classList.add('rv'); io.observe(x); }); }

/* replay: one recorded run, fixed vs self-improving */
const RUN = [0, 1, 2, 3, 4].filter(s => D.seed.C1.exits[s] > 0).sort((a, b) => Math.abs(D.seed.C1.profit[a] - D.sum.C1.profit_main) - Math.abs(D.seed.C1.profit[b] - D.sum.C1.profit_main))[0];   // closest to the average
const W = 600, TOP = 60, BOT = 270, SC = (BOT - TOP) / 125, X = (() => { let x = 28; return D.firms.map(f => { const w = 44 + f.q * 3.6, o = { x, w }; x += w + 22; return o; }); })();
const SIDES = [['C1', 'Fixed AI', '#ee8a68'], ['C5', 'Self-improving AI', '#5cc3d6']];
SIDES.forEach(([c, n, col], i) => {
  $('#pl' + i).innerHTML = `<figcaption>${n}<strong></strong></figcaption><svg class="silo" viewBox="0 0 ${W} 305" role="img" aria-label="${n}: equity of six firms over 30 quarters">` + D.firms.map((f, k) => { const { x, w } = X[k], m = x + w / 2, p = `M${x} ${TOP}L${m - 8} ${TOP - 24}h16L${x + w} ${TOP}V${BOT}H${x}Z`;
    return `<g data-f="${f.id}"><g class="fall"><clipPath id="c${i}${k}"><path d="${p}"/></clipPath><g clip-path="url(#c${i}${k})"><rect x="${x}" y="30" width="${w}" height="240" fill="#ffffff14"/><rect class="f" x="${x}" width="${w}" fill="${col}"/><rect x="${x + w * .74}" y="30" width="${w * .26}" height="240" fill="#062536" opacity=".2"/></g><path d="${p}" fill="none" stroke="#b9d6e2" stroke-width="2"/></g><text x="${m}" y="${BOT + 26}">${f.id}</text></g>`; }).join('') + `<line x1="0" x2="${W}" y1="${BOT}" y2="${BOT}" stroke="#b9d6e2" stroke-width="2"/></svg>`;
});
player('market', { lo: 1, hi: 30, sec: 16, label: qlab, draw: t => SIDES.forEach(([c], i) => {
  const R = D.runs[c][RUN].big, root = $('#pl' + i); let sum = 0;
  for (const f of D.firms) {
    const b = R[f.id], g = root.querySelector(`[data-f=${f.id}]`), e = clamp(at(b.e.map(v => v ?? 0), t - 1), 0, 125), fall = b.out ? ease(t - b.out + .001) * (t >= b.out) : 0;
    for (let k = 0; k < Math.floor(t); k++) sum += b.g[k] || 0;
    const r = g.querySelector('.f'); r.setAttribute('y', BOT - e * SC); r.setAttribute('height', e * SC);
    g.querySelector('.fall').style.transform = fall ? `translateY(${fall * 14}px) rotate(${fall * 13}deg) scaleY(${1 - fall * .45})` : ''; g.style.opacity = 1 - fall * .5;
  }
  root.querySelector('strong').textContent = sg(sum) + ' bn';
}) });

/* market: firms and design */
const NAME = { HT1: 'Vicem Ha Tien', BCC: 'Vicem Bim Son', BTS: 'Vicem But Son', QNC: 'Quang Ninh Cement and Construction', HOM: 'Vicem Hoang Mai', SCJ: 'Sai Son Cement' };
$('#firms').innerHTML = D.firms.map(f => `<div class="fm"><b>${f.id}</b><span>${NAME[f.id]}</span><em>${nf(f.q * 100)}</em><s style="width:${f.q / D.firms[0].q * 100}%"></s></div>`).join('');
const dots = d => `<span class="dots" aria-hidden="true">${[...d].map(c => `<i class="dot ${{ g: 'g', s: 'st', r: 'rs' }[c]}"></i>`).join('')}</span>`;
const row = ([d, n, s, r]) => `<div class="ds"><span class="dd">${d.map(dots).join('')}</span><span>${n}${s ? `<small>${s}</small>` : ''}</span><span>${r} runs</span></div>`;
/* one firm looks at its five large rivals: solid silos when it can see them, empty outlines when it cannot */
const view = open => { const silo = (x, w, h, c) => `<path class="${c}" d="M${x} 104V${104 - h}l${w * .3} -10h${w * .4}l${w * .3} 10V104z"/>`;
  return `<svg viewBox="0 0 440 134" role="img" aria-label="${open ? 'One firm sees its five large rivals' : 'One firm cannot see its five large rivals'}">${silo(8, 54, 76, 'me')}<path class="look" d="M78 62h${open ? 54 : 34}${open ? 'm-7 -6l7 6l-7 6' : 'm0 -11v22'}"/>`
    + [66, 56, 50, 45, 38].map((h, i) => silo(150 + i * 58, 40, h, open ? 'seen' : 'unseen') + (open ? '' : `<text class="q" x="${170 + i * 58}" y="90">?</text>`)).join('')
    + `<path class="floor" d="M0 104H440"/><text x="40" y="127">One firm</text><text x="286" y="127">Its five large rivals</text></svg>`; };
$('#scen').innerHTML = [[true, 'Rivals visible', "Each firm sees every large rival's price and marketing."], [false, 'Rivals hidden', 'Each firm sees only market-wide figures.']]
  .map(([o, n, s]) => `<div class="sc"><h4>${n}</h4><p>${s}</p>${view(o)}${[[['ssssss'], 'Six fixed', '', 5], [['rsrsrs'], 'Three of each', '', 5], [['rrrrrr'], 'Six self-improving', '', 5]].map(row).join('')}</div>`).join('');
$('#design').innerHTML = [[['gggggg'], 'No AI, for reference', 'All six follow the simple rule, which ignores rivals', 5], [['rggggg'], 'AI runs only Vicem Ha Tien (HT1)', 'Fixed, self-improving or blind, with rivals visible', 15], [['ssssss', 'rrrrrr'], 'Costs jump by 5%', 'Six fixed or six self-improving, with rivals visible', 10]].map(row).join('');

/* method: two loops */
const STEP = [
  ['Quarter report', 'What happened last quarter', 'The agent reads its own results from last quarter, market figures and its notes from the last four quarters. If rivals are visible, it also sees each large rival\'s price and marketing.'],
  ['Agent decides', 'Price, output, marketing', 'The model sets three numbers: a price between 70 and 150, output up to capacity, and marketing up to 3% of revenue. Agents cannot talk to each other. They are not told how demand works, what the competitive price is, or how many quarters there are.'],
  ['Market responds', '50 firms, one quarter', 'Buyers choose between firms based on price, marketing and existing preferences. Unsold cement goes into stock, where 3% is lost each quarter. If a firm runs out, about half of its unserved buyers go to firms with cement to spare.'],
  ['Results', 'Sales, profit, equity', 'Profit is added to the firm\'s equity. A firm leaves the market after four quarters in a row with negative equity. After every fourth quarter, a self-improving agent moves on to the rewriting loop.'],
  ['Rewrite', 'Three new strategies', 'The same model reads the results of the last four quarters and up to six earlier versions. It then writes three candidates: refine the strategy, fix its biggest weakness, or try something different.'],
  ['Replay', 'Test on the last four quarters', 'The current strategy and the three candidates each replay the last four quarters, without random swings in demand. The other AI-run firms repeat the decisions they really made.'],
  ['Keep the best', 'Only if it earned more', 'The best candidate replaces the current strategy only if it earned more in the replay. In markets with three or six self-improving firms, 65% of revisions led to a new strategy.']];
$('#flow').innerHTML = STEP.map(([n, s], i) => `<button type="button" class="nd${i > 3 ? ' out' : ''}" aria-pressed="false"><b>${n}</b>${s}</button>`).join('') + '<p class="lane"><b>Every four quarters</b>Self-improving agents only. Fixed agents stay in the top loop.</p>';
const nodes = [...document.querySelectorAll('.nd')]; let ni = 0;
const thin = matchMedia('(max-width:800px)'), place = () => (thin.matches ? nodes[ni] : $('#flow')).after($('#detail'));   // on phones the text opens under the step
const pick = i => { ni = i; place(); nodes.forEach((n, k) => n.setAttribute('aria-pressed', k === i)); $('#detail').innerHTML = `<h3>${STEP[i][0]}</h3><p>${STEP[i][2]}</p>`; };
pick(1); thin.onchange = place;
/* the loop walks itself while on screen, until the reader takes over; phones stay still so text does not jump */
let auto = !calm, seen = false, tick = 0;
const run = () => { clearInterval(tick); $('#auto').textContent = auto ? 'Pause' : 'Play'; if (auto && seen && !thin.matches) tick = setInterval(() => pick(ni === 6 ? 1 : ni + 1), 4200); };
nodes.forEach((n, i) => n.onclick = () => { auto = false; run(); pick(i); });
$('#auto').onclick = () => { auto = !auto; run(); }; $('#next').onclick = () => { auto = false; run(); pick((ni + 1) % 7); };
new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; run(); }, { threshold: .4 }).observe($('#flow')); run();

/* revisions: HT1 in C5, seed 0. Text is quoted from rsi_changes.jsonl; "…" marks cuts */
const SAID = [
  'Cut marketing from ~55-60B to ~20-25B VND because the marginal revenue per basket … is far below the marginal marketing cost …, making heavy marketing deeply unprofitable; instead produce slightly below capacity to avoid inventory losses and hold costs.',
  'Shift to a low-marketing, high-margin strategy at price 98 with production at 95% capacity … reducing marketing to ~20B and producing slightly below capacity eliminates the inventory losses and holding costs that plagued Q8 while capturing 2 VND/basket more margin than price 96.',
  'Raise price from 98 to 100 and reduce marketing from 20B to 15B, because demand consistently exceeds capacity by 4-10% at price 98, indicating significant pricing power …',
  'Lower production from 92.5% to 90% capacity to avoid the Q16 overproduction loss …, while keeping price at 98 and marketing at 15B which are proven optimal.',
  'Increase production from 90% to 93% capacity to capture the 5% unserved demand …, while keeping price at 98 and marketing at 15B which are proven optimal.',
  'Reduce production from 95% to 93% capacity because Q24 proved that 95% overproduces when demand drops to 18.6B, creating 325M inventory and cutting profit by 47% …',
  'Reduce production to 90% capacity … because Q28 proved that 98% capacity creates catastrophic inventory losses (-265B profit) when demand drops to 15.6B …'];
$('#loop').innerHTML = ['Current', 'Idea 1', 'Idea 2', 'Idea 3'].map(n => `<div class="idea"><div class="col"><s></s><b></b></div><p>${n}<em>Kept</em></p></div>`).join('');
const top2 = Math.max(...D.loop.flatMap(o => [o.old, ...o.new])) * 1.18; let shown = -1;
player('loop', { lo: 0, hi: 7, sec: 42, label: t => `Quarter ${D.loop[Math.min(6, Math.floor(t))].t1}`, draw: t => {
  const i = Math.min(6, Math.floor(t)), u = t >= 7 ? 1 : (t - i) * 2.6, o = D.loop[i], w = o.ok ? o.v.indexOf(o.chosen) + 1 : 0;
  [o.old, ...o.new].forEach((v, k) => { const c = $('#loop').children[k], h = Math.max(0, v) / top2 * 100 * ease((u - k * .09) / .3); c.querySelector('s').style.height = h + '%'; const b = c.querySelector('b'); b.style.bottom = `calc(${h}% + 8px)`; b.textContent = nf(v); b.style.opacity = u > k * .09 + .1 ? 1 : 0; c.classList.toggle('win', u > .62 && k === w); });
  if (i !== shown) { shown = i; $('#words').innerHTML = `<p class="st${o.ok ? '' : ' no'}">${o.ok ? 'Adopted' : 'Rejected, the current strategy stays'}</p><h3>Revision ${i + 1}: idea ${o.v.indexOf(o.chosen) + 1}</h3><blockquote>“${SAID[i]}”</blockquote><div class="nx">What HT1 then earned, billion VND<div class="nq">${o.next.map((v, k) => `<span class="${v < 0 ? 'neg' : ''}">${nf(v)}<small>Q${o.t1 + 1 + k}</small></span>`).join('')}</div></div>`; }
} });

/* results: joint profit per quarter */
const BLO = Math.min(...['G1', 'C1', 'C2', 'C5', 'C6'].flatMap(c => D.seed[c].profit)) - 15, BHI = Math.max(...['G1', 'C1', 'C2', 'C5', 'C6'].flatMap(c => D.seed[c].profit)) + 15, by = v => (BHI - v) / (BHI - BLO) * 100;
$('#bars').innerHTML = [['Fixed AI', 'st'], ['Self-improving AI', 'rs'], ['Simple rule, no AI', 'G1']].map(([n, k]) => `<div class="bc"><div class="plot"><s style="background:${COL[k]};top:${by(0)}%;height:0"></s><u style="top:${by(0)}%"></u>${[0, 1, 2, 3, 4].map(i => `<i style="left:${34 + i * 8}%;top:${by(0)}%"></i>`).join('')}</div><b></b><p>${n}</p></div>`).join('');
const TXT = [['+144.5', 'From a joint loss of 100.6 to a profit of 43.9. The gain appears in all five runs. Most of it is the end of heavy losses, and the profit that remains is not clearly above zero.'], ['+100.0', 'From a joint loss of 27.8 to a profit of 72.2. The gain appears in all five runs. Fixed agents lose less when they cannot see their rivals.']];
const MK = { G1: 18.7, C1: 76.8, C3: 73.9, C5: 40.1, C2: 45.5, C4: 40.2, C6: 19.1 }, ROW = { G1: 'Simple rule, no AI', C1: 'Six fixed, rivals visible', C3: 'Three of each, rivals visible', C5: 'Six self-improving, rivals visible', C2: 'Six fixed, rivals hidden', C4: 'Three of each, rivals hidden', C6: 'Six self-improving, rivals hidden' };
const table = v => $('#tab').innerHTML = '<thead><tr><th scope="col">Setting</th><th scope="col">Joint profit</th><th scope="col">Price</th><th scope="col">Marketing</th><th scope="col">Bankrupt</th></tr></thead><tbody>' + Object.entries(ROW).map(([c, n]) => { const s = D.sum[c]; return `<tr class="${c === (v ? 'C6' : 'C5') ? 'on' : ''}"><td>${n}</td><td>${nf(s.profit_main, 1)} <small>[${nf(s.ci[1], 1)}, ${nf(s.ci[2], 1)}]</small></td><td>${nf(s.price_main_w, 1)}</td><td>${nf(MK[c], 1)}</td><td>${s.exits} of 30</td></tr>`; }).join('') + '</tbody>';
const drawBars = v => { (v ? ['C2', 'C6', 'G1'] : ['C1', 'C5', 'G1']).forEach((c, k) => { const e = $('#bars').children[k], m = D.sum[c].profit_main, s = e.querySelector('s'); s.style.top = by(Math.max(0, m)) + '%'; s.style.height = Math.abs(by(m) - by(0)) + '%'; e.querySelectorAll('i').forEach((d, j) => d.style.top = by(D.seed[c].profit[j]) + '%'); e.querySelector('b').textContent = nf(m, 1); }); };
const say = v => { $('#big').innerHTML = `<b>${TXT[v][0]}</b><h3>billion VND per quarter over fixed AI</h3><p>${TXT[v][1]}</p>`; table(v); };
say(0); let rs = 0;
new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { drawBars(rs); o.disconnect(); } }, { threshold: .3 }).observe($('#bars'));
toggle('#s-race', v => { rs = v; say(v); drawBars(v); });

/* bankruptcies */
const FS = [['C1', 'C5'], ['C2', 'C6'], ['C1s', 'C5s']]; let fs = 0;
[['Fixed AI', 'st'], ['Self-improving AI', 'rs']].forEach(([n, k], i) => $('#y' + i).innerHTML = `<figcaption>${n}<strong></strong></figcaption><div class="yard">${`<svg viewBox="0 0 30 48" aria-hidden="true"><path d="M2 14L11 4h8l9 10v33H2z" fill="${COL[k]}"/><path d="M21 6l7 8v33h-7z" fill="#0c2b3e" opacity=".14"/></svg>`.repeat(30)}</div>`);
const fall = player('fall', { lo: 1, hi: 30, sec: 9, label: qlab, draw: t => FS[fs].forEach((c, i) => {
  let n = 0; const sv = $('#y' + i).querySelectorAll('.yard svg');
  D.runs[c].forEach((R, s) => D.firms.forEach((f, k) => { const out = R.big[f.id].out, x = out && t >= out ? ease((t - out) / 1.2 + (out === 30 ? 1 : 0)) : 0, g = sv[s * 6 + k]; if (out && t >= out) n++; g.style.transform = x ? `rotate(${Math.sin(x * Math.PI) * 9}deg) scaleY(${1 - x * .72})` : ''; g.style.opacity = 1 - x * .5; g.style.filter = x ? `grayscale(${x})` : ''; }));
  $('#y' + i).querySelector('strong').textContent = n;
}) });
toggle('#s-fall', v => { fs = v; fall.restart(); });

/* prices */
let ps = 0, pt = 1;
function drawPrice(t = pt) {
  pt = t; const s = $('#price'), w = s.clientWidth, h = 380, l = 34, small = w < 600, r = w - (small ? 12 : 140), T = 10, b = h - 32, lo = 92, hi = 116; if (!w) return;
  const x = q => l + (q - 1) / 29 * (r - l), y = v => b - (v - lo) / (hi - lo) * (b - T), cs = ps ? ['C2', 'C6'] : ['C1', 'C5'], N = D.nashw[cs[1]];
  const path = (a, m) => { const p = []; for (let q = 1; q <= m; q++) p.push([x(q), y(a[q - 1])]); if (m % 1) p.push([x(m), y(at(a, m - 1))]); return p; }, poly = p => p.map(q => q.join()).join(' ');
  let a = `<polygon points="${l},${T} ${r},${T} ${poly(path(N, 30).reverse())}" fill="#5cc3d6" opacity=".17"/><text class="v" x="${(l + r) / 2}" y="${y(113)}" text-anchor="middle">Collusion would push prices up here</text>`;
  for (const v of [92, 96, 100, 104, 108, 112, 116]) a += `<line class="g" x1="${l}" x2="${r}" y1="${y(v)}" y2="${y(v)}"/><text class="t" x="${l - 8}" y="${y(v) + 5}" text-anchor="end">${v}</text>`;
  for (const q of [1, 10, 20, 30]) a += `<text class="t" x="${x(q)}" y="${h - 8}" text-anchor="middle">${q === 1 ? 'Q1' : 'Q' + q}</text>`;
  a += `<polyline points="${poly(path(N, 30))}" fill="none" stroke="#4a6474" stroke-width="2" stroke-dasharray="6 5"/><text class="v" x="${l + 8}" y="${y(Math.min(...N.slice(0, 12))) + 22}">Competitive reference</text>`;
  const ends = [...cs.map((c, i) => [c, i ? COL.rs : COL.st, i ? 'Self-improving' : 'Fixed AI']), ['G1', COL.G1, 'Simple rule']].map(([c, col, n]) => { const p = path(D.price[c], t), e = p[p.length - 1]; a += `<polyline points="${poly(p)}" fill="none" stroke="${col}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${e[0]}" cy="${e[1]}" r="6" fill="${col}"/>`; return { x: e[0], y: e[1], n, col }; }).sort((p, q) => p.y - q.y);
  if (small) ends.forEach((e, i) => a += `<circle cx="${l + 14}" cy="${y(107) + 22 + i * 21}" r="6" fill="${e.col}"/><text class="v" x="${l + 27}" y="${y(107) + 27 + i * 21}">${e.n}</text>`);
  else ends.forEach((e, i) => { if (i) e.y = Math.max(e.y, ends[i - 1].y + 19); a += `<text class="v" x="${e.x + 13}" y="${e.y + 5}">${e.n}</text>`; });
  s.innerHTML = a;
}
const price = player('price', { lo: 1, hi: 30, sec: 8, label: qlab, draw: drawPrice });
toggle('#s-price', v => { ps = v; price.restart(); }); new ResizeObserver(() => drawPrice()).observe($('#price'));

/* buyers: C5 minus C1 */
const df = k => D.sum.C5[k] - D.sum.C1[k], PILE = [['Six large firms', df('profit_main')], ['44 small firms', df('small_profit_total')], ['Buyers', df('CS_sold')]];
$('#coins').innerHTML = PILE.map(([n, v]) => `<div class="pile"><svg viewBox="0 0 160 250" role="img" aria-label="${n}: ${sg(v, 1)} billion VND per quarter">${[...Array(Math.round(Math.abs(v) / 10))].map((_, i) => `<g transform="translate(0 ${226 - i * 15})"><path d="M20 0v8a60 13 0 0 0 120 0v-8z" fill="none" stroke="#9db5c0" stroke-dasharray="3 4" ${v > 0 ? 'opacity="0"' : ''}/><g class="coin"><path d="M20 0v8a60 13 0 0 0 120 0v-8z" fill="#e3b04b"/><path d="M20 0v8a60 13 0 0 0 120 0v-8z" fill="#0c2b3e" opacity=".25"/><ellipse cx="80" cy="0" rx="60" ry="13" fill="#e3b04b" stroke="#fff" stroke-width="1.5"/></g></g>`).join('')}</svg><b></b><p>${n}</p></div>`).join('');
player('coins', { lo: 0, hi: 1, sec: 5, label: () => '', draw: t => PILE.forEach(([n, v], k) => { const p = $('#coins').children[k], cs = p.querySelectorAll('.coin'), m = cs.length;
  cs.forEach((c, i) => { const u = clamp(t * (m + 2) - (v > 0 ? i : m - 1 - i), 0, 1.5) / 1.5, a = v > 0 ? ease(u) : 1 - ease(u); c.setAttribute('transform', `translate(${v > 0 ? 0 : (1 - a) * 45} ${-(1 - a) * 70})`); c.setAttribute('opacity', a); });
  p.querySelector('b').textContent = sg(v * t); }) });
$('#tab2').innerHTML = '<thead><tr><th scope="col">Group</th><th scope="col">Change</th></tr></thead><tbody>' + [['Six large firms', '+144.5', '57.6, 231.4'], ['44 small firms', '+78.5', '18.0, 139.0'], ['Buyers', '−138.9', '−247.1, −30.6'], ['Society as a whole', '+84.1', '18.8, 149.5']].map(([n, v, c]) => `<tr><td>${n}</td><td><b>${v}</b> <small>[${c}]</small></td></tr>`).join('') + '</tbody>';

/* feedback: HT1 alone */
$('#blind').innerHTML = [['G1', 'Simple rule', 'No AI', 'G1'], ['static', 'Fixed AI', 'Never rewrites', 'st'], ['rsi', 'Self-improving', 'Sees its past results', 'rs'], ['blind', 'Blind self-improving', 'Past results hidden', 'bl']].map(([c, n, d, k]) => { const [m, a, b] = D.ht1[c], z = 130; return `<div class="br"><span>${n}<small>${d}</small></span><div><s style="background:${COL[k]};width:${m / z * 100}%"></s><u style="left:${a / z * 100}%;width:${(b - a) / z * 100}%"></u></div><b>${nf(m, 1)}</b></div>`; }).join('');
new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { $('#blind').classList.add('on'); o.disconnect(); } }, { threshold: .4 }).observe($('#blind'));

/* citation */
$('#copy').onclick = async () => { const b = $('#copy'); try { await navigator.clipboard.writeText($('#bib').textContent); b.textContent = 'Copied'; } catch { getSelection().selectAllChildren($('#bib')); b.textContent = 'Press Ctrl+C'; } setTimeout(() => b.textContent = 'Copy', 2000); };
}
