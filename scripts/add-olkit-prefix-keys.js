#!/usr/bin/env node
/**
 * Bổ sung khoá có tiền tố `olkit:<tên>` vào `olkit.registry.ts`.
 *
 * LỖI ĐƯỢC SỬA — đã đo trên DOM thật, không suy đoán:
 * trang `/icons` render `[name]="catalog.prefix + ':' + name"`, tức `olkit:3d`,
 * nhưng `olkit.registry.ts` có 443/443 khoá TRẦN và 0 khoá mang tiền tố. Đo
 * bằng Playwright: bộ olkit chỉ 24/120 ô lưới có SVG, 96 ô TRỐNG; bộ solar
 * (7759/7789 khoá có tiền tố) đạt 120/120 — đó là đối chứng dương.
 * 24 icon hiện được là icon khung giao diện, gọi bằng tên trần.
 *
 * Cách sửa theo đúng lối solar/mynaui đang dùng: giữ NGUYÊN khoá trần (mã hiện
 * tại gọi `name="star"`, `name="menu"`), THÊM khoá `olkit:<tên>` trỏ cùng hằng.
 * Solar đã làm vậy: vừa có `'check'` vừa có `'solar:check-circle-linear'`.
 *
 *   node scripts/add-olkit-prefix-keys.js
 *   node scripts/add-olkit-prefix-keys.js --thu   (chỉ in, không ghi)
 *
 * Idempotent: chạy lại không nhân đôi — khoá đã có tiền tố thì bỏ qua.
 */

const fs = require('fs');
const path = require('path');

const FILE = path.join(
  __dirname,
  '..',
  'projects',
  'olkit',
  'src',
  'lib',
  'icon',
  'registries',
  'olkit.registry.ts',
);

const CHI_THU = process.argv.includes('--thu');

const goc = fs.readFileSync(FILE, 'utf8');

/**
 * Mỗi dòng khoá có dạng `  'ten': () => HANG,` — nhưng prettier BỎ NHÁY ở khoá
 * là định danh JS hợp lệ (`wind:` thay vì `'wind':`), nên mẫu phải nhận cả hai.
 * Mẫu cũ chỉ đòi nháy và đọc thiếu 82/443 khoá sau lần format đầu tiên.
 */
const DONG_KHOA = /^(\s*)(?:'([^']+)'|([A-Za-z_$][\w$]*)):\s*\(\)\s*=>\s*([A-Z0-9_]+),$/;

/** Lấy tên khoá từ kết quả khớp, bất kể có nháy hay không. */
const tenKhoa = (m) => m[2] ?? m[3];
/** Lấy tên hằng. */
const tenHang = (m) => m[4];

const dong = goc.split('\n');
const khoaTran = [];
let coPrefix = 0;

for (const d of dong) {
  const m = d.match(DONG_KHOA);
  if (!m) continue;
  const ten = tenKhoa(m);
  if (ten.startsWith('olkit:')) coPrefix++;
  else khoaTran.push({ ten, hang: tenHang(m) });
}

console.log(`Trước: ${khoaTran.length} khoá trần · ${coPrefix} khoá có tiền tố`);

if (khoaTran.length === 0) {
  console.error('KHÔNG ĐỌC ĐƯỢC khoá nào — mẫu dòng sai, dừng để tránh ghi hỏng file.');
  process.exit(2);
}

const daCo = new Set();
for (const d of dong) {
  const m = d.match(DONG_KHOA);
  if (!m) continue;
  const ten = tenKhoa(m);
  if (ten.startsWith('olkit:')) daCo.add(ten);
}

const canThem = khoaTran.filter((k) => !daCo.has(`olkit:${k.ten}`));

if (canThem.length === 0) {
  console.log('ĐẠT: mọi khoá đã có bản mang tiền tố, không cần sửa.');
  process.exit(0);
}

/**
 * Chèn ngay trước dấu `};` đóng khối registry, rồi sắp lại toàn bộ entry theo
 * `localeCompare` cho khớp lối file đang dùng.
 */
const iDong = dong.findIndex((d, i) => d.trim() === '};' && i > 0);
if (iDong === -1) {
  console.error('KHÔNG THẤY dấu đóng `};` của khối registry — dừng.');
  process.exit(2);
}

const dongKhoaCu = [];
const dongKhac = [];
dong.slice(0, iDong).forEach((d, i) => {
  if (DONG_KHOA.test(d)) dongKhoaCu.push({ i, d });
  else dongKhac.push({ i, d });
});

const iDauKhoa = dongKhoaCu[0].i;

const tatCa = [
  ...khoaTran.map((k) => ({ khoa: k.ten, hang: k.hang })),
  ...[...daCo].map((k) => {
    const ten = k.slice('olkit:'.length);
    const g = khoaTran.find((x) => x.ten === ten);
    return { khoa: k, hang: g ? g.hang : '' };
  }),
  ...canThem.map((k) => ({ khoa: `olkit:${k.ten}`, hang: k.hang })),
].filter((x) => x.hang);

tatCa.sort((a, b) => a.khoa.localeCompare(b.khoa));

const moi = [
  ...dong.slice(0, iDauKhoa),
  ...tatCa.map((x) => `  '${x.khoa}': () => ${x.hang},`),
  ...dong.slice(iDong),
].join('\n');

console.log(`Thêm : ${canThem.length} khoá 'olkit:<tên>'`);
console.log(`Sau  : ${tatCa.length} khoá (ĐỐI CHỨNG: phải = ${khoaTran.length * 2})`);

if (tatCa.length !== khoaTran.length * 2) {
  console.error('SỐ KHOÁ KHÔNG KHỚP kỳ vọng — dừng, không ghi file.');
  process.exit(2);
}

if (CHI_THU) {
  console.log('\n--thu: không ghi. Năm dòng mẫu sẽ thêm:');
  for (const k of canThem.slice(0, 5)) console.log(`  'olkit:${k.ten}': () => ${k.hang},`);
  process.exit(0);
}

fs.writeFileSync(FILE, moi);
console.log('Đã ghi', path.relative(path.join(__dirname, '..'), FILE));
