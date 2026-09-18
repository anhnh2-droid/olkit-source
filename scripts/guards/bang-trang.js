const fs = require('fs'),
  path = require('path');
const root = 'src/app/modules/docs';
const rows = [];
for (const d of fs
  .readdirSync(root)
  .filter((x) => x.endsWith('-doc'))
  .sort()) {
  const dir = path.join(root, d);
  const files = fs
    .readdirSync(dir)
    .filter((f) => /\.(ts|html)$/.test(f) && !/\.spec\.ts$|\.routes\.ts$/.test(f));
  // html trước, ts sau — template inline nằm trong ts
  const text = files
    .sort((a, b) => (a.endsWith('.html') ? -1 : 1))
    .map((f) => fs.readFileSync(path.join(dir, f), 'utf8'))
    .join('\n');
  const pg = (text.match(/<app-doc-playground/g) || []).length;
  const fig = (text.match(/<app-figma-link/g) || []).length;
  const ex = (text.match(/<app-doc-example/g) || []).length;
  const mx = (text.match(/<app-doc-variant-matrix/g) || []).length;
  const api = (text.match(/<app-doc-api-table/g) || []).length;
  const h1m = text.match(/<h1[^>]*>\s*([^<]*)/);
  const h1 = h1m ? h1m[1].trim().slice(0, 30) : '(không h1)';
  const pgi = text.indexOf('<app-doc-playground'),
    h1i = text.indexOf('<h1');
  const thutu = pgi < 0 || h1i < 0 ? '-' : pgi < h1i ? 'PG-TRUOC-H1' : 'ok';
  rows.push([d.replace('-doc', ''), pg, fig, ex, mx, api, thutu, h1]);
}
console.log(['trang', 'pg', 'fig', 'ex', 'matrix', 'api', 'thutu', 'h1'].join('\t'));
for (const r of rows) console.log(r.join('\t'));
console.log(
  '\nTổng trang:',
  rows.length,
  '| không playground:',
  rows
    .filter((r) => r[1] === 0)
    .map((r) => r[0])
    .join(', '),
  '\n| không figma-link:',
  rows
    .filter((r) => r[2] === 0)
    .map((r) => r[0])
    .join(', '),
  '\n| playground TRƯỚC h1:',
  rows.filter((r) => r[6] === 'PG-TRUOC-H1').length,
  '\n| không matrix:',
  rows
    .filter((r) => r[4] === 0)
    .map((r) => r[0])
    .join(', '),
);
