#!/usr/bin/env node
/**
 * Chặn trang tài liệu dạy API không tồn tại.
 *
 * Thuộc tính TĨNH không khớp input nào thì Angular coi là attribute HTML thường
 * và bỏ qua im lặng — `<ol-rating size="md" />` dựng được dù `ol-rating` không
 * có input `size`. Chỉ dạng binding `[size]="..."` mới bị trình biên dịch chặn.
 * Vì vậy `npm run build` và `npm test` đều KHÔNG bắt được loại lỗi này, còn
 * trang tài liệu thì đang dạy sai cách dùng.
 *
 * Đợt rà đầu tiên tìm ra 40 lượt: `ol-avatar color` 14, `ol-button variant` 12,
 * `ol-rating size` 9, `ol-rating color` 3, `ol-badge variant` 2. Nặng nhất là
 * một mục demo "Size Variants" dạy năm cỡ mà cả năm hiển thị y hệt nhau.
 *
 *   node scripts/check-docs-api.js
 *   node scripts/check-docs-api.js --chi-tiet   (in từng chỗ)
 *
 * Ba cái bẫy khi viết phép đối chiếu này, đã vấp cả ba:
 *   1. bắt input bằng /readonly \w+ = input/ thì sót component khai KHÔNG có
 *      `readonly` (ol-spinner) -> báo bịa 11 lượt
 *   2. đổi thành /= input[<(]/ thì sót `input.required<string>()` (ol-icon)
 *      -> báo bịa 355 lượt
 *   3. regex thẻ `<tag[^>]*>` đứt giữa chừng khi thuộc tính chứa dấu `>`
 *      (`[color]="a >= 80 ? 'x' : 'y'"`)
 * Nên script TỰ KIỂM bằng bảng ĐỐI_CHỨNG dưới đây trước khi tin kết quả: đó là
 * các cặp đã đọc file tận mắt, thiếu một cặp là script hỏng chứ không phải docs
 * sạch. Không có bước này thì "0 lượt" của một lệnh hỏng trông y hệt "0 lượt"
 * của một cây thật sự sạch.
 */

const fs = require('fs');
const path = require('path');

const GOC = path.join(__dirname, '..');
// Mã thư viện ở `projects/olkit/<entry>/` và `projects/olkit-icons/src/lib/`
// (ol-icon, ol-icon-shape…) — xem scripts/olkit-duong.cjs.
const DOCS = path.join(GOC, 'src', 'app', 'modules', 'docs');
const { fileLib } = require('./olkit-duong.cjs');

/**
 * Cặp selector → thuộc tính chắc chắn tồn tại. Thiếu bất kỳ cặp nào nghĩa là
 * phép tra input hỏng; dừng ngay thay vì báo "docs sạch".
 */
const DOI_CHUNG = [
  ['ol-icon', 'name'], // input.required<>()
  ['ol-spinner', 'size'], // khai không có readonly
  ['ol-skeleton', 'type'],
  ['ol-speed-dial', 'color'],
  ['ol-button', 'color'],
  ['ol-badge', 'theme'],
  ['ol-avatar', 'size'],
  ['ol-progress', 'size'],
  ['ol-rating', 'rating'],
  ['ol-stepper', 'variant'], // có thật, đừng nhầm với ol-button
];

/**
 * Thuộc tính HTML thường và directive của Angular — chúng gắn vào thẻ nhưng
 * KHÔNG phải input của component, nên có mặt hợp lệ. `formControl` và họ hàng
 * đến từ `ReactiveFormsModule`: `<ol-datepicker [formControl]="ctrl" />` là cách
 * dùng đúng, component chỉ cần cài `ControlValueAccessor`.
 *
 * `formField` cùng loại nhưng đến từ **Signal Forms** (`@angular/forms/signals`,
 * Angular 22): `FormField` là DIRECTIVE gắn lên phần tử, không phải `input()`
 * của component. Đo DOM xác nhận nó chạy thật — gõ vào ô "Họ và tên lót" trên
 * `/forms` thì `contactFormModel().lastName` đổi theo.
 */
const BO_QUA = new Set([
  'class',
  'style',
  'id',
  'slot',
  'title',
  'role',
  'href',
  'target',
  'formControl',
  'formField',
  'formControlName',
  'formGroup',
  'formGroupName',
  'formArrayName',
  'routerLink',
  'routerLinkActive',
]);

const THE = /<(ol-[a-z-]+)\b((?:"[^"]*"|'[^']*'|[^>"'])*)(\/?>)/g;
const THUOC_TINH = /(?:^|\s)(\[?)([a-zA-Z0-9_]+)(\]?)\s*=/g;

function duyet(thuMuc, duoi, ra = []) {
  for (const muc of fs.readdirSync(thuMuc, { withFileTypes: true })) {
    const duongDan = path.join(thuMuc, muc.name);
    if (muc.isDirectory()) duyet(duongDan, duoi, ra);
    else if (duoi.test(muc.name)) ra.push(duongDan);
  }
  return ra;
}

/** selector → tập tên input/model/output của component đó. */
function traInput() {
  const bang = new Map();
  for (const f of fileLib(/\.ts$/)) {
    if (f.endsWith('.spec.ts')) continue;
    const src = fs.readFileSync(f, 'utf8');
    const sel = src.match(/selector:\s*'(ol-[a-z-]+)'/);
    if (!sel) continue;

    const ten = new Set();
    // input()/model()/output(), có hoặc không `readonly`, có hoặc không `.required`
    for (const m of src.matchAll(
      /(?:readonly\s+)?([a-zA-Z0-9_]+)\s*=\s*(?:input|model|output)(?:\.required)?\s*[<(]/g,
    )) {
      ten.add(m[1]);
    }
    for (const m of src.matchAll(/@Input\([^)]*\)\s*(?:set\s+)?([a-zA-Z0-9_]+)/g)) ten.add(m[1]);
    for (const m of src.matchAll(/alias:\s*'([a-zA-Z0-9_]+)'/g)) ten.add(m[1]);

    const cu = bang.get(sel[1]) || new Set();
    for (const n of ten) cu.add(n);
    bang.set(sel[1], cu);
  }
  return bang;
}

const bang = traInput();

/**
 * Directive thuộc tính trong lib (`selector: '[olTooltip]'`) gắn lên BẤT KỲ thẻ
 * nào, kể cả `<ol-button>`. Input của chúng là thuộc tính hợp lệ trên thẻ đó
 * mà component không khai — không đọc phần này thì guard báo sai dương.
 *
 * Quét từ mã thật thay vì gõ tay vào BO_QUA: thêm directive mới mà quên cập
 * nhật bảng tay là guard lại kêu oan, và người sửa sẽ gỡ đúng phần mã đang
 * chạy tốt.
 */
function traDirective() {
  const ten = new Set();
  const sel = new Set();
  let soDirective = 0;
  for (const f of fileLib(/\.ts$/)) {
    if (f.endsWith('.spec.ts')) continue;
    const src = fs.readFileSync(f, 'utf8');
    const khop = src.match(/selector:\s*'\[([a-zA-Z0-9_]+)\]'/);
    if (!khop) continue;
    soDirective++;
    sel.add(khop[1]); // chính tên directive, ví dụ olTooltip
    ten.add(khop[1]);
    for (const m of src.matchAll(
      /(?:readonly\s+)?([a-zA-Z0-9_]+)\s*=\s*(?:input|model|output)(?:\.required)?\s*[<(]/g,
    )) {
      ten.add(m[1]);
    }
  }
  return { ten, sel, soDirective };
}

const { ten: tenDirective, sel: selTimDuoc, soDirective } = traDirective();

// Đối chứng dương cho chính phép quét trên.
//
// `selTimDuoc` tách riêng khỏi `tenDirective`: lượt vá đầu chỉ kiểm
// `tenDirective.has('olTooltip')`, mà tên đó vào tập qua HAI đường — selector
// `[olTooltip]` và input `olTooltip = input.required()`. Thử đổi selector
// thành `[olTooltipXX]` thì guard vẫn báo ĐẠT: đối chứng vô dụng. Kiểm đúng
// cái mà chỉ phép quét selector mới sinh ra.
const selMong = 'olTooltip';
if (soDirective < 1 || !selTimDuoc.has(selMong) || !tenDirective.has('tooltipPosition')) {
  console.error('SCRIPT HỎNG — không tra được directive thuộc tính của lib.');
  console.error(`  số directive tìm được: ${soDirective} (mong >= 1)`);
  console.error(`  selector [${selMong}]: ${selTimDuoc.has(selMong)}`);
  console.error(`  input tooltipPosition: ${tenDirective.has('tooltipPosition')}`);
  process.exit(2);
}

const doiChungHong = DOI_CHUNG.filter(([sel, tt]) => !(bang.get(sel) || new Set()).has(tt));
if (doiChungHong.length) {
  console.error('SCRIPT HỎNG — đối chứng dương thất bại:');
  for (const [sel, tt] of doiChungHong) console.error(`  ${sel} thiếu "${tt}"`);
  console.error('\nPhép tra input sai, không phải docs sạch. Sửa traInput() rồi chạy lại.');
  process.exit(2);
}

const chiTiet = process.argv.includes('--chi-tiet');
const loi = [];

for (const f of duyet(DOCS, /\.(html|ts)$/)) {
  const duong = path.relative(GOC, f);
  fs.readFileSync(f, 'utf8')
    .split('\n')
    .forEach((dong, i) => {
      for (const the of dong.matchAll(THE)) {
        const khai = bang.get(the[1]);
        if (!khai) continue; // không tra được selector -> bỏ, tránh sai dương
        for (const tt of the[2].matchAll(THUOC_TINH)) {
          const ten = tt[2];
          if (BO_QUA.has(ten) || tenDirective.has(ten)) continue;
          if (/^(ng|attr|data|aria)/.test(ten)) continue;
          if (tt[1] === '[' && tt[3] !== ']') continue; // `[` không đóng -> không phải binding
          if (!khai.has(ten)) loi.push({ the: the[1], ten, cho: `${duong}:${i + 1}` });
        }
      }
    });
}

console.log(
  `Đối chứng dương ${DOI_CHUNG.length}/${DOI_CHUNG.length} · tra được ${bang.size} selector`,
);

if (!loi.length) {
  console.log('ĐẠT: docs không truyền thuộc tính nào component chưa khai.');
  process.exit(0);
}

const theoCap = {};
for (const l of loi)
  (theoCap[`${l.the} ${l.ten}`] = theoCap[`${l.the} ${l.ten}`] || []).push(l.cho);

console.error(`\nKHÔNG ĐẠT: ${loi.length} lượt thuộc tính component chưa khai\n`);
for (const [cap, chos] of Object.entries(theoCap).sort((a, b) => b[1].length - a[1].length)) {
  console.error(`  ${cap.padEnd(26)} ${String(chos.length).padStart(3)} lượt   ${chos[0]}`);
  if (chiTiet) for (const c of chos.slice(1)) console.error(`  ${' '.repeat(26)}       ${c}`);
}
console.error('\nSửa docs cho khớp input thật, hoặc bổ sung input vào component nếu Figma có.');
console.error('Đừng thêm input chỉ để docs hết báo lỗi — Figma là nguồn chuẩn.');
process.exit(1);
