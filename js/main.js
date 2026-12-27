import { FACILITIES, CATS, PHASES, AREAS, areaById, byId } from './facilities.js';
import { REPORTS, reportById } from './reports.js';
import { SOURCES } from './sources.js';
import { WIDGETS } from './widgets.js';
import { TOUR } from './tour.js';
import { state, at, schedule, A } from './model.js';
import { createPlan } from './plan.js';
const $ = s => document.querySelector(s), body = document.body, f0 = n => Math.round(n).toLocaleString('en-GB');
const order = Object.keys(SOURCES);
const cite = h => h.replace(/\[\[(\w+)\]\]/g, (m, k) => { const i = order.indexOf(k); if (i < 0) { console.error('missing source', k); return ''; } return `<sup><a href="${SOURCES[k][1]}" target="_blank" rel="noopener" title="${SOURCES[k][0]}">${i + 1}</a></sup>`; });
const money = m => m >= 995 ? '£' + (m / 1000).toFixed(1) + 'bn' : '£' + f0(m) + 'm';
let S3 = null, no3d = false, plan = null, view = 'plan', page = { k: 'places' }, sel = null, cat = null, now = at();
const phone = () => innerWidth <= 820, col = c => `--k:${CATS[c].color};--ki:${CATS[c].ink}`;

// ---------- panel ----------
const pb = $('#pbody');
function show(p, push = true) {
  page = p; if (push) body.classList.remove('nopanel'); $('#p-show').hidden = !body.classList.contains('nopanel');
  for (const [b, ks] of [['places', ['places', 'place', 'area', 'cat']], ['reports', ['reports', 'report']], ['sources', ['sources']]]) $('#p-' + b).setAttribute('aria-pressed', ks.includes(p.k));
  ({ places, place, area, cat: category, reports, report, sources })[p.k](p.id); pb.scrollTop = 0;
  const h = p.id ? `#${p.k}-${p.id}` : p.k === 'places' ? '' : '#' + p.k; if (location.hash !== h) try { history.replaceState(null, '', h || location.pathname + location.search); } catch { /* sandboxed */ }
}
const li = f => { const o = now.open[f.id], on = o <= state.year; return `<li><button data-place="${f.id}" class="${on ? '' : 'off'}" style="${col(f.cat)}"><i>${f.num}</i><b>${f.n}</b><em>${on ? '' : o ? 'opens ' + o : 'not reached'}</em><small>${f.s}</small></button></li>`; };
const open = l => l.filter(f => now.open[f.id] <= state.year).length;
const count = l => { const n = open(l); return n === l.length ? `${n} place${n > 1 ? 's' : ''}` : `${n} of ${l.length} open`; };
function places() {
  pb.innerHTML = `<h2>What could stand on Unst by 2050</h2><p class="lead">${view === 'plan' ? 'Choose an area on the map to see what is in it, then choose a place to visit it in 3D.' : 'Choose an area to fly there.'}</p><div class="row"><button class="go" data-tour="1">Take the tour</button><button data-report="overview">The case in five minutes</button></div><h3>${AREAS.length} areas</h3><ul class="list area">${AREAS.map(a => `<li><button data-area="${a.id}" class="${open(a.items) ? '' : 'off'}" style="${col(a.cat)}"><i></i><b>${a.n}</b><em>${count(a.items)}</em><small>${a.s}</small></button></li>`).join('')}</ul><details><summary>All ${FACILITIES.length} places in the order they are built</summary>${PHASES.map((n, i) => `<h3>${n}</h3><ul class="list">${FACILITIES.filter(f => f.phase === i).map(li).join('')}</ul>`).join('')}</details>`;
}
function area(id) {
  const a = areaById[id];
  pb.innerHTML = `<button class="back" data-go="places">All areas</button><h2>${a.n}</h2><p class="lead">${a.b}</p><div class="row">${no3d ? '' : view === 'plan' ? `<button class="go" data-area3d="${id}">See this area in 3D</button>` : `<button data-map="${id}">Show on the plan</button>`}</div><h3>${count(a.items)}</h3><ul class="list">${a.items.map(li).join('')}</ul>`;
}
function category(id) {
  const l = FACILITIES.filter(f => f.cat === id);
  pb.innerHTML = `<button class="back" data-go="places">All areas</button><h2 class="swatch" style="${col(id)}">${CATS[id].name}</h2><p class="lead">Highlighted on the map, with everything else faded.</p><div class="row"><button data-cat="">Show everything again</button></div><h3>${count(l)}</h3><ul class="list">${l.map(li).join('')}</ul>`;
}
function place(id) {
  const f = byId[id], o = now.open[id], on = o <= state.year;
  const facts = [['Opens', f.phase ? (o || 'Not reached') : 'Already here'], ['Build cost', f.cost ? money(f.cost) : 'None'], ['Direct jobs', f.jobs || '—'], f.cap ? ['Launches a year, at most', f.cap] : f.homes ? ['Homes', f0(f.homes)] : ['Phase', PHASES[f.phase]]];
  pb.innerHTML = `<button class="back" data-area="${f.area}">${areaById[f.area].n}</button><h2>${f.n}</h2><p class="lead">${f.s}</p>${on ? '' : `<p class="note">${o ? `Not open yet in ${state.year}. It opens in ${o} on these settings.` : `This is not built by 2050 on these settings.${f.reg && !state.reform ? ' It needs reformed rules.' : ' It needs more funding.'}`}</p>`}<div class="row">${f.cap && on ? `<button class="go" data-launch="${id}">Launch a rocket</button>` : ''}${no3d ? '' : `<button data-fly="${id}">${view === 'plan' ? 'See it in 3D' : 'Fly here'}</button>`}${view === 'plan' ? '' : `<button data-map="${f.area}">Show on the plan</button>`}${o > state.year ? `<button data-year="${o}">Go to ${o}</button>` : ''}</div><dl class="facts">${facts.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>${cite(f.t)}<h3>Related reports</h3><ul class="list rep">${f.r.map(r => `<li><button data-report="${r}"><b>${reportById[r].n}</b><small>${reportById[r].s}</small></button></li>`).join('')}</ul>${f.phase ? '<p class="note">Cost, jobs and opening year are concept estimates. <a href="review.html#${id}">See how each figure was chosen</a></p>' : ''}`;
}
function reports() {
  const g = [...new Set(REPORTS.map(r => r.g))];
  pb.innerHTML = `<h2>Reports</h2>` + g.map(n => `<h3>${n}</h3><ul class="list rep">${REPORTS.filter(r => r.g === n).map(r => `<li><button data-report="${r.id}"><b>${r.n}</b><small>${r.s}</small></button></li>`).join('')}</ul>`).join('');
}
function report(id) {
  const r = reportById[id], used = FACILITIES.filter(f => f.r.includes(id));
  pb.innerHTML = `<button class="back" data-go="reports">All reports</button><h2>${r.n}</h2>` + cite(r.b).replace(/\{\{(\w+)\}\}/g, '<div class="widget" data-w="$1"></div>') + (used.length ? `<h3>See it on the site</h3><ul class="list">${used.map(li).join('')}</ul>` : '');
  pb.querySelectorAll('[data-w]').forEach(e => WIDGETS[e.dataset.w](e));
}
function sources() {
  pb.innerHTML = `<h2>Sources and method</h2><p>Published facts were collected in December 2026. Facts from SaxaVord, GOV.UK, the Civil Aviation Authority and Shetland News were checked against the original pages. Most of the others were seen only as search extracts, and the two Planetocracy posts are behind a paywall. Check the original before quoting a figure in public.</p><p><a href="review.html">Review every figure, assumption and claim</a></p><h3>What is real</h3><p>The terrain, coastline, roads, buildings, lochs and nature reserves are real map data. So are the two mapped launch pads and the integration hangar. Which pad is Fredo and which is Elizabeth is our reading of the map.</p><h3>What is ours</h3><p>All new facilities, costs, dates, jobs, hazard circles and wording. Hazard circles are for orientation only and are not a safety assessment.</p><h3>Main assumptions</h3><ul><li>One per cent of public spending is £${A.tme / 100}bn a year, the campaign's figure, held flat</li><li>${A.uplift}% of new space money comes to Unst</li><li>The new share is reached in ${A.rampTo}</li><li>Pads take five years to reach full pace</li><li>A closed season of six weeks for nesting birds</li></ul><h3>References</h3><ol class="src">${order.map(k => `<li><a href="${SOURCES[k][1]}" target="_blank" rel="noopener">${SOURCES[k][0]}</a></li>`).join('')}</ol><h3>Who made this</h3><p>A concept made for the PennyForSpace project by the UK Space Advocacy Group. It is not a SaxaVord Spaceport proposal, and no company named here has endorsed it. Map data © OpenStreetMap contributors, Overture Maps Foundation. 3D engine: three.js.</p>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-place],[data-report],[data-go],[data-fly],[data-launch],[data-year],[data-area],[data-area3d],[data-map],[data-cat],[data-tour]'); if (!b) return; const d = b.dataset;
  if (d.place) choose(d.place); else if (d.report) show({ k: 'report', id: d.report }); else if (d.go) { select(null); if (cat) setCat(null, false); if (d.go === 'places') home(); show({ k: d.go }); }
  else if (d.tour) startTour(); else if (d.area) chooseArea(d.area); else if ('cat' in d) setCat(d.cat === cat ? null : d.cat || null);
  else if (d.area3d) { setView('model'); flyArea(d.area3d); show({ k: 'area', id: d.area3d }); } else if (d.map) { setView('plan'); plan?.focusArea(d.map); }
  else if (d.year) { setYear(+d.year); show(page); if (view === 'model') S3?.view(page.id); }
  else if (d.fly) { setView('model'); show(page); S3?.view(d.fly, { flat: true }); }
  else if (d.launch) { setView('model'); show(page); if (phone()) hidePanel(); S3?.launch(d.launch); }
});
function select(id) { sel = id; plan?.select(id); }
// Choosing a place always leads to the 3D model. Choosing an area zooms whichever view is open.
function choose(id) {
  select(id); const f = byId[id], from = view; if (!no3d) setView('model'); show({ k: 'place', id });
  if (view === 'plan') return plan?.focusArea(f.area);
  if (now.open[id] <= state.year || now.soon.some(q => q.id === id)) S3?.view(id, { flat: from === 'plan' }); else S3?.flyTo({ x: f.x, y: 20, z: f.z, dist: 1400, az: 215, el: 26 });
}
const flyArea = id => { const a = areaById[id], [x0, z0, x1, z1] = a.box; S3?.flyTo({ x: (x0 + x1) / 2, y: 0, z: (z0 + z1) / 2, dist: Math.max(1300, Math.max(x1 - x0, z1 - z0) * (phone() ? 2 : 1.35)), az: 190, el: 42, flat: true }, 2.2); };
function chooseArea(id) { hint(); select(null); if (cat) setCat(null, false); if (view === 'plan') plan?.focusArea(id); else flyArea(id); show({ k: 'area', id }, !phone()); }
function setCat(c, page = true) {
  cat = c; if (c) hint(); for (const b of document.querySelectorAll('#key [data-cat]')) b.setAttribute('aria-pressed', b.dataset.cat === c); $('#key').classList.toggle('on', !!c);
  if (c && view === 'plan') plan?.home(); plan?.filter(c); S3?.filter(c); if (page) { select(null); show(c ? { k: 'cat', id: c } : { k: 'places' }, !phone()); }
}
const home = () => view === 'plan' ? plan?.home() : S3?.flyTo(HOME);
const hint = () => $('#hint')?.remove();
const hidePanel = () => { body.classList.add('nopanel'); $('#p-show').hidden = false; };
$('#p-hide').onclick = hidePanel; $('#p-show').onclick = () => show(page);
for (const k of ['places', 'reports', 'sources']) $('#p-' + k).onclick = () => { if (k === 'places') { select(null); if (cat) setCat(null, false); } show({ k }); };
$('#brand').onclick = e => { e.preventDefault(); if (ti >= 0) endTour(); select(null); setCat(null, false); setView('plan'); plan?.home(); show({ k: 'places' }, !phone()); };

// ---------- growth controls ----------
function refresh() {
  now = at(); $('#year').value = state.year; $('#yo').textContent = state.year; $('#share').value = state.share; $('#so').textContent = (state.share >= .995 ? '1' : state.share.toFixed(2)) + '%'; $('#reform').checked = state.reform; $('#match').value = state.match;
  $('#stats').innerHTML = [[f0(now.launches), 'launches a year'], [f0(now.jobs), 'direct jobs'], [f0(now.homes), 'new homes'], [money(now.built), 'build cost so far']].map(([v, l]) => `<div><dd>${v}</dd><dt>${l}</dt></div>`).join('');
  S3?.setBuilt(now.live, now.soon); plan?.setBuilt(now.live);
  const again = { places, place, area, cat: category }[page.k]; if (again) { const t = pb.scrollTop, d = pb.querySelector('details')?.open; again(page.id); if (d) pb.querySelector('details').open = true; pb.scrollTop = t; }
}
const changed = () => { document.dispatchEvent(new Event('model')); };
document.addEventListener('model', refresh);
const setYear = y => { state.year = y; changed(); };
let playing = null; const stopPlay = () => { clearInterval(playing); playing = null; $('#play').innerHTML = '<svg viewBox="0 0 20 20"><path d="M6 4l10 6-10 6z"/></svg>'; };
$('#play').onclick = () => { if (playing) return stopPlay(); if (state.year >= 2050) setYear(2026); $('#play').innerHTML = '<svg viewBox="0 0 20 20"><path d="M5 4h4v12H5zM11 4h4v12h-4z"/></svg>'; playing = setInterval(() => { if (state.year >= 2050) return stopPlay(); setYear(state.year + 1); }, 900); };
$('#year').oninput = e => { stopPlay(); setYear(+e.target.value); }; $('#share').oninput = e => { state.share = +e.target.value; changed(); };
$('#reform').onchange = e => { state.reform = e.target.checked; changed(); }; $('#match').onchange = e => { state.match = +e.target.value; changed(); };

// ---------- views and tools ----------
function setView(v) {
  if (v === view || v === 'model' && no3d) return; const from = plan?.extent(); view = v; body.dataset.view = v; $('#v-model').setAttribute('aria-pressed', v === 'model'); $('#v-plan').setAttribute('aria-pressed', v === 'plan');
  $('#pins').hidden = v !== 'model'; S3?.pause(v !== 'model'); if (v === 'model') { hint(); if (S3 && from) S3.above(from); }
  if (v === 'plan') { S3?.endLaunch(); S3?.walking() && S3.stopWalk(); const a = sel ? byId[sel].area : page.k === 'area' ? page.id : null; if (a) plan?.focusArea(a, 0); plan?.relayout(); }
  if (['place', 'area', 'places'].includes(page.k)) show(page, false);
}
$('#v-model').onclick = () => { if (view === 'model') return; setView('model'); if (sel) S3?.view(sel, { flat: true }); else if (page.k === 'area') flyArea(page.id); else S3?.flyTo(HOME); }; $('#v-plan').onclick = () => setView('plan'); $('#v-tour').onclick = () => startTour();
const HOME = { x: phone() ? 2600 : 4000, y: 0, z: 800, dist: phone() ? 25000 : 22500, az: 180, el: 52, flat: true };
$('#t-home').onclick = () => { select(null); home(); show({ k: 'places' }, false); };
let tint = true; $('#t-tint').onclick = () => { tint = !tint; $('#t-tint').setAttribute('aria-pressed', tint); S3?.zones(tint); };
$('#t-in').onclick = () => plan.zoom(.7); $('#t-out').onclick = () => plan.zoom(1.4); $('#t-print').onclick = () => print(); if (self !== top) $('#t-print').remove();
const LT = ['day', 'dusk', 'night'], LN = { day: 'Day', dusk: 'Simmer dim', night: 'Winter night' }; let lt = 'day'; const light = k => { lt = k; $('#t-light').textContent = LN[k]; S3?.setLight(k); }; $('#t-light').onclick = () => light(LT[(LT.indexOf(lt) + 1) % 3]);
$('#t-walk').onclick = () => { S3?.startWalk(sel && byId[sel] && now.open[sel] <= state.year && S3.height(byId[sel].x + 60, byId[sel].z + 70) > 1 ? sel : null); $('#walkhint').hidden = false; }; $('#walkend').onclick = () => S3.stopWalk();
$('#key ul').innerHTML = Object.entries(CATS).map(([k, c]) => `<li><button data-cat="${k}" aria-pressed="false" title="Highlight these places"><i style="background:${c.color}"></i>${c.name}</button></li>`).join('') + `<li class="planonly"><i style="border:1.5px dashed var(--acc)"></i>Launch hazard area, indicative</li><li class="planonly"><i style="background:#2f8f4a55;border:1px solid #2c7a42"></i>Nature reserve</li><li class="planonly"><i style="border:1.5px dashed #2c7a42"></i>Marine Protected Area</li>`;
if (innerWidth <= 1180) $('#key').open = false; $('#key').addEventListener('toggle', () => plan?.relayout());

// ---------- area names, shared by the plan and the 3D model ----------
const tags = Object.fromEntries(AREAS.filter(a => a.items.length).map(a => { const b = document.createElement('button'); b.className = 'tag'; b.style.cssText = col(a.cat); b.dataset.area = a.id; b.innerHTML = `<i></i><span><b>${a.n}</b><small>${a.k}</small></span>`; $('#tags').append(b); return [a.id, b]; }));
let sizes = {}; const measure = () => { sizes = {}; const s = $('#stage'); $('#tags').classList.toggle('compact', s.clientWidth < 760 || s.clientHeight < 480); for (const [k, b] of Object.entries(tags)) { b.style.display = ''; sizes[k] = [b.offsetWidth, b.offsetHeight]; } }; document.fonts?.ready.then(() => { measure(); plan?.relayout(); }); addEventListener('resize', measure);
function chrome() { const o = $('#stage').getBoundingClientRect(); return ['#key', '#tools', '#brand', 'header nav', '#p-show', '#hint', '#tour'].map(i => $(i)?.getBoundingClientRect()).filter(q => q?.width).map(q => [q.left - o.left - 4, q.top - o.top - 4, q.right - o.left + 4, q.bottom - o.top + 4]); }
// Tries the four sides of each area and keeps the least crowded. Areas that are off the screen are named at its edge.
function placeTags({ at, show, W, H, busy = [] }) {
  const over = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
  const hard = chrome(), used = [], L = []; if (!Object.keys(sizes).length) measure();
  for (const a of AREAS) { const b = tags[a.id]; if (!b) continue; if (!open(a.items) || !show(a)) { b.style.display = 'none'; continue; } b.style.display = ''; const p = at(a); if (!p) { b.style.display = 'none'; continue; } L.push([a, b, ...p]); }
  const zones = L.map(l => l[3]);
  for (const [a, b, [cx, cy], [x0, y0, x1, y1]] of L) {
    const [w, h] = sizes[a.id], off = x1 < 0 || y1 < 0 || x0 > W || y0 > H, g = 5, fit = (x, y) => [Math.max(8, Math.min(W - w - 8, x)), Math.max(8, Math.min(H - h - 8, y))];
    const vx = Math.max(x0, 0), vX = Math.min(x1, W), vy = Math.max(y0, 0), vY = Math.min(y1, H), mxx = (vx + vX) / 2, myy = (vy + vY) / 2;
    const c = [[mxx - w / 2, y0 - h - g], [x1 + g, myy - h / 2], [x0 - w - g, myy - h / 2], [mxx - w / 2, y1 + g], [x1 + g, y0 - h], [x1 + g, y1], [x0 - w - g, y0 - h], [x0 - w - g, y1], [mxx - w / 2, myy - h / 2], [mxx - w / 2, y0 - h * 2 - 14], [mxx - w / 2, y1 + h + 14], [x1 + 40, y0 - h * 1.7], [x0 - w - 40, y1 + h * .7]];
    if (off) for (let n = 1; n < 9; n++) c.push([mxx - w / 2, (cy > H ? H : 0) - (cy > H ? 1 : -1) * n * 44], [(cx < 0 ? 0 : W) + (cx < 0 ? 1 : -1) * n * 60, myy]);
    let best = null; c.forEach((q, i) => { const [x, y] = fit(...q), r = [x - 3, y - 3, x + w + 3, y + h + 3]; let s = (off ? 0 : i * 14) + Math.hypot(x - q[0], y - q[1]) * (off ? .2 : 6); for (const u of used) s += over(r, u) * 9; for (const u of hard) s += over(r, u) * 12; for (const u of busy) s += over(r, u) * 9; for (const z of zones) s += over(r, z) * Math.min(.6, 2600 / ((z[2] - z[0]) * (z[3] - z[1]))); if (!best || s < best[0]) best = [s, x, y, r]; });
    used.push(best[3]); b.style.transform = `translate(${best[1].toFixed(1)}px,${best[2].toFixed(1)}px)`; const ang = Math.atan2(cy - best[2] - h / 2, cx - best[1] - w / 2); b.classList.toggle('away', off); b.firstChild.style.transform = off ? `rotate(${ang}rad)` : '';
  }
  return [...used, ...hard];
}

// ---------- tour ----------
let ti = -1, auto = false, voice = false, tt = null;
function stop(i) {
  ti = i; const s = byId[TOUR[i].id] ? TOUR[i] : { ...TOUR[i], id: null, launch: null, cam: TOUR[i].cam || HOME }; clearTimeout(tt); stopPlay(); if (cat) setCat(null, false); setView('model'); if (state.year !== s.y) setYear(s.y); light(s.l); select(s.id || null);
  $('#tn').textContent = `Stop ${i + 1} of ${TOUR.length}, ${s.y}`; $('#tour h2').textContent = s.t; $('#tb').textContent = s.b; $('.tp i').style.width = (i + 1) / TOUR.length * 100 + '%'; $('#tprev').disabled = !i; $('#tnext').textContent = i === TOUR.length - 1 ? 'Finish' : 'Next';
  if (view === 'plan') s.id ? plan?.focusArea(byId[s.id].area) : plan?.home(); else if (s.launch) S3?.launch(s.launch); else S3?.flyTo(s.cam, 3.4); if (s.id && !phone() && !body.classList.contains('nopanel')) show({ k: 'place', id: s.id }); else if (!s.id) show(i ? { k: 'places' } : { k: 'report', id: 'overview' }, false);
  const wait = s.launch ? 50000 : 5000 + s.b.length * 62; if ('speechSynthesis' in self) speechSynthesis.cancel();
  if (voice) { const u = new SpeechSynthesisUtterance(s.t + '. ' + s.b); u.lang = 'en-GB'; u.rate = .98; if (auto) u.onend = () => { if (ti === i && !s.launch) tt = setTimeout(next, 1500); }; speechSynthesis.speak(u); if (auto && s.launch) tt = setTimeout(next, wait); } else if (auto) tt = setTimeout(next, wait);
}
const next = () => ti >= TOUR.length - 1 ? endTour() : stop(ti + 1);
function startTour() { state.share = 1; state.match = 1; state.reform = true; body.classList.add('touring'); $('#tour').hidden = false; S3?.lift(phone() ? .18 : .1); stop(0); }
function endTour() { clearTimeout(tt); S3?.endLaunch(); if ('speechSynthesis' in self) speechSynthesis.cancel(); ti = -1; body.classList.remove('touring'); $('#tour').hidden = true; S3?.lift(0); }
$('#tnext').onclick = next; $('#tprev').onclick = () => ti > 0 && stop(ti - 1); $('#tend').onclick = endTour;
$('#tauto').onclick = e => { auto = !auto; e.currentTarget.setAttribute('aria-pressed', auto); stop(ti); }; $('#tvoice').onclick = e => { voice = !voice; e.currentTarget.setAttribute('aria-pressed', voice); stop(ti); }; if (!('speechSynthesis' in self)) $('#tvoice').remove();
addEventListener('keydown', e => { if (ti < 0 || /INPUT|SELECT/.test(e.target.tagName)) return; if (e.key === 'ArrowRight') next(); if (e.key === 'ArrowLeft' && ti > 0) stop(ti - 1); if (e.key === 'Escape') endTour(); });

// ---------- pins ----------
const pins = FACILITIES.map(f => { const b = document.createElement('button'); b.className = 'pin'; b.style.cssText = col(f.cat); b.innerHTML = `<i>${f.num}</i><span>${f.n}</span>`; b.title = f.s; b.setAttribute('aria-label', f.n); b.onclick = () => choose(f.id); $('#pins').append(b); return { f, b, w: 34 + f.n.length * 7.6 }; });
let tick = 0;
function drawPins() {
  if (view !== 'model') return; const hide = S3.launching() || S3.walking(), far = S3.dist() > 5600 && ti < 0, live = now.open, P = [];
  if (tick % 4 === 0) { const w = $('#c').clientWidth, h = $('#c').clientHeight; placeTags({ W: w, H: h, show: () => far && !hide && !cat, at: a => { const q = S3.project(a.x, 60, a.z); return q.d < 60000 && q.on ? [[q.x, q.y], [q.x - 26, q.y - 16, q.x + 26, q.y + 16]] : null; } }); }
  for (const p of pins) { const built = live[p.f.id] <= state.year, on = (built || p.f.id === sel) && !hide && (cat ? p.f.cat === cat || p.f.id === sel : !far || p.f.id === sel); const q = on && S3.project(p.f.x, (p.f.top || 40) + 14, p.f.z); if (!on || !q.on) { p.b.style.display = 'none'; continue; } p.b.style.display = ''; P.push([p, q, built]); }
  P.sort((a, b) => (b[0].f.id === sel) - (a[0].f.id === sel) || a[1].d - b[1].d); const lay = tick++ % 8 === 0, box = [];
  for (const [p, q, built] of P) {
    if (lay) { const hit = b => box.some(t => b[0] < t[2] && b[2] > t[0] && b[1] < t[3] && b[3] > t[1]), a = [q.x - 15, q.y - 15, q.x + p.w, q.y + 15], c = [q.x - 15, q.y - 15, q.x + 15, q.y + 15]; const k = !hit(a) ? '' : !hit(c) ? 'num' : 'dot'; box.push(k === '' ? a : k === 'num' ? c : [q.x - 5, q.y - 5, q.x + 5, q.y + 5]); p.b.className = 'pin ' + k + (p.f.id === sel ? ' sel' : '') + (built ? '' : ' ghost'); }
    p.b.style.transform = `translate(${(q.x - 13).toFixed(1)}px,${(q.y - 13).toFixed(1)}px)`;
  }
  $('#compass svg').style.transform = `rotate(${-S3.heading()}rad)`;
}

// ---------- start ----------
if (phone()) hidePanel();
const hash = () => { const m = location.hash.slice(1).match(/^(places|reports|sources|place-(\w+)|report-(\w+)|area-(\w+)|cat-(\w+)|plan|model|tour)$/); if (!m) return false; if (m[1] === 'plan') setView('plan'); else if (m[1] === 'model') $('#v-model').click(); else if (m[1] === 'tour') startTour(); else if (byId[m[2]]) choose(m[2]); else if (reportById[m[3]]) show({ k: 'report', id: m[3] }); else if (areaById[m[4]]) chooseArea(m[4]); else if (CATS[m[5]]) setCat(m[5]); else if (/^(places|reports|sources)$/.test(m[1])) show({ k: m[1] }); return true; };
const first = location.hash; refresh(); show({ k: 'places' }, false); if (first) history.replaceState(null, '', first);
plan = await createPlan($('#plan'), { onPlace: choose, onArea: chooseArea, onLayout: q => view === 'plan' ? placeTags(q) : [] }); plan.setBuilt(now.live); hash();
try {
  const { createScene } = await import('./scene.js');
  S3 = await createScene($('#c'), p => { $('#bar').style.width = p * 100 + '%'; if (p >= .97) $('#loadmsg').textContent = 'Building the spaceport'; });
  S3.onPick = choose; S3.onFrame = drawPins; S3.onWalkEnd = () => { $('#walkhint').hidden = true; };
  S3.onLaunch = s => { const h = $('#hud'); h.hidden = !s; body.classList.toggle('flying', !!s); if (!s) return; $('#hud b').textContent = `T${s.t < 0 ? '−' : '+'}${String(Math.abs(Math.trunc(s.t))).padStart(2, '0')}`; $('#hud span').textContent = s.phase; $('#h-follow').hidden = !s.free; };
  $('#h-end').onclick = () => S3.endLaunch(); $('#h-follow').onclick = () => S3.follow();
  S3.setBuilt(now.live, now.soon); S3.filter(cat); S3.setLight(lt); S3.pause(view !== 'model'); S3.start(); body.classList.add('has3d');
  // someone may already have asked for the 3D view while it was loading
  if (view === 'model') { const e = plan.extent(); if (e) S3.above(e); if (ti >= 0) { S3.lift(phone() ? .18 : .1); stop(ti); } else if (sel) S3.view(sel, { flat: true }); else if (page.k === 'area') flyArea(page.id); else S3.flyTo(HOME); }
  self.app = { S3, plan, state, setYear, choose, chooseArea, setCat, light, stop: i => { startTour(); stop(i); }, setView };
} catch (err) {
  console.error(err); no3d = true; body.classList.add('has3d'); $('#v-model').disabled = true; $('#v-model').title = 'The 3D model could not start on this device'; setView('plan'); show(page, false); if (sel) plan.focusArea(byId[sel].area);
}
addEventListener('hashchange', hash);
