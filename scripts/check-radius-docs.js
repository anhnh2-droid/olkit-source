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
/**
 * Bo góc còn được phép mỗi nhóm. Sau ba lô dọn, **không còn nợ nào** — bốn mục
 * dưới đây đều có lý do, và `rounded-xl`/`rounded-2xl` (24px) đã tuyệt chủng.
 */
const NGUONG = {
  'navbar-doc': [2, 'rounded-3xl 32px: khung navbar nổi trên nền gradient, không phải thẻ'],
  'jumbotron-doc': [2, 'rounded-3xl 32px: khối skeleton toàn chiều rộng'],
  'modules/colors': [2, 'rounded-3xl 32px: ô mẫu trưng bày chính thang radius'],
};

/**
 * Bắt CẢ biến thể một cạnh. Vòng 14 từng in "còn lại: 0" trong khi DOM vẫn có
 * 4 phần tử 24px, vì `\brounded-(xl|2xl)\b` không khớp `rounded-t-xl` — `\b`
 * khớp ngay trước dấu gạch. Ghi ở [[regex-class-tailwind-sot-bien-the-mot-canh]].
 */
const MAU_BO = /\brounded(?:-[trblxyse]{1,2})?-(?:xl|2xl|3xl)\b/g;

/**
 * TÊN TOKEN trong bảng tài liệu, không phải class được dùng.
 *
 * `{ name: '.rounded-2xl', usage: 'Bí danh của .rounded-xl' }` là chữ hiển thị
 * cho người đọc thang radius. Dấu chấm ĐẦU là dấu hiệu phân biệt: class thật
 * trong `.ts`/`.html` không bao giờ mang dấu chấm. Bản vá đầu chỉ bắt chuỗi
 * BẮT ĐẦU bằng `.rounded` nên bỏ sót ca dấu chấm nằm giữa câu.
 */
const RE_TEN_TOKEN = /\.rounded(?:-[a-z0-9]+)*/g;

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
  // Gỡ TÊN TOKEN trong bảng tài liệu trước khi đếm: `{ name: '.rounded-2xl' }`
  // là chữ hiển thị cho người đọc, không phải class áp lên phần tử. Class thật
  // không bao giờ có dấu chấm đầu.
  const noiDung = fs.readFileSync(f, 'utf8').replace(RE_TEN_TOKEN, 'TEN_TOKEN');
  tepDaQuet.push(rel);
  const khop = noiDung.match(MAU_BO);
  if (!khop) continue;
  dem[nhom] = (dem[nhom] || 0) + khop.length;
  if (chiTiet) (chos[nhom] ||= []).push(`${rel}: ${[...new Set(khop)].join(' ')}`);
}

// ĐỐI CHỨNG DƯƠNG — nằm trong chính script.
// Mẫu quét hỏng và một cây mã sạch thật cho ra kết quả giống hệt nhau.
const MAU_THU =
  'a rounded-xl b rounded-2xl c rounded-t-xl d rounded-3xl e rounded-md f rounded-lg ' +
  "g '.rounded-xl' h '.rounded-2xl'";
const thuBat = MAU_THU.match(MAU_BO) || [];
const thuSot = ['rounded-xl', 'rounded-2xl', 'rounded-t-xl', 'rounded-3xl'].filter(
  (x) => !thuBat.includes(x),
);
const thuThua = thuBat.filter((x) => ['rounded-md', 'rounded-lg'].includes(x));
// Tên token trong bảng tài liệu (`'.rounded-xl'`) KHÔNG phải class được dùng —
// class thật không bao giờ mang dấu chấm đầu. Mẫu phải bỏ qua chúng.
const thuTenToken = (MAU_THU.match(RE_TEN_TOKEN) || []).length;
if (tepDaQuet.length < 100 || thuSot.length || thuThua.length) {
  console.error('SCRIPT HỎNG — đối chứng thất bại:');
  console.error(`  quét được ${tepDaQuet.length} tệp (phải > 100)`);
  if (thuSot.length) console.error(`  mẫu BỎ SÓT: ${thuSot.join(', ')}`);
  if (thuThua.length) console.error(`  mẫu BẮT NHẦM (phải bỏ qua): ${thuThua.join(', ')}`);
  process.exit(2);
}

// 24px đã tuyệt chủng sau ba lô dọn — chặn cứng, không qua ngưỡng.
// `rounded-3xl` (32px) vẫn hợp lệ cho khung trang trí lớn nên không nằm ở đây.
const MAU_24 = /\brounded(?:-[trblxyse]{1,2})?-2?xl\b/g;
const ca24 = [];
for (const f of duyet(GOC)) {
  const rel = path.relative(GOC, f);
  const khop = fs.readFileSync(f, 'utf8').replace(RE_TEN_TOKEN, 'TEN_TOKEN').match(MAU_24);
  if (khop) ca24.push(`  ${rel}: ${[...new Set(khop)].join(' ')}`);
}
if (ca24.length) {
  console.error('KHÔNG ĐẠT — bo 24px đã tuyệt chủng, không được quay lại:');
  for (const d of ca24) console.error(d);
  console.error(
    '\nFigma không có node nào bo 24px. Dùng rounded-md (12px) hoặc rounded-lg (16px).',
  );
  process.exit(1);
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
