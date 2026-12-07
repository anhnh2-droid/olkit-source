// Docs truyền thuộc tính tĩnh attr="val" cho <ol-x>: val phải nằm trong union của input; attr phải là input tồn tại.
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
// 1. bảng selector -> {inputs: {name: values|null}}
const comps = {};
for (const f of fileLib(/\.component\.ts$/)) {
  const ts = fs.readFileSync(f, 'utf8');
  const sel = (ts.match(/selector:\s*'([^']+)'/) || [])[1];
  if (!sel || !sel.startsWith('ol-')) continue;
  const types = {};
  for (const m of ts.matchAll(/type\s+(\w+)\s*=\s*((?:'[^']+'\s*\|?\s*)+);/g))
    types[m[1]] = [...m[2].matchAll(/'([^']+)'/g)].map((x) => x[1]);
  const inputs = {};
  for (const m of ts.matchAll(
    /(?:readonly\s+)?(\w+)\s*=\s*(?:input|model)(?:\.required)?<([^>]*)>?\(/g,
  )) {
    const typ = (m[2] || '').trim();
    inputs[m[1]] =
      types[typ] || (/^'/.test(typ) ? [...typ.matchAll(/'([^']+)'/g)].map((x) => x[1]) : null);
  }
  for (const m of ts.matchAll(/(?:readonly\s+)?(\w+)\s*=\s*(?:input|model)(?:\.required)?\(/g))
    if (!(m[1] in inputs)) inputs[m[1]] = null;
  for (const m of ts.matchAll(/(?:readonly\s+)?(\w+)\s*=\s*output/g)) inputs[m[1]] = '__output__';
  comps[sel] = Object.assign(comps[sel] || {}, inputs);
}
// 2. quét docs
const loi = [];
let tongThe = 0;
const bo = new Set([
  'class',
  'id',
  'style',
  'title',
  'role',
  'slot',
  'type',
  'name',
  'href',
  'target',
  'rel',
  'for',
  'tabindex',
  'hidden',
  'disabled',
  'aria-label',
  'aria-hidden',
  'aria-describedby',
  'aria-labelledby',
  'aria-live',
  'aria-current',
  'aria-selected',
  'aria-expanded',
  'placeholder',
  'value',
  'width',
  'height',
  'alt',
  'src',
  'loading',
]);
for (const f of walk('src/app', /\.(html|ts)$/)) {
  const t = fs.readFileSync(f, 'utf8');
  const re = /<(ol-[\w-]+)((?:"[^"]*"|'[^']*'|[^>"'])*)>/g;
  let m;
  while ((m = re.exec(t))) {
    const sel = m[1];
    if (!comps[sel]) {
      continue;
    }
    tongThe++;
    const line = t.slice(0, m.index).split('\n').length;
    for (const a of m[2].matchAll(/(?:^|\s)([a-zA-Z][\w-]*)="([^"]*)"/g)) {
      const [, attr, val] = a;
      if (
        bo.has(attr) ||
        attr.startsWith('aria-') ||
        attr.startsWith('data-') ||
        attr.startsWith('ng')
      )
        continue;
      const def = comps[sel][attr];
      if (def === undefined)
        loi.push(`${f}:${line} <${sel} ${attr}="${val}"> — input '${attr}' KHÔNG tồn tại`);
      else if (Array.isArray(def) && !def.includes(val))
        loi.push(`${f}:${line} <${sel} ${attr}="${val}"> — giá trị ngoài union [${def.join('|')}]`);
    }
  }
}
console.log(
  'Selector ol-* biết:',
  Object.keys(comps).length,
  '| thẻ đã kiểm:',
  tongThe,
  '| lỗi:',
  loi.length,
);
console.log(loi.join('\n'));
