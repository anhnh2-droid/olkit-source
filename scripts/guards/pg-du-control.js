const fs = require('fs'),
  path = require('path');
const { fileLib } = require('../olkit-duong.cjs');
function walk(d, re, out = []) {
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f);
    const s = fs.statSync(p);
    if (s.isDirectory()) walk(p, re, out);
    else if (re.test(f) && !/\.spec\.ts$/.test(f)) out.push(p);
  }
  return out;
}
const comps = {};
for (const f of fileLib(/\.component\.ts$/)) {
  const ts = fs.readFileSync(f, 'utf8');
  const sel = (ts.match(/selector:\s*'([^']+)'/) || [])[1];
  if (!sel || !sel.startsWith('ol-')) continue;
  const ins = new Set();
  for (const m of ts.matchAll(/(?:readonly\s+)?(\w+)\s*=\s*(?:input|model)(?:\.required)?[<(]/g))
    ins.add(m[1]);
  comps[sel] = [...ins];
}
const BO = new Set(['id', 'ariaLabel']);
const rows = [];
for (const d of fs.readdirSync('src/app/modules/docs').filter((x) => x.endsWith('-doc'))) {
  const dir = path.join('src/app/modules/docs', d);
  const files = fs.readdirSync(dir).filter((f) => /\.(ts|html)$/.test(f) && !/spec|routes/.test(f));
  const all = files.map((f) => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n');
  const tagM = all.match(/tag="(ol-[\w-]+)"/);
  if (!tagM) continue;
  const tag = tagM[1];
  if (!comps[tag]) {
    rows.push({
      trang: d.replace('-doc', ''),
      tag,
      soInput: '?',
      soControl: '?',
      thieu: ['(không biết selector)'],
    });
    continue;
  }
  const co = new Set([...all.matchAll(/name:\s*'(\w+)'/g)].map((m) => m[1]));
  const thieu = comps[tag].filter((i) => !co.has(i) && !BO.has(i));
  rows.push({
    trang: d.replace('-doc', ''),
    tag,
    soInput: comps[tag].length,
    soControl: co.size,
    thieu,
  });
}
rows.sort((a, b) => b.thieu.length - a.thieu.length);
console.log(
  'Đối chứng: selector biết =',
  Object.keys(comps).length,
  '| ol-button có',
  comps['ol-button']?.length,
  'input | trang có tag =',
  rows.length,
);
console.log('\ntrang\ttag\tinput\tthiếu\tdanh sách thiếu');
for (const r of rows)
  if (r.thieu.length)
    console.log(
      `${r.trang}\t${r.tag}\t${r.soInput}\t${r.thieu.length}\t${r.thieu.slice(0, 9).join(', ')}`,
    );
console.log('\nSố trang đủ control:', rows.filter((r) => !r.thieu.length).length, '/', rows.length);
console.log(
  'Tổng input thiếu:',
  rows.reduce((s, r) => s + r.thieu.length, 0),
);
