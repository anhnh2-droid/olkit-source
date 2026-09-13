#!/usr/bin/env node
/**
 * Chặn bo góc 24px/32px tái phát trong DOCS APP (`src/app`).
 *
 * Vòng 13–14 đã dọn sạch `rounded-xl`/`rounded-2xl` khỏi thư viện sau khi đọc
 * 61 component set Figma và thấy **không node nào bo 24px** — chuẩn là 12px,
 * ngoại lệ 16px. Nhưng hai guard lúc đó chỉ quét `projects/olkit/src/lib`, nên
 * 617 lượt đã tích lại trong docs app mà không có gì chặn.
 *
 * Đo thật (`getComputedStyle`, cổng 4219, chốt chặn theme đạt):
 *
 *   rounded-md  12px      rounded-xl   24px  ← không có trong Figma
 *   rounded-lg  16px      rounded-2xl  24px  ← trùng xl, cũng 24px
 *                        rounded-3xl  32px
 *
 * `--radius-xl` và `--radius-2xl` **cùng bằng 24px**, nên đổi `rounded-2xl`
 * sang `rounded-xl` không sửa được gì — phải về `rounded-md` (12px) hoặc
 * `rounded-lg` (16px) tuỳ ngữ cảnh.
 *
 * Ngưỡng chỉ được HẠ, không được nâng. Dọn được bao nhiêu thì hạ bấy nhiêu.
 *
 *   node scripts/check-radius-docs.js
 *   node scripts/check-radius-docs.js --chi-tiet
 */

const fs = require('fs');
const path = require('path');

const GOC = path.join(__dirname, '..', 'src', 'app');

/** Bo góc còn được phép mỗi nhóm. Tất cả là nợ, không có ca chủ đích nào. */
const NGUONG = {
  'navbar-doc': [2, '3xl khung trang trí, giữ 32px'],
  'tabs-doc': [24, 'nợ'],
  'breadcrumb-doc': [23, 'nợ'],
  'chat-bubble-doc': [22, 'nợ'],
  'bottom-nav-doc': [20, 'nợ'],
  'timeline-doc': [17, 'nợ'],
  'forms-doc': [16, 'nợ'],
  'carousel-doc': [15, 'nợ'],
  'rating-doc': [15, 'nợ'],
  'table-doc': [14, 'nợ'],
  'tree-doc': [13, 'nợ'],
  'gallery-doc': [12, 'nợ'],
  'pagination-doc': [12, 'nợ'],
  'progress-doc': [12, 'nợ'],
  'card-doc': [10, 'nợ'],
  'device-mockup-doc': [9, 'nợ'],
  'modules/colors': [9, 'nợ: trang trưng bày, nhưng mẫu bo vẫn phải đúng thang'],
  'timepicker-doc': [8, 'nợ'],
  'chart-doc': [7, 'nợ'],
  'jumbotron-doc': [7, 'nợ'],
  'toggle-doc': [7, 'nợ'],
  'clipboard-doc': [6, 'nợ'],
  'datepicker-doc': [6, 'nợ'],
  'skeleton-doc': [6, 'nợ'],
  'avatar-doc': [5, 'nợ'],
  'buttons-doc': [5, 'nợ'],
  'checkbox-radio-doc': [5, 'nợ'],
  'collapse-doc': [5, 'nợ'],
  'kbd-doc': [5, 'nợ'],
  'dashboard-doc': [4, 'nợ'],
  'list-group-doc': [4, 'nợ'],
  'autocomplete-doc': [3, 'nợ'],
  'badge-doc': [3, 'nợ'],
  'button-group-doc': [3, 'nợ'],
  'colors-doc': [3, 'nợ'],
  'drawer-doc': [3, 'nợ'],
  'floating-label-doc': [3, 'nợ'],
  'footer-doc': [3, 'nợ'],
  'popover-doc': [3, 'nợ'],
  'range-slider-doc': [3, 'nợ'],
  'spinner-doc': [3, 'nợ'],
  'tooltip-doc': [3, 'nợ'],
  'utilities-doc': [3, 'nợ'],
  'alert-doc': [2, 'nợ'],
  'banner-doc': [2, 'nợ'],
  'common/doc-example': [2, 'nợ'],
  'modal-doc': [1, 'nợ'],
  'radius-shadow-doc': [1, 'nợ: bảng thang radius, `.rounded-xl` là TÊN token nên hợp lệ'],
  'speed-dial-doc': [1, 'nợ'],
  'toast-doc': [1, 'nợ'],
};

/**
 * Bắt CẢ biến thể một cạnh. Vòng 14 từng in "còn lại: 0" trong khi DOM vẫn có
 * 4 phần tử 24px, vì `\brounded-(xl|2xl)\b` không khớp `rounded-t-xl` — `\b`
 * khớp ngay trước dấu gạch. Ghi ở [[regex-class-tailwind-sot-bien-the-mot-canh]].
 */
const MAU_BO = /\brounded(?:-[trblxyse]{1,2})?-(?:xl|2xl|3xl)\b/g;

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
  const khop = noiDung.match(MAU_BO);
  if (!khop) continue;
  dem[nhom] = (dem[nhom] || 0) + khop.length;
  if (chiTiet) (chos[nhom] ||= []).push(`${rel}: ${[...new Set(khop)].join(' ')}`);
}

// ĐỐI CHỨNG DƯƠNG — nằm trong chính script.
// Mẫu quét hỏng và một cây mã sạch thật cho ra kết quả giống hệt nhau.
const MAU_THU = 'a rounded-xl b rounded-2xl c rounded-t-xl d rounded-3xl e rounded-md f rounded-lg';
const thuBat = MAU_THU.match(MAU_BO) || [];
const thuSot = ['rounded-xl', 'rounded-2xl', 'rounded-t-xl', 'rounded-3xl'].filter(
  (x) => !thuBat.includes(x),
);
const thuThua = thuBat.filter((x) => ['rounded-md', 'rounded-lg'].includes(x));
if (tepDaQuet.length < 100 || thuSot.length || thuThua.length) {
  console.error('SCRIPT HỎNG — đối chứng thất bại:');
  console.error(`  quét được ${tepDaQuet.length} tệp (phải > 100)`);
  if (thuSot.length) console.error(`  mẫu BỎ SÓT: ${thuSot.join(', ')}`);
  if (thuThua.length) console.error(`  mẫu BẮT NHẦM (phải bỏ qua): ${thuThua.join(', ')}`);
  process.exit(2);
}

const tong = Object.values(dem).reduce((a, b) => a + b, 0);
console.log(`Bo góc 24px/32px trong docs app: ${tong} lượt / ${Object.keys(dem).length} nhóm`);
console.log(`Đối chứng dương 4/4 · đối chứng âm 2/2 · quét ${tepDaQuet.length} tệp`);

const loi = [];
for (const [nhom, so] of Object.entries(dem).sort((a, b) => b[1] - a[1])) {
  const muc = NGUONG[nhom];
  if (!muc) {
    loi.push(`  ${nhom}: ${so} lượt — nhóm này phải sạch, không có trong bảng ngưỡng`);
  } else if (so > muc[0]) {
    loi.push(`  ${nhom}: ${so} lượt — vượt ngưỡng ${muc[0]} (${muc[1]})`);
  }
  if (chiTiet && chos[nhom]) {
    console.log(`\n${nhom} (${so}):`);
    for (const d of chos[nhom]) console.log(`  ${d}`);
  }
}

if (loi.length) {
  console.error('\nKHÔNG ĐẠT:');
  for (const d of loi) console.error(d);
  console.error('\nFigma không có node nào bo 24px. Dùng rounded-md (12px), hoặc');
  console.error('rounded-lg (16px) cho khung lớn. Ngưỡng chỉ được HẠ khi dọn bớt.');
  process.exit(1);
}

console.log('ĐẠT: không nhóm nào vượt ngưỡng.');
