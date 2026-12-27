// Growth model. Deliberately simple and fully visible. The numbers are in data/assumptions.csv and data/places.csv.
import { FACILITIES } from './facilities.js';
import { table, num } from './data.js';
export const Y0 = 2026, Y1 = 2050;
export const ASSUME = await table('assumptions');
const v = Object.fromEntries(ASSUME.map(r => [r.key, num(r.value)]));
export const A = { ...v, windCF: v.windCF / 100, fuel: { medium: v.fuelMedium, heavy: v.fuelHeavy } };
export const state = { year: 2050, share: 1, match: 1, reform: true };
export const shareIn = (y, share) => y <= A.rampFrom ? A.base : A.base + (share - A.base) * Math.min(1, (y - A.rampFrom) / (A.rampTo - A.rampFrom));
export function publicIn(y, share) { // £m a year reaching Unst
  const extra = (shareIn(y, share) - A.base) / 100 * A.tme * 1000;
  return A.baseGrant + Math.max(0, extra) * A.uplift / 100;
}
const memo = new Map();
// run fn with one assumption changed, then put it back (used by the review page)
export function withChange(change, fn) { const keep = { ...A }; Object.assign(A, change); memo.clear(); try { return fn(); } finally { Object.assign(A, keep); memo.clear(); } }
export function schedule(s = state) {
  const key = [s.share, s.match, s.reform].join();
  if (memo.has(key)) return memo.get(key);
  const cum = {}, open = {}; let c = 0, spent = 0;
  const queue = FACILITIES.filter(f => f.phase > 0 && (s.reform || !f.reg));
  for (const f of FACILITIES) if (f.phase === 0) open[f.id] = f.from;
  let i = 0;
  for (let y = Y0; y <= Y1; y++) {
    c += publicIn(y, s.share) * (1 + s.match); cum[y] = c;
    // strict build order: money unlocks the next item on the list, engineering sets the earliest date
    while (i < queue.length && spent + queue[i].cost <= c) { spent += queue[i].cost; open[queue[i].id] = Math.max(queue[i].from, y); i++; }
  }
  const r = { cum, open, total: queue.reduce((a, f) => a + f.cost, 0) };
  memo.set(key, r); return r;
}
// jobs filled in year y at a place that opened in year o
export const jobsAt = (f, y, o) => { const s = A.jobsStart / 100; return f.jobs * Math.min(1, s + (1 - s) / A.jobsYears * (y - o)); };
export function at(y = state.year, s = state) {
  const { open, cum } = schedule(s);
  const live = FACILITIES.filter(f => open[f.id] <= y);
  const soon = FACILITIES.filter(f => open[f.id] > y && open[f.id] - y <= 2);
  const raw = { small: 0, medium: 0, heavy: 0 };
  for (const f of live) if (f.cap && y >= 2027) raw[f.size] += f.cap * Math.min(1, (y - Math.max(open[f.id], 2026)) / A.padYears) * (12 - A.closed) / 12;
  const sum = raw.small + raw.medium + raw.heavy, k = !s.reform && sum > A.cap ? A.cap / sum : 1;
  const L = Object.fromEntries(Object.entries(raw).map(([a, b]) => [a, Math.round(b * k)]));
  const launches = L.small + L.medium + L.heavy;
  const jobs = Math.round(live.reduce((a, f) => a + jobsAt(f, y, open[f.id]), 0) / 5) * 5;
  const homes = live.reduce((a, f) => a + (f.homes || 0), 0);
  const gwh = (L.medium * A.fuel.medium + L.heavy * A.fuel.heavy) / (1 + A.of) * A.kwhPerKgCH4 / 1000;
  const mw = (live.some(f => f.id === 'wind1') ? 500 : 0) + (live.some(f => f.id === 'wind2') ? 1000 : 0);
  return { live, soon, open, L, launches, jobs, chain: Math.round(jobs * A.chain / 10) * 10, homes, gwh, mw,
    windGWh: mw * 8.76 * A.windCF, funds: cum[y], built: live.reduce((a, f) => a + f.cost, 0), // money available so far, and the cost of what is open
     pub: cum[y] / (1 + s.match), budget: shareIn(y, s.share) / 100 * A.tme };
}
