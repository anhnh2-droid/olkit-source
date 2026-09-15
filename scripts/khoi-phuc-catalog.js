#!/usr/bin/env node
/**
 * Dựng lại `src/assets/iconify/<bộ>/catalog.json` từ `registries/<bộ>.metadata.ts`.
 *
 * Vì sao cần: `catalog.json` là NGUỒN mà `gen-registry-metadata.js` đọc để sinh
 * bốn file metadata, nhưng thư mục `src/assets/iconify/` đã bị xoá. Script sinh
 * không chạy lại được, nên bốn file ~1 MB đó thành **không tái tạo được** — sửa
 * chúng phải sửa tay, và không ai kiểm được chúng còn khớp nguồn hay không.
 *
 * Metadata giữ đủ mọi trường của catalog (`prefix`, `title`, `total`, `license`,
 * `styles`, `icons` kèm `keywords`/`isMulticolor`), nên dựng ngược lại được mà
 * không mất dữ liệu.
 *
 * Idempotent: chạy lại ra cùng nội dung.
 *
 *   node scripts/khoi-phuc-catalog.js
 */
const fs = require('fs');
const path = require('path');

const GOC = path.join(__dirname, '..');
const REG = path.join(GOC, 'projects/olkit/src/lib/icon/registries');
const RA = path.join(GOC, 'src/assets/iconify');
const BO = ['solar', 'mynaui', 'olkit', 'lucide'];

/**
 * Đọc object metadata từ file `.ts` bằng cách cắt lấy biểu thức rồi `eval`
 * trong ngữ cảnh hẹp. Không dùng regex bóc từng trường: mảng `icons` có tới
 * hàng nghìn mục và `keywords` chứa dấu phẩy, regex sẽ đứt giữa chuỗi.
 */
function docMetadata(tep) {
  const s = fs.readFileSync(tep, 'utf8');
  const m = s.match(/export const \w+_METADATA: IconMetadata = (\{[\s\S]*?\n\});/);
  if (!m) throw new Error(`không cắt được object trong ${tep}`);
  return Function(`"use strict"; return (${m[1]});`)();
}

let tong = 0;
const bao = [];
for (const bo of BO) {
  const tep = path.join(REG, `${bo}.metadata.ts`);
  if (!fs.existsSync(tep)) {
    bao.push({ bo, loi: 'không có metadata' });
    continue;
  }
  const md = docMetadata(tep);
  const catalog = {
    prefix: md.prefix,
    title: md.title,
    total: md.total,
    license: md.license,
    styles: md.styles,
    icons: md.icons,
  };
  const thuMuc = path.join(RA, bo);
  fs.mkdirSync(thuMuc, { recursive: true });
  fs.writeFileSync(path.join(thuMuc, 'catalog.json'), JSON.stringify(catalog, null, 2) + '\n');
  bao.push({ bo, icon: md.icons.length, total: md.total, khop: md.icons.length === md.total });
  tong += md.icons.length;
}

// ĐỐI CHỨNG: mỗi bộ phải có icon, và số icon phải khớp trường `total` của
// chính nó — lệch nghĩa là cắt object hỏng chứ không phải dữ liệu thiếu.
const hong = bao.filter((b) => b.loi || !b.icon || !b.khop);
console.table(bao);
if (hong.length || tong < 10000) {
  console.error('HỎNG — đối chứng thất bại:', hong.length ? hong : `tổng icon ${tong} < 10000`);
  process.exit(1);
}
console.log(`ĐẠT: dựng lại ${BO.length} catalog.json · ${tong} icon.`);
