// Small calculators mounted inside reports. All physics is closed-form and commented.
import { state, at, schedule, jobsAt, A, Y0, Y1 } from './model.js';
import { CATS } from './facilities.js';
const f0 = n => Math.round(n).toLocaleString('en-GB');
const rad = Math.PI / 180;
let uid = 0;
function form(el, title, fields, calc) {
  const id = 'w' + ++uid;
  el.innerHTML = `<h4>${title}</h4><div class="fields">${fields.map((f, i) => f.opts
    ? `<label for="${id}-${i}">${f.l}<select id="${id}-${i}">${f.opts.map((o, j) => `<option value="${j}"${j === f.v ? ' selected' : ''}>${o}</option>`).join('')}</select></label>`
    : `<label for="${id}-${i}"><span>${f.l} <output></output></span><input type="range" id="${id}-${i}" min="${f.min}" max="${f.max}" step="${f.step}" value="${f.v}"></label>`).join('')}</div><div class="out" aria-live="polite"></div>`;
  const ins = [...el.querySelectorAll('input,select')], out = el.querySelector('.out');
  const run = () => {
    const v = ins.map(i => +i.value);
    ins.forEach((n, i) => { const o = n.parentElement.querySelector('output'); if (o) o.textContent = fields[i].f(v[i]); });
    out.innerHTML = calc(v);
  };
  ins.forEach(i => i.addEventListener('input', run)); run();
}
const stats = a => `<dl class="stats">${a.map(([v, l]) => `<div><dd>${v}</dd><dt>${l}</dt></div>`).join('')}</dl>`;

function methalox(el) {
  form(el, 'Propellant calculator', [
    { l: 'Small launches a year', min: 0, max: 60, step: 1, v: 25, f: v => v },
    { l: 'Medium launches a year (500 t each)', min: 0, max: 100, step: 1, v: 35, f: v => v },
    { l: 'Super-heavy launches a year (5,000 t each)', min: 0, max: 100, step: 1, v: 10, f: v => v },
  ], ([s, m, h]) => {
    const t = s * 40 + m * 500 + h * 5000, ch4 = t / (1 + A.of);
    const gwh = ch4 * A.kwhPerKgCH4 / 1000, mw = gwh / (8.76 * A.windCF);
    return stats([[f0(t) + ' t', 'propellant'], [f0(gwh) + ' GWh', 'electricity'], [f0(mw) + ' MW', 'of wind turbines'], [f0(ch4 * 2.743) + ' t', 'CO₂ used'], [f0(ch4 * 2.246) + ' t', 'fresh water, net']])
      + `<p class="note">${mw <= 443 ? `That is ${f0(mw / 443 * 100)}% of the size of Viking wind farm (443 MW).` : `That is ${(mw / 443).toFixed(1)} times the size of Viking wind farm (443 MW).`} Assumes 52 kWh per kg of hydrogen, ${A.kwhPerKgCH4} kWh per kg of methane including capture and chilling, turbines at ${Math.round(A.windCF * 100)}% average output, and 40 t for a small rocket.</p>`;
  });
}
const BODIES = [ // mu km3/s2, radius km, interface km, Sutton-Graves k (W/m2, SI)
  ['Mars', 42828, 3396, 50, 1.9027e-4, 250, 33800], ['Earth', 398600, 6378, 70, 1.7415e-4, 250, 40000], ['Venus', 324859, 6052, 105, 1.896e-4, 250, 40000], ['Titan', 8978, 2575, 300, 1.7407e-4, 1000, 10000]];
function aero(el) {
  form(el, 'Aerocapture calculator', [
    { l: 'Planet or moon', opts: BODIES.map(b => b[0]), v: 0 },
    { l: 'Arrival speed before the pull of gravity', min: 1, max: 12, step: .1, v: 3, f: v => v.toFixed(1) + ' km/s' },
    { l: 'Vehicle mass per shield area', min: 30, max: 400, step: 10, v: 120, f: v => v + ' kg/m²' },
    { l: 'Nose radius', min: .3, max: 6, step: .1, v: 2, f: v => v.toFixed(1) + ' m' },
  ], ([b, vinf, beta, rn]) => {
    const [name, mu, R, h, k, , ra] = BODIES[b], rp = R + h;
    const v = Math.sqrt(vinf ** 2 + 2 * mu / rp), vt = Math.sqrt(2 * mu * (1 / rp - 1 / (rp + R + ra)));
    const dv = v - vt, frac = 1 - Math.exp(-dv * 1000 / (9.80665 * 340));
    // density needed for a 3 g peak drag deceleration, then Sutton-Graves convective heating
    const rho = 2 * beta * 3 * 9.80665 / (v * 1000) ** 2, q = k * Math.sqrt(rho / rn) * (v * 1000) ** 3 / 1e4;
    const tps = q < 50 ? 'Inflatable fabric shield' : q < 100 ? 'Reusable ceramic' : q < 200 ? 'Cork or silicone ablator' : q < 1000 ? 'Phenolic-impregnated carbon' : 'Dense woven carbon';
    return stats([[v.toFixed(1) + ' km/s', 'speed at the edge of the air'], [dv.toFixed(1) + ' km/s', 'speed removed by the pass'], [f0(frac * 100) + '%', 'of arrival mass saved as fuel'], [f0(q) + ' W/cm²', 'peak heating at the nose']])
      + `<p class="note"><b>${tps}</b> is a sensible first choice. Convective heating only, at a 3 g peak, against a rocket burn at 340 s specific impulse into a long ${name} orbit.${v > 10 || b > 1 ? ' At this speed or in this atmosphere, glowing gas adds a lot more heat than shown.' : ''}</p>`;
  });
}
function orbit(el) {
  form(el, 'Launch heading calculator', [
    { l: 'Heading from north', min: -90, max: 90, step: 1, v: -16, f: v => v === 0 ? 'due north' : Math.abs(v) + '° ' + (v < 0 ? 'west' : 'east') },
    { l: 'Orbit height', min: 200, max: 1200, step: 10, v: 550, f: v => v + ' km' },
  ], ([az, h]) => {
    const inc = Math.acos(Math.cos(60.8165 * rad) * Math.sin(az * rad)) / rad;
    const a = 6378.137 + h, sso = Math.acos(-((a / 12352) ** 3.5)) / rad;
    const v = Math.sqrt(398600.4 / a), T = 2 * Math.PI * Math.sqrt(a ** 3 / 398600.4) / 60;
    const spin = 226.6 * Math.sin(az * rad);
    const kind = Math.abs(inc - sso) < .6 ? 'Sun-synchronous' : Math.abs(inc - 90) < 2 ? 'Polar' : inc > 90 ? 'Retrograde' : 'High inclination';
    const land = az > 38 ? 'This heading crosses Norway, so it is not usable.' : az < -62 ? 'This heading passes close to Faroe and Iceland, so it needs a dog-leg.' : Math.abs(az) > 30 ? 'This heading is outside the range SaxaVord offers today and would need new agreements.' : 'This heading is inside the range SaxaVord offers today, over open sea.';
    const r = 62, ax = az * rad;
    return `<div class="compass"><svg viewBox="-80 -80 160 160" role="img" aria-label="Launch heading"><circle r="70" class="ring"/><path class="arc" d="M0 0L${70 * Math.sin(-30 * rad)} ${-70 * Math.cos(-30 * rad)}A70 70 0 0 1 ${70 * Math.sin(30 * rad)} ${-70 * Math.cos(30 * rad)}Z"/><line x2="${r * Math.sin(ax)}" y2="${-r * Math.cos(ax)}" class="hand"/><circle r="4" class="hub"/><text y="-56" text-anchor="middle">N</text></svg><div>${stats([[inc.toFixed(1) + '°', 'inclination'], [kind, 'orbit type'], [(spin >= 0 ? '+' : '−') + f0(Math.abs(spin)) + ' m/s', 'from the Earth\'s spin'], [v.toFixed(2) + ' km/s', `orbital speed, ${f0(T)} min a lap`]])}</div></div>
    <p class="note">${land} At ${h} km, a Sun-synchronous orbit needs ${sso.toFixed(1)}°. Headings are for a simple direct ascent; the shaded fan is the 330° to 030° range that SaxaVord offers.</p>`;
  });
}
function growth(el) {
  const id = 'g' + ++uid;
  el.innerHTML = `<h4>Money reaching Unst, running total</h4><label for="${id}"><span>Share of public spending from 2035 <output></output></span><input id="${id}" type="range" min="0.14" max="1" step="0.01"></label><div class="plot"><svg role="img"></svg><div class="tip" hidden></div></div><details><summary>Show as a table</summary><div class="scroll"></div></details>`;
  const inp = el.querySelector('input'), svg = el.querySelector('svg'), tip = el.querySelector('.tip'), out = el.querySelector('output');
  const yrs = Array.from({ length: Y1 - Y0 + 1 }, (_, i) => Y0 + i);
  let geom;
  function draw() {
    inp.value = state.share; out.textContent = state.share.toFixed(2) + '%';
    const W = svg.clientWidth || 340, H = 220, L = 44, R = 12, T = 14, B = 26;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const a = schedule(state).cum, b = schedule({ ...state, share: A.base }).cum;
    const max = Math.max(a[Y1], 1000) / 1000, step = max > 60 ? 20 : max > 30 ? 10 : max > 12 ? 5 : max > 5 ? 2 : max > 2 ? 1 : .5, top = Math.ceil(max / step) * step;
    const X = y => L + (y - Y0) / (Y1 - Y0) * (W - L - R), Y = v => H - B - v / 1000 / top * (H - T - B);
    const path = c => yrs.map((y, i) => (i ? 'L' : 'M') + X(y).toFixed(1) + ' ' + Y(c[y]).toFixed(1)).join('');
    let g = ''; for (let v = 0; v <= top + 1e-9; v += step) g += `<line class="grid" x1="${L}" x2="${W - R}" y1="${Y(v * 1000)}" y2="${Y(v * 1000)}"/><text x="${L - 6}" y="${Y(v * 1000) + 4}" text-anchor="end">£${+v.toFixed(1)}bn</text>`;
    for (const y of [2026, 2032, 2038, 2044, 2050]) g += `<text x="${X(y)}" y="${H - 7}" text-anchor="${y === 2050 ? 'end' : y === 2026 ? 'start' : 'middle'}">${y}</text>`;
    const same = state.share <= A.base + .005;
    g += `<path class="ref" d="${path(b)}"/>${same ? '' : `<path class="main" d="${path(a)}"/>`}`;
    g += `<text class="lab" x="${W - R - 4}" y="${Y(b[Y1]) - 8}" text-anchor="end">Today's 0.14%: £${(b[Y1] / 1000).toFixed(1)}bn</text>`;
    if (!same && Y(b[Y1]) - Y(a[Y1]) > 34) g += `<text class="lab" x="${X(2046)}" y="${Math.max(T + 8, Y(a[2046]) - 8)}" text-anchor="end">${state.share.toFixed(2)}%: £${(a[Y1] / 1000).toFixed(1)}bn</text>`;
    svg.innerHTML = g + `<line class="cross" y1="${T}" y2="${H - B}" visibility="hidden"/>`;
    geom = { X, L, R, W, a, b };
    el.querySelector('.scroll').innerHTML = `<table><thead><tr><th>Year</th><th>${state.share.toFixed(2)}%</th><th>0.14%</th></tr></thead><tbody>${[2030, 2035, 2040, 2045, 2050].map(y => `<tr><td>${y}</td><td>£${(a[y] / 1000).toFixed(1)}bn</td><td>£${(b[y] / 1000).toFixed(2)}bn</td></tr>`).join('')}</tbody></table>`;
  }
  svg.addEventListener('pointermove', e => {
    const r = svg.getBoundingClientRect(), y = Math.min(Y1, Math.max(Y0, Math.round(Y0 + (e.clientX - r.left - geom.L) / (geom.W - geom.L - geom.R) * (Y1 - Y0))));
    const c = svg.querySelector('.cross'), px = geom.X(y); c.setAttribute('x1', px); c.setAttribute('x2', px); c.setAttribute('visibility', 'visible');
    tip.hidden = false; tip.textContent = `${y}: £${(geom.a[y] / 1000).toFixed(2)}bn, against £${(geom.b[y] / 1000).toFixed(2)}bn at today's share`;
    tip.style.left = Math.min(px, r.width - 190) + 'px';
  });
  svg.addEventListener('pointerleave', () => { tip.hidden = true; svg.querySelector('.cross').setAttribute('visibility', 'hidden'); });
  inp.addEventListener('input', () => { state.share = +inp.value; document.dispatchEvent(new Event('model')); });
  document.addEventListener('model', () => el.isConnected && draw());
  new ResizeObserver(draw).observe(svg);
}
function staff(el) {
  const draw = () => {
    const m = at(), by = {}; for (const f of m.live) by[f.cat] = (by[f.cat] || 0) + jobsAt(f, state.year, m.open[f.id]);
    const rows = Object.entries(by).sort((a, b) => b[1] - a[1]), max = rows[0][1];
    el.innerHTML = `<h4>Direct jobs in ${state.year} at ${state.share.toFixed(2)}% of public spending</h4><div class="bars">${rows.map(([c, v]) => `<div title="${CATS[c].name}: ${f0(v)} jobs"><span>${CATS[c].name}</span><i style="width:${(v / max * 100).toFixed(1)}%"></i><b>${f0(v)}</b></div>`).join('')}</div><p class="note">Total ${f0(m.jobs)} on the island and offshore, with about ${f0(m.chain)} more in suppliers across the UK. Job counts are concept estimates.</p>`;
  };
  draw(); document.addEventListener('model', () => el.isConnected && draw());
}
export const WIDGETS = { methalox, aero, orbit, growth, staff };
