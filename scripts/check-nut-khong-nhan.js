#!/usr/bin/env node
/**
 * Gác nút KHÔNG CÓ CHỮ mà cũng không có nhãn cho trình đọc màn hình.
 *
 * Nút như vậy được đọc là "nút" trống — người dùng bàn phím và người khiếm thị
 * không biết nó làm gì, trong khi người nhìn được thấy cái icon và hiểu ngay.
 * Build xanh, không cảnh báo nào.
 *
 * Quét ngày 2026-09-15 tìm được 4 ca thật trong thư viện (hai nút gỡ thẻ ở
 * `ol-autocomplete`/`ol-tag-input`, nút xoá của `ol-timepicker`, nút xoá toàn
 * bộ của autocomplete) trên tổng 101 nút; docs 0/221.
 *
 * Nhãn được chấp nhận theo BỐN đường, vì lib đang dùng cả bốn:
 *   aria-label / aria-labelledby · title hoặc [title] hoặc [attr.title]
 *   · chữ trong `.sr-only` · chữ thật nhìn thấy được
 *
 * Bỏ sót một đường là báo oan hàng chục nút đang đúng — bản nháp đầu chỉ nhận
 * `[title]` nên kêu nhầm nút đổi sáng/tối của docs vốn dùng `[attr.title]`.
 */
const fs = require('fs');
const path = require('path');

const CAY = ['projects/olkit/src/lib', 'src/app'];

function duyet(thuMuc, ra = []) {
  for (const e of fs.readdirSync(thuMuc, { withFileTypes: true })) {
    const f = path.join(thuMuc, e.name);
    if (e.isDirectory()) duyet(f, ra);
    else if (f.endsWith('.html')) ra.push(f);
  }
  return ra;
}

/**
 * Các thẻ `<button>` trọn vẹn, đếm lồng để không cắt nhầm ở nút trong nút.
 *
 * Bỏ CHÚ THÍCH trước khi quét: nhiều chú thích nhắc tới `<button>` khi giải
 * thích vì sao dùng `ol-button` thay vì thẻ thô, và regex bắt nhầm chúng
 * thành nút thật — quét 2026-09-23 báo oan 4 ca ở button-group-doc,
 * collapse-doc, dropdown-doc, login-demo.
 *
 * Thay bằng khoảng trắng CÙNG ĐỘ DÀI để số dòng báo lỗi không lệch.
 */
function cacNut(sGoc) {
  const s = sGoc.replace(/<!--[\s\S]*?-->/g, (m) => m.replace(/[^\n]/g, ' '));
  const ra = [];
  for (const m of s.matchAll(/<button(?=[\s>])/g)) {
    const i = s.indexOf('>', m.index);
    if (i < 0) continue;
    let d = 1;
    let j = i + 1;
    while (d > 0 && j < s.length) {
      const mo = s.indexOf('<button', j);
      const dong = s.indexOf('</button', j);
      if (dong < 0) break;
      if (mo >= 0 && mo < dong) {
        d++;
        j = mo + 7;
      } else {
        d--;
        j = dong + 8;
      }
    }
    ra.push({
      attrs: s.slice(m.index + 7, i),
      ruot: s.slice(i + 1, Math.max(i + 1, j - 8)),
      vt: m.index,
    });
  }
  return ra;
}

/**
 * Nút KHÔNG có chữ nào đọc được — dù ruột là icon, `<span>` trang trí, hay
 * rỗng hẳn.
 *
 * Bản cũ đòi thêm `/<ol-icon|<svg|<img/`, tức chỉ gác nút-chỉ-icon. Công tắc
 * `role="switch"` của `app-doc-playground` dựng bằng hai `<span>` trang trí,
 * không icon nào, nên lọt qua — quét DOM 64 route ngày 2026-09-23 đếm được
 * **133 nút không tên** mà guard vẫn báo ĐẠT (BUG-034).
 *
 * Nay chỉ hỏi một câu: nút này có chữ để đọc không? Không thì phải có nhãn.
 */
function khongCoChu(n) {
  const chu = n.ruot
    .replace(/<[^>]*>/g, ' ')
    .replace(/\{\{[\s\S]*?\}\}/g, 'X')
    .replace(/@(if|else|for|switch|case|default|empty)[^{]*\{|\}/g, ' ')
    .trim();
  return chu.length === 0;
}

function coNhan(n) {
  return (
    /aria-label|aria-labelledby|\[(attr\.)?title\]|\stitle=/.test(n.attrs) ||
    /sr-only|visually-hidden/.test(n.ruot) ||
    // Nút bọc `<ng-content>`: chữ do NƠI GỌI truyền vào, quét mã tĩnh không
    // thấy được. Đo DOM 64 route sau khi sửa BUG-034 ra 0 nút không tên,
    // trong khi guard kêu 8 ca — hai trong số đó (`ol-dropdown`,
    // `ol-popover`) chính là loại này. Trách nhiệm đặt nhãn thuộc nơi gọi.
    /<ng-content|ngTemplateOutlet/.test(n.ruot)
  );
}

// ── Mẫu thử nhúng: guard phải tự biết mình hỏng ────────────────────────────
const MAU = [
  ['nút icon trần', '<button (click)="x()"><ol-icon name="close" /></button>', 1],
  ['có aria-label', '<button aria-label="Đóng"><ol-icon name="close" /></button>', 0],
  ['có sr-only', '<button><ol-icon name="close" /><span class="sr-only">Đóng</span></button>', 0],
  ['có chữ thật', '<button><ol-icon name="x" /> Đóng</button>', 0],
  ['có [attr.title]', '<button [attr.title]="t()"><ol-icon name="x" /></button>', 0],
  // Ca BUG-034: nút KHÔNG icon, ruột là span trang trí. Bản cũ bỏ lọt vì đòi
  // phải có <ol-icon>/<svg>/<img>.
  ['switch span trần', '<button role="switch"><span class="dot"></span></button>', 1],
  [
    'switch có aria-labelledby',
    '<button role="switch" [attr.aria-labelledby]="id"><span class="dot"></span></button>',
    0,
  ],
  // Nút bọc nội dung của nơi gọi — không phán được từ mã tĩnh, bỏ qua.
  ['bọc ng-content', '<button type="button"><ng-content /></button>', 0],
  [
    'bọc ngTemplateOutlet',
    '<button type="button"><ng-container [ngTemplateOutlet]="t" /></button>',
    0,
  ],
  // Chú thích nhắc `<button>` KHÔNG phải nút thật.
  ['chú thích nhắc button', '<!-- dùng ol-button thay <button> thô --><p>x</p>', 0],
];
const hong = MAU.filter(
  ([, mau, mong]) => cacNut(mau).filter((n) => khongCoChu(n) && !coNhan(n)).length !== mong,
);
if (hong.length) {
  console.error('SCRIPT HỎNG — mẫu thử nhúng không ra kết quả mong đợi:');
  for (const [ten] of hong) console.error(`  ${ten}`);
  console.error('\nPhép quét sai, không phải mã sạch. Sửa khongCoChu()/coNhan() rồi chạy lại.');
  process.exit(2);
}

let tongNut = 0;
const loi = [];
for (const goc of CAY) {
  for (const f of duyet(goc)) {
    const s = fs.readFileSync(f, 'utf8');
    const nut = cacNut(s);
    tongNut += nut.length;
    for (const n of nut) {
      if (!khongCoChu(n) || coNhan(n)) continue;
      const dong = s.slice(0, n.vt).split('\n').length;
      const icon = (n.ruot.match(/name="([^"]*)"/) || [
        ,
        n.attrs.includes('role="switch"') ? 'switch' : '?',
      ])[1];
      loi.push(`${f}:${dong}  icon "${icon}"`);
    }
  }
}

console.log(`Nút quét được: ${tongNut} (lib + docs)`);
if (loi.length) {
  console.error(`\nKHÔNG ĐẠT: ${loi.length} nút không có chữ và không có nhãn\n`);
  for (const l of loi) console.error('  ' + l);
  console.error('\nThêm `aria-label` (hoặc `[attr.aria-label]` khi nhãn động),');
  console.error('hoặc một `<span class="sr-only">` mô tả việc nút làm.');
  process.exit(1);
}
console.log('ĐẠT: mọi nút không có chữ đều có nhãn cho trình đọc màn hình.');
