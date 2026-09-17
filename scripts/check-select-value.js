#!/usr/bin/env node
/**
 * Gác `[value]` TRÊN `<select>`: nó KHÔNG phải binding hai chiều.
 *
 * Angular đặt thuộc tính DOM `select.value` ngay khi xử lý thẻ, lúc các
 * `<option>` do `@for` sinh CHƯA tồn tại. Trình duyệt thấy giá trị không khớp
 * option nào nên hoàn nguyên về mục đầu — và không bao giờ đặt lại.
 *
 * Đã chứng minh CƠ CHẾ bằng ba ô chọn cạnh nhau, cùng dữ liệu `[10,20,50,100]`
 * và giá trị 50 (2026-09-17):
 *
 *     [value]     -> "10"    ← SAI
 *     [ngModel]   -> "50"
 *     [selected]  -> "50"
 *
 * Ba lỗi thật đã bắt, cả ba đều BUILD XANH và không có cảnh báo nào:
 *   · `ol-pagination` Type `With dropdown`  — `pageSize=50` mà ô chọn hiện 10
 *   · `ol-pagination` Type `Dropdown & buttons` — trang 3 mà ô chọn hiện "01"
 *   · `ol-tabs` chế độ mobile — tab đang chọn là "Ba" mà ô chọn hiện "Một"
 *   · `layout.html` của docs — ô chọn theme luôn hiện mục đầu
 *
 * Cách đúng: `[ngModel]` (cần `FormsModule`) hoặc `[selected]` trên từng
 * `<option>`. Guard này KHÔNG cấm `[value]` trên `<option>` — chỗ đó đúng.
 */
const fs = require('fs');
const path = require('path');

const GOC = path.join(__dirname, '..');
const CAY = ['projects/olkit/src', 'src/app'];

/**
 * Thẻ mở `<select …>` trọn vẹn. Dừng ở `>` NGOÀI chuỗi nháy kép — `[class]` của
 * các ô chọn này chứa chuỗi dài, và một `aria-label="a > b"` sẽ làm `[^>]*` cắt
 * sớm rồi bỏ sót phần còn lại.
 */
function theSelect(s, tu) {
  let j = tu,
    nhay = false;
  while (j < s.length) {
    const c = s[j];
    if (c === '"') nhay = !nhay;
    else if (c === '>' && !nhay) return s.slice(tu, j + 1);
    j++;
  }
  return s.slice(tu);
}

function quet(s) {
  const ra = [];
  for (const m of s.matchAll(/<select\b/g)) {
    const the = theSelect(s, m.index);
    if (/\[value\]\s*=/.test(the)) ra.push({ viTri: m.index, the });
  }
  return ra;
}

// ── mẫu thử nhúng: kiểm CƠ CHẾ, không neo vào giá trị đang gác ────────
{
  const hong = [];

  if (quet('<select [value]="x()"></select>').length !== 1) hong.push('bỏ sót [value] trần');
  if (quet('<select\n  [value]="x()"\n  class="a"\n>').length !== 1)
    hong.push('bỏ sót [value] khi thẻ xuống dòng');
  if (quet('<select [ngModel]="x()"></select>').length !== 0) hong.push('báo nhầm [ngModel]');
  if (quet('<option [value]="p">1</option>').length !== 0)
    hong.push('báo nhầm [value] trên option');

  // `>` nằm TRONG chuỗi không được cắt thẻ sớm
  const bay = '<select aria-label="a > b" [value]="x()"></select>';
  if (quet(bay).length !== 1) hong.push('cắt sớm ở > trong chuỗi nháy kép');

  // <select> không có [value] thì im lặng
  if (quet('<select (change)="f($event)"><option>1</option></select>').length !== 0)
    hong.push('báo nhầm select không có [value]');

  if (hong.length) {
    console.error('SCRIPT HỎNG — mẫu thử nhúng không đạt:');
    for (const h of hong) console.error('  ' + h);
    process.exit(2);
  }
}

// ── quét thật ────────────────────────────────────────────────────────
const loi = [];
let soSelect = 0;
for (const goc of CAY) {
  (function duyet(d) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) {
        duyet(p);
        continue;
      }
      if (!/\.(html|ts)$/.test(p) || p.includes('.spec.')) continue;
      const s = fs.readFileSync(p, 'utf8');
      soSelect += (s.match(/<select\b/g) || []).length;
      for (const h of quet(s)) {
        loi.push({ f: path.relative(GOC, p), dong: s.slice(0, h.viTri).split('\n').length });
      }
    }
  })(path.join(GOC, goc));
}

// ĐỐI CHỨNG DƯƠNG bắt buộc: "0 lỗi" chỉ có nghĩa khi script thật sự tìm thấy
// `<select>` nào đó. Đổi thư mục quét hay hỏng regex đều cho 0 giống hệt sự
// thật — phải phân biệt được hai thứ đó.
if (soSelect < 5) {
  console.error(`SCRIPT HỎNG — đối chứng dương chỉ thấy ${soSelect} thẻ <select> (chờ >=5)`);
  process.exit(2);
}

console.log(`Quét ${soSelect} thẻ <select> · mẫu thử 6/6`);
if (loi.length) {
  console.error(`\nKHÔNG ĐẠT: ${loi.length} thẻ <select> dùng [value] — ô chọn sẽ hiện SAI\n`);
  for (const l of loi) console.error(`  ${l.f}:${l.dong}`);
  console.error('\n  `[value]` trên <select> đặt trước khi <option> tồn tại nên trình duyệt');
  console.error('  hoàn nguyên về mục đầu. Dùng `[ngModel]` (cần FormsModule)');
  console.error('  hoặc `[selected]` trên từng <option>.');
  process.exit(1);
}
console.log('ĐẠT: không thẻ <select> nào dựa vào [value].');
