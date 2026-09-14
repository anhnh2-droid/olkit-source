#!/usr/bin/env node
/**
 * Trang docs phải mở đầu bằng tiêu đề, không phải bằng playground.
 *
 * Thứ tự chuẩn (mục 1 bản rà soát):
 *
 *   1. <h1> tiêu đề
 *   2. <app-figma-link>        ngay dưới tiêu đề
 *   3. mô tả ngắn
 *   4. <app-doc-playground>    trang component nào cũng nên có
 *   5. nội dung: bảng API, ma trận variant
 *   6. <app-doc-example>       dưới cùng
 *
 * Trước đợt sửa 2026-09-14 có **26/28 trang** đặt playground lên trên `<h1>`,
 * tức người đọc gặp bảng điều khiển trước khi biết mình đang xem component gì.
 *
 *   node scripts/check-thu-tu-trang.js
 */
const fs = require('fs');
const path = require('path');

const DOCS = path.join(__dirname, '..', 'src/app/modules/docs');

const loi = [];
let coPlayground = 0;
const thuMuc = fs.readdirSync(DOCS, { withFileTypes: true }).filter((d) => d.isDirectory());

for (const d of thuMuc) {
  const p = path.join(DOCS, d.name);
  let s = '';
  for (const f of fs.readdirSync(p)) {
    if (/\.component\.(html|ts)$/.test(f)) s += fs.readFileSync(path.join(p, f), 'utf8');
  }
  const pg = s.indexOf('<app-doc-playground');
  if (pg < 0) continue;
  coPlayground++;
  const h1 = s.indexOf('<h1');
  if (h1 < 0) {
    loi.push(`  ${d.name}: có playground nhưng KHÔNG có <h1>`);
    continue;
  }
  if (pg < h1) loi.push(`  ${d.name}: playground đứng TRƯỚC <h1>`);
}

// ĐỐI CHỨNG trong chính script — mẫu hỏng và cây mã sạch trông giống hệt nhau.
const XAU = '<app-doc-playground/><h1>x</h1>';
const TOT = '<h1>x</h1><app-doc-playground/>';
const sai = (t) => t.indexOf('<app-doc-playground') < t.indexOf('<h1');
if (!sai(XAU) || sai(TOT) || thuMuc.length < 50) {
  console.error('SCRIPT HỎNG — đối chứng thất bại:');
  console.error(`  bắt được mẫu xấu: ${sai(XAU)} (phải true)`);
  console.error(`  bỏ qua mẫu tốt:  ${!sai(TOT)} (phải true)`);
  console.error(`  quét ${thuMuc.length} thư mục (phải > 50)`);
  process.exit(2);
}

console.log(`Quét ${thuMuc.length} trang · ${coPlayground} trang có playground · đối chứng 2/2`);
if (loi.length) {
  console.error(`\nKHÔNG ĐẠT — ${loi.length} trang sai thứ tự:`);
  for (const x of loi) console.error(x);
  console.error('\nHeader (h1 + figma-link + mô tả) phải lên đầu, playground xuống ngay dưới.');
  process.exit(1);
}
console.log('ĐẠT: mọi trang có playground đều đặt <h1> lên trước.');
