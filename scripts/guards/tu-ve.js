// Docs tự vẽ thứ olkit đã có: tìm mẫu HTML thô giống component sẵn có
const fs = require('fs'),
  path = require('path');
const MAU = [
  {
    ten: 'ol-button',
    re: /<button[^>]*class="[^"]*\b(?:px-\d|py-\d)[^"]*\b(?:rounded|bg-brand|bg-neutral)[^"]*"/g,
  },
  {
    ten: 'ol-input',
    re: /<input(?![^>]*type="(?:checkbox|radio|range|file)")[^>]*class="[^"]*\bborder\b[^"]*"/g,
  },
  { ten: 'ol-select', re: /<select[^>]*class="[^"]*\bborder\b[^"]*"/g },
  {
    ten: 'ol-badge',
    re: /<span[^>]*class="[^"]*\brounded-full\b[^"]*\b(?:px-2|px-2\.5|px-3)[^"]*\btext-(?:xs|2xs)\b[^"]*"/g,
  },
  {
    ten: 'ol-card',
    re: /<div[^>]*class="[^"]*\bborder\b[^"]*\brounded-(?:base|lg|md)\b[^"]*\b(?:shadow|bg-neutral-primary)\b[^"]*"/g,
  },
  { ten: 'ol-table', re: /<table(?![^>]*ol-)[^>]*>/g },
  { ten: 'ol-avatar', re: /<img[^>]*class="[^"]*\brounded-full\b[^"]*"/g },
  { ten: 'ol-checkbox', re: /<input[^>]*type="checkbox"(?![^>]*sr-only)[^>]*>/g },
  { ten: 'ol-tooltip', re: /\btitle="[^"]{6,}"/g },
];
const rows = [];
for (const d of fs.readdirSync('src/app/modules/docs').filter((x) => x.endsWith('-doc'))) {
  const dir = path.join('src/app/modules/docs', d);
  const t = fs
    .readdirSync(dir)
    .filter((f) => /\.(ts|html)$/.test(f) && !/spec|routes/.test(f))
    .map((f) => fs.readFileSync(path.join(dir, f), 'utf8'))
    .join('\n');
  const r = { trang: d.replace('-doc', '') };
  let tong = 0;
  for (const m of MAU) {
    const n = (t.match(m.re) || []).length;
    if (n) {
      r[m.ten] = n;
      tong += n;
    }
  }
  r.tong = tong;
  if (tong) rows.push(r);
}
rows.sort((a, b) => b.tong - a.tong);
const cot = [
  'ol-button',
  'ol-input',
  'ol-select',
  'ol-badge',
  'ol-card',
  'ol-table',
  'ol-avatar',
  'ol-checkbox',
  'ol-tooltip',
];
console.log('trang\t' + cot.map((c) => c.replace('ol-', '')).join('\t') + '\tTỔNG');
for (const r of rows)
  console.log(r.trang + '\t' + cot.map((c) => r[c] ?? '·').join('\t') + '\t' + r.tong);
console.log(
  '\nTổng chỗ tự vẽ:',
  rows.reduce((s, r) => s + r.tong, 0),
  '| trang dính:',
  rows.length,
);
// đối chứng dương
console.log(
  'Đối chứng: đã đọc',
  fs.readdirSync('src/app/modules/docs').filter((x) => x.endsWith('-doc')).length,
  'thư mục doc',
);
