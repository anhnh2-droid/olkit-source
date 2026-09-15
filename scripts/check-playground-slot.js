#!/usr/bin/env node
/**
 * Gác MÃ MẪU PLAYGROUND không sinh ra thẻ rỗng.
 *
 * `app-doc-playground` dựng khối mã người đọc copy về. Component nào nhận nội
 * dung qua `<ng-content>` mà trang không truyền `slotContent` thì mã mẫu ra
 * `<ol-tabs … />` — một thẻ tự đóng KHÔNG có gì bên trong. Người đọc dán vào dự
 * án là được một khung trống, không hiểu vì sao.
 *
 * Chạy lần đầu (2026-09-16) tìm 18 trang: avatar · bottom-nav · breadcrumb ·
 * checkbox-radio · device-mockup · drawer · dropdown · icon-shape · jumbotron ·
 * list-group · modal · popover · sidebar · speed-dial · stepper · table · tabs ·
 * timeline.
 *
 * SAI DƯƠNG phải loại — hai loại, đều gặp thật:
 *
 *  1. Component TỰ ĐÓNG (`ol-spinner`, `ol-progress`, `ol-toggle`…) không có
 *     `<ng-content>` trần nào — thẻ rỗng mới là đúng. Guard chỉ xét component
 *     CÓ `<ng-content>` KHÔNG kèm `select=`.
 *  2. `<ng-content>` chỉ là DỰ PHÒNG khi component đã có input riêng cho nội
 *     dung đó: `ol-icon-shape` nhận icon qua `input('icon')`, slot chỉ dùng khi
 *     muốn thay icon bằng thứ khác. Khai vào `KHONG_CAN` kèm lý do.
 */
const fs = require('fs');
const path = require('path');

const LIB = 'projects/olkit/src/lib';
const DOCS = 'src/app/modules/docs';

/**
 * Component có `<ng-content>` trần nhưng KHÔNG cần `slotContent` trong mã mẫu.
 * Thêm vào đây phải nêu rõ nội dung chính đi qua đường nào.
 */
const KHONG_CAN = {
  'ol-icon-shape': 'icon đi qua input `icon`; ng-content chỉ là dự phòng',
};

/** Tìm mọi `<app-doc-playground …>` và nhóm thuộc tính của nó. */
const RE_PG = /<app-doc-playground([\s\S]*?)>/g;

/** selector -> số `<ng-content>` KHÔNG có `select=` (chỗ nhận nội dung chính). */
function traLib() {
  const bang = new Map();
  (function duyet(d) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) {
        duyet(p);
        continue;
      }
      if (!p.endsWith('.ts') || p.includes('.spec.')) continue;
      const ts = fs.readFileSync(p, 'utf8');
      const m = ts.match(/selector:\s*'(ol-[a-z-]+)'/);
      if (!m) continue;
      const tpl = ts.match(/templateUrl:\s*'([^']+)'/);
      const html = tpl ? path.join(path.dirname(p), tpl[1]) : null;
      const ca = ts + (html && fs.existsSync(html) ? fs.readFileSync(html, 'utf8') : '');
      bang.set(m[1], [...ca.matchAll(/<ng-content(?![^>]*\bselect=)[^>]*\/?>/g)].length);
    }
  })(LIB);
  return bang;
}

const lib = traLib();

// ── Mẫu thử nhúng: kiểm CƠ CHẾ, không kiểm giá trị đang gác ───────────────
const hong = [];
{
  const g = [...'<app-doc-playground\n  tag="ol-x"\n>'.matchAll(new RegExp(RE_PG.source, 'g'))];
  if (g.length !== 1 || !/tag="ol-x"/.test(g[0][1])) hong.push('regex playground hỏng');
}
{
  // `<ng-content select="[x]">` KHÔNG tính — đó là slot phụ, không phải nội dung chính.
  const tran = [
    ...'<ng-content /><ng-content select="[actions]" />'.matchAll(
      /<ng-content(?![^>]*\bselect=)[^>]*\/?>/g,
    ),
  ].length;
  if (tran !== 1) hong.push('đếm nhầm ng-content có select: ' + tran);
}
if (lib.size < 80) hong.push('đọc được quá ít selector: ' + lib.size);
if (!lib.get('ol-table')) hong.push('ol-table phải có ng-content trần');
if (lib.get('ol-spinner')) hong.push('ol-spinner không được tính là cần nội dung con');
if (hong.length) {
  console.error('SCRIPT HỎNG — mẫu thử nhúng không đạt:');
  for (const h of hong) console.error('  ' + h);
  process.exit(2);
}

// ── Quét thật ─────────────────────────────────────────────────────────────
const loi = [];
let soPg = 0;
for (const t of fs.readdirSync(DOCS)) {
  const f = path.join(DOCS, t, `${t}.component.html`);
  if (!fs.existsSync(f)) continue;
  const s = fs.readFileSync(f, 'utf8');
  for (const m of s.matchAll(new RegExp(RE_PG.source, 'g'))) {
    const attr = m[1];
    const tag = (attr.match(/tag="([^"]+)"/) || [])[1];
    if (!tag) continue;
    soPg++;
    if (!lib.get(tag) || KHONG_CAN[tag]) continue;
    if (/slotContent/.test(attr)) continue;
    loi.push(`${t}  tag="${tag}" — component nhận nội dung qua ng-content mà không có slotContent`);
  }
}

console.log(`Đối chiếu ${soPg} playground trên ${lib.size} selector thư viện`);
if (loi.length) {
  console.error(`\nKHÔNG ĐẠT: ${loi.length} playground sinh mã mẫu THẺ RỖNG\n`);
  for (const l of loi) console.error('  ' + l);
  console.error('\n  Thêm `slotContent="…"` cho playground — chữ hoặc mã con thật.');
  console.error('  Component nhận nội dung qua input riêng thì khai vào KHONG_CAN kèm lý do.');
  process.exit(1);
}
console.log('ĐẠT: mọi playground đều sinh mã mẫu có nội dung.');
