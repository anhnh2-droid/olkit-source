#!/usr/bin/env node
/**
 * Guard 33 — overlay phải TỰ LẬT khi ô neo sát đáy màn.
 *
 * Lỗi bị chặn: component mở lớp nổi bằng CSS `absolute top-full` thuần thì luôn
 * đổ xuống dưới và không biết đáy màn ở đâu. Đo /select ở 500×780 với ô neo sát
 * đáy trước khi sửa: **5/6 panel tràn khỏi màn**, vượt 73–253px, không cái nào
 * lật — người dùng không thấy danh sách lẫn nút bấm.
 *
 * Bẫy khiến lỗi này sống lâu: `@floating-ui/dom` ĐÃ được import sẵn, nên grep
 * "có dùng Floating UI không" luôn báo ĐẠT. Vấn đề là nó chỉ chạy khi
 * `appendTo="body"` — nhánh `if (!mo || !raBody || !el) return;` thoát sớm ở ca
 * MẶC ĐỊNH, tức ca phổ biến nhất. Guard này bắt đúng cái nhánh đó.
 *
 * Không thay được cho phép đo trình duyệt (jsdom trả mọi getBoundingClientRect
 * bằng 0 nên layout thật không kiểm được ở mức unit) — nó chỉ chặn TÁI PHÁT
 * kiểu viết đã biết là sai.
 */
const fs = require('fs');
const path = require('path');

const GOC = path.join(__dirname, '..', 'projects', 'olkit');
const { duongMoi } = require('./olkit-duong.cjs');

/** Component dựng lớp nổi neo theo một phần tử — đều phải lật được. */
const CAN_LAT = [
  'forms/select/select.component.ts',
  'forms/autocomplete/autocomplete.component.ts',
  'forms/timepicker/timepicker.component.ts',
  'datepicker/datepicker.component.ts',
  'datepicker/date-range-picker.component.ts',
  'dropdown/dropdown.component.ts',
  'popover/popover.component.ts',
];

/**
 * Nhánh thoát sớm khiến định vị chỉ chạy khi `appendTo="body"`.
 * Bắt cả biến thể thứ tự điều kiện.
 */
const THOAT_SOM = /if\s*\(\s*!\w+\s*\|\|\s*!raBody\s*\|\|\s*!\w+\s*\)|if\s*\(\s*!raBody/;

function doc(rel) {
  // Danh sách viết theo cây cũ `src/lib/…`; tra sang đường sau tách entry.
  const moi = duongMoi(rel);
  if (!moi) return null;
  const p = path.join(GOC, '..', '..', moi);
  if (!fs.existsSync(p)) return null;
  return fs.readFileSync(p, 'utf8');
}

// ── Mẫu thử nhúng: guard phải tự bắt được lỗi nó đi tìm ────────────────
// Neo vào CƠ CHẾ (regex có khớp không), KHÔNG neo vào giá trị đang gác —
// neo vào giá trị thì lúc tiêm lỗi thật sẽ exit 2 và che mất lỗi.
const MAU_XAU = `
  effect(() => {
    const mo = this.isOpen();
    const el = this.panel()?.nativeElement;
    const raBody = this.appendTo() === 'body';
    if (!mo || !raBody || !el) { this.donDepPanel(); return; }
  });`;
const MAU_TOT = `
  effect(() => {
    const mo = this.isOpen();
    const el = this.panel()?.nativeElement;
    if (!mo || !el) { this.donDepPanel(); return; }
    if (raBody && !this.goPanel) { this.goPanel = this.overlayContainer.gan(el); }
  });`;

if (!THOAT_SOM.test(MAU_XAU)) {
  console.error('✖ MẪU THỬ HỎNG: regex không bắt được nhánh thoát sớm đã biết là sai.');
  console.error('  Phép quét vô nghĩa — sửa regex trước khi tin kết quả.');
  process.exit(2);
}
if (THOAT_SOM.test(MAU_TOT)) {
  console.error('✖ MẪU THỬ HỎNG: regex báo sai dương trên mã ĐÚNG.');
  process.exit(2);
}

// ── Quét thật ─────────────────────────────────────────────────────────
const loi = [];
let daQuet = 0;

for (const rel of CAN_LAT) {
  const ma = doc(rel);
  if (ma === null) {
    loi.push(`${rel}: KHÔNG TỒN TẠI — danh sách guard đã lạc hậu`);
    continue;
  }
  daQuet++;

  if (THOAT_SOM.test(ma)) {
    loi.push(
      `${rel}: còn nhánh thoát sớm theo \`raBody\` — định vị chỉ chạy khi ` +
        `appendTo="body", ca mặc định vẫn không lật được.`,
    );
  }

  // Phải có MỘT bộ định vị chạy thật: hoặc hàm dùng chung, hoặc autoUpdate.
  const coDinhVi = /trackOverlayPosition\(|trackPopupMaxHeight\(|\.autoUpdate\(/.test(ma);
  if (!coDinhVi) {
    loi.push(`${rel}: không gọi bộ định vị nào — lớp nổi sẽ không biết đáy màn ở đâu.`);
  }
}

// Đối chứng dương: phải quét được đúng số file đã khai, không phải 0.
if (daQuet < CAN_LAT.length) {
  console.error(`✖ Chỉ quét được ${daQuet}/${CAN_LAT.length} file — phép đo không đầy đủ.`);
  process.exit(2);
}

if (loi.length) {
  console.error(`✖ ${loi.length} component có lớp nổi KHÔNG tự lật được:\n`);
  for (const d of loi) console.error(`  · ${d}`);
  console.error('\nDùng `trackOverlayPosition` (shared/services/overlay-position.ts).');
  process.exit(1);
}

console.log(
  `✔ ĐẠT: ${daQuet}/${CAN_LAT.length} component có lớp nổi đều định vị động, không thoát sớm theo appendTo.`,
);
