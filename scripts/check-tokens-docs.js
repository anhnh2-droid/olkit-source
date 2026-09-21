#!/usr/bin/env node
/**
 * Chặn màu thô Tailwind tái phát trong DOCS APP (`src/app`).
 *
 * `check-tokens.js` chỉ quét `projects/olkit/src/lib` — docs app nằm ngoài tầm
 * nó, nên 4333 lượt bậc số đã tích lại ở đây mà không có gì chặn. Guard này
 * dùng đúng cơ chế của guard thư viện: mỗi nhóm một NGƯỠNG bằng số lượt còn
 * lại hôm nay, vượt ngưỡng là lỗi, nhóm lạ xuất hiện dù một lượt cũng là lỗi.
 *
 * Ngưỡng chỉ được HẠ, không được nâng. Dọn được bao nhiêu thì hạ bấy nhiêu.
 *
 *   node scripts/check-tokens-docs.js
 *   node scripts/check-tokens-docs.js --chi-tiet
 */

const fs = require('fs');
const path = require('path');

const GOC = path.join(__dirname, '..', 'src', 'app');

/**
 * Bậc số còn được phép. Phần lớn là nợ kỹ thuật chưa dọn, KHÔNG phải chủ đích —
 * ghi rõ để lần rà sau biết chỗ nào đáng dọn trước.
 */
/**
 * Bậc số còn được phép. Sau bốn lô dọn, **nợ đã hết** — mọi mục còn lại đều có
 * lý do, chia hai loại:
 *
 * 1. **Ngoài thang.** `purple`/`indigo`/`teal`/`cyan`/`fuchsia`/`orange` không
 *    có trong thang Ôn Luyện. Đo `getComputedStyle`: không token nào ra hex
 *    tương đương. Dùng làm gradient minh hoạ và nhãn ghi chú, không phải màu
 *    giao diện — thay bằng token gần nhất sẽ đổi hẳn ý nghĩa hình.
 * 2. **Chữ mô tả.** 19 lượt nằm trong câu văn hoặc chuỗi code mẫu
 *    (`"Các ngôi sao ... (text-amber-400)"`), không phải class được dùng.
 *    Guard quét văn bản nên không phân biệt được.
 */
/**
 * Bậc số còn được phép. **Không mục nào là nợ** — mọi lượt còn lại có lý do:
 *
 * 1. **Ngoài thang.** `purple`/`indigo`/`teal`/`cyan`/`fuchsia`/`orange` không có
 *    token tương đương (đo `getComputedStyle`, không đoán). Là gradient minh hoạ
 *    và nhãn ghi chú, thay bằng token gần nhất sẽ đổi hẳn ý nghĩa hình.
 * 2. **Chữ mô tả.** Nằm trong câu văn hoặc chuỗi code mẫu, không phải class
 *    được dùng. Guard quét văn bản nên không phân biệt được.
 * 3. **Họ token không tồn tại.** `outline-*` và `shadow-*` màu KHÔNG được `@theme`
 *    emit — đo cả 6 biến thể `outline-brand*` và 3 `shadow-brand*`, tất cả trả
 *    `#000000`/`none` y hệt class bịa. Ở hai họ này bậc số là lựa chọn ĐÚNG.
 *
 * > **Ngưỡng ở đây TĂNG so với bản trước, và điều đó hợp lệ**: mẫu vừa được mở
 * > rộng để bắt thêm `brand-<số>` (888 lượt trước đó guard mù hoàn toàn). Số
 * > tăng vì phạm vi quét rộng ra, không phải vì mã xấu đi — riêng `brand` đã dọn
 * > **887 → 53** trong cùng lượt. Từ mốc này trở đi ngưỡng chỉ được HẠ.
 */
const NGUONG = {
  // Ngoài thang — gradient / nhãn minh hoạ
  'carousel-doc': [
    30,
    'ngoài thang: gradient emerald-teal-cyan / purple-fuchsia + chữ trên nền gradient',
  ],
  'buttons-doc': [13, 'ngoài thang: purple làm nhãn "Figma Frame"'],
  'icons-doc': [13, 'ngoài thang + outline-brand-700: họ outline-* không có token'],
  'navbar-doc': [10, 'ngoài thang: purple/indigo nhãn gói, gradient from/via-brand'],
  'grid-doc': [7, 'ngoài thang: indigo/emerald/purple phân biệt ô lưới mẫu'],
  /**
   * NGOẠI LỆ DUY NHẤT: ngưỡng này được NÂNG 6 -> 9 (2026-09-21).
   *
   * Quy tắc của guard là ngưỡng chỉ được HẠ. Ghi rõ ở đây vì đây là lần phá
   * lệ, để lượt sau không coi là tiền lệ.
   *
   * Nút "Gia hạn ngay" (`/banner`, mục 5. With CTA Button) trước đây ghim
   * nền `bg-yellow-600` nhưng để chữ dùng TOKEN `text-fg-warning-strong`.
   * Token lật theo `.dark` để đọc được trên nền TỐI, còn nút này luôn nền
   * vàng sáng — cặp màu ra **1,67** ở chế độ tối, gần như tàng hình
   * (BUG-032 §1).
   *
   * Đo 5 phương án, mọi cách dùng token cho chữ đều hỏng ở chế độ tối:
   *
   *   bg-yellow-600     + text-fg-warning-strong   sáng 6,78  tối 1,67 ✗
   *   bg-warning-surface + text-fg-warning-strong  sáng 8,46  tối 1,50 ✗
   *   bg-warning-surface + text-fg-warning         sáng 3,37  tối 1,31 ✗
   *   bg-warning-surface + text-heading            sáng 10,83 tối 1,83 ✗
   *   bg-yellow-600     + text-yellow-950          sáng 6,78  tối 6,78 ✓
   *
   * Chỉ ghim CẢ HAI vế mới đạt, nên 3 chỗ (demo + 2 mã mẫu) mỗi chỗ thêm 1
   * lượt màu thô.
   *
   * ĐƯỜNG SỬA GỐC, chưa làm: thư viện chưa có họ token "chữ trên nền màu"
   * (`--text-on-warning`, `--text-on-brand`…) — grep ra 0. Thêm họ đó là MỞ
   * RỘNG design system, Figma chưa có, nên cần chốt với thiết kế trước. Khi
   * có, đổi nút về `bg-warning-surface text-fg-on-warning` rồi HẠ ngưỡng
   * này về 6.
   */
  'banner-doc': [9, 'NÂNG có chủ ý: ghim cả hai vế nút CTA, xem chú thích'],
  'illustrations-doc': [5, 'ngoài thang: viền phân loại nhóm hình'],
  'patterns-doc': [5, 'ngoài thang: gradient nền mẫu'],
  'card-doc': [3, 'shadow-brand-700/15: họ shadow-* màu không có token'],
  'datepicker-doc': [3, 'ngoài thang: emerald/amber/purple nhãn trạng thái lịch'],
  'timepicker-doc': [3, 'ngoài thang: như datepicker-doc'],
  'dashboard-doc': [2, 'ngoài thang: gradient nền'],
  'logo-doc': [2, 'ngoài thang: nền tối trưng bày logo nghịch đảo'],
  'rating-doc': [2, 'CHỮ MÔ TẢ: "(text-amber-400)" trong câu văn'],
  'modal-doc': [2, 'ngoài thang: emerald-400 minh hoạ'],
  'modules/layout': [1, 'ngoài thang: text-yellow-400 ngôi sao GitHub'],

  // CÓ CHỦ ĐÍCH — không dọn
  // `modules/colors` đã xoá (2026-09-15): 1662 dòng mã chết, không route,
  // không ai import — route /colors trỏ `colors-doc`.
  'common/doc-example': [25, 'CHỦ ĐÍCH: tô màu cú pháp trong khối code nền tối'],
  // 20 chứ không phải 18 kể từ 2026-09-16: thêm `text-gray-200` cho <pre> và
  // `text-gray-400` cho số dòng. Khối mã có nền `bg-gray-900 dark:bg-gray-950`
  // — TỐI Ở CẢ HAI CHẾ ĐỘ — nên token theo chế độ đảo ngược sai: đo /table ra
  // tương phản 2,35 (chữ mã) và 2,66 (số dòng), dưới ngưỡng WCAG 4,5.
  'common/doc-playground': [20, 'CHỦ ĐÍCH: tô màu cú pháp + chữ trên nền mã tối cố định'],
};

/**
 * `brand` nằm trong danh sách vì nó CŨNG là bậc số, dù không phải màu Tailwind.
 * Bản trước chỉ liệt kê màu Tailwind nên guard mù hoàn toàn với `text-brand-700`,
 * `bg-brand-50`… — **887 lượt** tích lại trong docs app mà vẫn in ĐẠT.
 *
 * Đo `getComputedStyle` (cổng 4219, đối chứng âm ra #000000), sáu cặp khớp hex:
 *   bg-brand-50  #F5F8FF  bg-brand-softer      bg-brand-700  #2B4182  bg-brand
 *   bg-brand-100 #E3EAFF  bg-brand-soft        text-brand-700 #2B4182 text-fg-brand
 *   bg/border-brand-200 #D2DCFA border-brand-subtle
 *   text/border-brand-800 #203165 bg-brand-strong
 */
const MAU_THO =
  /(?:[a-z-]+(?:\[[^\]]*\])?:)*(?:bg|text|border(?:-[trblxyse]{1,2})?|ring|shadow|from|to|via|divide|outline|decoration|accent|caret|fill|stroke|placeholder)-(?:gray|red|green|yellow|blue|slate|amber|purple|indigo|orange|pink|teal|cyan|lime|emerald|violet|fuchsia|rose|sky|stone|zinc|brand)-\d{2,3}(?![\w-])/g;

const BO_QUA = (ten) => ten.endsWith('.spec.ts');

function duyet(thuMuc, ra = []) {
  for (const muc of fs.readdirSync(thuMuc, { withFileTypes: true })) {
    const duongDan = path.join(thuMuc, muc.name);
    if (muc.isDirectory()) duyet(duongDan, ra);
    else if (/\.(ts|html)$/.test(muc.name) && !BO_QUA(muc.name)) ra.push(duongDan);
  }
  return ra;
}

/** Trang docs gom theo thư mục `*-doc`; phần còn lại gom theo hai cấp đầu. */
function nhomCua(rel) {
  const phan = rel.split(path.sep);
  if (phan[0] === 'modules' && phan[1] === 'docs') return phan[2];
  return phan.slice(0, 2).join('/');
}

const chiTiet = process.argv.includes('--chi-tiet');
const dem = {};
const chos = {};
const tepDaQuet = [];

for (const f of duyet(GOC)) {
  const rel = path.relative(GOC, f);
  const nhom = nhomCua(rel);
  const noiDung = fs.readFileSync(f, 'utf8');
  tepDaQuet.push(rel);
  const khop = noiDung.match(MAU_THO);
  if (!khop) continue;
  dem[nhom] = (dem[nhom] || 0) + khop.length;
  if (chiTiet) (chos[nhom] ||= []).push(`${rel}: ${[...new Set(khop)].join(' ')}`);
}

// ĐỐI CHỨNG DƯƠNG — nằm trong chính script.
// Một lệnh quét hỏng và một cây mã sạch thật cho ra kết quả giống hệt nhau.
// Neo vào nhóm CÒN SỐNG và có lý do tồn tại lâu dài. Neo vào một trang rồi
// xoá trang đó là script tự báo hỏng dù cây mã vẫn đúng — đã mắc khi xoá
// `modules/colors`.
const DOI_CHUNG = [
  ['common/doc-example', 'khối code tô màu cú pháp bằng bậc số'],
  ['common/doc-playground', 'tô màu cú pháp như doc-example'],
];
const doiChungHong = DOI_CHUNG.filter(([nhom]) => !dem[nhom]);
if (tepDaQuet.length < 100 || doiChungHong.length) {
  console.error('SCRIPT HỎNG — đối chứng dương thất bại:');
  console.error(`  quét được ${tepDaQuet.length} tệp (phải > 100)`);
  for (const [nhom, vi] of doiChungHong) console.error(`  ${nhom}: 0 lượt — ${vi}`);
  process.exit(2);
}

// Binding class RỖNG — `[class.]="..."`. Angular gọi `classList.add('')` và ném
// `SyntaxError: The token provided must not be empty` lúc chạy; build vẫn xanh.
// Sinh ra khi một script dọn màu xoá tên class mà để lại vỏ binding.
const BINDING_RONG = /\[class\.\]\s*=/g;
const caRong = [];
for (const f of duyet(GOC)) {
  const khop = fs.readFileSync(f, 'utf8').match(BINDING_RONG);
  if (khop) caRong.push(`  ${path.relative(GOC, f)}: ${khop.length} chỗ`);
}
if (caRong.length) {
  console.error('KHÔNG ĐẠT — binding class rỗng, lỗi lúc chạy mà build vẫn xanh:');
  for (const d of caRong) console.error(d);
  process.exit(1);
}

const tong = Object.values(dem).reduce((a, b) => a + b, 0);
console.log(`Màu thô trong docs app: ${tong} lượt / ${Object.keys(dem).length} nhóm`);
console.log(
  `Đối chứng dương ${DOI_CHUNG.length}/${DOI_CHUNG.length} · quét ${tepDaQuet.length} tệp`,
);

const loi = [];
for (const [nhom, so] of Object.entries(dem).sort((a, b) => b[1] - a[1])) {
  const muc = NGUONG[nhom];
  if (!muc) {
    loi.push(`  ${nhom}: ${so} lượt — nhóm này phải sạch, không có trong bảng ngưỡng`);
  } else if (so > muc[0]) {
    loi.push(`  ${nhom}: ${so} lượt, vượt ngưỡng ${muc[0]} (${muc[1]})`);
  }
  if (chiTiet && chos[nhom]) for (const c of chos[nhom]) console.log(`    ${c}`);
}

if (loi.length) {
  console.error('\nKHÔNG ĐẠT:');
  for (const l of loi) console.error(l);
  console.error('\nDùng token ngữ nghĩa (bg-brand, text-body, border-default) thay bậc số.');
  console.error('Ngưỡng chỉ được HẠ khi dọn bớt, không được nâng lên để qua guard.');
  process.exit(1);
}
console.log('ĐẠT: không nhóm nào vượt ngưỡng.');
