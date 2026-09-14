#!/usr/bin/env node
/**
 * Đổi tên class thư viện sang quy ước `Ol*`, bỏ đuôi `Component`.
 *
 *   <Tên>Component    -> Ol<Tên>          ButtonComponent    -> OlButton
 *   Ol<Tên>Component  -> Ol<Tên>          OlAlertComponent   -> OlAlert
 *   <Tên>Service      -> Ol<Tên>Service   PositioningService -> OlPositioningService
 *   <Tên>Directive    -> Ol<Tên>Directive DatepickerDirective-> OlDatepickerDirective
 *   OverlayBase       -> OlOverlayBase
 *
 * Đuôi `Service`/`Directive` GIỮ (quy ước Angular phân biệt loại); chỉ đuôi
 * `Component` bỏ, vì tiền tố `Ol` + tên đã hàm ý.
 *
 * Idempotent: chạy lại trên cây đã đổi thì bảng đổi rỗng, không ghi gì.
 * Cờ `--thu` chạy khô, chỉ in bảng đổi.
 */
const fs = require('fs');
const path = require('path');

const GOC = path.resolve(__dirname, '..');
const LIB = path.join(GOC, 'projects/olkit/src/lib');
const CAY_QUET = ['projects/olkit/src', 'src', 'scripts', 'documents'];
const DUOI = new Set(['.ts', '.html', '.md']);
const chayKho = process.argv.includes('--thu');

function duyet(thuMuc, ra = []) {
  for (const ten of fs.readdirSync(thuMuc)) {
    if (ten === 'node_modules' || ten === 'dist' || ten.startsWith('.')) continue;
    const p = path.join(thuMuc, ten);
    const st = fs.statSync(p);
    if (st.isDirectory()) duyet(p, ra);
    else if (DUOI.has(path.extname(ten))) ra.push(p);
  }
  return ra;
}

/** Tên mới theo 5 luật. Trả null nếu đã đúng dạng. */
function tenMoi(cu) {
  if (DAT_TAY[cu]) return DAT_TAY[cu];
  if (cu.endsWith('Component')) {
    const than = cu.slice(0, -'Component'.length);
    return than.startsWith('Ol') ? than : 'Ol' + than;
  }
  if (cu.startsWith('Ol')) return null; // OlIconService, OlTooltipDirective…
  if (cu.endsWith('Service') || cu.endsWith('Directive') || cu === 'OverlayBase') return 'Ol' + cu;
  return null;
}

/**
 * Tên đích đâm vào tên đã tồn tại thì phải đặt tay.
 * `TreeNodeComponent` -> `OlTreeNode` đâm vào interface `OlTreeNode` (dữ liệu
 * của cây). Component lấy hậu tố `Item` như cặp OlAccordion/OlAccordionItem.
 */
const DAT_TAY = { TreeNodeComponent: 'OlTreeNodeItem' };

// 1. Gom tên class export, VÀ mọi tên export khác để kiểm va chạm.
// Chỉ so với `export class` là sót: interface/type/enum cũng chiếm tên trong
// cùng một không gian tên — đã mắc đúng ở TreeNodeComponent.
const tenCu = new Set();
const moiTenExport = new Set();
for (const f of duyet(LIB)) {
  if (path.extname(f) !== '.ts') continue;
  const s = fs.readFileSync(f, 'utf8');
  for (const m of s.matchAll(/export\s+(?:abstract\s+)?class\s+(\w+)/g)) tenCu.add(m[1]);
  for (const m of s.matchAll(/export\s+(?:abstract\s+class|class|interface|type|enum)\s+(\w+)/g)) {
    moiTenExport.add(m[1]);
  }
}

// 2. Bảng đổi + kiểm va chạm TRƯỚC khi ghi
const bang = [];
for (const cu of tenCu) {
  const moi = tenMoi(cu);
  if (moi && moi !== cu) bang.push([cu, moi]);
}
const dich = bang.map(([, m]) => m);
const trung = dich.filter((m, i) => dich.indexOf(m) !== i);
if (trung.length) {
  console.error('DỪNG — tên đích trùng nhau, không ghi gì:', [...new Set(trung)]);
  process.exit(2);
}
// tên đích đã tồn tại sẵn trong cây cũng là va chạm — kiểm với MỌI dạng
// export, không chỉ class
const dungDo = dich.filter((m) => moiTenExport.has(m) && !bang.some(([c]) => c === m));
if (dungDo.length) {
  console.error('DỪNG — tên đích đã tồn tại:', dungDo);
  process.exit(2);
}

// Tên dài thay trước: ButtonGroupComponent phải đi trước ButtonComponent
bang.sort((a, b) => b[0].length - a[0].length);

console.log(`class đọc được: ${tenCu.size} · cần đổi: ${bang.length}`);
if (chayKho) {
  for (const [c, m] of bang) console.log(`   ${c}  ->  ${m}`);
  process.exit(0);
}
if (!bang.length) {
  console.log('Không có gì để đổi (đã idempotent).');
  process.exit(0);
}

// 3. Đếm trước, thay, đếm sau
const tapTin = CAY_QUET.flatMap((c) => {
  const p = path.join(GOC, c);
  return fs.existsSync(p) ? duyet(p) : [];
});
const demTruoc = Object.fromEntries(bang.map(([c]) => [c, 0]));
const noiDung = new Map();
for (const f of tapTin) {
  const s = fs.readFileSync(f, 'utf8');
  noiDung.set(f, s);
  for (const [c] of bang) {
    const n = (s.match(new RegExp(`\\b${c}\\b`, 'g')) || []).length;
    demTruoc[c] += n;
  }
}
const tongTruoc = Object.values(demTruoc).reduce((a, b) => a + b, 0);

let soFile = 0;
for (const [f, s0] of noiDung) {
  let s = s0;
  for (const [c, m] of bang) s = s.replace(new RegExp(`\\b${c}\\b`, 'g'), m);
  if (s !== s0) {
    fs.writeFileSync(f, s);
    soFile++;
  }
}

// 4. ĐỐI CHỨNG hai chiều — chỉ kiểm một chiều thì thay hụt vẫn báo "sạch"
let conCu = 0;
let coMoi = 0;
for (const f of tapTin) {
  const s = fs.readFileSync(f, 'utf8');
  for (const [c, m] of bang) {
    conCu += (s.match(new RegExp(`\\b${c}\\b`, 'g')) || []).length;
    coMoi += (s.match(new RegExp(`\\b${m}\\b`, 'g')) || []).length;
  }
}
console.log(
  `file sửa: ${soFile} · lượt trước: ${tongTruoc} · tên cũ còn: ${conCu} · tên mới: ${coMoi}`,
);
if (conCu !== 0) {
  console.error('HỎNG — vẫn còn tên cũ');
  process.exit(1);
}
if (coMoi < tongTruoc) {
  console.error(`HỎNG — đối chứng dương thất bại: tên mới ${coMoi} < lượt cũ ${tongTruoc}`);
  process.exit(1);
}
console.log('ĐẠT');
