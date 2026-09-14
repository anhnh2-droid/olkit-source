#!/usr/bin/env node
/**
 * Chặn `[class.X]` trùng tên trên cùng một thẻ mở.
 *
 * Angular gộp binding trùng tên và **cái CUỐI thắng**, những cái trước mất im
 * lặng — build xanh, test xanh, chỉ đo DOM mới lộ. Đã gây ba lỗi thật:
 *
 *   ol-icon-shape  ba `[class.rounded-md]` -> `sm` và `lg` bo góc **0px**
 *   ol-card        ba `[class.rounded-md]` -> `rounded="xl"` (mặc định!) **0px**
 *   ol-alert       hai `[class.text-body]` -> nhánh White bị nhánh Gray nuốt
 *
 * Cách sửa luôn giống nhau: gộp điều kiện bằng `||` thành MỘT binding.
 *
 *   node scripts/check-binding-trung.js
 */
const fs = require('fs');
const path = require('path');

const GOC = path.join(__dirname, '..');
const CAY = [path.join(GOC, 'projects/olkit/src/lib'), path.join(GOC, 'src/app')];

/**
 * Quét thẻ mở NHIỀU DÒNG, có nhận biết chuỗi nháy.
 *
 * `<the\b[^>]*>` đứt ở dấu `>` nằm trong `[disabled]="a > b"` — bẫy đã mắc.
 * Ở đây đọc từng ký tự, bỏ qua mọi thứ trong "..." và '...'.
 */
function theMo(s) {
  const ra = [];
  for (let i = 0; i < s.length; i++) {
    if (s[i] !== '<' || !/[a-zA-Z]/.test(s[i + 1] || '')) continue;
    let j = i + 1,
      nhay = null;
    while (j < s.length) {
      const c = s[j];
      if (nhay) {
        if (c === nhay) nhay = null;
      } else if (c === '"' || c === "'") nhay = c;
      else if (c === '>') break;
      j++;
    }
    if (j < s.length) ra.push({ tu: i, the: s.slice(i, j + 1) });
    i = j;
  }
  return ra;
}

const loi = [];
let soThe = 0,
  soTep = 0;

function duyet(thuMuc) {
  for (const m of fs.readdirSync(thuMuc, { withFileTypes: true })) {
    const p = path.join(thuMuc, m.name);
    if (m.isDirectory()) {
      duyet(p);
      continue;
    }
    if (!/\.(html|ts)$/.test(m.name) || m.name.endsWith('.spec.ts')) continue;
    const s = fs.readFileSync(p, 'utf8');
    soTep++;
    for (const { tu, the } of theMo(s)) {
      soThe++;
      const ten = [...the.matchAll(/\[class\.([^\]]+)\]\s*=/g)].map((x) => x[1]);
      const dem = {};
      for (const t of ten) dem[t] = (dem[t] || 0) + 1;
      const trung = Object.entries(dem).filter(([, n]) => n > 1);
      if (trung.length) {
        loi.push(
          `  ${path.relative(GOC, p)}:${s.slice(0, tu).split('\n').length} — ` +
            trung.map(([t, n]) => `[class.${t}] ×${n}`).join(', '),
        );
      }
    }
  }
}
for (const c of CAY) duyet(c);

// ĐỐI CHỨNG trong chính script: mẫu hỏng và cây mã sạch trông giống hệt nhau.
const MAU_XAU = `<div [class.a]="x" [class.b]="y" [class.a]="z">`;
const MAU_TOT = `<div [class.a]="x || z" [class.b]="y > 1">`;
const dem = (t) => {
  const d = {};
  for (const m of t.matchAll(/\[class\.([^\]]+)\]\s*=/g)) d[m[1]] = (d[m[1]] || 0) + 1;
  return Object.values(d).some((n) => n > 1);
};
if (!dem(theMo(MAU_XAU)[0].the) || dem(theMo(MAU_TOT)[0].the) || soTep < 100) {
  console.error('SCRIPT HỎNG — đối chứng thất bại:');
  console.error(`  bắt được mẫu xấu: ${dem(theMo(MAU_XAU)[0].the)} (phải true)`);
  console.error(`  bỏ qua mẫu tốt:  ${!dem(theMo(MAU_TOT)[0].the)} (phải true)`);
  console.error(`  quét ${soTep} tệp (phải > 100)`);
  process.exit(2);
}

console.log(`Quét ${soThe} thẻ mở / ${soTep} tệp · đối chứng dương 1/1 · âm 1/1`);
if (loi.length) {
  console.error(`\nKHÔNG ĐẠT — ${loi.length} thẻ có [class.X] trùng tên:`);
  for (const d of loi) console.error(d);
  console.error('\nAngular gộp binding trùng tên, cái CUỐI thắng. Gộp điều kiện bằng ||.');
  process.exit(1);
}
console.log('ĐẠT: không thẻ nào có [class.X] trùng tên.');
