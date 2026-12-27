// Reads the spreadsheets in data/. Edit those files, not this one.
export function parseCSV(text) {
  const rows = []; let row = [], cell = '', q = false; text = text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
    else if (c === '"') q = true; else if (c === ',') { row.push(cell); cell = ''; } else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; } else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const [head, ...body] = rows.filter(r => r.some(c => c.trim())), keys = head.map(h => h.trim());
  return body.map(r => Object.fromEntries(keys.map((k, i) => [k, (r[i] ?? '').trim()])));
}
export async function table(name) {
  const r = await fetch(new URL(`../data/${name}.csv`, import.meta.url), { cache: 'no-cache' });
  if (!r.ok) throw new Error(`data/${name}.csv could not be loaded (${r.status})`);
  return parseCSV(await r.text());
}
// "1,200", "£18" and "18" all read as numbers. Anything else becomes 0 and is reported by the checks in js/check.js.
export const num = v => { const n = Number(String(v).replace(/[£,\s]/g, '')); return Number.isFinite(n) ? n : 0; };
