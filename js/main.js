import { FACILITIES, CATS, PHASES, byId } from './facilities.js';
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
let ready = false, S3 = null, plan = null, view = 'model', page = { k: 'places' }, sel = null, now = at();

// ---------- panel ----------
const pb = $('#pbody');
function show(p, push = true) {
  page = p; if (push) body.classList.remove('nopanel'); $('#p-show').hidden = !body.classList.contains('nopanel');
  for (const [b, ks] of [['places', ['places', 'place']], ['reports', ['reports', 'report']], ['sources', ['sources']]]) $('#p-' + b).setAttribute('aria-pressed', ks.includes(p.k));
  ({ places, place, reports, report, sources })[p.k](p.id); pb.scrollTop = 0; if (!ready) return;
  const h = p.id ? `#${p.k}-${p.id}` : p.k === 'places' ? '' : '#' + p.k; if (location.hash !== h) try { history.replaceState(null, '', h || location.pathname + location.search); } catch { /* sandboxed */ }
}
const li = f => { const o = now.open[f.id], on = o <= state.year; return `<li><button data-place="${f.id}" class="${on ? '' : 'off'}" style="--k:${CATS[f.cat].color}"><i>${f.num}</i><b>${f.n}</b><em>${on ? '' : o ? 'opens ' + o : 'not reached'}</em><small>${f.s}</small></button></li>`; };
function places() {
  pb.innerHTML = `<h2>${now.live.length} of ${FACILITIES.length} places open in ${state.year}</h2><p>Move the sliders to see the site grow. Choose a place to fly there and read about it.</p>` + PHASES.map((n, i) => `<h3>${n}</h3><ul class="list">${FACILITIES.filter(f => f.phase === i).map(li).join('')}</ul>`).join('');
}
function place(id) {
  const f = byId[id], o = now.open[id], on = o <= state.year;
  const facts = [['Opens', f.phase ? (o || 'Not reached') : 'Already here'], ['Build cost', f.cost ? money(f.cost) : 'None'], ['Direct jobs', f.jobs || '—'], f.cap ? ['Launches a year, at most', f.cap] : f.homes ? ['Homes', f0(f.homes)] : ['Phase', PHASES[f.phase]]];
  pb.innerHTML = `<button class="back" data-go="places">All places</button><h2>${f.n}</h2><p class="lead">${f.s}</p>${on ? '' : `<p class="note">${o ? `Not open yet in ${state.year}. It opens in ${o} on these settings.` : `This is not built by 2050 on these settings.${f.reg && !state.reform ? ' It needs reformed rules.' : ' It needs more funding.'}`}</p>`}<div class="row">${f.cap && on ? `<button class="go" data-launch="${id}">Launch a rocket</button>` : ''}<button data-fly="${id}">${view === 'plan' ? 'See it in 3D' : 'Fly here'}</button>${o > state.year ? `<button data-year="${o}">Go to ${o}</button>` : ''}</div><dl class="facts">${facts.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>${cite(f.t)}<h3>Related reports</h3><ul class="list rep">${f.r.map(r => `<li><button data-report="${r}"><b>${reportById[r].n}</b><small>${reportById[r].s}</small></button></li>`).join('')}</ul>${f.phase ? '<p class="note">Cost, jobs and opening year are concept estimates.</p>' : ''}`;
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
  pb.innerHTML = `<h2>Sources and method</h2><p>Published facts were collected in December 2026. Facts from SaxaVord, GOV.UK, the Civil Aviation Authority and Shetland News were checked against the original pages. Most of the others were seen only as search extracts, and the two Planetocracy posts are behind a paywall. Check the original before quoting a figure in public.</p><h3>What is real</h3><p>The terrain, coastline, roads, buildings, lochs and nature reserves are real map data. So are the two mapped launch pads and the integration hangar. Which pad is Fredo and which is Elizabeth is our reading of the map.</p><h3>What is ours</h3><p>All new facilities, costs, dates, jobs, hazard circles and wording. Hazard circles are for orientation only and are not a safety assessment.</p><h3>Main assumptions</h3><ul><li>One per cent of public spending is £${A.tme / 100}bn a year, the campaign's figure, held flat</li><li>${A.uplift}% of new space money comes to Unst</li><li>The new share is reached in ${A.rampTo}</li><li>Pads take five years to reach full pace</li><li>A closed season of six weeks for nesting birds</li></ul><h3>References</h3><ol class="src">${order.map(k => `<li><a href="${SOURCES[k][1]}" target="_blank" rel="noopener">${SOURCES[k][0]}</a></li>`).join('')}</ol><h3>Who made this</h3><p>A concept made for the PennyForSpace project by the UK Space Advocacy Group. It is not a SaxaVord Spaceport proposal, and no company named here has endorsed it. Map data © OpenStreetMap contributors, Overture Maps Foundation. 3D engine: three.js.</p>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-place],[data-report],[data-go],[data-fly],[data-launch],[data-year]'); if (!b) return; const d = b.dataset;
  if (d.place) choose(d.place); else if (d.report) show({ k: 'report', id: d.report }); else if (d.go) { select(null); show({ k: d.go }); }
  else if (d.year) { setYear(+d.year); show(page); S3?.view(page.id); }
  else if (d.fly) { setView('model'); show(page); S3?.view(d.fly); }
  else if (d.launch) { setView('model'); show(page); if (innerWidth < 820) hidePanel(); S3?.launch(d.launch); }
});
function select(id) { sel = id; plan?.select(id); }
function choose(id) { select(id); show({ k: 'place', id }); if (view === 'model') { if (now.open[id] <= state.year || now.soon.some(f => f.id === id)) S3?.view(id); else { const f = byId[id]; S3?.flyTo({ x: f.x, y: 20, z: f.z, dist: 1400, az: 215, el: 26 }); } } else plan?.focus(id); }
const hidePanel = () => { body.classList.add('nopanel'); $('#p-show').hidden = false; };
$('#p-hide').onclick = hidePanel; $('#p-show').onclick = () => show(page);
for (const k of ['places', 'reports', 'sources']) $('#p-' + k).onclick = () => { if (k === 'places') select(null); show({ k }); };
$('#brand').onclick = e => { e.preventDefault(); show({ k: 'report', id: 'overview' }); };

// ---------- growth controls ----------
function refresh() {
  now = at(); $('#year').value = state.year; $('#yo').textContent = state.year; $('#share').value = state.share; $('#so').textContent = (state.share >= .995 ? '1' : state.share.toFixed(2)) + '%'; $('#reform').checked = state.reform; $('#match').value = state.match;
  $('#stats').innerHTML = [[f0(now.launches), 'launches a year'], [f0(now.jobs), 'direct jobs'], [f0(now.homes), 'new homes'], [money(now.invested), 'invested so far']].map(([v, l]) => `<div><dd>${v}</dd><dt>${l}</dt></div>`).join('');
  S3?.setBuilt(now.live, now.soon); plan?.setBuilt(now.live);
  if (page.k === 'places') { const t = pb.scrollTop; places(); pb.scrollTop = t; } else if (page.k === 'place') { const t = pb.scrollTop; place(page.id); pb.scrollTop = t; }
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
  if (v === view) return; view = v; body.dataset.view = v; $('#v-model').setAttribute('aria-pressed', v === 'model'); $('#v-plan').setAttribute('aria-pressed', v === 'plan');
  $('#plan').toggleAttribute('hidden', v !== 'plan'); $('#c').hidden = $('#pins').hidden = v !== 'model'; S3?.pause(v !== 'model');
  if (v === 'plan') { S3?.walking() && S3.stopWalk(); if (sel) requestAnimationFrame(() => plan?.focus(sel)); }
  if (page.k === 'place') show(page, false);
}
$('#v-model').onclick = () => setView('model'); $('#v-plan').onclick = () => setView('plan'); $('#v-tour').onclick = () => startTour();
const HOME = { x: 700, y: 40, z: -500, dist: 8200, az: 205, el: 21 };
$('#t-home').onclick = () => view === 'plan' ? plan.home() : S3?.flyTo(HOME);
$('#t-in').onclick = () => plan.zoom(.7); $('#t-out').onclick = () => plan.zoom(1.4); $('#t-print').onclick = () => print(); if (self !== top) $('#t-print').remove();
const LT = ['day', 'dusk', 'night'], LN = { day: 'Day', dusk: 'Simmer dim', night: 'Winter night' }; let lt = 'day'; const light = k => { lt = k; $('#t-light').textContent = LN[k]; S3?.setLight(k); }; $('#t-light').onclick = () => light(LT[(LT.indexOf(lt) + 1) % 3]);
$('#t-walk').onclick = () => { S3?.startWalk(sel && byId[sel] && now.open[sel] <= state.year && S3.height(byId[sel].x + 60, byId[sel].z + 70) > 1 ? sel : null); $('#walkhint').hidden = false; }; $('#walkend').onclick = () => S3.stopWalk();
$('#key ul').innerHTML = Object.values(CATS).map(c => `<li><i style="background:${c.color}"></i>${c.name}</li>`).join('') + `<li><i style="border:1.5px dashed var(--acc)"></i>Indicative launch hazard area</li><li><i style="background:#2f8f4a55;border:1px solid #2c7a42"></i>Nature reserve</li><li><i style="border:1.5px dashed #2c7a42"></i>Marine Protected Area</li>`;

// ---------- tour ----------
let ti = -1, auto = false, voice = false, tt = null;
function stop(i) {
  ti = i; const s = TOUR[i]; clearTimeout(tt); stopPlay(); setView('model'); if (state.year !== s.y) setYear(s.y); light(s.l); select(s.id || null);
  $('#tn').textContent = `Stop ${i + 1} of ${TOUR.length}, ${s.y}`; $('#tour h2').textContent = s.t; $('#tb').textContent = s.b; $('.tp i').style.width = (i + 1) / TOUR.length * 100 + '%'; $('#tprev').disabled = !i; $('#tnext').textContent = i === TOUR.length - 1 ? 'Finish' : 'Next';
  if (s.launch) S3?.launch(s.launch); else S3?.flyTo(s.cam, 3.4); if (s.id && innerWidth >= 820 && !body.classList.contains('nopanel')) show({ k: 'place', id: s.id }); else if (!s.id) show(i ? { k: 'places' } : { k: 'report', id: 'overview' }, false);
  const wait = s.launch ? 50000 : 5000 + s.b.length * 62; if ('speechSynthesis' in self) speechSynthesis.cancel();
  if (voice) { const u = new SpeechSynthesisUtterance(s.t + '. ' + s.b); u.lang = 'en-GB'; u.rate = .98; if (auto) u.onend = () => { if (ti === i && !s.launch) tt = setTimeout(next, 1500); }; speechSynthesis.speak(u); if (auto && s.launch) tt = setTimeout(next, wait); } else if (auto) tt = setTimeout(next, wait);
}
const next = () => ti >= TOUR.length - 1 ? endTour() : stop(ti + 1);
function startTour() { state.share = 1; state.match = 1; state.reform = true; body.classList.add('touring'); $('#tour').hidden = false; S3?.lift(innerWidth < 820 ? .18 : .1); stop(0); }
function endTour() { clearTimeout(tt); if ('speechSynthesis' in self) speechSynthesis.cancel(); ti = -1; body.classList.remove('touring'); $('#tour').hidden = true; S3?.lift(0); }
$('#tnext').onclick = next; $('#tprev').onclick = () => ti > 0 && stop(ti - 1); $('#tend').onclick = endTour;
$('#tauto').onclick = e => { auto = !auto; e.currentTarget.setAttribute('aria-pressed', auto); stop(ti); }; $('#tvoice').onclick = e => { voice = !voice; e.currentTarget.setAttribute('aria-pressed', voice); stop(ti); }; if (!('speechSynthesis' in self)) $('#tvoice').remove();
addEventListener('keydown', e => { if (ti < 0 || /INPUT|SELECT/.test(e.target.tagName)) return; if (e.key === 'ArrowRight') next(); if (e.key === 'ArrowLeft' && ti > 0) stop(ti - 1); if (e.key === 'Escape') endTour(); });

// ---------- pins ----------
const pins = FACILITIES.map(f => { const b = document.createElement('button'); b.className = 'pin'; b.style.setProperty('--k', CATS[f.cat].color); b.innerHTML = `<i>${f.num}</i><span>${f.n}</span>`; b.title = f.s; b.setAttribute('aria-label', f.n); b.onclick = () => choose(f.id); $('#pins').append(b); return { f, b, w: 34 + f.n.length * 7.6 }; });
let tick = 0;
function drawPins() {
  if (view !== 'model') return; const hide = S3.launching() || S3.walking(); const live = now.open, P = [];
  for (const p of pins) { const built = live[p.f.id] <= state.year, on = (built || p.f.id === sel) && !hide; const q = on && S3.project(p.f.x, (p.f.top || 40) + 14, p.f.z); if (!on || !q.on) { p.b.style.display = 'none'; continue; } p.b.style.display = ''; P.push([p, q, built]); }
  P.sort((a, b) => (b[0].f.id === sel) - (a[0].f.id === sel) || a[1].d - b[1].d); const lay = tick++ % 8 === 0, box = [];
  for (const [p, q, built] of P) {
    if (lay) { const hit = b => box.some(t => b[0] < t[2] && b[2] > t[0] && b[1] < t[3] && b[3] > t[1]), a = [q.x - 15, q.y - 15, q.x + p.w, q.y + 15], c = [q.x - 15, q.y - 15, q.x + 15, q.y + 15]; const k = !hit(a) ? '' : !hit(c) ? 'num' : 'dot'; box.push(k === '' ? a : k === 'num' ? c : [q.x - 5, q.y - 5, q.x + 5, q.y + 5]); p.b.className = 'pin ' + k + (p.f.id === sel ? ' sel' : '') + (built ? '' : ' ghost'); }
    p.b.style.transform = `translate(${(q.x - 13).toFixed(1)}px,${(q.y - 13).toFixed(1)}px)`;
  }
  $('#compass svg').style.transform = `rotate(${-S3.heading()}rad)`;
}

// ---------- start ----------
const hash = () => { const m = location.hash.slice(1).match(/^(places|reports|sources|place-(\w+)|report-(\w+)|plan|tour)$/); if (!m) return false; if (m[1] === 'plan') setView('plan'); else if (m[1] === 'tour') startTour(); else if (m[2] && byId[m[2]]) choose(m[2]); else if (m[3] && reportById[m[3]]) show({ k: 'report', id: m[3] }); else if (/^(places|reports|sources)$/.test(m[1])) show({ k: m[1] }); return true; };
if (innerWidth < 820) hidePanel();
const deep = location.hash.length > 1; refresh(); show(innerWidth < 820 ? { k: 'places' } : { k: 'report', id: 'overview' }, false);
createPlan($('#plan'), choose).then(p => { plan = p; p.setBuilt(now.live); p.select(sel); });
try {
  const { createScene } = await import('./scene.js');
  S3 = await createScene($('#c'), p => { $('#bar').style.width = p * 100 + '%'; if (p >= .97) $('#loadmsg').textContent = 'Building the spaceport'; });
  S3.onPick = choose; S3.onFrame = drawPins; S3.onWalkEnd = () => { $('#walkhint').hidden = true; };
  S3.onLaunch = s => { const h = $('#hud'); if (!s) { h.hidden = true; return; } h.hidden = false; h.firstChild.textContent = `T${s.t < 0 ? '−' : '+'}${String(Math.abs(Math.trunc(s.t))).padStart(2, '0')}`; h.lastChild.textContent = s.phase; };
  S3.setBuilt(now.live, now.soon); S3.flyTo({ ...HOME, dist: 15000, el: 30 }, 0); S3.start(); setTimeout(() => { $('#load').classList.add('off'); ready = true; if (!deep || !hash()) S3.flyTo(HOME, 4); }, 60);
  self.app = { S3, state, setYear, choose, light, stop: i => { startTour(); stop(i); }, setView };
} catch (err) {
  console.error(err); $('#loadmsg').textContent = 'The 3D model could not start on this device. The site plan and reports still work.'; setTimeout(() => { $('#load').classList.add('off'); setView('plan'); $('#v-model').disabled = true; ready = true; hash(); }, 1800);
}
addEventListener('hashchange', hash);
