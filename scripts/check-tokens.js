#!/usr/bin/env node
/**
 * Chặn màu thô Tailwind tái phát trong thư viện.
 *
 * Thư viện phải dùng token ngữ nghĩa (bg-brand, text-body, border-default…)
 * thay cho bậc số của bảng màu Tailwind (bg-gray-100, text-red-500…). Trước đây
 * chỉ có quy ước bằng văn bản trong CLAUDE.md, không có gì chặn nên số lượt cứ
 * tăng lại sau mỗi đợt dọn.
 *
 * Cách chấm: mỗi thư mục có một NGƯỠNG bằng đúng số lượt còn lại hôm nay, kèm
 * lý do vì sao được phép còn. Vượt ngưỡng -> lỗi. Thư mục không có trong bảng
 * mà xuất hiện dù chỉ một lượt -> lỗi. Giảm được thì hạ ngưỡng xuống.
 *
 *   node scripts/check-tokens.js
 *   node scripts/check-tokens.js --chi-tiet   (in từng chỗ)
 */

const fs = require('fs');
const path = require('path');

const GOC = path.join(__dirname, '..', 'projects', 'olkit', 'src', 'lib');

/** Bậc số còn được phép, kèm lý do. Giảm được thì hạ xuống, đừng nâng lên. */
const NGUONG = {
  chart: [50, 'SVG vẽ tay; Figma trang Charts không bind biến nào (0/1710 fill)'],
  // `purple` đã gỡ (BUG-011, 2026-09-15): 0 lượt dùng trong repo, Figma
  // không có. `light` nay CÓ trong Figma (đã vẽ thêm Color=Light).
  button: [8, 'nhánh outline của dark và light — chưa bind token trong Figma'],
  'speed-dial': [21, 'Figma không có trục màu cho component này'],
  banner: [2, 'warning/dark/gradient ngoài Figma'],
  forms: [1, 'vòng focus + nền disabled của tag-input, ngoài Figma'],
  jumbotron: [3, 'gradient và biến thể light/dark ngoài Figma'],
  spinner: [2, 'bốn màu trạng thái; Figma chỉ có trục Size và Track'],
  carousel: [2, 'nút trắng mờ nằm trên ảnh; Figma vẽ nền xám đặc'],
  // Hạ 1 -> 0 ngày 2026-09-18: theme `light` từng dùng `bg-white` kèm nhánh
  // `dark:text-gray-800` — đo trên Chrome thấy chế độ tối cho nền và chữ CÙNG
  // `#1e2939`, tooltip vô hình. Đổi sang `bg-neutral-primary`/`text-heading`
  // nên hết màu thô. `brand` dùng `text-white` trên nền ĐẶC nên không tính.
  tooltip: [0, 'đã chuyển hết sang token ngữ nghĩa'],
  'device-mockup': [3, 'ba chấm giả lập cửa sổ macOS — hình minh hoạ thiết bị'],
  progress: [2, 'purple/indigo ngoài Figma'],
  // busy/away vẫn ngoài Figma nhưng nay dùng token ngữ nghĩa
  // (bg-danger-surface / bg-warning-surface) như ba trạng thái Figma có.
  avatar: [0, 'đã hết màu thô — trạng thái busy/away dùng token ngữ nghĩa'],
  datepicker: [0, 'đã hết màu thô — chấm trạng thái dùng bg-warning-strong'],
};

const MAU_THO =
  /(?:[a-z-]+(?:\[[^\]]*\])?:)*(?:bg|text|border(?:-[trblxyse]{1,2})?|ring(?:-offset)?|shadow|from|to|via|divide(?:-[xy])?|outline|decoration|accent|caret|fill|stroke|placeholder)-(?:gray|red|green|yellow|blue|slate|amber|purple|indigo|orange|pink|teal|cyan|lime|emerald|violet|fuchsia|rose|sky|stone|zinc)-\d{2,3}(?![\w-])/g;

/** Bản sao không cờ /g, chỉ để `test` — xem chú thích ở chỗ dùng. */
const MAU_THO_DON = new RegExp(MAU_THO.source);

const BO_QUA = (ten) => ten.endsWith('.spec.ts') || ten === 'DEMO.html' || ten === 'README.md';

/**
 * Mẫu thử nhúng — kiểm CƠ CHẾ nhận dạng, không kiểm giá trị đang gác.
 *
 * Neo vào chuỗi TỰ DỰNG: neo vào file thật thì ai sửa file đó là mẫu thử đỏ,
 * guard `exit 2`, và lỗi thật bị che.
 *
 * Bốn ca bắt bốn loại hỏng khác nhau của regex:
 *   1. bậc số trần phải BẮT
 *   2. token ngữ nghĩa KHÔNG được bắt (sai dương thì guard vô dụng)
 *   3. biến thể có tiền tố (`dark:`, `hover:`, `md:`) phải BẮT — bỏ sót nhánh
 *      này là loại lỗi đã gặp ở guard khác (`rounded-t-xl` lọt `\brounded-xl\b`)
 *   4. `MAU_THO_DON` phải cho kết quả GIỐNG `MAU_THO` trên nhiều lần gọi — bản
 *      có cờ /g giữ `lastIndex` nên `test` trả false oan từ lần thứ hai
 */
function mauThu() {
  const loi = [];

  const phaiBat = [
    'bg-gray-100',
    'dark:text-red-500',
    'hover:border-t-blue-300',
    'md:ring-rose-50',
    // Biến thể một CẠNH và các họ ít gặp: bỏ nhóm `[trblxyse]` hoặc bớt một
    // thuộc tính khỏi regex là sót loại này — cùng bẫy đã gặp ở guard bo góc
    // (`\brounded-xl\b` không thấy `rounded-t-xl`).
    'divide-y-slate-200',
    'placeholder-zinc-400',
    'from-emerald-500',
    'decoration-fuchsia-600',
    'ring-offset-gray-100',
    'divide-x-gray-100',
  ];
  for (const m of phaiBat) {
    if (!new RegExp(MAU_THO.source).test(m)) loi.push(`KHÔNG bắt được bậc số: ${m}`);
  }

  const khongBat = [
    'bg-brand',
    'text-body-subtle',
    'border-default',
    'bg-neutral-secondary',
    // `bg-gray-1000` KHÔNG phải bậc Tailwind (cao nhất 950) — `(?![\w-])` phải
    // chặn. Bỏ nó là guard báo oan mọi lớp có hậu tố dài hơn.
    'bg-gray-1000',
    // Không phải lớp màu thô: một là token, một là cỡ chữ.
    'shadow-brand-sm',
    'text-2xl',
  ];
  for (const m of khongBat) {
    if (new RegExp(MAU_THO.source).test(m)) loi.push(`bắt OAN: ${m}`);
  }

  // Gọi `MAU_THO_DON.test` hai lần trên cùng chuỗi phải cho cùng kết quả.
  const a = MAU_THO_DON.test('bg-gray-100');
  const b = MAU_THO_DON.test('bg-gray-100');
  if (a !== b) loi.push('MAU_THO_DON giữ lastIndex giữa hai lần gọi');

  // `CO_LY_DO` phải nhận ra chú thích giải trình, và KHÔNG nhận chú thích trống.
  if (!CO_LY_DO.test('// ngoài Figma nên giữ bậc số')) loi.push('CO_LY_DO bỏ sót lý do hợp lệ');
  if (CO_LY_DO.test('// dọn sau')) loi.push('CO_LY_DO nhận OAN chú thích không giải trình');

  return loi;
}

function duyet(thuMuc, ra = []) {
  for (const muc of fs.readdirSync(thuMuc, { withFileTypes: true })) {
    const duongDan = path.join(thuMuc, muc.name);
    if (muc.isDirectory()) duyet(duongDan, ra);
    else if (/\.(ts|html)$/.test(muc.name) && !BO_QUA(muc.name)) ra.push(duongDan);
  }
  return ra;
}

const chiTiet = process.argv.includes('--chi-tiet');
const dem = {};
const chos = {};

/**
 * Dấu hiệu file đã được RÀ: chú thích nhắc tới Figma, token, hoặc phép đo.
 * Ngưỡng theo thư mục chỉ chặn số lượng TĂNG — nó không nói vì sao từng chỗ
 * còn bậc số. Đòi thêm chú thích để người sau không phải đo lại từ đầu, và để
 * bậc số mới lén vào không trốn được dưới ngưỡng đang dư.
 */
const CO_LY_DO = /Figma|token|getComputedStyle|đo ra|GIỮ bậc số|ngoài Figma|hình vẽ|minh ho/i;

const loiMauThu = mauThu();
if (loiMauThu.length) {
  console.error('SCRIPT HỎNG — mẫu thử nhúng không đạt:');
  for (const l of loiMauThu) console.error('  ' + l);
  process.exit(2);
}
const thieuLyDo = [];

for (const f of duyet(GOC)) {
  const nhom = path.relative(GOC, f).split(path.sep)[0];
  // Bỏ CHÚ THÍCH trước khi đếm: một dòng giải thích vì sao giữ `dark:bg-gray-900`
  // cũng chứa chuỗi đó, và bị đếm như class đang dùng. Guard khi ấy đòi hạ
  // ngưỡng vì một việc làm cho mã SẠCH hơn — đúng chiều ngược lại.
  const gocFile = fs.readFileSync(f, 'utf8');
  const noiDung = gocFile
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/^\s*\/\/.*$/gm, '')
    .replace(/\/\*[\s\S]*?\*\//g, '');
  // Dùng BẢN SAO KHÔNG CỜ /g: `RegExp.test` trên regex có /g giữ lastIndex
  // giữa các lần gọi, nên cứ file thứ hai lại trả false oan (đã mắc thật).
  if (MAU_THO_DON.test(noiDung) && !CO_LY_DO.test(gocFile)) {
    thieuLyDo.push(path.relative(GOC, f));
  }
  for (const dong of noiDung.split('\n').entries()) {
    const [i, text] = dong;
    const khop = text.match(MAU_THO);
    if (!khop) continue;
    dem[nhom] = (dem[nhom] || 0) + khop.length;
    (chos[nhom] = chos[nhom] || []).push(`${path.relative(GOC, f)}:${i + 1}  ${khop.join(' ')}`);
  }
}

const loi = [];
for (const [nhom, so] of Object.entries(dem).sort((a, b) => b[1] - a[1])) {
  const muc = NGUONG[nhom];
  if (!muc) {
    loi.push(`  ${nhom}: ${so} lượt — thư mục này phải sạch, không có trong bảng ngưỡng`);
  } else if (so > muc[0]) {
    loi.push(`  ${nhom}: ${so} lượt, vượt ngưỡng ${muc[0]} (${muc[1]})`);
  }
}

for (const [nhom, muc] of Object.entries(NGUONG)) {
  const so = dem[nhom] || 0;
  if (so < muc[0]) {
    loi.push(
      `  ${nhom}: còn ${so} lượt, thấp hơn ngưỡng ${muc[0]} — hạ ngưỡng trong scripts/check-tokens.js`,
    );
  }
}

for (const t of thieuLyDo) {
  loi.push(`  ${t}: có bậc số nhưng KHÔNG chú thích vì sao giữ`);
}

const tong = Object.values(dem).reduce((a, b) => a + b, 0);
console.log(`Màu thô trong thư viện: ${tong} lượt / ${Object.keys(dem).length} thư mục`);

if (chiTiet) {
  for (const [nhom, ds] of Object.entries(chos).sort()) {
    console.log(`\n  === ${nhom} (${dem[nhom]}) ===`);
    for (const d of ds) console.log(`    ${d}`);
  }
}

if (loi.length) {
  console.error('\nKHÔNG ĐẠT:');
  for (const d of loi) console.error(d);
  console.error('\nDùng token ngữ nghĩa thay bậc số. Nếu thật sự ngoài Figma thì');
  console.error('thêm chú thích tại chỗ và cập nhật bảng ngưỡng kèm lý do.');
  process.exit(1);
}

console.log('ĐẠT: không thư mục nào vượt ngưỡng.');
