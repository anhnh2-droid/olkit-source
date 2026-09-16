// Tách markup THẬT (render ra) khỏi chuỗi code mẫu (backtick trong .ts)
const fs = require('fs'),
  path = require('path');
const rows = [];
for (const d of fs.readdirSync('src/app/modules/docs').filter((x) => x.endsWith('-doc'))) {
  const dir = path.join('src/app/modules/docs', d);
  let that = '',
    mau = '';
  for (const f of fs
    .readdirSync(dir)
    .filter((f) => /\.(ts|html)$/.test(f) && !/spec|routes/.test(f))) {
    const t = fs.readFileSync(path.join(dir, f), 'utf8');
    if (f.endsWith('.html')) {
      that += t;
      continue;
    }
    // .ts: template inline nằm trong template:`...`, code mẫu nằm trong biến = `...`
    const tpl = [...t.matchAll(/template:\s*`([\s\S]*?)`\s*,/g)].map((m) => m[1]).join('\n');
    const bien = [...t.matchAll(/(?:readonly\s+)?\w+\s*=\s*`([\s\S]*?)`/g)]
      .map((m) => m[1])
      .join('\n');
    that += tpl;
    mau += bien;
  }
  const dem = (s, re) => (s.match(re) || []).length;
  const r = {
    trang: d.replace('-doc', ''),
    olThat: dem(that, /<ol-[\w-]+[\s/>]/g),
    thoThat: dem(that, /<(?:button|input|select|textarea)\b/g),
    olMau: dem(mau, /<ol-[\w-]+[\s/>]/g),
    thoMau: dem(mau, /<(?:button|input|select|textarea)\b/g),
  };
  r.tiLe = r.olThat + r.thoThat ? +((r.olThat / (r.olThat + r.thoThat)) * 100).toFixed(0) : 100;
  rows.push(r);
}
rows.sort((a, b) => a.tiLe - b.tiLe);
console.log('trang\tol THẬT\tthô THẬT\t%olkit\t| ol mẫu\tthô mẫu');
for (const r of rows)
  if (r.thoThat > 0)
    console.log(`${r.trang}\t${r.olThat}\t${r.thoThat}\t${r.tiLe}%\t| ${r.olMau}\t${r.thoMau}`);
const t = rows.reduce(
  (s, r) => ({
    ol: s.ol + r.olThat,
    tho: s.tho + r.thoThat,
    olM: s.olM + r.olMau,
    thoM: s.thoM + r.thoMau,
  }),
  { ol: 0, tho: 0, olM: 0, thoM: 0 },
);
console.log(
  `\nMARKUP THẬT: ${t.ol} olkit · ${t.tho} thô · ${((t.ol / (t.ol + t.tho)) * 100).toFixed(1)}% dùng olkit`,
);
console.log(
  `CODE MẪU:    ${t.olM} olkit · ${t.thoM} thô · ${((t.olM / (t.olM + t.thoM)) * 100).toFixed(1)}% dùng olkit  ← người đọc copy về dùng`,
);
console.log(
  'Trang sạch (0 thẻ thô thật):',
  rows.filter((r) => r.thoThat === 0).length,
  '/',
  rows.length,
);
