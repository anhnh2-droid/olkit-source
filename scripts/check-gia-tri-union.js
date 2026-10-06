#!/usr/bin/env node
/**
 * Gác GIÁ TRỊ UNION khớp nhánh xử lý — hai chiều:
 *
 *   A. union khai mà KHÔNG nhánh nào xử lý  -> truyền vào rơi xuống `default`,
 *      render y hệt giá trị mặc định. Build xanh, docs quảng cáo một biến thể
 *      không tồn tại.
 *   B. nhánh xử lý một giá trị mà union KHÔNG khai -> truyền vào là build đỏ
 *      dù mã chạy đúng; người dùng không biết là dùng được.
 *
 * Chạy lần đầu (2026-09-16) bắt đúng một cặp đối xứng ở `TabsVariant`:
 *   `card`      chiều A — chỉ khai trong union. Đo DOM /tabs: `variant="card"`
 *               render class y hệt `default`. Docs có hẳn một khối demo.
 *   `underline` chiều B — template xử lý ở 3 chỗ
 *               (`variant() === 'border-bottom' || variant() === 'underline'`)
 *               mà union thiếu.
 *
 * SAI DƯƠNG phải loại — bốn loại, đều gặp thật khi dò:
 *
 *  1. Giá trị MẶC ĐỊNH rơi vào `default:` là hợp lệ, không cần nhánh riêng.
 *  2. Giá trị TRUYỀN THẲNG ra thuộc tính HTML (`[type]="type()"`,
 *     `[attr.role]="role()"`, `placement: this.placement()`) — không nhánh nào
 *     xử lý vì không cần.
 *  3. Cú pháp Angular `@case ('x')`, khoá object `sm: 'h-5'`, class có dấu
 *     gạch chéo `[class.aspect-3/4]`.
 *  4. Component CON đọc union của component CHA (breadcrumb-item đọc
 *     `parentBreadcrumb.separator()`), nên phải gom cả thư mục.
 */
const fs = require('fs');
const path = require('path');

const GOC = 'projects/olkit/src/lib';
const RE_UNION = /export type (\w+)\s*=\s*((?:\s*\|?\s*'[^']+')+)\s*;/g;

/**
 * Union CỐ Ý có giá trị không nhánh riêng, kèm lý do. Thêm vào đây phải kiểm
 * thật — đa số ca là sai dương loại (2), sửa script chứ đừng khai bừa.
 */
const BO_QUA = {
  // Truyền thẳng ra thuộc tính HTML, không cần nhánh.
  OlButtonType: 'truyền thẳng [type] của <button>',
  OlModalRole: 'truyền thẳng [attr.role]',
  OlCheckboxRadioGroupRole: 'truyền thẳng [attr.role]',
  DropdownPlacement: 'truyền vào dịch vụ định vị, không phân nhánh',
  PopoverPlacement: 'truyền vào dịch vụ định vị, không phân nhánh',
  OlTooltipPosition: 'truyền vào directive định vị, không phân nhánh',
  AppDevice: 'chuẩn hoá bằng normalizeStore(), không switch từng tên',
  OlBottomNavPosition: 'ghép thẳng vào chuỗi class',
  OlModalBackdrop: 'so sánh trong handler đóng, không phân nhánh class',
  ScrollAreaScrollbar: "'auto' cố ý trả chuỗi rỗng — để trình duyệt tự lo",
  DrawerPlacement: "'bottom' rơi vào default của hiddenTransform",
  StepState: 'trạng thái suy từ chỉ số bước, không nhận từ ngoài',
  OlDateRangePickerVariant: "'joined' dựng bằng @if trong template con",
  AppNavItemVariant:
    "truyền vào ngữ cảnh template (itemContext(item, 'bar' | 'sheet')) cho nơi dùng tự phân nhánh — component chọn ruột mặc định theo nơi vẽ, không switch",
  OlGalleryRatio: "'auto' cố ý KHÔNG đặt class aspect-* nào — khối co theo ảnh, khác ba ratio kia",
  FileRejectReason:
    'dữ liệu thư viện PHÁT RA trong (rejected) cho nơi gọi đọc — validateFiles() gán, không nhận vào để phân nhánh',
  NavbarDensity:
    'ghi thẳng ra [data-density] của <nav> cho CSS group-data-[density=…] đọc — duyệt qua mảng DENSITIES, không phân nhánh',
};

function duyet(thuMuc, ra = []) {
  for (const e of fs.readdirSync(thuMuc, { withFileTypes: true })) {
    const p = path.join(thuMuc, e.name);
    if (e.isDirectory()) duyet(p, ra);
    else if (p.endsWith('.ts') && !p.includes('.spec.')) ra.push(p);
  }
  return ra;
}

/**
 * Bóc chú thích TRƯỚC khi quét. Chính chú thích giải thích vì sao một giá trị
 * đã bị gỡ ("`variant="card"` render y hệt default") lại khớp mẫu tìm kiếm và
 * CHE MẤT lỗi — đã mắc thật khi kiểm độ nhạy của guard này.
 */
const bocChuThich = (s) =>
  s
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '');

/** Gom mọi `.ts`/`.html` trong một thư mục — sai dương (4). */
function gomThuMuc(dir) {
  let ca = '';
  (function g(d) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) g(p);
      else if (/\.(ts|html)$/.test(p) && !p.includes('.spec.'))
        ca += bocChuThich(fs.readFileSync(p, 'utf8')) + '\n';
    }
  })(dir);
  return ca;
}

/** Thoát ký tự đặc biệt để nhét một giá trị union vào regex. */
const thoat = (v) => v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Mọi cách một giá trị union được dùng trong mã Angular — sai dương (3). */
function coDung(ca, v) {
  const esc = thoat(v);
  return new RegExp(
    [
      `===\\s*'${esc}'`,
      `!==\\s*'${esc}'`,
      `case\\s*'${esc}'`,
      `@case\\s*\\(\\s*'${esc}'\\s*\\)`,
      `'${esc}'\\s*:`,
      `\\[\\s*'${esc}'`,
      `"${esc}"`,
      `\\b${esc.replace(/-/g, '')}\\b\\s*:`,
      `includes\\('${esc}'\\)`,
      `class\\.[a-z-]*${esc}`,
    ].join('|'),
    'g',
  ).test(ca);
}

// ── Mẫu thử nhúng: kiểm CƠ CHẾ, không kiểm giá trị đang gác ───────────────
const hong = [];
if (!coDung("@case ('with-badge') {", 'with-badge')) hong.push('không nhận @case');
if (!coDung("case 'lg':", 'lg')) hong.push('không nhận case TS');
if (!coDung("sm: 'h-5',", 'sm')) hong.push('không nhận khoá object');
if (!coDung("=== 'joined'", 'joined')) hong.push('không nhận so sánh ===');
if (coDung('const x = 1;', 'khongtontai')) hong.push('sai dương: khớp cả chuỗi không có');
{
  // Chú thích PHẢI bị bóc trước khi quét. Chính chú thích giải thích vì sao
  // một giá trị đã gỡ (dẫn lại nguyên văn `variant="card"`) khớp mẫu tìm kiếm
  // và CHE MẤT lỗi chiều A — đã mắc thật khi kiểm độ nhạy guard này.
  if (/card/.test(bocChuThich('// dẫn lại variant="card" trong chú thích\nconst a = 1;'))) {
    hong.push('không bóc được chú thích dòng');
  }
  if (/an/.test(bocChuThich('/* an */'))) hong.push('không bóc được chú thích khối');
  if (!/giu/.test(bocChuThich('const giu = 1;'))) hong.push('bóc nhầm cả mã thật');
}
{
  // Chú thích PHẢI bị bóc trước khi quét — chính chú thích giải thích một giá
  // trị đã gỡ lại khớp mẫu và che mất lỗi (đã mắc thật).
  const co = bocChuThich('// `variant="card"` render y hệt default\nconst a = 1;');
  if (/card/.test(co)) hong.push('không bóc được chú thích dòng');
  if (/x/.test(bocChuThich('/* x */'))) hong.push('không bóc được chú thích khối');
}
{
  const u = [...`export type XSize = 'sm' | 'base';`.matchAll(new RegExp(RE_UNION.source, 'g'))];
  if (u.length !== 1 || [...u[0][2].matchAll(/'([^']+)'/g)].length !== 2) {
    hong.push('không cắt được union một dòng');
  }
}
{
  const u = [...`export type Y =\n  | 'a'\n  | 'b';`.matchAll(new RegExp(RE_UNION.source, 'g'))];
  if (u.length !== 1 || [...u[0][2].matchAll(/'([^']+)'/g)].length !== 2) {
    hong.push('không cắt được union nhiều dòng');
  }
}
if (hong.length) {
  console.error('SCRIPT HỎNG — mẫu thử nhúng không đạt:');
  for (const h of hong) console.error('  ' + h);
  process.exit(2);
}

// ── Quét thật ─────────────────────────────────────────────────────────────
const loiA = [];
const loiB = [];
let soUnion = 0;

for (const f of duyet(GOC)) {
  if (/icon[/\\](registries|collections)[/\\]/.test(f)) continue;
  const ts = fs.readFileSync(f, 'utf8');
  const ca = gomThuMuc(path.dirname(f));
  const ten = f.replace(GOC + path.sep, '');

  for (const m of ts.matchAll(new RegExp(RE_UNION.source, 'g'))) {
    const tenUnion = m[1];
    const gt = [...m[2].matchAll(/'([^']+)'/g)].map((x) => x[1]);
    if (gt.length < 2) continue;
    soUnion++;
    if (BO_QUA[tenUnion]) continue;

    // Sai dương (1): giá trị mặc định rơi vào `default:`.
    const md = ca.match(new RegExp(`input<${tenUnion}[^>]*>\\('([^']+)'\\)`));
    const macDinh = md ? md[1] : null;

    // Union HAI giá trị dùng ba ngôi: `x === 'a' ? A : B` — giá trị còn lại
    // nằm ở vế else, không có `=== 'b'` nào. Cách viết hợp lệ, không phải
    // giá trị chết (ol-skeleton dùng đúng lối này cho aspectRatio).
    const baNgoiHaiGiaTri =
      gt.length === 2 && gt.some((v) => new RegExp(`===\\s*'${thoat(v)}'[^;]*\\?`).test(ca));

    // Chiều A: union khai mà không nhánh nào xử lý.
    for (const v of gt) {
      if (v === macDinh || coDung(ca, v) || baNgoiHaiGiaTri) continue;
      loiA.push(`${ten}  ${tenUnion}  '${v}' — khai trong union, không nhánh nào xử lý`);
    }

    // Chiều B: nhánh so sánh `<biến>() === 'x'` với `x` không có trong union.
    const bien = [...ca.matchAll(new RegExp(`(\\w+)\\(\\)\\s*===\\s*'([^']+)'`, 'g'))];
    for (const b of bien) {
      const [, tenBien, giaTri] = b;
      // chỉ xét biến khai đúng kiểu union này
      if (!new RegExp(`${tenBien}\\s*=\\s*(?:input|model)[^;]*<${tenUnion}\\b`).test(ca)) continue;
      if (gt.includes(giaTri)) continue;
      loiB.push(`${ten}  ${tenUnion}  '${giaTri}' — có nhánh xử lý, union không khai`);
    }
  }
}

console.log(`Đối chiếu ${soUnion} union chuỗi trong thư viện`);
const tong = loiA.length + loiB.length;
if (tong) {
  console.error(`\nKHÔNG ĐẠT: ${tong} giá trị lệch giữa union và nhánh xử lý\n`);
  if (loiA.length) {
    console.error(`  A. union thừa (${loiA.length}) — người dùng truyền vào không có tác dụng:`);
    for (const l of [...new Set(loiA)]) console.error('     ' + l);
  }
  if (loiB.length) {
    console.error(`  B. union thiếu (${loiB.length}) — mã chạy được mà kiểu chặn:`);
    for (const l of [...new Set(loiB)]) console.error('     ' + l);
  }
  console.error('\n  Chiều A: bỏ giá trị khỏi union, hoặc viết nhánh xử lý thật.');
  console.error('  Chiều B: khai thêm giá trị vào union.');
  console.error('  Ca truyền thẳng ra thuộc tính HTML thì khai vào BO_QUA kèm lý do.');
  process.exit(1);
}
console.log('ĐẠT: mọi giá trị union đều có nhánh xử lý, và ngược lại.');
