{
const D = window.DATA, $ = s => document.querySelector(s);
const COL = { G1: '#7f8aa0', st: '#d95f1e', rs: '#2458d3', mx: '#12a07a', bl: '#7d55b8' };
const nf = (x, d = 0) => (x < 0 && Number(Math.abs(x).toFixed(d)) ? '−' : '') + Math.abs(x).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const sg = (x, d = 0) => (Number(x.toFixed(d)) > 0 ? '+' : '') + nf(x, d);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const avg = a => a.reduce((x, y) => x + y, 0) / a.length, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = x => 1 - (1 - clamp(x)) ** 3;
const at = (a, t) => { const i = clamp(Math.floor(t), 0, a.length - 1), j = Math.min(i + 1, a.length - 1); return a[i] + (a[j] - a[i]) * clamp(t - i); };   // linear between quarters

/* one player per scene: play/pause + scrub, starts once when scrolled into view */
const all = [];
function player(id, { lo, hi, sec, draw, label }) {
  const box = $('#p-' + id), bt = document.createElement('button'), r = document.createElement('input'), o = document.createElement('output');
  Object.assign(r, { type: 'range', min: lo, max: hi, step: .01, value: calm ? hi : lo }); r.setAttribute('aria-label', 'Position in the animation'); r.value = calm ? hi : lo;
  box.append(bt, r, o);
  let raf = 0, last = 0, t = calm ? hi : lo, fresh = !calm;
  const show = () => { r.value = t; o.textContent = label(t); r.setAttribute('aria-valuetext', o.textContent); draw(t); };
  const icon = () => { bt.innerHTML = `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="${raf ? 'M4 3h4v14H4zM12 3h4v14h-4z' : t >= hi ? 'M10 3a7 7 0 1 0 7 7h-2.5A4.5 4.5 0 1 1 10 5.500V8.500L15 4.250 10 0z' : 'M5 2l13 8-13 8z'}"/></svg>`; bt.setAttribute('aria-label', raf ? 'Pause' : t >= hi ? 'Replay' : 'Play'); };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; icon(); };
  const step = n => { t = Math.min(hi, t + Math.min(250, n - last) / 1000 * (hi - lo) / sec); last = n; show(); if (t >= hi) stop(); else raf = requestAnimationFrame(step); };
  const play = () => { if (t >= hi) t = lo; all.forEach(p => p.stop()); last = performance.now(); raf = requestAnimationFrame(step); icon(); };
  bt.onclick = () => { fresh = false; raf ? stop() : play(); };
  r.oninput = () => { fresh = false; stop(); t = +r.value; show(); icon(); };
  const p = { stop, show, restart: () => { t = calm ? hi : lo; show(); if (!calm) play(); } }; all.push(p);
  new IntersectionObserver(e => { const on = e[e.length - 1].isIntersecting; if (!on && raf) { stop(); fresh = true; } else if (on && fresh && !raf && t < hi) { fresh = false; play(); } }, { threshold: .55 }).observe(box.closest('section').querySelector('.pl').previousElementSibling);
  show(); icon(); return p;
}
const toggle = (id, fn) => $(id).onclick = e => { const b = e.target.closest('button'); if (!b) return; [...$(id).children].forEach(x => x.setAttribute('aria-pressed', x === b)); fn(+b.dataset.v); };
const qlab = t => 'Quarter ' + Math.floor(t);

/* 1. market: one recorded run, fixed vs self-improving */
const RUN = [0, 1, 2, 3, 4].filter(s => D.seed.C1.exits[s] > 0).sort((a, b) => Math.abs(D.seed.C1.profit[a] - D.sum.C1.profit_main) - Math.abs(D.seed.C1.profit[b] - D.sum.C1.profit_main))[0];   // closest to the average
const W = 600, TOP = 60, BOT = 270, SC = (BOT - TOP) / 125, X = (() => { let x = 28; return D.firms.map(f => { const w = 44 + f.q * 3.6, o = { x, w }; x += w + 22; return o; }); })();
const SIDES = [['C1', 'Fixed AI', '#f0874f'], ['C5', 'Self-improving AI', '#7ea6ff']];
SIDES.forEach(([c, n, col], i) => {
  $('#pl' + i).innerHTML = `<figcaption>${n}<strong></strong></figcaption><svg class="silo" viewBox="0 0 ${W} 305" role="img" aria-label="${n}: equity of six firms over 30 quarters">` + D.firms.map((f, k) => { const { x, w } = X[k], m = x + w / 2, p = `M${x} ${TOP}L${m - 8} ${TOP - 24}h16L${x + w} ${TOP}V${BOT}H${x}Z`;
    return `<g data-f="${f.id}"><g class="fall"><clipPath id="c${i}${k}"><path d="${p}"/></clipPath><g clip-path="url(#c${i}${k})"><rect x="${x}" y="30" width="${w}" height="240" fill="#ffffff14"/><rect class="f" x="${x}" width="${w}" fill="${col}"/><rect x="${x + w * .74}" y="30" width="${w * .26}" height="240" fill="#0b1535" opacity=".2"/></g><path d="${p}" fill="none" stroke="#c3cff2" stroke-width="2"/></g><text x="${m}" y="${BOT + 26}">${f.id}</text></g>`; }).join('') + `<line x1="0" x2="${W}" y1="${BOT}" y2="${BOT}" stroke="#c3cff2" stroke-width="2"/></svg>`;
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

/* 2. strategy test */
$('#loop').innerHTML = ['Current', 'Idea 1', 'Idea 2', 'Idea 3'].map(n => `<div class="idea"><div class="col"><s></s><b></b></div><p>${n}<em>Kept</em></p></div>`).join('');
const top2 = Math.max(...D.loop.flatMap(o => [o.old, ...o.new])) * 1.18;
player('loop', { lo: 0, hi: 7, sec: 17, label: t => `Quarter ${D.loop[Math.min(6, Math.floor(t))].t1}`, draw: t => {
  const i = Math.min(6, Math.floor(t)), u = t >= 7 ? 1 : t - i, o = D.loop[i], w = o.ok ? o.v.indexOf(o.chosen) + 1 : 0;
  [o.old, ...o.new].forEach((v, k) => { const c = $('#loop').children[k], h = Math.max(0, v) / top2 * 100 * ease((u - k * .09) / .3); c.querySelector('s').style.height = h + '%'; const b = c.querySelector('b'); b.style.bottom = `calc(${h}% + 8px)`; b.textContent = sg(v); b.style.opacity = u > k * .09 + .1 ? 1 : 0; c.classList.toggle('win', u > .62 && k === w); });
} });

/* 3. profit race: cumulative, quarters 5-30 */
const cum = {}; for (const c of ['G1', 'C1', 'C2', 'C5', 'C6']) cum[c] = D.runs[c].map(R => { let s = 0; return [...Array(31)].map((_, t) => s += t < 5 ? 0 : D.firms.reduce((a, f) => a + (R.big[f.id].g[t - 1] || 0), 0)); });
let rs = 0; const RLO = -4500, RHI = 5000, px = v => (v - RLO) / (RHI - RLO) * 100;
$('#race').innerHTML = [['Simple rule, no AI', 'G1'], ['Self-improving AI', 'rs'], ['Fixed AI', 'st']].map(([n, k]) => `<div class="rr"><p>${n}<b></b></p><div><s style="background:${COL[k]}"></s><u style="left:${px(0)}%"></u>${'<i></i>'.repeat(5)}</div></div>`).join('');
const race = player('race', { lo: 4, hi: 30, sec: 9, label: t => qlab(Math.max(5, t)), draw: t => ['G1', rs ? 'C6' : 'C5', rs ? 'C2' : 'C1'].forEach((c, k) => {
  const e = $('#race').children[k], vs = cum[c].map(a => at(a, t)), v = avg(vs), s = e.querySelector('s');
  e.querySelector('b').textContent = sg(v); s.style.left = Math.min(px(0), px(v)) + '%'; s.style.width = Math.abs(px(v) - px(0)) + '%'; e.querySelectorAll('i').forEach((d, j) => d.style.left = px(vs[j]) + '%');
}) });
toggle('#s-race', v => { rs = v; race.restart(); });

/* 4. bankruptcies */
const FS = [['C1', 'C5'], ['C2', 'C6'], ['C1s', 'C5s']]; let fs = 0;
[['Fixed AI', 'st'], ['Self-improving AI', 'rs']].forEach(([n, k], i) => $('#y' + i).innerHTML = `<figcaption>${n}<strong></strong></figcaption><div class="yard">${`<svg viewBox="0 0 30 48" aria-hidden="true"><path d="M2 14L11 4h8l9 10v33H2z" fill="${COL[k]}"/><path d="M21 6l7 8v33h-7z" fill="#121b33" opacity=".14"/></svg>`.repeat(30)}</div>`);
const fall = player('fall', { lo: 1, hi: 30, sec: 9, label: qlab, draw: t => FS[fs].forEach((c, i) => {
  let n = 0; const sv = $('#y' + i).querySelectorAll('.yard svg');
  D.runs[c].forEach((R, s) => D.firms.forEach((f, k) => { const out = R.big[f.id].out, x = out && t >= out ? ease((t - out) / 1.2 + (out === 30 ? 1 : 0)) : 0, g = sv[s * 6 + k]; if (out && t >= out) n++; g.style.transform = x ? `rotate(${Math.sin(x * Math.PI) * 9}deg) scaleY(${1 - x * .72})` : ''; g.style.opacity = 1 - x * .5; g.style.filter = x ? `grayscale(${x})` : ''; }));
  $('#y' + i).querySelector('strong').textContent = n;
}) });
toggle('#s-fall', v => { fs = v; fall.restart(); });

/* 5. prices */
let ps = 0, pt = 1;
function drawPrice(t = pt) {
  pt = t; const s = $('#price'), w = s.clientWidth, h = 430, l = 38, small = w < 600, r = w - (small ? 12 : 150), T = 14, b = h - 34, lo = 92, hi = 116; if (!w) return;
  const x = q => l + (q - 1) / 29 * (r - l), y = v => b - (v - lo) / (hi - lo) * (b - T), cs = ps ? ['C2', 'C6'] : ['C1', 'C5'], N = D.nashw[cs[1]];
  const path = (a, m) => { const p = []; for (let q = 1; q <= m; q++) p.push([x(q), y(a[q - 1])]); if (m % 1) p.push([x(m), y(at(a, m - 1))]); return p; }, poly = p => p.map(q => q.join()).join(' ');
  let a = `<polygon points="${l},${T} ${r},${T} ${poly(path(N, 30).reverse())}" fill="#7d55b8" opacity=".13"/><text class="v" x="${(l + r) / 2}" y="${y(113)}" text-anchor="middle">Collusion would push prices up here</text>`;
  for (const v of [92, 96, 100, 104, 108, 112, 116]) a += `<line class="g" x1="${l}" x2="${r}" y1="${y(v)}" y2="${y(v)}"/><text class="t" x="${l - 8}" y="${y(v) + 5}" text-anchor="end">${v}</text>`;
  for (const q of [1, 10, 20, 30]) a += `<text class="t" x="${x(q)}" y="${h - 8}" text-anchor="middle">${q === 1 ? 'Q1' : 'Q' + q}</text>`;
  a += `<polyline points="${poly(path(N, 30))}" fill="none" stroke="#515c75" stroke-width="2" stroke-dasharray="6 5"/><text class="v" x="${l + 8}" y="${y(Math.min(...N.slice(0, 12))) + 24}">Competitive reference</text>`;
  const ends = [...cs.map((c, i) => [c, i ? COL.rs : COL.st, i ? 'Self-improving' : 'Fixed']), ['G1', COL.G1, 'Simple rule']].map(([c, col, n]) => { const p = path(D.price[c], t), e = p[p.length - 1]; a += `<polyline points="${poly(p)}" fill="none" stroke="${col}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${e[0]}" cy="${e[1]}" r="7" fill="${col}"/>`; return { x: e[0], y: e[1], n, col }; }).sort((p, q) => p.y - q.y);
  if (small) ends.forEach((e, i) => a += `<circle cx="${l + 14}" cy="${y(107) + 22 + i * 22}" r="6" fill="${e.col}"/><text class="v" x="${l + 27}" y="${y(107) + 27 + i * 22}">${e.n}</text>`);
  else { ends.forEach((e, i) => { if (i) e.y = Math.max(e.y, ends[i - 1].y + 20); a += `<text class="v" x="${e.x + 14}" y="${e.y + 5}">${e.n}</text>`; }); }
  s.innerHTML = a;
}
const price = player('price', { lo: 1, hi: 30, sec: 8, label: qlab, draw: drawPrice });
toggle('#s-price', v => { ps = v; price.restart(); }); new ResizeObserver(() => drawPrice()).observe($('#price'));

/* 6. coins: C5 minus C1 */
const df = k => D.sum.C5[k] - D.sum.C1[k], PILE = [['Six large firms', df('profit_main'), '#e0a526'], ['44 small firms', df('small_profit_total'), '#e0a526'], ['Buyers', df('CS_sold'), '#e0a526']];
$('#coins').innerHTML = PILE.map(([n, v, c]) => `<div class="pile"><svg viewBox="0 0 160 250" role="img" aria-label="${n}: ${sg(v, 1)} billion VND per quarter">${[...Array(Math.round(Math.abs(v) / 10))].map((_, i) => `<g transform="translate(0 ${226 - i * 15})"><path d="M20 0v8a60 13 0 0 0 120 0v-8z" fill="none" stroke="#97a2b8" stroke-dasharray="3 4" ${v > 0 ? 'opacity="0"' : ''}/><g class="coin"><path d="M20 0v8a60 13 0 0 0 120 0v-8z" fill="${c}"/><path d="M20 0v8a60 13 0 0 0 120 0v-8z" fill="#121b33" opacity=".25"/><ellipse cx="80" cy="0" rx="60" ry="13" fill="${c}" stroke="#fff" stroke-width="1.5"/></g></g>`).join('')}</svg><b></b><p>${n}</p></div>`).join('');
player('coins', { lo: 0, hi: 1, sec: 5, label: () => '', draw: t => PILE.forEach(([n, v], k) => { const p = $('#coins').children[k], cs = p.querySelectorAll('.coin'), m = cs.length;
  cs.forEach((c, i) => { const u = clamp(t * (m + 2) - (v > 0 ? i : m - 1 - i), 0, 1.5) / 1.5, a = v > 0 ? ease(u) : 1 - ease(u); c.setAttribute('transform', `translate(${v > 0 ? 0 : (1 - a) * 45} ${-(1 - a) * 70})`); c.setAttribute('opacity', a); });
  p.querySelector('b').textContent = sg(v * t); }) });

/* 7. did it learn: HT1 alone */
$('#blind').innerHTML = [['rsi', 'Sees its results', 'rs'], ['blind', 'Results hidden', 'bl']].map(([c, n, k]) => { const [m, a, b] = D.ht1[c], z = 130; return `<div class="br"><span>${n}</span><div><s style="background:${COL[k]};width:${m / z * 100}%"></s><u style="left:${a / z * 100}%;width:${(b - a) / z * 100}%"></u></div><b>${sg(m)}</b></div>`; }).join('');
new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { $('#blind').classList.add('on'); o.disconnect(); } }, { threshold: .6 }).observe($('#blind'));

/* table */
const N = { G1: 'Simple rule, no AI', C1: '6 fixed, visible', C3: '3 + 3 mixed, visible', C5: '6 self-improving, visible', C2: '6 fixed, hidden', C4: '3 + 3 mixed, hidden', C6: '6 self-improving, hidden', C1s: '6 fixed, visible, cost shock', C5s: '6 self-improving, visible, cost shock' };
$('#tab').innerHTML = '<thead><tr><th>Setting</th><th>Profit of six firms</th><th>95% interval</th><th>Price</th><th>Buyer surplus</th><th>Bankrupt</th></tr></thead><tbody>' + Object.entries(N).map(([c, n]) => { const s = D.sum[c]; return `<tr><td>${n}</td><td>${nf(s.profit_main, 1)}</td><td>${nf(s.ci[1], 1)} to ${nf(s.ci[2], 1)}</td><td>${nf(s.price_main_w, 1)}</td><td>${nf(s.CS_sold)}</td><td>${s.exits} of 30</td></tr>`; }).join('') + '</tbody>';
window.CHECK = { RUN, avg26: Object.fromEntries(Object.entries(cum).map(([c, a]) => [c, [avg(a.map(z => z[30])) / 26, D.sum[c].profit_main]])), outs: Object.fromEntries(FS.flat().map(c => [c, [D.runs[c].flatMap(R => D.firms.filter(f => R.big[f.id].out)).length, D.sum[c].exits]])), dots: Object.values(cum).flat().map(a => [Math.min(...a), Math.max(...a)]).reduce((p, q) => [Math.min(p[0], q[0]), Math.max(p[1], q[1])]), ht1: [D.ht1.rsi, D.ht1.blind], loop: D.loop.map(o => [o.old, ...o.new]), piles: PILE.map(p => p[1]) };
}
