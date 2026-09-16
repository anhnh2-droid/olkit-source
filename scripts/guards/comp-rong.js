// Component rỗng / chưa làm xong trong lib
const fs = require('fs'),
  path = require('path');
function walk(d, re, out = []) {
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f);
    const s = fs.statSync(p);
    if (s.isDirectory()) walk(p, re, out);
    else if (re.test(f) && !/\.spec\.ts$/.test(f)) out.push(p);
  }
  return out;
}
const nghi = [];
for (const f of walk('projects/olkit/src/lib', /\.component\.ts$/)) {
  const ts = fs.readFileSync(f, 'utf8');
  const sel = (ts.match(/selector:\s*'([^']+)'/) || [])[1];
  if (!sel) continue;
  const htmlF = f.replace(/\.ts$/, '.html');
  const html = fs.existsSync(htmlF)
    ? fs.readFileSync(htmlF, 'utf8')
    : (ts.match(/template:\s*`([\s\S]*?)`/) || [, ''])[1];
  const soDong = ts.split('\n').length;
  const todo = /to be implemented|TODO|FIXME|chưa làm|chua lam/i.test(ts + html);
  const thanRong =
    ts
      .replace(/\/\*[\s\S]*?\*\/|\/\/.*/g, '')
      .match(/class\s+\w+[^{]*\{([\s\S]*)\}/)?.[1]
      .trim() ?? '';
  const soInput = (ts.match(/=\s*(?:input|model)/g) || []).length;
  const htmlNgan = html.replace(/<!--[\s\S]*?-->/g, '').trim().length;
  if (todo || htmlNgan < 60 || (thanRong.length < 80 && soInput <= 1)) {
    nghi.push({
      sel,
      file: f.replace('projects/olkit/src/lib/', ''),
      soDongTs: soDong,
      htmlKyTu: htmlNgan,
      soInput,
      todo: todo ? 'CÓ TODO' : '',
    });
  }
}
console.log(
  'Component nghi chưa hoàn thiện:',
  nghi.length,
  '/ tổng',
  walk('projects/olkit/src/lib', /\.component\.ts$/).length,
);
console.log('\nselector\tfile\tdòng.ts\tký tự html\tsố input\tghi chú');
for (const n of nghi.sort((a, b) => a.htmlKyTu - b.htmlKyTu))
  console.log(`${n.sel}\t${n.file}\t${n.soDongTs}\t${n.htmlKyTu}\t${n.soInput}\t${n.todo}`);
