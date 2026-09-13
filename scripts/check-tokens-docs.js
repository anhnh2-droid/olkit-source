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
const NGUONG = {
  // Ngoài thang — gradient / nhãn minh hoạ
  'carousel-doc': [22, 'ngoài thang: 3 gradient emerald-teal-cyan / purple-fuchsia'],
  'buttons-doc': [13, 'ngoài thang: purple làm nhãn "Figma Frame"'],
  'grid-doc': [7, 'ngoài thang: indigo/emerald/purple phân biệt ô lưới mẫu'],
  'banner-doc': [6, 'ngoài thang: amber-600 nền banner cảnh báo demo'],
  'icons-doc': [6, 'ngoài thang: chuỗi ví dụ màu trong tài liệu'],
  'illustrations-doc': [5, 'ngoài thang: viền phân loại nhóm hình'],
  'navbar-doc': [4, 'ngoài thang: purple/indigo nhãn gói dịch vụ'],
  'patterns-doc': [3, 'ngoài thang: gradient nền mẫu'],
  'datepicker-doc': [3, 'ngoài thang: emerald/amber/purple nhãn trạng thái lịch'],
  'timepicker-doc': [3, 'ngoài thang: như datepicker-doc'],
  'logo-doc': [2, 'ngoài thang: nền tối trưng bày logo nghịch đảo'],
  'rating-doc': [2, 'CHỮ MÔ TẢ: "(text-amber-400)" trong câu văn'],
  'modal-doc': [2, 'ngoài thang: emerald-400 minh hoạ'],
  'dashboard-doc': [1, 'ngoài thang: via-indigo-50 gradient nền'],
  'modules/layout': [1, 'ngoài thang: text-yellow-400 ngôi sao GitHub'],

  // CÓ CHỦ ĐÍCH — không dọn
  'modules/colors': [320, 'CHỦ ĐÍCH: trang trưng bày chính bảng màu thô'],
  'common/doc-example': [25, 'CHỦ ĐÍCH: tô màu cú pháp trong khối code nền tối'],
  'common/doc-playground': [18, 'CHỦ ĐÍCH: tô màu cú pháp như doc-example'],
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
