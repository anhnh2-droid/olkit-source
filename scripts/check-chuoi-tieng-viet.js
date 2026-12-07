#!/usr/bin/env node
/**
 * Gác CHUỖI HIỂN THỊ và TRỢ NĂNG trong thư viện phải là tiếng Việt.
 *
 * Thư viện dựng 1:1 theo Ôn Luyện Design System — đọc Figma 2026-09-15 thì
 * cả 73 trang, mọi text node đều tiếng Việt, không một chuỗi tiếng Anh nào.
 *
 * Hai đợt đã bắt:
 *
 *   7 mặc định `input()`   'Start date' · 'From' · 'Drawer' · 'Floating label'…
 *                          (khoá bằng spec `default-strings-vietnamese.spec.ts`)
 *  15 attribute template   aria-label="Remove avatar" · "Previous Month" ·
 *                          "Pagination" · alt="Avatar"… Trình đọc màn hình đọc
 *                          tiếng Anh giữa giao diện Việt, và KHÔNG phép đo DOM
 *                          nào bắt được vì nó không hiện lên màn hình.
 *
 * SAI DƯƠNG phải loại, cả ba đều gặp thật:
 *
 *  1. Tiếng Việt KHÔNG DẤU ("Trang sau") — lọc theo ký tự ngoài ASCII thì
 *     tưởng là tiếng Anh. Phải có danh sách miễn trừ.
 *  2. Chú thích chứa ví dụ mã (`subtitle="..."` trong tabs.component.html) —
 *     phải bóc chú thích trước khi quét.
 *  3. Dữ liệu SINH TỰ ĐỘNG: `icon/registries/*.metadata.ts` mang tên bộ và
 *     danh mục do nhà cung cấp đặt ('Solar', 'Arrows Action'…), 601 chuỗi.
 *
 * Giá trị KỸ THUẬT vẫn tiếng Anh — đó là API, không phải chữ trên màn hình:
 * tên icon, `labelKey`, `target`, `routerLinkActive`, phím `Enter`/`Escape`.
 */
const fs = require('fs');
const path = require('path');

const GOC = 'projects/olkit';

/** Chuỗi hiển thị viết thẳng trong attribute template. */
const RE_ATTR = /(aria-label|title|alt|placeholder)="([^"{}]+)"/g;

/**
 * Chữ trong `<span class="sr-only">` — CHỈ trình đọc màn hình nghe thấy.
 *
 * Đây là chuỗi hiển thị thật, chỉ khác là hiển thị bằng giọng nói. Guard
 * trước không quét nên `ol-carousel` giữ "Previous"/"Next" tiếng Anh giữa
 * một thư viện tiếng Việt mà vẫn báo ĐẠT — không ai nhìn thấy để sửa, vì
 * `sr-only` vô hình trên màn hình.
 *
 * Bỏ qua nội dung có `{{ }}`: đó là dữ liệu chạy lúc runtime, không phải
 * chuỗi viết cứng.
 *
 * KHÔNG dùng `\bsr-only\b`: dấu `-` là ranh giới từ trong regex nên nó khớp
 * luôn `not-sr-only` — class NGƯỢC nghĩa, dùng để BỎ ẩn. Mẫu thử nhúng bắt
 * được ngay khi viết sai.
 */
const RE_SR_ONLY = /<span[^>]*class="(?:[^"]*\s)?sr-only(?:\s[^"]*)?"[^>]*>([^<{]+)<\/span>/g;

/** Chuỗi có dạng câu chữ trong `.ts` (bắt đầu bằng chữ hoa). */
const RE_TS = /'([A-Z][a-z]+(?: [A-Za-z]+){0,4})'/g;

/** Tiếng Việt KHÔNG DẤU — sai dương (1). Thêm vào đây phải là chữ Việt thật. */
// `Menu`: từ mượn dùng nguyên trong giao diện tiếng Việt — chữ mặc định của nút
// mở khay ở thanh đáy `ol-app-nav` (bc92829d), người dùng đổi được qua
// `mobileMenuLabel`. Không có từ thuần Việt nào ngắn và quen bằng.
const VIET_KHONG_DAU = new Set(['Trang sau', 'Trang truoc', 'Sau', 'Truoc', 'Dong', 'Huy', 'Menu']);

/** Giá trị kỹ thuật, không phải chữ cho người đọc. */
const KY_THUAT =
  /^(true|false|none|off|on|button|submit|reset|polite|assertive|\d+|[a-z][a-z0-9-]*)$/;

/** Từ khoá kỹ thuật trong `.ts`: phím bàn phím, tên hằng, nhãn kiểu. */
const BO_QUA_TS =
  /^(Inter|Menlo|Regular|Medium|Semi Bold|Bold|Extra Bold|Black|Enter|Escape|Tab|Space|Arrow\w*|Home|End|Page\w*|Backspace|Delete|Shift|Control|Alt|Meta|Default|Primary|Secondary|Error|Success|Warning|Info|GET|POST|True|False|None|Auto|Start|End|Center|Top|Bottom|Left|Right)$/;

const coDau = (s) => /[^\x00-\x7F]/.test(s);

function duyet(thuMuc, ra = []) {
  for (const e of fs.readdirSync(thuMuc, { withFileTypes: true })) {
    const p = path.join(thuMuc, e.name);
    if (e.isDirectory()) duyet(p, ra);
    else if (/\.(ts|html)$/.test(p) && !p.includes('.spec.')) ra.push(p);
  }
  return ra;
}

/** Bóc chú thích — sai dương (2). */
const bocChuThich = (s) =>
  s
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '');

// ── Mẫu thử nhúng: kiểm CƠ CHẾ, không kiểm giá trị đang gác ───────────────
const hong = [];
{
  const mau = '<button aria-label="Remove avatar"><img alt="Ảnh" title="Trang sau">';
  const g = [...mau.matchAll(new RegExp(RE_ATTR.source, 'g'))].map((m) => m[2]);
  if (g.join('|') !== 'Remove avatar|Ảnh|Trang sau') hong.push('regex attribute hỏng: ' + g);
}
{
  const g = [
    ...`const a = 'Remove avatar'; const b = 'Enter';`.matchAll(new RegExp(RE_TS.source, 'g')),
  ].map((m) => m[1]);
  if (g.join('|') !== 'Remove avatar|Enter') hong.push('regex .ts hỏng: ' + g);
}
{
  const mau =
    '<span class="sr-only">Previous</span><span class="x sr-only y">Ảnh sau</span>' +
    '<span class="sr-only">{{ dongText() }}</span><span class="not-sr-only">Bỏ qua</span>';
  const g = [...mau.matchAll(new RegExp(RE_SR_ONLY.source, 'g'))].map((m) => m[1]);
  if (g.join('|') !== 'Previous|Ảnh sau')
    hong.push('regex sr-only hỏng (chờ "Previous|Ảnh sau"): ' + g.join('|'));
}
if (coDau('Remove') || !coDau('Ảnh')) hong.push('phép đo dấu hỏng');
if (!bocChuThich('a<!--x-->b').includes('ab')) hong.push('không bóc được chú thích HTML');
if (bocChuThich('/* x */a').trim() !== 'a') hong.push('không bóc được chú thích khối');
if (!VIET_KHONG_DAU.has('Trang sau')) hong.push('danh sách tiếng Việt không dấu rỗng');
if (hong.length) {
  console.error('SCRIPT HỎNG — mẫu thử nhúng không đạt:');
  for (const h of hong) console.error('  ' + h);
  process.exit(2);
}

// ── Quét thật ─────────────────────────────────────────────────────────────
const loi = [];
const tep = duyet(GOC);
let soChuoi = 0;

for (const f of tep) {
  const ten = f.replace(GOC + path.sep, '');
  const src = bocChuThich(fs.readFileSync(f, 'utf8'));

  for (const m of src.matchAll(new RegExp(RE_ATTR.source, 'g'))) {
    const v = m[2].trim();
    if (!v || KY_THUAT.test(v) || VIET_KHONG_DAU.has(v)) continue;
    soChuoi++;
    if (!coDau(v)) loi.push(`${ten}  ${m[1]}="${v}"`);
  }

  for (const m of src.matchAll(new RegExp(RE_SR_ONLY.source, 'g'))) {
    const v = m[1].trim();
    if (!v || KY_THUAT.test(v) || VIET_KHONG_DAU.has(v)) continue;
    soChuoi++;
    if (!coDau(v)) loi.push(`${ten}  <span class="sr-only">${v}</span>`);
  }

  // Sai dương (3): dữ liệu sinh tự động, tên do nhà cung cấp đặt.
  if (/icon[/\\](registries|collections)[/\\]/.test(f)) continue;
  if (!f.endsWith('.ts')) continue;
  for (const m of src.matchAll(new RegExp(RE_TS.source, 'g'))) {
    const v = m[1];
    if (BO_QUA_TS.test(v) || VIET_KHONG_DAU.has(v)) continue;
    const quanh = src.slice(Math.max(0, m.index - 60), m.index);
    // Chỉ xét chuỗi có dạng câu, hoặc nằm cạnh khoá hiển thị/trợ năng.
    if (!/ /.test(v) && !/aria|label|Label|text|Text|placeholder|title|alt/i.test(quanh)) continue;
    soChuoi++;
    if (!coDau(v)) loi.push(`${ten}  '${v}'`);
  }
}

console.log(`Quét ${tep.length} tệp · ${soChuoi} chuỗi hiển thị/trợ năng`);
if (loi.length) {
  console.error(`\nKHÔNG ĐẠT: ${loi.length} chuỗi còn tiếng Anh\n`);
  for (const l of loi) console.error('  ' + l);
  console.error('\n  Figma dùng tiếng Việt toàn bộ — dịch chuỗi, đừng nới danh sách miễn trừ.');
  console.error('  Tiếng Việt KHÔNG DẤU thì thêm vào VIET_KHONG_DAU, kèm lý do.');
  process.exit(1);
}
console.log('ĐẠT: mọi chuỗi hiển thị và trợ năng đều là tiếng Việt.');
