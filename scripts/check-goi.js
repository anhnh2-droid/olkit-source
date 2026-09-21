#!/usr/bin/env node
/**
 * Kiểm GÓI PUBLISH có đủ thứ tài liệu hứa không.
 *
 * Bối cảnh: tới bản **1.0.14**, `dist/olkit/` không chứa file CSS nào — năm lớp
 * token nằm ở `src/styles/` của docs app chứ không nằm trong thư viện. Tài liệu
 * lại dạy `@import "@edmicro/olkit/styles/primitives.css"`, nên ai cài gói rồi
 * làm theo sẽ lỗi ngay bước nhập CSS và mọi component render không màu.
 *
 * Lỗi này **không có phép kiểm nào bắt được**: `npm test` xanh, `build:lib`
 * xanh, docs app chạy đúng (vì nó import theo đường dẫn tương đối). Chỉ lộ khi
 * mở `dist/olkit/` ra xem.
 *
 * Có file trong gói vẫn CHƯA đủ: `exports` của package.json phải khai đường dẫn
 * đó, không thì Node và bundler chặn — đúng lỗi thứ hai gặp cùng lúc.
 *
 *   npm run build:lib && node scripts/check-goi.js
 */
const fs = require('fs');
const path = require('path');

const GOI = path.join(__dirname, '..', 'dist', 'olkit');

if (!fs.existsSync(GOI)) {
  console.error('KHÔNG ĐẠT: chưa có dist/olkit — chạy `npm run build:lib` trước.');
  process.exit(1);
}

const loi = [];
const co = (p) => fs.existsSync(path.join(GOI, p));

// 1. Năm lớp CSS — thứ tài liệu dạy import
const CSS = ['primitives.css', 'layout.css', 'tokens.css', 'theme.css', 'isolation.css'];
for (const f of CSS) {
  if (!co(path.join('styles', f))) loi.push(`  thiếu styles/${f}`);
}

// 2. Điểm vào JS + kiểu
for (const f of ['fesm2022/edmicro-olkit.mjs', 'types/edmicro-olkit.d.ts', 'package.json']) {
  if (!co(f)) loi.push(`  thiếu ${f}`);
}

// 3. `exports` phải cho phép đường dẫn tài liệu dạy
const pkg = JSON.parse(fs.readFileSync(path.join(GOI, 'package.json'), 'utf8'));
const ex = pkg.exports || {};
if (!ex['./styles/*'] && !ex['./styles/primitives.css']) {
  loi.push('  package.json: `exports` không khai "./styles/*" — Node/bundler sẽ CHẶN');
}
if (!ex['.']) loi.push('  package.json: `exports` thiếu điểm vào "."');

// 4. Trường trỏ file không tồn tại (hứa suông)
for (const truong of ['style', 'main', 'module', 'types']) {
  const v = pkg[truong];
  if (typeof v === 'string' && !co(v)) {
    loi.push(`  package.json: "${truong}": "${v}" — file KHÔNG có trong gói`);
  }
}

// 5. Tài liệu dạy đường dẫn nào thì đường dẫn đó phải tồn tại
const GETTING_STARTED = path.join(__dirname, '..', 'src/app/modules/docs/getting-started-doc');
if (fs.existsSync(GETTING_STARTED)) {
  const noi = fs
    .readdirSync(GETTING_STARTED)
    .map((f) => fs.readFileSync(path.join(GETTING_STARTED, f), 'utf8'))
    .join('\n');
  for (const m of noi.matchAll(/@edmicro\/olkit\/([\w./-]+)/g)) {
    if (!co(m[1])) loi.push(`  tài liệu dạy "@edmicro/olkit/${m[1]}" nhưng gói KHÔNG có`);
  }
}

// 6. Mọi component có selector `ol-*` phải XUẤT ĐƯỢC từ gói.
//    Đọc `.d.ts` của bản build, KHÔNG đọc `public-api.ts`: file đó dùng
//    `export *` từ 97 barrel nên quét tên class ở đó ra 105 "thiếu" — toàn
//    dương tính giả. Chỉ bản build mới nói đúng người dùng nhận được gì.
const DTS = path.join(GOI, 'types', 'edmicro-olkit.d.ts');
if (fs.existsSync(DTS)) {
  const xuat = new Set(
    [...fs.readFileSync(DTS, 'utf8').matchAll(/\bdeclare class (\w+)\b/g)].map((m) => m[1]),
  );
  const LIB = path.join(__dirname, '..', 'projects/olkit/src/lib');
  const duyet = (thuMuc) => {
    for (const m of fs.readdirSync(thuMuc, { withFileTypes: true })) {
      const p2 = path.join(thuMuc, m.name);
      if (m.isDirectory()) {
        duyet(p2);
        continue;
      }
      if (!m.name.endsWith('.component.ts') || m.name.endsWith('.spec.ts')) continue;
      const s2 = fs.readFileSync(p2, 'utf8');
      const sel = s2.match(/selector:\s*'(ol-[\w-]+)'/);
      if (!sel) continue;
      for (const c of s2.matchAll(/export class (\w+Component)\b/g)) {
        if (!xuat.has(c[1])) {
          loi.push(`  ${c[1]} (${sel[1]}) không xuất được từ gói — người dùng không import được`);
        }
      }
    }
  };
  duyet(LIB);
}

// ĐỐI CHỨNG trong chính script: phép kiểm hỏng và gói đủ trông giống hệt nhau.
const soFile = fs.readdirSync(path.join(GOI, 'styles')).length;
if (!co('package.json') || soFile < 1) {
  console.error('SCRIPT HỎNG — đối chứng thất bại:');
  console.error(`  đọc được package.json: ${co('package.json')} (phải true)`);
  console.error(`  đếm styles/: ${soFile} tệp (phải > 0)`);
  process.exit(2);
}

console.log(`Gói @edmicro/olkit ${pkg.version} · styles/ ${soFile} tệp · đối chứng 2/2`);
if (loi.length) {
  console.error(`\nKHÔNG ĐẠT — ${loi.length} vấn đề trong gói publish:`);
  for (const x of loi) console.error(x);
  console.error('\nGói thiếu thứ tài liệu hứa thì người cài về sẽ lỗi, mà test vẫn xanh.');
  process.exit(1);
}
console.log('ĐẠT: gói có đủ thứ tài liệu hứa.');
