// 2D masterplan, drawn as a nautical chart. Coordinates are metres; symbols keep a constant screen size.
import { FACILITIES, CATS, AREAS, FARMS, areaById, byId, turbines } from './facilities.js';
const NS = 'http://www.w3.org/2000/svg', esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const d = (r, z = true) => 'M' + r.map(p => p.join(' ')).join('L') + (z ? 'Z' : '');
const PLACES = [['Hermaness', -5600, -2900], ['Burra Firth', -4200, -2300, 1], ['Saxa Vord', -2700, -3480], ['Skaw', 420, -3020], ['Lamba Ness', 1500, -1500], ['Nor Wick', 900, -500, 1], ['Norwick', -560, -760], ['Haroldswick', -1500, 1330], ['Harold\'s Wick', 300, 1500, 1], ['Crussa Field', -3000, 2850], ['Balta Sound', -1700, 5010, 1], ['Baltasound', -3900, 4850], ['Balta', 560, 5350], ['Muckle Flugga', -4900, -6250], ['Norwegian Sea', 7200, -6200, 2], ['Uyeasound', -6300, 12300], ['Bluemull Sound', -9900, 9900, 1]];
export async function createPlan(svg, { onPlace, onArea, onLayout }) {
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches, areas = AREAS.filter(a => a.items.length);
  const P = await fetch('data/plan.json').then(r => r.json()), B = await fetch('data/buildings.json').then(r => r.json());
  const coast = P.coast.map(r => d(r)).join(''), wedge = (x, z, a0, a1, R) => { const q = a => [x + Math.sin(a * Math.PI / 180) * R, z - Math.cos(a * Math.PI / 180) * R]; const [a, b] = [q(a0), q(a1)]; return `M${x} ${z}L${a}A${R} ${R} 0 0 1 ${b}Z`; };
  const hz = { small: 900, medium: 1900, heavy: 5000 };
  let grat = ''; for (let la = 60.68; la < 60.9; la += .02) { const z = -(la - 60.8) * 111420; grat += `<line x1="-40000" x2="50000" y1="${z}" y2="${z}"/>`; } for (let lo = -1.04; lo < -.5; lo += .04) { const x = (lo + .8) * 54309; grat += `<line y1="-30000" y2="40000" x1="${x}" x2="${x}"/>`; }
  svg.innerHTML = `<defs><pattern id="hatch" width="240" height="240" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line y2="240" class="hatchline"/></pattern><clipPath id="seaclip"><path clip-rule="evenodd" d="M-60000 -60000H60000V60000H-60000Z${coast}"/></clipPath></defs>
  <rect x="-60000" y="-60000" width="120000" height="120000" class="sea"/><g class="grat">${grat}</g>
  <path d="${coast}" class="shoal2"/><path d="${coast}" class="shoal"/>
  <g clip-path="url(#seaclip)">${P.protect.filter(p => p.name.includes('Marine')).map(p => `<path d="${d(p.ring)}" class="mpa"/>`).join('')}</g>
  <path d="${coast}" class="land"/>
  ${P.protect.filter(p => p.name.includes('Reserve')).map(p => `<path d="${d(p.ring)}" class="nnr"/>`).join('')}
  <g class="cont">${P.contours.map(([l, r]) => `<path d="${d(r, false)}"${l % 100 ? '' : ' class="idx"'}/>`).join('')}</g>
  <path class="loch" d="${P.lochs.map(r => d(r)).join('')}"/>
  <path class="road2" d="${P.roads.filter(r => !r[0]).map(r => d(r[1], false)).join('')}"/><path class="road1" d="${P.roads.filter(r => r[0]).map(r => d(r[1], false)).join('')}"/>
  <path class="bld" d="${B.map(([x, z, l, w, a]) => { const c = Math.cos(a), s = Math.sin(a), h = l / 2, v = w / 2; return 'M' + [[-h, -v], [h, -v], [h, v], [-h, v]].map(([i, j]) => `${(x + i * c - j * s).toFixed(0)} ${(z + i * s + j * c).toFixed(0)}`).join('L') + 'Z'; }).join('')}"/>
  <path class="coastline" d="${coast}"/>
  <g class="zones">${areas.map(a => `<g class="zone" data-a="${a.id}" style="--k:${CATS[a.cat].color}">${a.shapes.map(h => `<path data-ids="${h.ids}" stroke-width="${a.pad * 2}" d="M${h.pts.map(q => q.map(Math.round).join(' ')).join('L')}${h.pts.length > 1 ? 'Z' : 'h1'}"/>`).join('')}<title>${esc(a.n)}: ${esc(a.k)}</title></g>`).join('')}</g>
  <g class="over"><path class="fan" d="${wedge(2600, -2400, -30, 30, 9000)}"/><line class="sso" x1="2600" y1="-2400" x2="${2600 + Math.sin(-.2705) * 9000}" y2="${-2400 - Math.cos(.2705) * 9000}"/></g>
  <g class="hz">${FACILITIES.filter(f => f.cap).map(f => `<circle data-f="${f.id}" cx="${f.x}" cy="${f.z}" r="${hz[f.size]}"/>`).join('')}</g>
  <g class="feed">${[['prop', 'wind1', 'prop'], ['pad4', 'prop', 'pad4'], ['farA', 'prop', 'farA'], ['farB', 'farA', 'farB'], ['wind2', 'wind2', 'wind1']].filter(q => q.every(i => byId[i])).map(([f, i, j]) => `<path data-f="${f}" d="M${byId[i].x} ${byId[i].z}L${byId[j].x} ${byId[j].z}"/>`).join('')}</g>
  <g class="wind">${Object.keys(FARMS).filter(i => byId[i]).map(i => `<g data-f="${i}">${turbines(i).map(([x, z]) => `<circle r="85" cx="${byId[i].x + x}" cy="${byId[i].z + z}"/>`).join('')}</g>`).join('')}</g>
  <g class="names">${PLACES.map(([n, x, z, k]) => `<g class="k" data-x="${x}" data-z="${z}"><text class="${['ln', 'wn', 'big'][k || 0]}" text-anchor="middle">${esc(n)}</text></g>`).join('')}
  <g class="k" data-x="-600" data-z="-7600"><text class="ov" text-anchor="middle" data-min="1">Launch corridor</text></g><g class="k" data-x="3000" data-z="9800"><text class="mp" text-anchor="middle">Marine Protected Area</text></g></g>
  <g class="syms">${FACILITIES.map(f => `<g class="k sym" data-f="${f.id}" data-x="${f.x}" data-z="${f.z}" tabindex="0" role="button" aria-label="${esc(f.n)}"><circle r="12.5" fill="${CATS[f.cat].color}"/><text class="no" text-anchor="middle" y="4.5" fill="${CATS[f.cat].ink}">${f.num}</text><text class="nm" x="17" y="4.5">${esc(f.n)}</text><title>${esc(f.n)}: ${esc(f.s)}</title></g>`).join('')}</g>`;
  const ks = [...svg.querySelectorAll('.k')], bar = document.getElementById('scalebar');
  let v = null, W = 0, H = 0, live = new Set(), area = null, cat = null, sel = null, anim = 0;
  const small = () => innerWidth <= 820, MINI = 11; // metres per pixel. Wider than this, places are plain dots and the area names do the talking.
  const full = f => f.id === sel || (cat ? cat === f.cat : v.w / W < MINI || area === f.area);
  function layout() { // greedy label placement so that names never collide
    const u = v.w / W, taken = [], wide = u >= MINI, S = k => [(+k.dataset.x - v.x) / u, (+k.dataset.z - v.z) / u];
    svg.classList.toggle('wide', wide);
    const lay = cat || area && areaById[area].cat; svg.classList.toggle('hzon', !wide || lay === 'launch'); svg.classList.toggle('feedon', !wide || lay === 'energy');
    for (const k of ks) k.setAttribute('transform', `translate(${k.dataset.x} ${k.dataset.z}) scale(${u})`);
    const syms = [];
    for (const k of ks) if (k.dataset.f) { const f = byId[k.dataset.f], on = full(f); k.classList.toggle('mini', !on); k.classList.toggle('dim', !!cat && cat !== f.cat && f.id !== sel); k.tabIndex = on && live.has(f.id) ? 0 : -1; if (on && (live.has(f.id) || f.id === sel)) syms.push(k); }
    const off = new Map(); // push apart overlapping symbols
    for (const k of syms) { let [x, y] = S(k), n = 0; const x0 = x, y0 = y; while (n < 40 && taken.some(t => Math.hypot(t[0] - x, t[1] - y) < 25)) { n++; const a = n * 2.4, r = 9 * Math.sqrt(n) * 1.7; x = x0 + Math.cos(a) * r; y = y0 + Math.sin(a) * r; } taken.push([x, y]); if (n) k.setAttribute('transform', `translate(${x * u + v.x} ${y * u + v.z}) scale(${u})`); off.set(k, [x, y]); }
    const box = [...off.values()].map(([x, y]) => [x - 13, y - 13, x + 13, y + 13]);
    // area names are HTML buttons shared with the 3D view; they are placed first and report the space they used
    box.push(...onLayout({ at: a => [[(a.x - v.x) / u, (a.z - v.z) / u], a.label.map((b, i) => (b - (i % 2 ? v.z : v.x)) / u)], show: a => (wide || cat) && !area && !(cat && !a.items.some(f => f.cat === cat)), W, H, busy: box }));
    const hit = b => b[0] < 4 || b[2] > W - 4 || box.some(t => b[0] < t[2] && b[2] > t[0] && b[1] < t[3] && b[3] > t[1]);
    for (const k of syms) { const [x, y] = off.get(k), nm = k.querySelector('.nm'), w = nm.textContent.length * 7 + 6, r = [x + 15, y - 9, x + 17 + w, y + 9], l = [x - 17 - w, y - 9, x - 15, y + 9]; const pick = !hit(r) ? r : !hit(l) ? l : null; nm.style.display = pick ? '' : 'none'; if (pick) { box.push(pick); nm.setAttribute('x', pick === r ? 17 : -17); nm.setAttribute('text-anchor', pick === r ? 'start' : 'end'); } }
    for (const k of ks) if (!k.dataset.f) { const t = k.firstElementChild, [x, y] = S(k), w = t.textContent.length * (t.classList.contains('big') ? 9 : 6.6) / 2, b = [x - w, y - 12, x + w, y + 5], h = wide && t.classList.contains('ln') || hit(b); t.style.display = h ? 'none' : ''; if (!h) box.push(b); }
    const steps = [100, 200, 500, 1000, 2000, 5000], m = steps.find(s => s / u > 70) || 5000; bar.style.width = m / u + 'px'; bar.textContent = m < 1000 ? m + ' m' : m / 1000 + ' km';
  }
  const apply = () => { svg.setAttribute('viewBox', `${v.x} ${v.z} ${v.w} ${v.w * H / W}`); layout(); };
  function go(t, dur = 420) { cancelAnimationFrame(anim); if (reduce || !dur || !v) { v = t; return apply(); } const s = { ...v }, t0 = performance.now(); const f = n => { const p = Math.min(1, (n - t0) / dur), e = 1 - (1 - p) ** 3, q = i => s[i] + (t[i] - s[i]) * e; v = { w: q('w'), x: q('x'), z: q('z') }; apply(); if (p < 1) anim = requestAnimationFrame(f); }; anim = requestAnimationFrame(f); }
  // fit a box into the part of the screen that the header, key and tools leave free
  const frame = (x0, z0, x1, z1, min = 0) => { const key = document.getElementById('key'), r = !small() && key.open ? key.offsetWidth + 20 : 0, t = Math.max(66, document.querySelector('header nav').getBoundingClientRect().bottom + 10), b = 62, fw = W - r, fh = H - t - b, u = Math.max((x1 - x0) / fw, (z1 - z0) / fh, min / fw); return { w: u * W, x: (x0 + x1) / 2 - u * fw / 2, z: (z0 + z1) / 2 - u * (t + fh / 2) }; };
  const whole = () => small() ? frame(-5800, -5400, 13400, 9000) : frame(-5600, -5400, 14700, 7600);
  const home = dur => { area = null; go(whole(), dur); };
  new ResizeObserver(() => { const w = svg.clientWidth, h = svg.clientHeight; if (!w || !h) return; W = w; H = h; v ? apply() : area ? focusArea(area, 0) : home(0); }).observe(svg);
  function focusArea(id, dur) { area = id; if (!W) return; const [a, b, c, d] = areaById[id].box, p = Math.max(c - a, d - b) * .12; go(frame(a - p, b - p, c + p, d + p, 1500), dur); }
  const zoom = (k, cx = W / 2, cy = H / 2) => { cancelAnimationFrame(anim); const u = v.w / W, X = v.x + cx * u, Z = v.z + cy * u, w = Math.min(60000, Math.max(700, v.w * k)); k = w / v.w; v = { w, x: X - (X - v.x) * k, z: Z - (Z - v.z) * k }; if (k > 1 && w / W > MINI * 1.6) area = null; apply(); };
  svg.addEventListener('wheel', e => { e.preventDefault(); const r = svg.getBoundingClientRect(); zoom(Math.exp(e.deltaY * .0014), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
  const pts = new Map(); let moved = 0;
  svg.addEventListener('pointerdown', e => { cancelAnimationFrame(anim); pts.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; });
  addEventListener('pointermove', e => { const p = pts.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; moved += Math.abs(dx) + Math.abs(dy);
    if (pts.size === 1) { const u = v.w / W; v.x -= dx * u; v.z -= dy * u; pts.set(e.pointerId, [e.clientX, e.clientY]); apply(); }
    else { const o = [...pts].find(([i]) => i !== e.pointerId)[1], a = Math.hypot(p[0] - o[0], p[1] - o[1]), b = Math.hypot(e.clientX - o[0], e.clientY - o[1]), r = svg.getBoundingClientRect(); pts.set(e.pointerId, [e.clientX, e.clientY]); zoom(a / Math.max(b, 1), (o[0] + e.clientX) / 2 - r.left, (o[1] + e.clientY) / 2 - r.top); } });
  for (const t of ['pointerup', 'pointercancel']) addEventListener(t, e => pts.delete(e.pointerId));
  const pick = e => { if (moved > 6) return; const g = e.target.closest?.('.sym:not(.off):not(.mini)'); if (g) return onPlace(g.dataset.f); const z = e.target.closest?.('.zone'); if (z && z.dataset.a !== area) onArea(z.dataset.a); };
  svg.addEventListener('click', pick); svg.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); moved = 0; pick(e); } });
  return { zoom, home, focusArea, area: () => area, relayout: () => v && W && layout(),
    extent: () => v && W ? { x: v.x + v.w / 2, z: v.z + v.w * H / W / 2, h: v.w * H / W } : null, // what is on screen, so the 3D camera can start from the same place
    filter(c) { cat = c; svg.querySelectorAll('.zone').forEach(z => z.classList.toggle('dim', !!c && !areaById[z.dataset.a].items.some(f => f.cat === c))); if (v && W) layout(); },
    select(id) { sel = id; svg.querySelectorAll('.sel').forEach(n => n.classList.remove('sel')); if (id) svg.querySelector(`.sym[data-f="${id}"]`)?.classList.add('sel'); if (v && W) layout(); },
    setBuilt(list) { live = new Set(list.map(f => f.id)); svg.querySelectorAll('[data-f]').forEach(n => n.classList.toggle('off', !live.has(n.dataset.f))); svg.querySelectorAll('[data-ids]').forEach(n => n.classList.toggle('off', !n.dataset.ids.split(',').some(i => live.has(i)))); if (v && W) layout(); } };
}
