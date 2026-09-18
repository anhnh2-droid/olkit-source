#!/usr/bin/env node
/**
 * Gác API SIGNAL KHÔNG `readonly`: `input()` / `model()` / `output()` trả về
 * đối tượng CỐ ĐỊNH — gán lại nó là lỗi logic im lặng, không phải cách đổi giá
 * trị. Thiếu `readonly` thì trình biên dịch không chặn.
 *
 *   size = input<'sm' | 'md'>('md');     // sai — this.size = 'lg' vẫn build xanh
 *   readonly size = input<'sm'|'md'>('md');  // đúng — gán lại là lỗi TS
 *
 * Đo 2026-09-17: 43 khai báo trên 7 file (skeleton · speed-dial ×2 · spinner ·
 * toast · tooltip ×2). Đều là các thư mục "đời đầu" — nhóm còn lại của lib đã
 * `readonly` sẵn, nên đây là nợ tồn chứ không phải quy ước khác.
 *
 * Chỉ soi khai báo THÀNH VIÊN LỚP — thụt đúng 2 dấu cách. Biến cục bộ trong
 * thân hàm thụt 4+ và không dính luật này.
 */
const fs = require('fs');
const path = require('path');

const GOC = path.join(__dirname, '..');
const LIB = path.join(GOC, 'projects/olkit/src/lib');

/**
 * Thành viên lớp (thụt 2) khai signal API mà KHÔNG có `readonly`.
 *
 * `(?:\.required)?` là bản vá ngày 2026-09-18. Bản cũ viết `(?:input|model|
 * output)[<(]` — đòi ngay sau tên phải là `<` hoặc `(`, nên **`input.required<`
 * lọt hết**. Guard báo "ĐẠT: mọi input đều readonly" trong khi còn 4 chỗ
 * thiếu (tooltip ×2 · toast · speed-dial-item).
 *
 * Cùng lớp lỗi với lỗ hổng `check:icons` vá hôm trước: regex bỏ sót MỘT DẠNG
 * VIẾT, và vì phép đo trả 0 nên không ai thấy. Mẫu thử dưới đây khoá cả hai
 * dạng — thêm dạng viết mới thì phải thêm mẫu thử tương ứng.
 */
const THIEU = /^ {2}(?!readonly )(\w+)\s*=\s*(?:input|model|output)(?:\.required)?[<(]/gm;
/** Đối chứng dương: đếm cả những khai báo ĐÃ đúng, để biết regex còn sống. */
const DA_DUNG = /^ {2}readonly \w+\s*=\s*(?:input|model|output)(?:\.required)?[<(]/gm;

// ── mẫu thử nhúng: kiểm CƠ CHẾ ───────────────────────────────────────
{
  const hong = [];
  const dem = (s, re) => (s.match(re) || []).length;

  if (dem('  size = input<string>();', THIEU) !== 1) hong.push('bỏ sót input thiếu readonly');
  if (dem('  value = model(0);', THIEU) !== 1) hong.push('bỏ sót model');
  if (dem('  changed = output<void>();', THIEU) !== 1) hong.push('bỏ sót output');
  if (dem('  readonly size = input<string>();', THIEU) !== 0) hong.push('báo nhầm khai đã đúng');
  if (dem('    local = input(1);', THIEU) !== 0) hong.push('đụng vào thụt 4 (thân hàm)');
  if (dem('  handler = computed(() => 1);', THIEU) !== 0) hong.push('nhận nhầm computed');
  if (dem('  readonly size = input<string>();', DA_DUNG) !== 1) hong.push('đối chứng dương hỏng');

  // Dạng `.required` — chính là lỗ hổng để 4 chỗ lọt qua. Bản cũ ra 0 ở cả
  // hai phép dưới đây.
  if (dem('  content = input.required<string>();', THIEU) !== 1)
    hong.push('bỏ sót input.required thiếu readonly');
  if (dem('  value = model.required<number>();', THIEU) !== 1) hong.push('bỏ sót model.required');
  if (dem('  readonly content = input.required<string>();', THIEU) !== 0)
    hong.push('báo nhầm input.required đã đúng');
  if (dem('  readonly content = input.required<string>();', DA_DUNG) !== 1)
    hong.push('đối chứng dương không thấy input.required');

  if (hong.length) {
    console.error('SCRIPT HỎNG — mẫu thử nhúng không đạt:');
    for (const h of hong) console.error('  ' + h);
    process.exit(2);
  }
}

// ── quét thật ────────────────────────────────────────────────────────
const loi = [];
let daDung = 0;
(function duyet(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) {
      duyet(p);
      continue;
    }
    if (!p.endsWith('.ts') || p.includes('.spec.')) continue;
    const s = fs.readFileSync(p, 'utf8');
    daDung += (s.match(DA_DUNG) || []).length;
    for (const m of s.matchAll(THIEU)) {
      const dong = s.slice(0, m.index).split('\n').length;
      loi.push({ f: path.relative(GOC, p), ten: m[1], dong });
    }
  }
})(LIB);

// ĐỐI CHỨNG DƯƠNG bắt buộc: "0 lỗi" chỉ có nghĩa khi regex thật sự khớp được
// thứ gì đó. Lib có hàng trăm khai báo đúng — ra 0 là script hỏng, không phải
// mã sạch.
if (daDung < 100) {
  console.error(`SCRIPT HỎNG — đối chứng dương chỉ thấy ${daDung} khai báo đã đúng (chờ >100)`);
  process.exit(2);
}

console.log(`Quét ${daDung} khai báo signal API đã có readonly · mẫu thử 11/11`);
if (loi.length) {
  console.error(`\nKHÔNG ĐẠT: ${loi.length} khai báo input()/model()/output() thiếu readonly\n`);
  for (const l of loi) console.error(`  ${l.f}:${l.dong}\n    ${l.ten}`);
  console.error('\n  Thêm `readonly` — gán lại một signal API là lỗi logic, phải để TS chặn.');
  process.exit(1);
}
console.log('ĐẠT: mọi input()/model()/output() đều readonly.');
