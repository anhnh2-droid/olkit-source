// Với mỗi input<Union literal>, kiểm từng giá trị có được nhắc tới trong template/ts của component không.
const fs = require('fs'),
  path = require('path');
const { fileLib } = require('../olkit-duong.cjs');
function walk(d, out = []) {
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f);
    const s = fs.statSync(p);
    if (s.isDirectory()) walk(p, out);
    else if (/\.component\.ts$/.test(f) && !/\.spec\.ts$/.test(f)) out.push(p);
  }
  return out;
}
const ketqua = [];
let tongInput = 0;
for (const f of fileLib()) {
  const ts = fs.readFileSync(f, 'utf8');
  const html = fs.existsSync(f.replace(/\.ts$/, '.html'))
    ? fs.readFileSync(f.replace(/\.ts$/, '.html'), 'utf8')
    : '';
  // gom type alias: export type X = 'a' | 'b'
  const types = {};
  for (const m of ts.matchAll(/type\s+(\w+)\s*=\s*((?:'[^']+'\s*\|?\s*)+);/g))
    types[m[1]] = [...m[2].matchAll(/'([^']+)'/g)].map((x) => x[1]);
  // input<X>('default') hoặc input<'a'|'b'>
  for (const m of ts.matchAll(/(?:readonly\s+)?(\w+)\s*=\s*(?:input|model)<([^>]+)>\(/g)) {
    const [, name, typ] = m;
    let vals = null;
    if (types[typ]) vals = types[typ];
    else if (/^'/.test(typ.trim())) vals = [...typ.matchAll(/'([^']+)'/g)].map((x) => x[1]);
    if (!vals) continue;
    tongInput++;
    const body = html + ts.slice(m.index + m[0].length);
    const chet = vals.filter(
      (v) => !new RegExp(`['"\`]${v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}['"\`]`).test(body),
    );
    if (chet.length)
      ketqua.push(
        `${path.basename(f)} · ${name}: ${vals.length} giá trị, không thấy dùng: ${chet.join(', ')}`,
      );
  }
}
console.log('Input union đã kiểm:', tongInput, '| có giá trị không dùng:', ketqua.length);
console.log(ketqua.join('\n'));
