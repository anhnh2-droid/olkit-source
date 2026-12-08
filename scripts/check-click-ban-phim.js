#!/usr/bin/env node
/**
 * Gác `(click)` TRÊN THẺ KHÔNG BẤM ĐƯỢC BẰNG BÀN PHÍM.
 *
 * `<div (click)>` nhận chuột nhưng không có tiêu điểm, không Enter/Space,
 * không vai trò ngữ nghĩa. Người dùng bàn phím và trình đọc màn hình không
 * chạm tới được — mà giao diện vẫn mời bấm bằng `cursor-pointer`.
 *
 * Hai lỗi thật đã bắt (2026-09-17), cả hai đều BUILD XANH:
 *   · `ol-gallery-item` — `cursor-pointer` mời bấm, đo ra **0 phần tử tab tới
 *     được** trong cả component.
 *   · `ol-stepper variant="cards"` — khung ngoài khai `role="tablist"` mà bên
 *     trong **0 `role="tab"`**: danh sách tab không có tab nào. Ba biến thể
 *     stepper còn lại đã dùng `<button>`, chỉ `cards` lệch.
 *
 * MIỄN TRỪ, vì đều là mẫu hợp lệ chứ không phải nợ:
 *   · backdrop / lớp phủ đóng overlay — bàn phím dùng Esc, không tab vào tấm
 *     nền là ĐÚNG (nếu không sẽ có một điểm dừng tab vô nghĩa).
 *   · `(click)="$event.stopPropagation()"` — chỉ chặn nổi bọt, không phải hành
 *     động của người dùng.
 *   · thẻ đã có `tabindex` / `(keydown` / `(keyup` / `role=` — đã tự lo.
 *   · thẻ tuỳ biến (`<ol-*>`) — component con tự chịu trách nhiệm.
 *   · `data-ol-hit-area` — vùng bấm MỞ RỘNG của một control bàn phím đã tới
 *     được nằm ngay bên trong (ô chọn dòng `<td>` bọc `ol-checkbox` của
 *     `ol-data-table`). Thêm tabindex ở đây sinh điểm dừng tab thừa. Chỉ gắn
 *     khi bên trong THẬT có control đó.
 */
const fs = require('fs');
const path = require('path');

const GOC = path.join(__dirname, '..');
const LIB = path.join(GOC, 'projects/olkit');

/** Thẻ vốn đã bấm được bằng bàn phím. */
const BAM_DUOC = new Set(['button', 'a', 'input', 'select', 'textarea', 'summary', 'label']);

/** Tên thẻ gợi ý đây là tấm nền đóng overlay. */
const RE_BACKDROP = /backdrop|overlay|inset-0|fixed inset/;

function theMo(s, tu) {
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
  for (const m of s.matchAll(/<([a-zA-Z][\w-]*)\b/g)) {
    const the = m[1].toLowerCase();
    const t = theMo(s, m.index);
    if (!/\(click\)\s*=/.test(t)) continue;
    if (the.includes('-') || BAM_DUOC.has(the)) continue;
    if (/tabindex|\(keydown|\(keyup|role=/.test(t)) continue;
    if (/\bdata-ol-hit-area\b/.test(t)) continue;
    if (/\(click\)="\$event\.stopPropagation\(\)"/.test(t)) continue;
    if (RE_BACKDROP.test(t)) continue;
    ra.push({ the, viTri: m.index });
  }
  return ra;
}

// ── mẫu thử nhúng: kiểm CƠ CHẾ ───────────────────────────────────────
{
  const hong = [];
  const n = (s) => quet(s).length;

  if (n('<div (click)="f()" class="cursor-pointer">x</div>') !== 1) hong.push('bỏ sót div (click)');
  if (n('<button (click)="f()">x</button>') !== 0) hong.push('báo nhầm <button>');
  if (n('<a (click)="f()" href="#">x</a>') !== 0) hong.push('báo nhầm <a>');
  if (n('<ol-card (click)="f()">x</ol-card>') !== 0) hong.push('báo nhầm thẻ tuỳ biến');
  if (n('<div (click)="f()" tabindex="0" (keydown.enter)="f()">x</div>') !== 0)
    hong.push('báo nhầm div đã có tabindex+keydown');
  if (n('<div (click)="f()" role="button">x</div>') !== 0) hong.push('báo nhầm div có role');
  if (n('<td (click)="f()" data-ol-hit-area><ol-checkbox /></td>') !== 0)
    hong.push('báo nhầm vùng bấm mở rộng data-ol-hit-area');
  if (n('<td (click)="f()" data-ol-hit-areas>x</td>') !== 1)
    hong.push('khớp lỏng data-ol-hit-area');
  if (n('<div (click)="$event.stopPropagation()">x</div>') !== 0)
    hong.push('báo nhầm stopPropagation');
  if (n('<div class="fixed inset-0 bg-black/50" (click)="dong()"></div>') !== 0)
    hong.push('báo nhầm backdrop');
  // `>` trong chuỗi không được cắt thẻ sớm
  if (n('<div title="a > b" (click)="f()">x</div>') !== 1) hong.push('cắt sớm ở > trong chuỗi');

  if (hong.length) {
    console.error('SCRIPT HỎNG — mẫu thử nhúng không đạt:');
    for (const h of hong) console.error('  ' + h);
    process.exit(2);
  }
}

// ── quét thật ────────────────────────────────────────────────────────
const loi = [];
let soClick = 0;
(function duyet(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) {
      duyet(p);
      continue;
    }
    if (!p.endsWith('.html') || p.includes('.spec.')) continue;
    const s = fs.readFileSync(p, 'utf8');
    soClick += (s.match(/\(click\)\s*=/g) || []).length;
    for (const h of quet(s)) {
      loi.push({
        f: path.relative(GOC, p),
        dong: s.slice(0, h.viTri).split('\n').length,
        the: h.the,
      });
    }
  }
})(LIB);

// ĐỐI CHỨNG DƯƠNG bắt buộc: "0 lỗi" chỉ có nghĩa khi script còn tìm thấy
// `(click)` nào đó. Quét nhầm thư mục cũng cho 0 y hệt mã sạch.
if (soClick < 50) {
  console.error(`SCRIPT HỎNG — đối chứng dương chỉ thấy ${soClick} lượt (click) (chờ >=50)`);
  process.exit(2);
}

// Ngưỡng CHỈ ĐƯỢC GIẢM. Số còn lại là nợ đã soi từng cái và xác nhận vô hại
// (tấm nền không khớp mẫu tên, thẻ bọc ngoài một <button> thật). Sửa thêm
// được chỗ nào thì hạ ngưỡng xuống, đừng bao giờ nâng lên.
const NGUONG = 10;

console.log(`Quét ${soClick} lượt (click) trong lib · mẫu thử 11/11 · còn ${loi.length}/${NGUONG}`);
if (loi.length > NGUONG) {
  console.error(`\nKHÔNG ĐẠT: ${loi.length} thẻ (click) không dùng được bằng bàn phím\n`);
  for (const l of loi) console.error(`  <${l.the}>  ${l.f}:${l.dong}`);
  console.error('\n  Đổi sang <button type="button">, hoặc thêm tabindex + (keydown.enter)');
  console.error('  nếu thật sự không thể dùng <button>.');
  process.exit(1);
}
console.log('ĐẠT: không phát sinh thêm thẻ (click) ngoài tầm bàn phím.');
