const fs = require('fs'),
  path = require('path');
const root = 'src/app/modules/docs';
const rows = [];
for (const d of fs.readdirSync(root).filter((x) => x.endsWith('-doc'))) {
  const dir = path.join(root, d);
  const t = fs
    .readdirSync(dir)
    .filter((f) => /\.(ts|html)$/.test(f) && !/spec|routes/.test(f))
    .map((f) => fs.readFileSync(path.join(dir, f), 'utf8'))
    .join('\n');
  const c = (re) => (t.match(re) || []).length;
  const r = {
    trang: d.replace('-doc', ''),
    button: c(/<button\b/g),
    input: c(/<input\b/g),
    select: c(/<select\b/g),
    textarea: c(/<textarea\b/g),
    olButton: c(/<ol-button\b/g),
    olForm: c(/<ol-(input|select|textarea|checkbox|radio|toggle)\b/g),
  };
  r.tho = r.button + r.input + r.select + r.textarea;
  if (r.tho > 3) rows.push(r);
}
rows.sort((a, b) => b.tho - a.tho);
console.log('trang\tbutton\tinput\tselect\ttextarea\t| ol-button\tol-form');
for (const r of rows)
  console.log(
    `${r.trang}\t${r.button}\t${r.input}\t${r.select}\t${r.textarea}\t| ${r.olButton}\t${r.olForm}`,
  );
console.log(
  'Tổng trang có >3 thẻ thô:',
  rows.length,
  '| tổng thẻ thô:',
  rows.reduce((s, r) => s + r.tho, 0),
);
