#!/usr/bin/env node
/**
 * Gác NHÁNH `dark:` GHIM MÀU ĐÈ LÊN TOKEN NGỮ NGHĨA.
 *
 * Token ngữ nghĩa (`text-heading`, `bg-neutral-secondary`, `border-default`…)
 * ĐÃ tự đổi theo chế độ tối VÀ theo từng theme. Viết thêm `dark:text-white`
 * bên cạnh nó vừa THỪA vừa SAI:
 *
 *   `--text-heading` khai 10 lần trong `tokens.css`; nhánh tối của mỗi theme
 *   một khác — `--color-white` · `#f8fafc` · `#fafafa` · `#faf5ff` · `#ffffff`.
 *   `dark:text-white` ghim `#ffffff` nên PHÁ 3 theme: minimal, enterprise,
 *   playful.
 *
 * ĐO TRÊN TRÌNH DUYỆT ngày 2026-09-18, trang `/tabs` ở chế độ tối:
 *
 *   theme        có dark:text-white   chỉ token (đúng)
 *   minimal      #ffffff              #f8fafc
 *   enterprise   #ffffff              #fafafa
 *   playful      #ffffff              #faf5ff   (trắng ngả tím)
 *
 * Hai phần tử ghim trắng tinh nằm lẫn giữa 56 phần tử trắng-ngả-theo-theme.
 * Quét toàn docs ra **74 lượt trên 15 file** — cùng lớp lỗi với 6 lượt
 * `dark:bg-neutral-800` đã sửa ở `avatar-doc`, chỉ rộng gấp 12 lần.
 *
 * VÌ SAO KHÔNG GUARD NÀO BẮT: `check:tokens` gác *dùng bậc số thay token*,
 * nhưng ở đây token VẪN CÓ MẶT — chỉ bị một nhánh `dark:` đè lên. Ở chế độ
 * sáng mọi thứ đúng, nên xem sáng không thấy gì.
 */
const fs = require('fs');
const path = require('path');

const GOC = path.join(__dirname, '..');
const QUET = [path.join(GOC, 'src'), path.join(GOC, 'projects/olkit/src/lib')];

/**
 * Token ngữ nghĩa — thứ ĐÃ tự đổi theo theme, nên không được đè.
 *
 * Chỉ liệt kê token có nhánh tối riêng trong `tokens.css`. Token không đổi
 * theo chế độ tối thì nhánh `dark:` là hợp lệ, không gác.
 */
const TOKEN_NGU_NGHIA = [
  'heading',
  'body',
  'body-subtle',
  'body-muted',
  'default',
  'default-subtle',
  'default-medium',
  'neutral-primary',
  'neutral-secondary',
  'neutral-tertiary',
];

/** `text-heading dark:text-white` · `bg-neutral-secondary/50 dark:bg-white/50` */
const GHIM = new RegExp(
  String.raw`\b(text|bg|border)-(${TOKEN_NGU_NGHIA.join('|')})\b(?:\/\d+)?` +
    String.raw`\s+dark:\1-(?:white|black|[a-z]+-\d{2,3})\b(?:\/\d+)?`,
  'g',
);

/** Đối chứng dương: token ngữ nghĩa dùng đúng (không có nhánh dark đè). */
const DUNG = new RegExp(String.raw`\b(?:text|bg|border)-(?:${TOKEN_NGU_NGHIA.join('|')})\b`, 'g');

/**
 * Bỏ chú thích trước khi quét.
 *
 * Chú thích hay NÊU TÊN class để giải thích — `doc-variant-matrix.component.ts`
 * có nguyên một đoạn văn xuôi nhắc `text-heading dark:text-white` làm ví dụ.
 * Quét thẳng là báo oan đúng chỗ đang dặn người khác đừng làm thế.
 *
 * Thay bằng khoảng trắng CÙNG SỐ KÝ TỰ để số dòng không xê dịch.
 */
function boChuThich(s) {
  return s
    .replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '))
    .replace(/(^|[^:])\/\/[^\n]*/g, (m, p1) => p1 + ' '.repeat(m.length - p1.length))
    .replace(/<!--[\s\S]*?-->/g, (m) => m.replace(/[^\n]/g, ' '));
}

// ── mẫu thử nhúng: kiểm CƠ CHẾ ───────────────────────────────────────
{
  const hong = [];
  const bat = (s) => (s.match(GHIM) || []).length;

  if (bat('class="text-heading dark:text-white"') !== 1) hong.push('bỏ sót ca cơ bản');
  if (bat('class="bg-neutral-secondary/50 dark:bg-white/50"') !== 1)
    hong.push('bỏ sót ca có opacity hai bên');
  if (bat('class="bg-neutral-secondary/40 dark:bg-neutral-800/40"') !== 1)
    hong.push('bỏ sót ca ghim bậc số (kiểu avatar-doc)');
  if (bat('class="border-default dark:border-gray-700"') !== 1) hong.push('bỏ sót nhánh border');

  // KHÔNG được báo: token dùng một mình, hoặc nhánh dark trên màu KHÔNG ngữ nghĩa
  if (bat('class="text-heading font-bold"')) hong.push('báo nhầm token dùng một mình');
  if (bat('class="bg-yellow-600 dark:bg-yellow-700"'))
    hong.push('báo nhầm nhánh dark trên bậc số (hợp lệ, không phải token)');
  if (bat('class="text-fg-brand dark:text-white"'))
    hong.push('báo nhầm token KHÔNG nằm trong danh sách');
  // hai thuộc tính KHÁC nhau thì không phải đè
  if (bat('class="text-heading dark:bg-white"')) hong.push('báo nhầm khi hai thuộc tính khác nhau');

  if (!DUNG.test('class="text-heading"')) hong.push('đối chứng dương hỏng');

  // Chú thích nêu tên class làm ví dụ KHÔNG phải mã chạy.
  if (bat(boChuThich('/* ví dụ: text-heading dark:text-white */')))
    hong.push('quét cả chú thích khối');
  if (bat(boChuThich('// tránh text-heading dark:text-white'))) hong.push('quét cả chú thích dòng');
  if (bat(boChuThich('<!-- text-heading dark:text-white -->'))) hong.push('quét cả chú thích HTML');
  if (!bat(boChuThich('class="text-heading dark:text-white"')))
    hong.push('boChuThich ăn mất mã thật');
  if (boChuThich('a\n/* x */\nb').split('\n').length !== 3)
    hong.push('boChuThich làm xê dịch số dòng');
  // `//` trong URL không phải chú thích
  if (!bat(boChuThich('href="https://x.vn" class="text-heading dark:text-white"')))
    hong.push('nhầm // trong URL là chú thích');

  if (hong.length) {
    console.error('SCRIPT HỎNG — mẫu thử nhúng không đạt:');
    for (const h of hong) console.error('  ' + h);
    process.exit(2);
  }
}

// ── quét thật ────────────────────────────────────────────────────────
const loi = [];
let daDung = 0;
let soTep = 0;

for (const goc of QUET) {
  (function duyet(d) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) {
        duyet(p);
        continue;
      }
      if (!/\.(ts|html)$/.test(p) || p.includes('.spec.')) continue;
      soTep++;
      const s = boChuThich(fs.readFileSync(p, 'utf8'));
      daDung += (s.match(DUNG) || []).length;
      s.split('\n').forEach((dong, i) => {
        for (const m of dong.match(GHIM) || [])
          loi.push({ f: path.relative(GOC, p), dong: i + 1, ma: m.replace(/\s+/g, ' ') });
      });
    }
  })(goc);
}

// ĐỐI CHỨNG DƯƠNG bắt buộc — "0 lỗi" chỉ có nghĩa khi phép quét đọc được mã.
if (soTep < 100 || daDung < 500) {
  console.error(
    `SCRIPT HỎNG — đối chứng dương: ${soTep} tệp, ${daDung} lượt token ngữ nghĩa` +
      ` (chờ >100 tệp, >500 lượt)`,
  );
  process.exit(2);
}

console.log(`Quét ${soTep} tệp · ${daDung} lượt token ngữ nghĩa dùng đúng`);

if (loi.length) {
  const nhom = {};
  for (const l of loi) (nhom[l.ma] = nhom[l.ma] || []).push(`${l.f}:${l.dong}`);
  console.error(
    `\nKHÔNG ĐẠT: ${loi.length} lượt nhánh dark: GHIM MÀU đè lên token` +
      ` (${Object.keys(nhom).length} mẫu)\n`,
  );
  for (const [ma, ds] of Object.entries(nhom).sort((a, b) => b[1].length - a[1].length)) {
    console.error(`  ${ds.length}x  ${ma}`);
    for (const d of ds.slice(0, 3)) console.error(`        ${d}`);
    if (ds.length > 3) console.error(`        … và ${ds.length - 3} chỗ nữa`);
  }
  console.error(
    '\n  Token ngữ nghĩa ĐÃ tự đổi theo chế độ tối VÀ theo từng theme. Nhánh\n' +
      '  `dark:` bên cạnh nó vừa thừa vừa ghim cứng một màu, phá các theme có\n' +
      '  nhánh tối khác. Bỏ nhánh `dark:`, giữ nguyên token.\n' +
      '  Ở chế độ SÁNG mọi thứ vẫn đúng — phải xem chế độ TỐI mới thấy.',
  );
  process.exit(1);
}
console.log('ĐẠT: không có nhánh dark: nào ghim màu đè lên token ngữ nghĩa.');
