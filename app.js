{
const D = window.DATA, $ = s => document.querySelector(s), NS = [...Array(30)].map((_, i) => i + 1);
const COL = { G1: '#7f8aa0', st: '#d95f1e', mx: '#12a07a', rs: '#2458d3', bl: '#7d55b8' };
const nf = (x, d = 0) => { const s = Math.abs(x).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }); return (x < 0 && Number(Math.abs(x).toFixed(d)) ? '−' : '') + s; };
const sg = (x, d = 0) => (Number(x.toFixed(d)) > 0 ? '+' : '') + nf(x, d);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const NAME = { G1: 'Simple rule, no AI', C1: '6 fixed, rivals visible (C1)', C3: '3 fixed + 3 self-improving, rivals visible (C3)', C5: '6 self-improving, rivals visible (C5)', C2: '6 fixed, rivals hidden (C2)', C4: '3 fixed + 3 self-improving, rivals hidden (C4)', C6: '6 self-improving, rivals hidden (C6)', C1s: '6 fixed, with cost shock', C5s: '6 self-improving, with cost shock', static: 'Only HT1 uses AI: fixed', rsi: 'Only HT1 uses AI: self-improving', blind: 'Only HT1 uses AI: blind' };
const HALF = ['HT1', 'BTS', 'HOM'];
const kind = (c, f) => c === 'G1' ? 'G1' : /^(static|rsi|blind)$/.test(c) ? (f !== 'HT1' ? 'G1' : { static: 'st', rsi: 'rs', blind: 'bl' }[c]) : /^C[12]/.test(c) ? 'st' : /^C[56]/.test(c) ? 'rs' : HALF.includes(f) ? 'rs' : 'st';
const ccol = c => c === 'G1' ? COL.G1 : /[12]/.test(c[1]) ? COL.st : /[34]/.test(c[1]) ? COL.mx : COL.rs;
const legend = (id, a) => $(id).innerHTML = a.map(([c, n]) => `<span><i style="background:${c}"></i>${n}</span>`).join('');
const avg = a => a.reduce((x, y) => x + y, 0) / a.length;

/* tooltip */
const tip = $('#tip');
const showTip = (e, t) => { tip.textContent = t; tip.hidden = false; const r = tip.getBoundingClientRect(); let x = e.clientX + 14, y = e.clientY + 14; if (x + r.width > innerWidth - 8) x = e.clientX - r.width - 14; if (y + r.height > innerHeight - 8) y = e.clientY - r.height - 14; tip.style.transform = `translate(${Math.max(8, x)}px,${Math.max(8, y)}px)`; };
const hideTip = () => tip.hidden = true;
addEventListener('scroll', hideTip, { passive: true });
document.addEventListener('pointermove', e => { const t = e.target.closest?.('[data-tip]'); if (t) showTip(e, t.dataset.tip); else if (!e.target.closest?.('[data-line]')) hideTip(); });
const reg = (sel, fn) => { const s = $(sel), f = () => s.clientWidth && fn(s, s.clientWidth, +s.getAttribute('height')); new ResizeObserver(f).observe(s); return f; };

/* hero */
$('#hero').innerHTML = [['AI with fixed instructions', -101, '#f0874f'], ['Self-improving AI', 44, '#7ea6ff'], ['Simple rule, no AI', 155, '#c3cbdb']].map(([n, v, c]) => `<div class="hb"><p><span>${n}</span><b>${sg(v)}</b></p><div class="tk"><s style="background:${c};width:${Math.abs(v) / 160 * 60 * (v < 0 ? 1 : 1)}%;${v < 0 ? 'right:60%' : 'left:40%'}"></s></div></div>`).join('');

/* setup */
$('#flow').innerHTML = [['Firms decide', 'Each firm sets a price, an output and a marketing budget.'], ['Buyers choose', 'They weigh price, brand and marketing. Demand also has random ups and downs.'], ['Firms sell', 'If a firm runs out, half of its unserved buyers look for another firm.'], ['Books close', 'Profit changes equity. Next quarter, each firm sees its results and decides again.']].map(([a, b]) => `<li><h4>${a}</h4><p>${b}</p></li>`).join('');
const cell = c => `<td><span class="dots">${D.firms.map(f => `<i style="background:${COL[kind(c, f.id)]}"></i>`).join('')}</span><b>${c}</b></td>`;
$('#cond').innerHTML = `<tr><th scope="row">Rivals visible<small>Firms see each large rival's price and marketing</small></th>${['C1', 'C3', 'C5'].map(cell).join('')}</tr><tr><th scope="row">Rivals hidden<small>Firms see only the average price and total sales</small></th>${['C2', 'C4', 'C6'].map(cell).join('')}</tr>`;

/* silos */
const W = 600, X = (() => { let x = 28; return D.firms.map(f => { const w = 44 + f.q * 3.6, o = { x, w }; x += w + 22; return o; }); })();
const TOP = 78, BOT = 262, SC = (BOT - TOP) / 125;
const side = i => ({ c: $('#s' + i).value, s: +$('#seed').value });
function plant(i) {
  const { c } = side(i);
  $('#pl' + i).innerHTML = `<figcaption><b>${NAME[c].replace(/ \(C\d\)/, '')}</b><span class="total">Total profit so far<strong></strong></span></figcaption>
  <svg class="silo" viewBox="0 0 ${W} 336" role="img" aria-label="Equity, price and profit of the six large firms: ${NAME[c]}"><line x1="0" x2="${W}" y1="${BOT}" y2="${BOT}" stroke="#97a2b8" stroke-width="2"/>` +
  D.firms.map((f, k) => { const { x, w } = X[k], m = x + w / 2, p = `M${x} ${TOP}L${m - 8} ${TOP - 24}h16L${x + w} ${TOP}V${BOT}H${x}Z`;
    return `<g data-f="${f.id}"><clipPath id="cp${i}${k}"><path d="${p}"/></clipPath><g clip-path="url(#cp${i}${k})"><rect x="${x}" y="40" width="${w}" height="${BOT - 40}" fill="#eef1f7"/><rect class="f" x="${x}" width="${w}" y="${BOT}" height="0" fill="${COL[kind(c, f.id)]}"/><rect x="${x + w * .74}" y="40" width="${w * .26}" height="${BOT - 40}" fill="#121b33" opacity=".12"/></g>
    <path class="o" d="${p}" fill="none" stroke="#515c75" stroke-width="2"/><line x1="${x}" x2="${x + w}" y1="${BOT - 100 * SC}" y2="${BOT - 100 * SC}" stroke="#121b33" stroke-width="1.5" stroke-dasharray="5 4"/>
    <text class="pr" x="${m}" y="42"></text><text x="${m}" y="${BOT + 23}">${f.id}</text><text class="sm g1t" x="${m}" y="${BOT + 46}"></text><text class="sm g2t" x="${m}" y="${BOT + 67}"></text></g>`; }).join('') + '</svg>';
}
function frame() {
  const t = +$('#q').value; $('#qlab').textContent = `Quarter ${t} of 30`;
  for (const i of [0, 1]) {
    const { c, s } = side(i), R = D.runs[c][s], root = $('#pl' + i); let sum = 0;
    for (const f of D.firms) {
      const b = R.big[f.id], g = root.querySelector(`[data-f=${f.id}]`), out = b.out && t >= b.out, e = out ? 0 : Math.max(0, Math.min(125, b.e[t - 1]));
      for (let k = 0; k < t; k++) sum += b.g[k] || 0;
      const r = g.querySelector('.f'); r.setAttribute('y', BOT - e * SC); r.setAttribute('height', e * SC);
      g.querySelector('.pr').textContent = out || b.p[t - 1] == null ? '' : nf(b.p[t - 1], b.p[t - 1] % 1 ? 1 : 0);
      g.querySelector('.g1t').textContent = out ? 'bankrupt' : sg(b.g[t - 1]);
      g.querySelector('.g2t').textContent = out ? 'in Q' + b.out : b.e[t - 1] + '%';
      g.querySelector('.o').setAttribute('stroke-dasharray', out ? '4 5' : 'none'); g.style.opacity = out ? .6 : 1;
    }
    root.querySelector('strong').textContent = sg(sum) + ' bn';
  }
}
let timer = 0;
const icon = () => { $('#play').innerHTML = `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="${timer ? 'M4 3h4v14H4zM12 3h4v14h-4z' : 'M5 2l13 8-13 8z'}"/></svg>`; $('#play').setAttribute('aria-label', timer ? 'Pause' : 'Play'); };
const stop = () => { clearInterval(timer); timer = 0; icon(); };
const play = () => { if (+$('#q').value >= 30) $('#q').value = 1; timer = setInterval(() => { const q = $('#q'); q.value = +q.value + 1; frame(); if (+q.value >= 30) stop(); }, 650); icon(); frame(); };
$('#s0').innerHTML = $('#s1').innerHTML = Object.entries(NAME).map(([k, n]) => `<option value="${k}">${n}</option>`).join(''); $('#s0').value = 'C1'; $('#s1').value = 'C5';
let auto = !calm;
$('#play').onclick = () => { auto = false; timer ? stop() : play(); };
$('#q').oninput = () => { auto = false; stop(); frame(); };
$('#s0').onchange = () => { plant(0); frame(); }; $('#s1').onchange = () => { plant(1); frame(); }; $('#seed').onchange = frame;
plant(0); plant(1); if (calm) $('#q').value = 30; frame(); icon();
new IntersectionObserver(e => { const on = e[e.length - 1].isIntersecting; if (!on && timer) stop(); else if (on && auto && !timer && +$('#q').value < 30) play(); }, { threshold: .4 }).observe($('#stage'));

/* strategy loop */
const CH = [['Price 97, marketing at 60% of its limit, output at 97% of capacity', 'Cut marketing from 55–60 to 20–25 billion', 'Price 97, marketing at about 1% of revenue'],
['Lower price from 96 to 94, marketing at 60% of its limit', 'Keep price 96, cut marketing to 30 billion', 'Price 98, marketing 20 billion, output at 95% of capacity'],
['Price from 98 to 99, marketing from 20 to 15 billion', 'Price from 98 to 99, rest unchanged', 'Price from 98 to 100, marketing from 20 to 15 billion'],
['Price 98, output down to 90% of capacity', 'Output up to 95% of capacity', 'Price 98, output 95%, marketing 20 billion'],
['Output from 90% to 91% of capacity', 'Output from 90% to 92% of capacity', 'Output from 90% to 93% of capacity'],
['Output from 95% to 93% of capacity', 'Cap output at 93% of capacity', 'Output down to 92% of capacity'],
['Output from 93% to 90% of capacity', 'Output down to 90%, because of heavy stock in quarter 28', 'Output down to 88% to avoid stock']];
const MODE = ['Small improvement', 'Fix the biggest weakness', 'Something different'];
let cy = 1;
const qrows = (t0, g, p) => g.map((v, k) => `<div class="qrow"><span>Quarter ${t0 + k}, price ${nf(p[k])}</span><b>${sg(v)}</b></div>`).join('');
function loop() {
  const o = D.loop[cy], w = o.ok ? o.v.indexOf(o.chosen) : -1;
  $('#cyc').innerHTML = D.loop.map((z, i) => `<button aria-pressed="${i === cy}" data-i="${i}">After Q${z.t1}</button>`).join('');
  $('#loop').innerHTML = `<li><h3>1. Play four quarters</h3>${qrows(o.t0, o.live, o.price)}<p class="note">HT1's profit, billion VND. Average ${sg(avg(o.live))}.</p></li>
  <li><h3>2. Replay them with each strategy</h3><div class="ver ${w < 0 ? 'win' : ''}"><b>Current strategy</b><span>${w < 0 ? 'Kept: no new version did better' : 'Replaced'}</span><strong>${sg(o.old)}</strong></div>${CH[cy].map((c, i) => `<div class="ver ${i === w ? 'win' : ''}"><b>${MODE[i]}${i === w ? ': adopted' : ''}</b><span>${c}</span><strong>${sg(o.new[i])}</strong></div>`).join('')}<p class="note">Average replayed profit, billion VND per quarter. Random demand is switched off.${o.new.some(v => v === o.old) && w >= 0 ? ' Scores are rounded; the adopted one is slightly higher.' : ''}</p></li>
  <li><h3>3. Play on for real</h3>${qrows(o.t1 + 1, o.next, o.nprice)}<p class="note">Average ${sg(avg(o.next))}. ${cy === 2 ? 'The version that won the replay met a sharp drop in demand in quarter 13.' : 'A good replay score did not reliably predict real profit.'}</p></li>`;
}
$('#cyc').onclick = e => { const b = e.target.closest('button'); if (b) { cy = +b.dataset.i; loop(); $(`#cyc [data-i="${cy}"]`).focus(); } };
loop();

/* horizontal bars: rows = [{g: group title} | {n, v, lo, hi, c, tip}] */
function bars(sel, rows, lo, hi, { d = 0, sign = 1 } = {}) {
  const x = v => (v - lo) / (hi - lo) * 100, z = x(0);
  $(sel).className = 'bars'; $(sel).innerHTML = rows.map(r => r.g ? `<p class="gr">${r.g}</p>` : `<div class="row" ${r.tip ? `data-tip="${r.tip}"` : ''}><span>${r.n}</span><span class="tk" style="--z:${z}%"><s style="background:${r.c};left:${Math.min(z, x(r.v))}%;width:${Math.abs(x(r.v) - z)}%;border-radius:${r.v < 0 ? '4px 0 0 4px' : '0 4px 4px 0'}"></s>${r.lo == null ? '' : `<u style="left:${x(r.lo)}%;width:${x(r.hi) - x(r.lo)}%"></u>`}</span><b>${sign ? sg(r.v, d) : nf(r.v, d)}</b></div>`).join('');
}
const S = ['6 fixed', '3 + 3 mixed', '6 self-improving'], SETS = [['Rivals visible', ['C1', 'C3', 'C5']], ['Rivals hidden', ['C2', 'C4', 'C6']]];
const six = f => SETS.flatMap(([g, cs]) => [{ g }, ...cs.map((c, i) => ({ n: S[i], c: ccol(c), ...f(c) }))]);
const pt = (c, a) => ({ v: a[0], lo: a[1], hi: a[2], tip: `${NAME[c]}\nAverage ${sg(a[0], 1)} billion VND per quarter\n95% interval: ${nf(a[1], 1)} to ${nf(a[2], 1)}` });
bars('#c1', [{ g: 'Reference' }, { n: 'Simple rule, no AI', c: COL.G1, ...pt('G1', D.sum.G1.ci) }, ...six(c => pt(c, D.sum[c].ci))], -150, 240);
bars('#exits', six(c => ({ v: D.sum[c].exits, tip: `${NAME[c]}\n${D.sum[c].exits} of 30 firms went bankrupt` })), 0, 7, { sign: 0 });
bars('#c3', [['G1', 'Simple rule', 'G1'], ['static', 'Fixed', 'st'], ['rsi', 'Self-improving', 'rs'], ['blind', 'Blind', 'bl']].map(([c, n, k]) => ({ n, c: COL[k], ...pt(c, D.ht1[c]) })), 0, 130);
bars('#cuts', six(c => ({ v: D.sum[c].price_cut_rounds })), 0, 6.2, { d: 1, sign: 0 });
const UP = { C1: 4.2, C3: 2.2, C5: 2.2, C2: 5.6, C4: 4.8, C6: 4.0 };   // Table 15 of the paper
bars('#ups', six(c => ({ v: UP[c] })), 0, 6.2, { d: 1, sign: 0 });
$('#wel').innerHTML = ['Buyers', '44 small firms', '6 large firms'].map((n, i) => `<div><h3>${n}</h3><div id="w${i}"></div></div>`).join('');
['CS_sold', 'small_profit_total', 'profit_main'].forEach((k, i) => bars('#w' + i, six(c => ({ v: D.sum[c][k] - D.sum.G1[k] })), -270, 370));

/* lines */
function lines(s, w, h, o) {
  const l = 38, r = w - (o.pad ?? 12), t = 16, b = h - 44, n = o.x.length, x = i => l + i / (n - 1) * (r - l), y = v => b - (v - o.lo) / (o.hi - o.lo) * (b - t); let a = '';
  for (let v = o.lo; v <= o.hi + 1e-9; v += o.step) a += `<line class="g" x1="${l}" x2="${r}" y1="${y(v)}" y2="${y(v)}"/><text class="t" x="${l - 8}" y="${y(v) + 5}" text-anchor="end">${nf(v)}</text>`;
  o.x.forEach((v, i) => { if (o.tick(i)) a += `<text class="t" x="${x(i)}" y="${b + 21}" text-anchor="middle">${v}</text>`; });
  a += `<text class="t" x="${(l + r) / 2}" y="${h - 3}" text-anchor="middle">${o.xt}</text>`;
  for (const z of o.series) { a += `<polyline points="${z.v.map((v, i) => `${x(i)},${y(v)}`).join(' ')}" fill="none" stroke="${z.c}" stroke-width="${z.ref ? 1.5 : 2.5}" ${z.dash ? 'stroke-dasharray="6 4"' : ''} stroke-linejoin="round"/>`; if (!z.ref) a += `<circle cx="${x(n - 1)}" cy="${y(z.v[n - 1])}" r="4.5" fill="${z.c}"/>`; if (z.end) a += `<text class="v" x="${x(n - 1) + 10}" y="${y(z.v[n - 1]) + 5 + (z.dy || 0)}">${z.end}</text>`; if (z.lab) a += `<text class="v" x="${l + 6}" y="${y(Math.max(...z.v.slice(0, 12))) - 9}">${z.lab}</text>`; }
  s.innerHTML = a + `<line class="cx" y1="${t}" y2="${b}" stroke="#97a2b8" visibility="hidden"/><rect data-line x="${l - 10}" y="0" width="${r - l + 20}" height="${b + 10}" fill="transparent"/>`;
  const hit = s.lastChild, cross = s.querySelector('.cx');
  hit.onpointermove = e => { const i = Math.max(0, Math.min(n - 1, Math.round((e.clientX - s.getBoundingClientRect().left - l) / (r - l) * (n - 1)))); cross.setAttribute('x1', x(i)); cross.setAttribute('x2', x(i)); cross.setAttribute('visibility', 'visible'); showTip(e, `${o.xn(i)}\n` + o.series.map(z => `${z.n}: ${nf(z.v[i], o.d)}`).join('\n')); };
  hit.onpointerleave = () => { cross.setAttribute('visibility', 'hidden'); hideTip(); };
}
legend('#lg2', [[COL.st, '6 fixed'], [COL.rs, '6 self-improving'], [COL.G1, 'Simple rule']]);
reg('#c2', (s, w, h) => lines(s, w, h, { x: [1, 2, 3, 4, 5, 6, 7], xt: 'Four-quarter cycle', xn: i => `Quarters ${i * 4 + 1} to ${i * 4 + 4}`, tick: () => 1, lo: 0, hi: 120, step: 30, pad: 38, d: 0, series: [{ n: '6 fixed', c: COL.st, v: D.mkt.C1, end: nf(D.mkt.C1[6]) }, { n: '6 self-improving', c: COL.rs, v: D.mkt.C5, end: nf(D.mkt.C5[6]), dy: -5 }, { n: 'Simple rule', c: COL.G1, v: D.mkt.G1, end: nf(D.mkt.G1[6]), dy: 8 }] }));
let sc = 0;
const drawP = reg('#c4', (s, w, h) => { const cs = SETS[sc][1]; legend('#lg4', cs.map((c, i) => [ccol(c), S[i]]));
  lines(s, w, h, { x: NS, xt: 'Quarter', xn: i => 'Quarter ' + (i + 1), tick: i => !((i + 1) % 5) || !i, lo: 92, hi: 112, step: 4, d: 1, series: [{ n: 'Competitive reference', c: '#515c75', v: D.nashw[cs[2]], dash: 1, ref: 1, lab: 'Competitive (Nash) reference' }, { n: '2025 price', c: COL.G1, v: D.price.G1, ref: 1, lab: '2025 price, kept by the simple rule' }, ...cs.map((c, i) => ({ n: S[i], c: ccol(c), v: D.price[c] }))] }); });
$('#scn').onclick = e => { const b = e.target.closest('button'); if (!b) return; [...$('#scn').children].forEach(x => x.setAttribute('aria-pressed', x === b)); sc = b.dataset.v - 1; drawP(); };

/* price lab */
const L = D.lab, share = (p, r) => { const a = L.s1 * Math.exp(-(p - 100) / L.mu), b = L.sMain * Math.exp(-(r - 100) / L.mu); return a / (a + b + L.sSmall + L.s0); };
function quarter(p, r, bad) { const d = L.M * share(p, r), q = Math.min(d, L.K), dd = bad ? d * .82 : d, b = Math.min(q, dd); return { d: dd, q, b, left: q - b, g: p * b - L.c * q - L.kappa / 2 * q * q / L.K - L.F - L.m - .005 * L.c * (q - b) }; }
const drawLab = reg('#labsvg', (s, w, h) => {
  const p = +$('#p1').value, r = +$('#p2').value, bad = $('#bad').checked, l = 46, R = w - 12, t = 34, b = h - 44, lo = -400, hi = 400;
  const x = v => l + (v - 85) / 45 * (R - l), y = v => b - (Math.max(lo, Math.min(hi, v)) - lo) / (hi - lo) * (b - t);
  const pts = []; let best = 85, bg = -1e9; for (let v = 85; v <= 130; v += .5) { const g = quarter(v, r, bad).g; pts.push(`${x(v)},${y(g)}`); if (g > bg) { bg = g; best = v; } }
  const now = quarter(p, r, bad), edge = x(best) > w * .6;
  s.innerHTML = [-400, -200, 0, 200, 400].map(v => `<line class="g" x1="${l}" x2="${R}" y1="${y(v)}" y2="${y(v)}"/><text class="t" x="${l - 8}" y="${y(v) + 5}" text-anchor="end">${nf(v)}</text>`).join('') + [90, 100, 110, 120, 130].map(v => `<text class="t" x="${x(v)}" y="${b + 21}" text-anchor="${v === 130 ? 'end' : 'middle'}">${v}</text>`).join('') + `<text class="t" x="${(l + R) / 2}" y="${h - 3}" text-anchor="middle">HT1's price</text>` +
    `<line x1="${x(best)}" x2="${x(best)}" y1="${t}" y2="${b}" stroke="#515c75" stroke-width="1.5" stroke-dasharray="6 4"/><text class="v" x="${x(best) + (edge ? -8 : 0)}" y="${t - 11}" text-anchor="${edge ? 'end' : 'middle'}">Most profitable: ${nf(best, best % 1 ? 1 : 0)}</text><polyline points="${pts.join(' ')}" fill="none" stroke="${COL.rs}" stroke-width="3" stroke-linejoin="round"/><circle cx="${x(p)}" cy="${y(now.g)}" r="9" fill="${COL.st}" stroke="#fff" stroke-width="3"/>`;
  $('#o1').textContent = nf(p, 1); $('#o2').textContent = nf(r, 1);
  $('#labout').innerHTML = [['Buyers want', nf(now.d, 1) + ' bn baskets'], ['HT1 produces', nf(now.q, 1) + ' bn baskets'], ['Unsold stock', nf(now.left, 1) + ' bn baskets'], ['Profit this quarter', sg(now.g) + ' bn VND']].map(([a, c]) => `<div><dt>${a}</dt><dd>${c}</dd></div>`).join('');
});
for (const i of ['#p1', '#p2', '#bad']) $(i).oninput = drawLab;

$('#copy').onclick = async () => { try { await navigator.clipboard.writeText($('#bib').textContent); $('#copy').textContent = 'Copied'; } catch { getSelection().selectAllChildren($('#bib')); $('#copy').textContent = 'Selected, press Ctrl+C'; } };
const links = [...document.querySelectorAll('.nav nav a')], spy = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) links.forEach(a => a.classList.toggle('on', a.hash === '#' + e.target.id)); }), { rootMargin: '-40% 0px -55% 0px' });
links.forEach(a => spy.observe($(a.hash)));
}
