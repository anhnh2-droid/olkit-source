#!/usr/bin/env node
/**
 * Guard 35 — chú thích HTML không được nằm GIỮA danh sách thuộc tính.
 *
 * Lỗi bị chặn:
 *
 * ```html
 * <div
 *   class="a"
 *   <!-- chú thích SAI: thẻ mở chưa đóng -->
 *   [class.b]="c()"
 * >
 * ```
 *
 * Angular không parse được, build đỏ ở một vị trí chẳng liên quan. Đây là lỗi
 * tôi lặp **ba lần trong một phiên** (select · select lần hai · avatar-group)
 * dù đã có ghi chú — `tsc --noEmit` KHÔNG bắt được vì nó không dựng template;
 * chỉ `ng build` mới lộ, mà lúc đó thông điệp đã trỏ sai chỗ.
 *
 * Chú thích phải đặt TRƯỚC thẻ mở:
 *
 * ```html
 * <!-- đúng -->
 * <div class="a" [class.b]="c()">
 * ```
 */
const fs = require('fs');
const path = require('path');

const GOC = path.join(__dirname, '..');
const QUET = ['projects/olkit/src', 'src/app'];

/**
 * Tìm chú thích nằm trong thẻ mở chưa đóng.
 *
 * Bẫy: `>` trong chuỗi nháy KHÔNG đóng thẻ — `[x]="a > b"` hay
 * `[disabled]="i > 0"` rất phổ biến trong template Angular. Phải bỏ qua phần
 * nằm giữa cặp nháy trước khi tìm `>`.
 */
function timLoi(ma) {
  const loi = [];
  let i = 0;
  while ((i = ma.indexOf('<!--', i)) !== -1) {
    const truoc = ma.slice(0, i);
    const moCuoi = truoc.lastIndexOf('<');
    if (moCuoi === -1) {
      i += 4;
      continue;
    }
    const doan = truoc.slice(moCuoi);

    // Không phải thẻ mở (là `</`, `<!`, hoặc `<` đứng lẻ trong chữ)
    if (!/^<[a-zA-Z]/.test(doan)) {
      i += 4;
      continue;
    }

    // Gỡ chuỗi nháy rồi mới tìm `>`
    const khongNhay = doan.replace(/"[^"]*"/g, '""').replace(/'[^']*'/g, "''");
    if (!khongNhay.includes('>')) {
      loi.push({ viTri: i, dong: truoc.split('\n').length, the: doan.slice(0, 30).split('\n')[0] });
    }
    i += 4;
  }
  return loi;
}

// ── Mẫu thử nhúng: neo vào CƠ CHẾ, không neo vào giá trị đang gác ──────
const MAU_XAU = `<div
  class="a"
  <!-- sai -->
  [class.b]="c()"
>`;
const MAU_TOT = `<!-- đúng -->
<div class="a" [class.b]="c()">
  <!-- chú thích trong THÂN thẻ là hợp lệ -->
  <span>x</span>
</div>`;
// Bẫy đã biết: `>` trong chuỗi nháy không đóng thẻ
const MAU_NHAY = `<div [disabled]="i > 0">
  <!-- chú thích này HỢP LỆ, thẻ đã đóng -->
</div>`;

if (timLoi(MAU_XAU).length !== 1) {
  console.error('✖ MẪU THỬ HỎNG: không bắt được chú thích trong thẻ mở đã biết là sai.');
  process.exit(2);
}
if (timLoi(MAU_TOT).length !== 0) {
  console.error('✖ MẪU THỬ HỎNG: báo sai dương trên mã ĐÚNG.');
  process.exit(2);
}
if (timLoi(MAU_NHAY).length !== 0) {
  console.error('✖ MẪU THỬ HỎNG: `>` trong chuỗi nháy bị tính là chưa đóng thẻ.');
  process.exit(2);
}

// ── Quét ───────────────────────────────────────────────────────────────
function liet(thuMuc, ra = []) {
  const d = path.join(GOC, thuMuc);
  if (!fs.existsSync(d)) return ra;
  for (const ten of fs.readdirSync(d)) {
    const p = path.join(d, ten);
    const st = fs.statSync(p);
    if (st.isDirectory()) liet(path.relative(GOC, p), ra);
    else if (ten.endsWith('.html')) ra.push(path.relative(GOC, p));
  }
  return ra;
}

const files = QUET.flatMap((t) => liet(t));
const loi = [];
for (const f of files) {
  for (const l of timLoi(fs.readFileSync(path.join(GOC, f), 'utf8'))) {
    loi.push(`${f}:${l.dong} — chú thích nằm trong thẻ mở \`${l.the}…\``);
  }
}

// Đối chứng dương: phải thật sự đọc được file, không phải quét rỗng.
if (files.length < 50) {
  console.error(`✖ Chỉ thấy ${files.length} file .html — phép quét không đầy đủ.`);
  process.exit(2);
}

if (loi.length) {
  console.error(`✖ ${loi.length} chú thích nằm giữa danh sách thuộc tính:\n`);
  for (const d of loi) console.error(`  · ${d}`);
  console.error('\nĐặt chú thích TRƯỚC thẻ mở, không phải giữa các thuộc tính.');
  process.exit(1);
}

console.log(`✔ ĐẠT: ${files.length} file .html, không chú thích nào nằm trong thẻ mở.`);
