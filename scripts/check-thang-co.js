#!/usr/bin/env node
/**
 * Gác THANG CỠ nhất quán: mọi union `*Size` phải dùng `base` làm cỡ chuẩn,
 * `md` chỉ được tồn tại như BÍ DANH tương thích ngược ở CUỐI danh sách.
 *
 * Trước 2026-09-15 thư viện có HAI quy ước song song — 14 union dùng `base`
 * (đúng Figma: `ol-button`, `ol-input`, `ol-checkbox`… đều khai trục Size là
 * `sm|base|lg|xl`), 7 union dùng `md`. Bảy cái đó thuộc component mà Figma
 * KHÔNG định nghĩa trục Size nào (modal, tabs, progress, drawer, spinner,
 * datepicker, icon) nên không sai theo Figma, chỉ bất nhất nội bộ — và lẫn
 * nhau thì người dùng phải nhớ component nào dùng tên nào.
 *
 * Đã đổi hẳn sang `base` (breaking change có chủ đích): build đỏ ở mọi chỗ
 * dùng cũ nên không sót im lặng.
 *
 * SAI DƯƠNG phải loại, cả hai gặp thật:
 *
 *  1. Thang KHÔNG PHẢI size cũng dùng `md`: `padding`, `shadow`, `rounded` của
 *     `ol-card`/`ol-alert`/`ol-skeleton`. Guard chỉ đọc union tên `*Size`.
 *  2. `BadgeSize` không có `base` (Figma chỉ `sm|lg`), `ButtonGroupSize` dùng
 *     `l` (Figma đặt tên vậy), `AvatarSize` có `2xs`. Thiếu `base` không phải
 *     lỗi — chỉ CẤM `md` đứng trước `base`, hoặc `md` mà không có `base`.
 */
const fs = require('fs');
const path = require('path');

const GOC = 'projects/olkit';
const RE = /export type (\w*Size)\s*=\s*([^;]+);/g;

/**
 * Union CỐ Ý không có `base`, kèm lý do. Thêm vào đây phải đọc Figma trước.
 */
const KHONG_CO_BASE = {
  BadgeSize: 'Figma ol-badge trục Size = sm | lg | xs (xs vẽ thêm 2026-09-15)',
  // Không phải thang cỡ người dùng chọn: cỡ nút ol-data-table TỰ chọn rồi đưa
  // vào context template thao tác hàng loạt / thẻ — `sm` khi có chuột, `l` khi
  // khối hẹp hoặc cảm ứng (vùng chạm ≥ 44px). Tập con của ButtonSize.
  DataTableBulkButtonSize: "Extract<ButtonSize, 'sm' | 'l'> — cỡ bảng tự chọn theo chuột/cảm ứng",
};

function duyet(thuMuc, ra = []) {
  for (const e of fs.readdirSync(thuMuc, { withFileTypes: true })) {
    const p = path.join(thuMuc, e.name);
    if (e.isDirectory()) duyet(p, ra);
    else if (p.endsWith('.ts') && !p.includes('.spec.')) ra.push(p);
  }
  return ra;
}

function docUnion(src) {
  const ra = [];
  for (const m of src.matchAll(new RegExp(RE.source, 'g'))) {
    ra.push({ ten: m[1], than: m[2], gt: [...m[2].matchAll(/'([^']+)'/g)].map((x) => x[1]) });
  }
  return ra;
}

// ── Mẫu thử nhúng: kiểm CƠ CHẾ, không kiểm giá trị đang gác ───────────────
const hong = [];
{
  const u = docUnion(`export type XSize = 'sm' | 'base' | 'lg';\nexport type Y = 'a';`);
  if (u.length !== 1) hong.push('bắt nhầm union không tên *Size: ' + u.length);
  if (u[0]?.gt.join() !== 'sm,base,lg') hong.push('không cắt được giá trị union');
}
{
  // Union nhiều dòng (prettier xuống dòng khi dài) phải đọc được.
  const u = docUnion(`export type ZSize =\n  | 'sm'\n  | 'base'\n  | 'lg';`);
  if (u[0]?.gt.join() !== 'sm,base,lg') hong.push('bỏ sót union viết nhiều dòng');
}
{
  const u = giaiBiDanh(docUnion(`export type ASize = 'sm' | 'base';\nexport type BSize = ASize;`));
  if (u.find((x) => x.ten === 'BSize')?.gt.join() !== 'sm,base')
    hong.push('không tra bí danh kiểu');
}
/**
 * Bí danh kiểu (`export type CascadeSelectSize = FieldSize;`) không có chuỗi
 * nào để đọc — bản trước báo nó "không có base" (đo 2026-12-07). Tra theo tên
 * union gốc; bí danh tới kiểu không phải `*Size` của thư viện thì bỏ qua.
 */
function giaiBiDanh(ds) {
  const theoTen = new Map(ds.map((u) => [u.ten, u]));
  return ds
    .map((u) => {
      const goc =
        !u.gt.length && /^\s*(\w+Size)\s*$/.test(u.than) ? theoTen.get(u.than.trim()) : null;
      return goc ? { ...u, gt: goc.gt } : u;
    })
    .filter((u) => u.gt.length);
}
const tatCa = giaiBiDanh(duyet(GOC).flatMap((f) => docUnion(fs.readFileSync(f, 'utf8'))));
if (tatCa.length < 20) hong.push('đọc được quá ít union: ' + tatCa.length);
if (hong.length) {
  console.error('SCRIPT HỎNG — mẫu thử nhúng không đạt:');
  for (const h of hong) console.error('  ' + h);
  process.exit(2);
}

// ── Quét thật ─────────────────────────────────────────────────────────────
const loi = [];
for (const { ten, gt } of tatCa) {
  const iBase = gt.indexOf('base');
  const iMd = gt.indexOf('md');

  if (iBase < 0) {
    if (!KHONG_CO_BASE[ten]) {
      loi.push(`${ten}: không có 'base' — ${gt.join(' | ')}`);
    } else if (iMd >= 0) {
      loi.push(`${ten}: không có 'base' mà lại có 'md' — ${gt.join(' | ')}`);
    }
    continue;
  }
  if (iMd < 0) continue;
  // `md` chỉ được là bí danh, phải đứng SAU `base`.
  if (iMd < iBase) {
    loi.push(`${ten}: 'md' đứng trước 'base' — bí danh phải ở cuối: ${gt.join(' | ')}`);
  }
}

console.log(`Đối chiếu ${tatCa.length} union *Size trong thư viện`);
if (loi.length) {
  console.error(`\nKHÔNG ĐẠT: ${loi.length} union sai quy ước thang cỡ\n`);
  for (const l of loi) console.error('  ' + l);
  console.error("\n  Cỡ chuẩn là 'base'. `md` chỉ được là bí danh tương thích, đứng cuối.");
  console.error('  Union cố ý không có `base` thì khai vào KHONG_CO_BASE kèm lý do Figma.');
  process.exit(1);
}
console.log("ĐẠT: mọi union *Size dùng 'base' làm cỡ chuẩn.");
