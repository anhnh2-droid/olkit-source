#!/usr/bin/env node
/**
 * Gác hai nửa của BUG-009 — `undefined` lọt vào input rồi nổ lúc chạy.
 *
 * Angular CHỈ dùng giá trị mặc định của `input()` khi input **không được
 * bind**. Bind ra `undefined` thì đè mất default. Hai chỗ sinh ra tình huống đó:
 *
 *  A. Thư viện gọi hàm chuỗi (`.toLowerCase()`, `.trim()`…) thẳng trên kết quả
 *     `input()` mà không có `??` hay `?.` — `undefined.toLowerCase()` ném ngay.
 *
 *  B. Trang docs khai `pgState` bằng tay, lệch với `playgroundControls` — khoá
 *     thiếu ra `undefined`, và `[x]="$any(pgState()['x'])"` bind thẳng xuống.
 *     `$any()` tắt kiểm tra kiểu nên build vẫn xanh.
 *
 * Đo ngày 2026-09-15: nửa A dính `ol-badge` + `ol-textarea`; nửa B dính
 * **42/43 trang, 294 khoá**. `/badge` là route DUY NHẤT trong 61 route nổ
 * console — 42 trang kia "đi trên mìn chưa nổ".
 *
 * Bản nháp của phép quét A bỏ sót `ol-badge` vì regex chỉ bắt
 * `this.x().toLowerCase()`, không bắt `(ba ngôi).toLowerCase()`. Mẫu thử nhúng
 * dưới đây giữ đúng hai dạng đó — bỏ đi là lần sau lại tin nhầm số 0.
 */
const fs = require('fs');
const { fileLib: fileOlkit } = require('./olkit-duong.cjs');
const path = require('path');

const HAM =
  'toLowerCase|toUpperCase|trim|split|padStart|padEnd|charAt|startsWith|endsWith|toFixed|replace|slice|includes';

function duyet(thuMuc, re, ra = []) {
  for (const ten of fs.readdirSync(thuMuc)) {
    const f = path.join(thuMuc, ten);
    if (fs.statSync(f).isDirectory()) duyet(f, re, ra);
    else if (re.test(ten) && !/\.spec\.ts$/.test(ten)) ra.push(f);
  }
  return ra;
}

/** Nửa A: lời gọi hàm chuỗi trên input() không chặn undefined. */
function quetA(ts) {
  const inputs = new Set(
    [...ts.matchAll(/(?:readonly\s+)?(\w+)\s*=\s*(?:input|model)(?:\.required)?[<(]/g)].map(
      (m) => m[1],
    ),
  );
  const ra = [];
  ts.split('\n').forEach((l, i) => {
    if (/\?\?|\?\./.test(l)) return; // đã chặn
    const re = new RegExp(`\\.(${HAM})\\(`, 'g');
    let m;
    while ((m = re.exec(l))) {
      const truoc = l.slice(0, m.index);
      // MỘT nhánh cho cả hai dạng — `this.x().ham(` và `(ba ngôi).ham(` đều
      // kết thúc bằng `)`, nên tách riêng chỉ tạo nhánh chết: bản nháp có
      // nhánh "dạng A" riêng, gỡ nó đi mà kết quả không đổi, tức mẫu thử
      // không gác được gì.
      //
      // Lấy input GẦN NHẤT bên trái dấu `)` cuối: với `this.v().trim()` là
      // chính `v`; với `(a ? this.t() : this.c()).toLowerCase()` là cả hai.
      const ten = /\)\s*$/.test(truoc)
        ? [...truoc.matchAll(/this\.(\w+)\(\)/g)].map((x) => x[1]).filter((n) => inputs.has(n))
        : [];
      if (ten.length)
        ra.push({
          dong: i + 1,
          ham: m[1],
          bien: [...new Set(ten)].join('/'),
          ma: l.trim().slice(0, 90),
        });
    }
  });
  return ra;
}

// ── Mẫu thử nhúng cho nửa A ────────────────────────────────────────────────
const MAU_A = [
  [
    'ba ngôi bọc ngoặc (ca ol-badge)',
    `class X { readonly theme = input('gray'); readonly color = input('gray');
       f() { return (this.theme() !== 'gray' ? this.theme() : this.color()).toLowerCase(); } }`,
    1,
  ],
  [
    'gọi thẳng (ca ol-textarea)',
    `class X { readonly value = input(''); f() { if (this.value().trim()) return 1; } }`,
    1,
  ],
  [
    'đã chặn bằng ??',
    `class X { readonly v = input(''); f() { return (this.v() ?? '').trim(); } }`,
    0,
  ],
  ['đã chặn bằng ?.', `class X { readonly v = input(''); f() { return this.v()?.trim(); } }`, 0],
  ['không phải input', `class X { private ten = 'a'; f() { return this.ten.toLowerCase(); } }`, 0],
  // Gác chính nhánh đang làm việc. Mẫu này có `this.v()` trên CÙNG DÒNG nhưng
  // lời gọi hàm chuỗi lại đứng sau một biến thường, không sau dấu `)`. Bỏ điều
  // kiện "\) ở cuối" là nó bị bắt nhầm ngay — bản nháp có hai nhánh A/B chồng
  // nhau nên gỡ một nhánh không mục nào trượt, mẫu thử gác được số không.
  [
    'input cùng dòng nhưng hàm gọi trên biến thường',
    `class X { readonly v = input(''); f() { const t = this.v(); return ten.toLowerCase(); } }`,
    0,
  ],
];
const hongA = MAU_A.filter(([, mau, mong]) => quetA(mau).length !== mong);
if (hongA.length) {
  console.error('SCRIPT HỎNG — mẫu thử nửa A không ra kết quả mong đợi:');
  for (const [ten] of hongA) console.error(`  ${ten}`);
  console.error('\nPhép quét sai, không phải mã sạch. Sửa quetA() rồi chạy lại.');
  process.exit(2);
}

/** Nửa B: trang docs còn khai pgState bằng tay. */
const CACH_DUNG = 'Object.fromEntries(this.playgroundControls.map((c) => [c.name, c.value]))';
function quetB(ts) {
  if (!/readonly pgState = signal/.test(ts)) return null; // trang không có playground
  return ts.includes(CACH_DUNG) ? 'đạt' : 'khai tay';
}
const MAU_B = [
  [
    'khai tay',
    `class X { readonly pgState = signal<Record<string, string>>({ a: 'b' }); }`,
    'khai tay',
  ],
  ['khai rỗng', `class X { readonly pgState = signal<Record<string, string>>({}); }`, 'khai tay'],
  [
    'suy từ controls',
    `class X { readonly pgState = signal<Record<string, string>>(\n    ${CACH_DUNG},\n  ); }`,
    'đạt',
  ],
  ['không có pgState', `class X { f() {} }`, null],
];
const hongB = MAU_B.filter(([, mau, mong]) => quetB(mau) !== mong);
if (hongB.length) {
  console.error('SCRIPT HỎNG — mẫu thử nửa B không ra kết quả mong đợi:');
  for (const [ten] of hongB) console.error(`  ${ten}`);
  process.exit(2);
}

// ── Quét thật ──────────────────────────────────────────────────────────────
const loiA = [];
const fileLib = fileOlkit(/\.component\.ts$/);
for (const f of fileLib) {
  const ts = fs.readFileSync(f, 'utf8');
  const sel = (ts.match(/selector:\s*'([^']+)'/) || [])[1];
  if (!sel) continue;
  const hit = quetA(ts);
  if (hit.length) loiA.push({ sel, file: f.replace('projects/olkit/', ''), hit });
}

const loiB = [];
let soTrangPg = 0;
for (const f of duyet('src/app/modules/docs', /-doc\.component\.ts$/)) {
  const kq = quetB(fs.readFileSync(f, 'utf8'));
  if (kq === null) continue;
  soTrangPg++;
  if (kq === 'khai tay') loiB.push(f.replace('src/app/modules/docs/', '').split('/')[0]);
}

console.log(`Quét ${fileLib.length} component lib · ${soTrangPg} trang docs có playground`);

if (loiA.length || loiB.length) {
  if (loiA.length) {
    console.error(
      `\nKHÔNG ĐẠT (A): ${loiA.length} component gọi hàm chuỗi trên input() không chặn undefined\n`,
    );
    for (const r of loiA) {
      console.error(`  ${r.sel}  (${r.file})`);
      for (const h of r.hit)
        console.error(`    dòng ${h.dong}  '${h.bien}'.${h.ham}()  →  ${h.ma}`);
    }
    console.error('\n  Sửa: thêm `??` hoặc `?.` — bind `[x]="undefined"` đè mất giá trị mặc định.');
  }
  if (loiB.length) {
    console.error(`\nKHÔNG ĐẠT (B): ${loiB.length} trang docs còn khai pgState bằng tay\n`);
    for (const t of loiB) console.error(`  ${t}`);
    console.error(`\n  Sửa: \`readonly pgState = signal<...>(\n    ${CACH_DUNG},\n  );\``);
  }
  process.exit(1);
}
console.log('ĐẠT: không input nào nhận undefined rồi nổ, không trang nào khai pgState bằng tay.');
