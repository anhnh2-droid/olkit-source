#!/usr/bin/env node
/**
 * Guard 34 — panel chọn phải khai rõ `overflow-x-hidden`.
 *
 * Lỗi bị chặn: khai `overflow-y-auto` một mình thì trình duyệt TỰ tính
 * `overflow-x` thành `auto` — spec CSS không cho một trục `visible` còn trục
 * kia khác `visible`. Hệ quả: panel chọn mọc thanh cuộn ngang khi nội dung có
 * `white-space: nowrap`. Đo trên Chrome: `scrollWidth 765 > clientWidth 620`.
 *
 * Bẫy khiến lỗi này khó thấy: `overflow-x: auto` KHÔNG nằm trong chuỗi class,
 * nên đọc template không thấy gì bất thường. Chỉ `getComputedStyle` mới lộ.
 *
 * PHẠM VI CÓ CHỦ Ý — chỉ gác panel chọn có bề rộng cố định, nơi nội dung buộc
 * phải vừa bề ngang. KHÔNG gác khung chứa nội dung tự do (`device-mockup`,
 * `chat-container`, `drawer`, lớp phủ `command`): ở đó người dùng chiếu nội
 * dung bất kỳ vào, chặn cuộn ngang là cắt mất phần rộng của họ. Thêm file vào
 * danh sách dưới chỉ khi nó thật sự là panel bề rộng cố định.
 */
const fs = require('fs');
const path = require('path');

const GOC = path.join(__dirname, '..', 'projects', 'olkit');
const { duongMoi } = require('./olkit-duong.cjs');

/**
 * Panel chọn bề rộng cố định — nội dung phải vừa bề ngang.
 *
 * Gác theo DẤU HIỆU TRÊN DÒNG, không gác cả file: `command.component.html` vừa
 * có danh sách lệnh (phải chặn) vừa có lớp phủ toàn màn `fixed inset-0` (KHÔNG
 * được chặn — nó cuộn dọc cả trang). Khai cả file là guard báo lỗi giả ở lớp
 * phủ; chính nó đã bắt được sai dương đó của tôi.
 */
const PHAI_CHAN = [
  ['forms/select/select.component.html', 'panel [role=listbox]'],
  ['forms/autocomplete/autocomplete.component.html', 'panel gợi ý'],
  ['forms/timepicker/timepicker.component.html', 'panel + lưới giờ'],
  ['command/command.component.html', 'danh sách lệnh'],
];

/**
 * Vùng cuộn TOÀN MÀN, không phải panel — bỏ qua. Nhận ra bằng `fixed inset-0`:
 * lớp phủ phủ kín viewport thì cuộn ngang của nó là chuyện của trang.
 */
const LA_LOP_PHU = (dong) => /\bfixed\b/.test(dong) && /\binset-0\b/.test(dong);

/** Dòng có `overflow-y-auto` mà KHÔNG có `overflow-x-*` trên cùng dòng. */
const THIEU_CHAN = (dong) => /overflow-y-auto/.test(dong) && !/overflow-x-/.test(dong);

// ── Mẫu thử nhúng: neo vào CƠ CHẾ, không neo vào giá trị đang gác ──────
const MAU_XAU = 'class="flex-1 min-h-0 overflow-y-auto p-2"';
const MAU_TOT = 'class="flex-1 min-h-0 overflow-y-auto overflow-x-hidden p-2"';

if (!THIEU_CHAN(MAU_XAU)) {
  console.error('✖ MẪU THỬ HỎNG: không bắt được dòng thiếu chặn đã biết là sai.');
  process.exit(2);
}
if (THIEU_CHAN(MAU_TOT)) {
  console.error('✖ MẪU THỬ HỎNG: báo sai dương trên dòng ĐÚNG.');
  process.exit(2);
}

const MAU_LOP_PHU = 'class="fixed inset-0 z-modal flex items-start overflow-y-auto p-4"';
if (!LA_LOP_PHU(MAU_LOP_PHU)) {
  console.error('✖ MẪU THỬ HỎNG: không nhận ra lớp phủ toàn màn -> sẽ báo lỗi giả.');
  process.exit(2);
}
if (LA_LOP_PHU(MAU_TOT)) {
  console.error('✖ MẪU THỬ HỎNG: nhầm panel thành lớp phủ -> sẽ bỏ sót lỗi thật.');
  process.exit(2);
}

// ── Quét ───────────────────────────────────────────────────────────────
const loi = [];
let soFile = 0;
let soDongCoOverflowY = 0;

for (const [rel, moTa] of PHAI_CHAN) {
  // Danh sách viết theo cây cũ `src/lib/…`; tra sang đường sau tách entry.
  const p = path.join(GOC, '..', '..', duongMoi(rel) ?? rel);
  if (!fs.existsSync(p)) {
    loi.push(`${rel}: KHÔNG TỒN TẠI — danh sách guard đã lạc hậu`);
    continue;
  }
  soFile++;
  const dongs = fs.readFileSync(p, 'utf8').split('\n');

  dongs.forEach((dong, i) => {
    if (!/overflow-y-auto/.test(dong)) return;
    if (LA_LOP_PHU(dong)) return; // lớp phủ toàn màn — ngoài phạm vi
    soDongCoOverflowY++;
    if (THIEU_CHAN(dong)) {
      loi.push(`${rel}:${i + 1} (${moTa}) — có \`overflow-y-auto\` nhưng thiếu \`overflow-x-*\``);
    }
  });
}

// Đối chứng dương: phải đọc đủ file VÀ thật sự thấy dòng overflow-y nào đó.
// Thiếu vế thứ hai thì một lần đổi tên class sẽ làm guard báo ĐẠT giả.
if (soFile < PHAI_CHAN.length) {
  console.error(`✖ Chỉ đọc được ${soFile}/${PHAI_CHAN.length} file — phép đo không đầy đủ.`);
  process.exit(2);
}
if (soDongCoOverflowY === 0) {
  console.error('✖ Không thấy dòng `overflow-y-auto` nào — phép quét vô nghĩa.');
  console.error('  Có thể class đã đổi tên; sửa guard trước khi tin kết quả.');
  process.exit(2);
}

if (loi.length) {
  console.error(`✖ ${loi.length} panel thiếu chặn cuộn ngang:\n`);
  for (const d of loi) console.error(`  · ${d}`);
  console.error('\nThêm `overflow-x-hidden` cạnh `overflow-y-auto`.');
  process.exit(1);
}

console.log(
  `✔ ĐẠT: ${soDongCoOverflowY} vùng cuộn trong ${soFile} panel chọn đều khai rõ overflow-x.`,
);
