// Builds review.html from the same files the site uses, so the two can never disagree.
import { FACILITIES, AREAS, CATS, PHASES } from './facilities.js';
import { ASSUME } from './model.js';
import { SOURCES } from './sources.js';
import { TOUR } from './tour.js';
import { REPO, STATUS, claims, problems, outcome, sensitivity } from './check.js';
const main = document.getElementById('main'), f0 = n => Math.round(n).toLocaleString('en-GB'), bn = m => m >= 995 ? '£' + (m / 1000).toFixed(1) + 'bn' : '£' + f0(m) + 'm';
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`), edit = f => `${REPO}/edit/main/${f}`;
const comment = (title, body) => `<a href="${REPO}/issues/new?title=${encodeURIComponent('Feedback: ' + title)}&body=${encodeURIComponent(body + '\n\nWhat should change, and why:\n')}" target="_blank" rel="noopener">Comment</a>`;
const table = (head, rows) => `<div class="wrap"><table><thead><tr>${head.map(h => `<th${h[0] === '#' ? ' class="n"' : ''}>${h.replace('#', '')}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
const cells = o => `<td class="n">${o.launches}</td><td class="n">${f0(o.jobs)}</td><td class="n">${f0(o.homes)}</td><td class="n">${bn(o.built)}</td><td class="n">${bn(o.funds)}</td><td class="n">${o.live} of ${o.total}</td><td class="n">${o.all || 'Not by 2050'}</td>`;
const RES = ['#Launches a year', '#Direct jobs', '#New homes', '#Build cost', '#Money available', '#Places open', '#All open by'];
const bad = problems(), list = claims(), tally = k => list.filter(c => c.status === k).length;
const state = r => `${esc(r.review || 'to review').replace(' ', '&nbsp;')}${r.comment ? `<small>${esc(r.comment)}</small>` : ''}`;

main.innerHTML = `<h1>Review the figures</h1>
<p>Everything the site says and calculates, in one place. This page reads the same files as the site, so it always shows the current version.</p>
${bad.length ? `<div class="bad"><b>${bad.length} problem${bad.length > 1 ? 's' : ''} to fix</b><ul>${bad.map(b => `<li>${esc(b.file)}: ${esc(b.text)}</li>`).join('')}</ul></div>` : '<p class="ok"><b>No errors found in the files.</b> Every citation has a source and every tour stop is set after its place opens. This does not mean that the figures are right.</p>'}
<h3>Changing something</h3>
<ul class="how"><li><b>Numbers:</b> edit <a href="${edit('data/places.csv')}">places.csv</a> or <a href="${edit('data/assumptions.csv')}">assumptions.csv</a> on GitHub, or open them in a spreadsheet. The site updates a few minutes after you save.</li>
<li><b>Wording:</b> edit <a href="${edit('js/reports.js')}">reports</a>, <a href="${edit('js/facilities.js')}">place descriptions</a>, <a href="${edit('js/tour.js')}">the tour</a> or <a href="${edit('js/sources.js')}">sources</a>.</li>
<li><b>Feedback:</b> each row below has a Comment link, which opens a GitHub issue about that item. It needs a free GitHub account, and issues are public.</li>
<li><b>Progress:</b> both spreadsheets have <i>review</i> and <i>comment</i> columns. Change "to review" to "agreed" or "disputed" as the group decides.</li></ul>

<h2 id="results">What the model produces</h2>
<p>Results for 2050, with £1 of private money for each public £1 and reformed rules. Build cost is the price of the places that are open. Money available is everything that has reached Unst by then, so it can be higher.</p>
${table(['Share of public spending', ...RES], [.14, .25, .5, .75, 1].map(s => `<tr><td>${s}%${s === .14 ? ' (today)' : s === 1 ? ' (the penny)' : ''}</td>${cells(outcome(s))}</tr>`))}
<h3>What the results depend on</h3><p>The same results at 1%, with one assumption halved and then doubled.</p>
${table(['Assumption', ...RES], sensitivity().flatMap(s => [['Halved', s.low, s.value / 2], ['Doubled', s.high, s.value * 2]].map(([w, o, v]) => `<tr><td><b>${s.n}</b><small>${w}, from ${f0(s.value * 10) / 10 === s.value ? s.value : +s.value.toFixed(2)} to ${+v.toFixed(2)}</small></td>${cells(o)}</tr>`)))}
<h3>How it works</h3>
<ol class="how"><li>Each year, new space money = (share that year − share today) × total public spending.</li><li>Unst receives its current support plus a fixed part of that new money. Private money is added on top.</li><li>Places are paid for in the order they appear in the spreadsheet. A place opens when it is paid for, or in its earliest year if that is later.</li><li>Launches build up over several years at each pad. Without reformed rules, the licence limit applies and offshore places are not built.</li></ol>
<p>The code is about 60 lines, in <a href="${REPO}/blob/main/js/model.js">model.js</a>.</p>

<h2 id="assumptions">Assumptions</h2>
${table(['Assumption', '#Value', 'Unit', 'Where it comes from', 'Review', ''], ASSUME.map(r => `<tr id="${esc(r.key)}"><td><b>${esc(r.meaning)}</b><small>${esc(r.key)}</small></td><td class="n">${esc(r.value)}</td><td>${esc(r.unit)}</td><td>${esc(r.basis)}</td><td>${state(r)}</td><td>${comment(r.meaning, `Assumption: ${r.meaning}\nCurrent value: ${r.value} ${r.unit}`)}</td></tr>`))}

<h2 id="places">Places</h2><p>All ${FACILITIES.length} places. Within the model they are paid for in number order. "Opens" is the earliest year.</p>
${AREAS.map(a => `<h3><span class="chip" style="--k:${CATS[a.cat].color}"></span>${a.n}</h3>${table(['#No.', 'Place', '#Opens', '#Cost', '#Jobs', 'Other', 'Where it comes from', 'Review', ''], a.items.map(f => `<tr id="${f.id}"><td class="n">${f.num}</td><td><b><a href="./#place-${f.id}">${esc(f.n)}</a></b><small>${CATS[f.cat].name}. ${PHASES[f.phase]}.</small></td><td class="n">${f.phase ? f.from : 'Exists'}</td><td class="n">${f.cost ? bn(f.cost) : '—'}</td><td class="n">${f.jobs}</td><td>${[f.cap && `Up to ${f.cap} launches a year, ${f.size} rockets`, f.homes && `${f0(f.homes)} homes`, f.reg && 'Needs reformed rules'].filter(Boolean).join('. ') || '—'}</td><td>${esc(f.basis)}</td><td>${state(f)}</td><td>${comment(f.n, `Place: ${f.n}\nOpens: ${f.from}\nCost: £${f.cost}m\nJobs: ${f.jobs}`)}</td></tr>`))}`).join('')}

<h2 id="claims">Claims in the text</h2>
<p>Every sentence that cites a source or contains a figure. A sentence with its source on a later sentence may or may not be covered by it, so check those too. Start with those behind a paywall or seen only as a search extract: nobody has yet compared them with the original page.</p>
<div class="tools" role="group" aria-label="Filter claims"><button data-f="" aria-pressed="true">All ${list.length}</button>${Object.entries(STATUS).filter(([k]) => tally(k)).map(([k, n]) => `<button data-f="${k}" aria-pressed="false">${n} ${tally(k)}</button>`).join('')}<input type="search" id="q" placeholder="Search the claims" aria-label="Search the claims"></div>
<ul id="claimlist"></ul>

<h2 id="tour">Tour script</h2><p>What each stop says on screen and in the read-aloud voice.</p>
${table(['#Stop', 'Year', 'Script', ''], TOUR.map((s, i) => `<tr><td class="n">${i + 1}</td><td>${s.y}</td><td><b>${esc(s.t)}</b><br>${esc(s.b)}</td><td>${comment(`tour stop ${i + 1}`, `Tour stop ${i + 1}: ${s.t}\n\n${s.b}`)}</td></tr>`))}`;

let filter = '', q = '';
function draw() {
  const l = list.filter(c => (!filter || c.status === filter) && (!q || (c.text + c.where).toLowerCase().includes(q)));
  document.getElementById('claimlist').innerHTML = l.map(c => `<li><div><p>${esc(c.text)}</p><small><a href="./${c.link}">${esc(c.where)}</a></small></div><div class="src">${STATUS[c.status]}${[...new Set(c.src)].filter(k => SOURCES[k]).map(k => `<a href="${SOURCES[k][1]}" target="_blank" rel="noopener">${esc(SOURCES[k][0])}</a>`).join('')}</div><div>${comment(c.where, `Claim: ${c.text}\nFile: ${c.file}`)}</div></li>`).join('') || '<li><p>No claims match.</p></li>';
}
for (const b of document.querySelectorAll('[data-f]')) b.onclick = () => { filter = b.dataset.f; document.querySelectorAll('[data-f]').forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); };
document.getElementById('q').oninput = e => { q = e.target.value.trim().toLowerCase(); draw(); }; draw();
if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView();
