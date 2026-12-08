#!/usr/bin/env node
/**
 * Gác **format prettier** cho toàn cây mã.
 *
 * Lý do có guard: quét ngày 2026-09-26 ra **28 file lệch format**, trong đó ba
 * file là component vừa thêm ở đợt bổ sung reui (`item`, `scrollspy`,
 * `nav-dropdown`). `package.json` KHÔNG có script `format` hay `lint` nào, và
 * không guard nào gác việc này — nên nợ tích lại im lặng qua nhiều phiên.
 *
 * ## Vì sao không chỉ gọi `prettier --check` trong package.json
 *
 * Gọi trần thì nó quét cả `dist/`, `node_modules/` và các file sinh tự động
 * (`*.metadata.ts` của icon — 4 file, hàng chục nghìn dòng, mỗi lần chạy mất
 * hàng chục giây). Guard này khoanh vùng đúng cây mã người viết.
 *
 * ## Bẫy đã mắc khi dựng
 *
 * 1. **Phép so "bỏ khoảng trắng" KHÔNG đủ để chứng minh prettier chỉ đổi
 *    format.** Prettier gộp nhiều dòng thành một và bỏ dấu phẩy treo, nên
 *    `tr -d ' \t\n'` vẫn thấy khác ở 7/27 file. Phải bỏ cả `,}` `,)` `,]`.
 *
 * 2. **Tiêm đối chứng trượt trông y hệt phép so hỏng.**
 *    `perl -0pi -e 's/computed/…/'` trên file không chứa `computed` không đổi
 *    gì mà vẫn trả về 0, nên nhánh `||` không chạy và kết quả đọc ra như
 *    "phép so không phát hiện được gì". Mẫu thử dưới đây vì thế **assert nội
 *    dung đã đổi** trước khi kết luận.
 */
const fs = require('fs');
const path = require('path');
const prettier = require('prettier');

const GOC = path.join(__dirname, '..');

/** Cây mã người viết. `dist/`, `node_modules/` và file sinh đều ngoài vùng. */
// Sau tách secondary entry (f8dbd35a) mã thư viện ở `projects/olkit/<entry>/`,
// và gói icon ở `projects/olkit-icons/` — bản cũ chỉ quét `projects/olkit/src`
// (nay chỉ còn public-api.ts và CSS) nên bỏ sót toàn bộ component.
const VUNG_QUET = ['projects/olkit', 'projects/olkit-icons', 'src/app', 'scripts'];

/**
 * File cấu hình ở gốc — quét riêng vì chúng không nằm trong thư mục nào.
 *
 * KHÔNG gồm `documents/` và `docme/`: 47 file tài liệu lệch format, sửa hết là
 * 47 diff nhiễu không liên quan việc đang làm. Chúng không ảnh hưởng build hay
 * mã chạy. Muốn dọn thì làm một lượt riêng rồi thêm vào đây.
 *
 * `package-lock.json` do npm sinh, không sửa tay.
 */
const FILE_GOC = [
  'package.json',
  'angular.json',
  'vercel.json',
  '.postcssrc.json',
  'tsconfig.json',
  'tsconfig.app.json',
  'tsconfig.spec.json',
  'projects/olkit/package.json',
  'projects/olkit/ng-package.json',
  'projects/olkit/tsconfig.lib.json',
  'projects/olkit/tsconfig.spec.json',
];

const DUOI = new Set(['.ts', '.html', '.css', '.js', '.json', '.md']);

/**
 * File SINH TỰ ĐỘNG — prettier đã chạy trong chính script sinh, quét lại chỉ
 * tốn thời gian. Khớp theo đường dẫn con để không phụ thuộc dấu phân cách.
 */
// `olkit-icons/<bộ>/`: entry sinh từ `collections/<bộ>.json` (scripts/sync-icon-entries.mjs);
// `src/lib/icon/collections/`: JSON nguồn + thư mục SVG cũ (13.000+ file).
const BO_QUA = [
  'lib/icon/collections/',
  'lib/icon/registries/',
  'olkit/icons/',
  '.metadata.ts',
  'olkit-icons/olkit/',
  'olkit-icons/solar/',
  'olkit-icons/mynaui/',
  'olkit-icons/lucide/',
];

function liet(dir, ra = []) {
  for (const t of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, t.name);
    if (t.isDirectory()) {
      if (t.name === 'node_modules' || t.name === 'dist') continue;
      liet(p, ra);
    } else if (DUOI.has(path.extname(t.name))) {
      ra.push(p);
    }
  }
  return ra;
}

function trongVungBoQua(p) {
  const rel = path.relative(GOC, p).split(path.sep).join('/');
  return BO_QUA.some((b) => rel.includes(b));
}

async function lechFormat(p, noiDung) {
  const cauHinh = await prettier.resolveConfig(p);
  return !(await prettier.check(noiDung, { ...cauHinh, filepath: p }));
}

/**
 * Mẫu thử nhúng — kiểm CƠ CHẾ, không kiểm giá trị đang gác.
 *
 * Neo vào một chuỗi tự dựng chứ không vào file thật: neo vào file thật thì lúc
 * ai đó sửa file đó là mẫu thử đỏ, guard exit 2, và lỗi thật bị che.
 */
async function mauThu() {
  const loi = [];

  const xau = 'const a   =    1\n';
  if (!(await lechFormat(path.join(GOC, 'x.ts'), xau))) {
    loi.push('mã lệch format mà báo ĐẠT');
  }

  const dep = 'const a = 1;\n';
  if (await lechFormat(path.join(GOC, 'x.ts'), dep)) {
    loi.push('mã đúng format mà báo LỆCH');
  }

  // Vùng bỏ qua phải thật sự loại được file sinh.
  if (
    !trongVungBoQua(
      path.join(GOC, 'projects/olkit-icons/src/lib/icon/registries/solar.metadata.ts'),
    )
  ) {
    loi.push('file sinh KHÔNG bị loại khỏi vùng quét');
  }
  if (trongVungBoQua(path.join(GOC, 'projects/olkit/item/src/item.component.ts'))) {
    loi.push('file mã thường BỊ loại oan khỏi vùng quét');
  }

  return loi;
}

(async () => {
  const loiMauThu = await mauThu();
  if (loiMauThu.length) {
    console.error('SCRIPT HỎNG — mẫu thử nhúng không đạt:');
    for (const l of loiMauThu) console.error('  ' + l);
    process.exit(2);
  }

  const files = [];
  for (const v of VUNG_QUET) {
    const d = path.join(GOC, v);
    if (fs.existsSync(d)) files.push(...liet(d));
  }
  for (const g of FILE_GOC) {
    const p = path.join(GOC, g);
    if (fs.existsSync(p)) files.push(p);
  }

  const soDuoc = [];
  const boQua = [];
  const lech = [];

  for (const p of files) {
    if (trongVungBoQua(p)) {
      boQua.push(p);
      continue;
    }
    soDuoc.push(p);
    if (await lechFormat(p, fs.readFileSync(p, 'utf8'))) {
      lech.push(path.relative(GOC, p));
    }
  }

  // In "so được / bỏ qua" cạnh nhau: con số dễ chịu thường do bỏ qua im lặng.
  console.log(`Quét ${soDuoc.length} file · bỏ qua ${boQua.length} file sinh · mẫu thử 4/4`);

  /** Ngưỡng nợ. **Chỉ được HẠ, không được nâng.** Xuất phát 28 (2026-09-26). */
  const NGUONG = 0;

  if (lech.length > NGUONG) {
    console.error(`\nKHÔNG ĐẠT: ${lech.length} file lệch format (ngưỡng ${NGUONG})\n`);
    for (const l of lech.slice(0, 40)) console.error('  ' + l);
    if (lech.length > 40) console.error(`  … còn ${lech.length - 40} file nữa`);
    console.error('\n  Sửa: npx prettier --write <file>');
    process.exit(1);
  }

  console.log('ĐẠT: mọi file đúng format prettier.');
})();
