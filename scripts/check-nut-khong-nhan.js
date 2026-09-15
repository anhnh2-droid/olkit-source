#!/usr/bin/env node
/**
 * Gác nút CHỈ CÓ ICON mà không có nhãn cho trình đọc màn hình.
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

/** Các thẻ `<button>` trọn vẹn, đếm lồng để không cắt nhầm ở nút trong nút. */
function cacNut(s) {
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

function chiCoIcon(n) {
  const chu = n.ruot
    .replace(/<[^>]*>/g, ' ')
    .replace(/\{\{[\s\S]*?\}\}/g, 'X')
    .replace(/@(if|else|for|switch|case|default|empty)[^{]*\{|\}/g, ' ')
    .trim();
  return /<ol-icon|<svg|<img/.test(n.ruot) && chu.length === 0;
}

function coNhan(n) {
  return (
    /aria-label|aria-labelledby|\[(attr\.)?title\]|\stitle=/.test(n.attrs) ||
    /sr-only|visually-hidden/.test(n.ruot)
  );
}

// ── Mẫu thử nhúng: guard phải tự biết mình hỏng ────────────────────────────
const MAU = [
  ['nút icon trần', '<button (click)="x()"><ol-icon name="close" /></button>', 1],
  ['có aria-label', '<button aria-label="Đóng"><ol-icon name="close" /></button>', 0],
  ['có sr-only', '<button><ol-icon name="close" /><span class="sr-only">Đóng</span></button>', 0],
  ['có chữ thật', '<button><ol-icon name="x" /> Đóng</button>', 0],
  ['có [attr.title]', '<button [attr.title]="t()"><ol-icon name="x" /></button>', 0],
];
const hong = MAU.filter(
  ([, mau, mong]) => cacNut(mau).filter((n) => chiCoIcon(n) && !coNhan(n)).length !== mong,
);
if (hong.length) {
  console.error('SCRIPT HỎNG — mẫu thử nhúng không ra kết quả mong đợi:');
  for (const [ten] of hong) console.error(`  ${ten}`);
  console.error('\nPhép quét sai, không phải mã sạch. Sửa chiCoIcon()/coNhan() rồi chạy lại.');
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
      if (!chiCoIcon(n) || coNhan(n)) continue;
      const dong = s.slice(0, n.vt).split('\n').length;
      const icon = (n.ruot.match(/name="([^"]*)"/) || [, '?'])[1];
      loi.push(`${f}:${dong}  icon "${icon}"`);
    }
  }
}

console.log(`Nút quét được: ${tongNut} (lib + docs)`);
if (loi.length) {
  console.error(`\nKHÔNG ĐẠT: ${loi.length} nút chỉ-icon không có nhãn\n`);
  for (const l of loi) console.error('  ' + l);
  console.error('\nThêm `aria-label` (hoặc `[attr.aria-label]` khi nhãn động),');
  console.error('hoặc một `<span class="sr-only">` mô tả việc nút làm.');
  process.exit(1);
}
console.log('ĐẠT: mọi nút chỉ-icon đều có nhãn cho trình đọc màn hình.');
