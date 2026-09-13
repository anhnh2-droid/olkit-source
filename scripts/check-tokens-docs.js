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
const NGUONG = {
  // Nợ chưa dọn, xếp theo mức độ
  'dropdown-doc': [675, 'nợ: bảng màu menu vẽ tay'],
  'navbar-doc': [495, 'nợ: nhiều biến thể thanh điều hướng vẽ tay'],
  'bottom-nav-doc': [364, 'nợ'],
  'sidebar-doc': [275, 'nợ'],
  'table-doc': [253, 'nợ: bảng demo vẽ tay'],
  'icon-shape-doc': [215, 'nợ: phần ngoài ma trận'],
  'card-doc': [194, 'nợ'],
  'tabs-doc': [168, 'nợ: phần ngoài ma trận'],
  'stepper-doc': [142, 'nợ'],
  'breadcrumb-doc': [114, 'nợ'],
  'timeline-doc': [96, 'nợ'],
  'list-group-doc': [85, 'nợ'],
  'device-mockup-doc': [82, 'nợ'],
  'tooltip-doc': [78, 'nợ'],
  'chat-bubble-doc': [74, 'nợ'],
  'banner-doc': [69, 'nợ'],
  'tree-doc': [62, 'nợ'],
  'carousel-doc': [48, 'nợ'],
  'progress-doc': [39, 'nợ'],
  'gallery-doc': [37, 'nợ'],
  'buttons-doc': [34, 'nợ: phần ngoài ma trận'],
  'datepicker-doc': [33, 'nợ'],
  'forms-doc': [30, 'nợ'],
  'toast-doc': [28, 'nợ'],
  'alert-doc': [27, 'nợ'],
  'speed-dial-doc': [27, 'nợ'],
  'chart-doc': [26, 'nợ'],
  'jumbotron-doc': [26, 'nợ'],
  'skeleton-doc': [21, 'nợ'],
  'grid-doc': [18, 'nợ'],
  'illustrations-doc': [18, 'nợ'],
  'icons-doc': [13, 'nợ'],
  'pagination-doc': [11, 'nợ'],
  'timepicker-doc': [8, 'nợ'],
  'modal-doc': [7, 'nợ'],
  'accordion-doc': [6, 'nợ'],
  'kbd-doc': [6, 'nợ'],
  'logo-doc': [6, 'nợ'],
  'rating-doc': [6, 'nợ'],
  'spinner-doc': [6, 'nợ'],
  'colors-doc': [4, 'nợ'],
  'dashboard-doc': [3, 'nợ'],
  'patterns-doc': [3, 'nợ'],
  'modules/layout': [3, 'nợ'],
  'autocomplete-doc': [2, 'nợ'],
  'badge-doc': [2, 'nợ'],
  'button-group-doc': [2, 'nợ'],
  'checkbox-radio-doc': [2, 'nợ'],
  'floating-label-doc': [2, 'nợ'],
  'range-slider-doc': [2, 'nợ'],
  'toggle-doc': [2, 'nợ'],

  // CÓ CHỦ ĐÍCH — không dọn
  'modules/colors': [320, 'CHỦ ĐÍCH: trang trưng bày chính bảng màu thô'],
  'common/doc-example': [25, 'CHỦ ĐÍCH: tô màu cú pháp trong khối code nền tối'],
  'common/doc-playground': [18, 'CHỦ ĐÍCH: tô màu cú pháp như doc-example'],
  'common/doc-variant-matrix': [1, 'chuỗi ví dụ nằm trong chú thích, không phải class'],
};

const MAU_THO =
  /(?:[a-z-]+(?:\[[^\]]*\])?:)*(?:bg|text|border(?:-[trblxyse]{1,2})?|ring|shadow|from|to|via|divide|outline|decoration|accent|caret|fill|stroke|placeholder)-(?:gray|red|green|yellow|blue|slate|amber|purple|indigo|orange|pink|teal|cyan|lime|emerald|violet|fuchsia|rose|sky|stone|zinc)-\d{2,3}(?![\w-])/g;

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
const DOI_CHUNG = [
  ['modules/colors', 'trang Colors trưng bày bảng màu thô, không thể 0'],
  ['common/doc-example', 'khối code tô màu cú pháp bằng bậc số'],
];
const doiChungHong = DOI_CHUNG.filter(([nhom]) => !dem[nhom]);
if (tepDaQuet.length < 100 || doiChungHong.length) {
  console.error('SCRIPT HỎNG — đối chứng dương thất bại:');
  console.error(`  quét được ${tepDaQuet.length} tệp (phải > 100)`);
  for (const [nhom, vi] of doiChungHong) console.error(`  ${nhom}: 0 lượt — ${vi}`);
  process.exit(2);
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
