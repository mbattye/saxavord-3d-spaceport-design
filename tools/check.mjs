// Run after any edit:  node tools/check.mjs
// Finds broken rows, missing sources and tour stops set too early, then prints the headline results.
import { readFile } from 'node:fs/promises';
globalThis.fetch = async u => new Response(await readFile(new URL(u))); // the site loads its spreadsheets with fetch
const { problems, claims, outcome, sensitivity, STATUS } = await import('../js/check.js');
const bad = problems(), list = claims(), bn = m => m >= 995 ? `£${(m / 1000).toFixed(1)}bn` : `£${Math.round(m)}m`;
const row = o => ({ launches: o.launches, jobs: o.jobs, homes: o.homes, 'build cost': bn(o.built), 'money available': bn(o.funds), places: `${o.live} of ${o.total}`, 'all open by': o.all ?? 'not by 2050' });
console.log('\nResults in 2050, by share of public spending'); console.table(Object.fromEntries([.14, .25, .5, .75, 1].map(s => [s + '%', row(outcome(s))])));
console.log('Results in 2050 at 1%, if one assumption is halved or doubled'); console.table(Object.fromEntries(sensitivity().flatMap(s => [[`${s.n}: ${s.value / 2}`, row(s.low)], [`${s.n}: ${s.value * 2}`, row(s.high)]])));
console.log('Claims to review'); console.table(Object.fromEntries(Object.entries(STATUS).map(([k, n]) => [n, { claims: list.filter(c => c.status === k).length }])));
if (bad.length) { console.log(`\n${bad.length} problem${bad.length > 1 ? 's' : ''} to fix:`); for (const b of bad) console.log(`  ${b.file}: ${b.text}`); process.exitCode = 1; } else console.log('\nNo problems found.');
