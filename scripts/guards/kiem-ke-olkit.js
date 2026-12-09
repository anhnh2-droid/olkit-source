// Kiểm kê: olkit export gì · docs dùng gì · docs tự vẽ gì
const fs = require('fs'),
  path = require('path');
const { fileLib } = require('../olkit-duong.cjs');
function walk(d, re, out = []) {
  if (!fs.existsSync(d)) return out;
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f);
    const s = fs.statSync(p);
    if (s.isDirectory()) walk(p, re, out);
    else if (re.test(f) && !/\.spec\.ts$/.test(f)) out.push(p);
  }
  return out;
}

// 1. mọi selector ol-* trong lib
const lib = {};
for (const f of fileLib(/\.(component|directive)\.ts$/)) {
  const ts = fs.readFileSync(f, 'utf8');
  const sel = (ts.match(/selector:\s*'([^']+)'/) || [])[1];
  if (!sel) continue;
  lib[sel] = {
    file: f.replace('projects/olkit/', ''),
    la: /\.directive\.ts$/.test(f) ? 'directive' : 'component',
  };
}
// 2. public-api export gì
const api = fs.readFileSync('projects/olkit/src/public-api.ts', 'utf8');
const apiPaths = [...api.matchAll(/from\s+'\.\/lib\/([^']+)'/g)].map((m) => m[1]);

// 3. docs dùng selector nào
const dung = {};
for (const f of walk('src/app', /\.(html|ts)$/)) {
  const t = fs.readFileSync(f, 'utf8');
  for (const m of t.matchAll(/<(ol-[\w-]+)[\s/>]/g)) (dung[m[1]] ??= new Set()).add(f);
}
const selLib = Object.keys(lib).filter((s) => s.startsWith('ol-'));
const khongDung = selLib.filter((s) => !dung[s]);
const dungMaKhongCo = Object.keys(dung).filter((s) => !lib[s]);

console.log('=== 1. OLKIT CÓ GÌ ===');
console.log('selector ol-*:', selLib.length, '| public-api export path:', apiPaths.length);
console.log('\n=== 2. CÓ TRONG LIB NHƯNG DOCS KHÔNG DÙNG (' + khongDung.length + ') ===');
for (const s of khongDung.sort()) console.log(' ', s, '→', lib[s].file);
console.log('\n=== 3. DOCS DÙNG MÀ LIB KHÔNG CÓ (' + dungMaKhongCo.length + ') ===');
for (const s of dungMaKhongCo.sort()) console.log(' ', s, '→', [...dung[s]][0]);
console.log('\n=== 4. SELECTOR LIB KHÔNG ĐƯỢC public-api EXPORT ===');
const thieuExport = selLib.filter((s) => {
  const dir = lib[s].file.split('/')[0];
  return !apiPaths.some((p) => p.startsWith(dir));
});
console.log(
  thieuExport.length
    ? thieuExport.map((s) => s + ' (' + lib[s].file + ')').join('\n  ')
    : '(không có)',
);
