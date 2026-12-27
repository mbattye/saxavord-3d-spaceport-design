// Checks the content and lists every claim. Used by review.html in the browser and by tools/check.mjs in a terminal.
import { ROWS, FACILITIES, TEXT_IDS, CATS, AREAS, PHASES, areaById, byId } from './facilities.js';
import { REPORTS, reportById } from './reports.js';
import { SOURCES } from './sources.js';
import { TOUR } from './tour.js';
import { ASSUME, A, Y1, at, schedule, withChange } from './model.js';
export const REPO = 'https://github.com/mbattye/saxavord-3d-spaceport-design';
const isNum = v => v !== '' && Number.isFinite(Number(String(v).replace(/[£,\s]/g, '')));

// How far each reference has been checked. Move a site into CHECKED only once its facts have been compared with the original page.
const CHECKED = ['saxavord.com', 'www.gov.uk', 'www.caa.co.uk', 'www.shetnews.co.uk'], DATA = ['osm', 'dem'], PAYWALL = ['planetocracy.org'];
export function sourceStatus(key) {
  const host = new URL(SOURCES[key][1]).hostname;
  return DATA.includes(key) ? 'data' : CHECKED.includes(host) ? 'checked' : PAYWALL.includes(host) ? 'paywall' : 'extract';
}
export const STATUS = { checked: 'Checked against the original', data: 'Data used directly', paywall: 'Behind a paywall', extract: 'Seen only as a search extract', nearby: 'Source is on a later sentence', ours: 'No source: our own figure' };

// Splits text into sentences and keeps those that cite a source or contain a figure.
function sentences(html) {
  const blocks = html.replace(/\{\{\w+\}\}/g, '').replace(/<\/(p|li|h3|td|th|tr|ul|ol|table)>/g, '\n').replace(/<[^>]+>/g, '').split('\n').map(s => s.trim()).filter(Boolean);
  return blocks.map(b => b.split(/(?<=[.?!](?:\[\[\w+\]\])*)\s+(?=[A-Z£0-9‘“"])/));
}
export function claims() {
  const out = [], add = (where, link, file, html) => { for (const block of sentences(html)) for (const [i, s] of block.entries()) {
    const refs = t => [...t.matchAll(/\[\[(\w+)\]\]/g)].map(m => m[1]), text = s.replace(/\[\[\w+\]\]/g, ''), own = refs(s); if (!own.length && !/\d/.test(text.replace(/\b2050\b/g, ''))) continue;
    const later = own.length ? null : block.slice(i + 1).map(refs).find(r => r.length), src = own.length ? own : later || [];
    const st = src.filter(k => SOURCES[k]).map(sourceStatus), status = later ? 'nearby' : !own.length ? 'ours' : ['extract', 'paywall', 'checked', 'data'].find(x => st.includes(x)); out.push({ where, link, file, text, src, status }); } };
  for (const r of REPORTS) add(r.n, '#report-' + r.id, 'js/reports.js', r.b);
  for (const f of FACILITIES) add(f.n, '#place-' + f.id, 'js/facilities.js', `<p>${f.s}</p>` + f.t);
  TOUR.forEach((s, i) => add(`Tour stop ${i + 1}: ${s.t}`, '#tour', 'js/tour.js', s.b));
  return out;
}
export function problems() {
  const bad = [], seen = new Set(), say = (file, text) => bad.push({ file, text });
  ROWS.forEach((r, i) => { const w = `Row ${i + 2} (${r.id || 'no id'})`, P = t => say('data/places.csv', `${w}: ${t}`);
    if (seen.has(r.id)) P('this id is used twice'); seen.add(r.id);
    if (!TEXT_IDS.includes(r.id)) P('there is no text for this id in js/facilities.js, so the place is not shown');
    if (!CATS[r.category]) P(`category "${r.category}" is not one of ${Object.keys(CATS).join(', ')}`);
    if (!areaById[r.area]) P(`area "${r.area}" is not one of ${AREAS.map(a => a.id).join(', ')}`);
    for (const k of ['phase', 'opens', 'cost_gbp_m', 'jobs', 'east_m', 'south_m']) if (!isNum(r[k])) P(`${k} should be a number, not "${r[k]}"`);
    for (const k of ['launches_a_year', 'homes']) if (r[k] && !isNum(r[k])) P(`${k} should be a number or empty, not "${r[k]}"`);
    if (!PHASES[+r.phase]) P(`phase should be 0 to ${PHASES.length - 1}`);
    if (+r.phase && (+r.opens < 2026 || +r.opens > Y1)) P(`opens should be between 2026 and ${Y1}`);
    if (r.launches_a_year && !['small', 'medium', 'heavy'].includes(r.rocket_size)) P('a launch pad needs a rocket_size of small, medium or heavy'); });
  for (const id of TEXT_IDS) if (!seen.has(id)) say('data/places.csv', `"${id}" has text and a 3D model but no row`);
  for (const k of ['tme', 'base', 'baseGrant', 'uplift', 'rampFrom', 'rampTo', 'cap', 'closed', 'padYears', 'jobsStart', 'jobsYears', 'chain', 'fuelMedium', 'fuelHeavy', 'kwhPerKgCH4', 'of', 'windCF']) { const r = ASSUME.find(a => a.key === k); if (!r) say('data/assumptions.csv', `"${k}" is missing`); else if (!isNum(r.value)) say('data/assumptions.csv', `"${k}" should be a number, not "${r.value}"`); }
  const used = new Set(), cites = (file, name, t) => { for (const [, k] of t.matchAll(/\[\[(\w+)\]\]/g)) { used.add(k); if (!SOURCES[k]) say(file, `${name} cites "${k}", which is not in js/sources.js`); } };
  for (const r of REPORTS) cites('js/reports.js', r.n, r.b);
  for (const f of FACILITIES) { cites('js/facilities.js', f.n, f.t); for (const r of f.r) if (!reportById[r]) say('js/facilities.js', `${f.n} links to a report called "${r}", which does not exist`); }
  const best = { year: Y1, share: 1, match: 1, reform: true };
  TOUR.forEach((s, i) => { if (!s.id) return; const w = `Stop ${i + 1} (${s.t})`; if (!byId[s.id]) say('js/tour.js', `${w} visits "${s.id}", which is not a place`); else if (!(schedule(best).open[s.id] <= s.y)) say('js/tour.js', `${w} is set in ${s.y}, but ${byId[s.id].n} opens in ${schedule(best).open[s.id] || 'no year'}`); });
  return bad;
}
// Headline results for one setting of the sliders
export function outcome(share, year = Y1, extra = {}) {
  const s = { year, share, match: 1, reform: true, ...extra }, m = at(year, s), open = Object.values(m.open), all = open.length === FACILITIES.length ? Math.max(...open) : null;
  return { share, year, launches: m.launches, jobs: m.jobs, homes: m.homes, built: m.built, funds: m.funds, live: m.live.length, total: FACILITIES.length, all: all && all <= Y1 ? all : null };
}
// What happens to 2050 if one assumption is halved or doubled
export function sensitivity() {
  return [['uplift', 'New space money spent on Unst'], ['tme', 'Total public spending'], ['padYears', 'Years for a pad to reach full pace'], ['closed', 'Months a year with no launches']].map(([k, n]) => ({ k, n, value: A[k], low: withChange({ [k]: A[k] / 2 }, () => outcome(1)), mid: outcome(1), high: withChange({ [k]: A[k] * 2 }, () => outcome(1)) }));
}
