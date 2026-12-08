// Quét [class.X] trùng tên trong CÙNG một thẻ mở — Angular gộp, cái sau thắng.
const fs = require('fs'),
  path = require('path');
const { fileLib } = require('../olkit-duong.cjs');
function walk(d, out = []) {
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f);
    const s = fs.statSync(p);
    if (s.isDirectory()) walk(p, out);
    else if (/\.(html|ts)$/.test(f) && !/\.spec\.ts$/.test(f)) out.push(p);
  }
  return out;
}
const files = [...fileLib(), ...walk('src/app')];
let tong = 0;
const ketqua = [];
for (const f of files) {
  const t = fs.readFileSync(f, 'utf8');
  // bắt trọn từng thẻ mở (có thể nhiều dòng): từ '<tên' tới dấu '>' đầu tiên không nằm trong chuỗi "..."
  const re = /<([a-zA-Z][\w-]*)((?:"[^"]*"|'[^']*'|[^>"'])*)>/g;
  let m;
  while ((m = re.exec(t))) {
    const attrs = m[2];
    const names = [...attrs.matchAll(/\[class\.([^\]]+)\]/g)].map((x) => x[1]);
    const dem = {};
    for (const n of names) dem[n] = (dem[n] ?? 0) + 1;
    const trung = Object.entries(dem).filter(([, c]) => c > 1);
    if (trung.length) {
      tong++;
      const line = t.slice(0, m.index).split('\n').length;
      ketqua.push(`${f}:${line} <${m[1]}> ${trung.map(([n, c]) => `${n}×${c}`).join(', ')}`);
    }
  }
}
console.log('Thẻ có [class.X] trùng tên:', tong);
console.log(ketqua.join('\n'));
console.log(
  '\nĐối chứng dương: icon-shape phải có mặt →',
  ketqua.some((k) => k.includes('icon-shape')) ? 'CÓ' : 'KHÔNG — script hỏng',
);
