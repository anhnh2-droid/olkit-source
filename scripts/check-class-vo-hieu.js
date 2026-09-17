#!/usr/bin/env node
/**
 * Gác CLASS TAILWIND VIẾT SAI CÚ PHÁP — class nằm trong `classList` nhưng
 * Tailwind không sinh CSS cho nó, nên nó không làm gì cả.
 *
 * VÌ SAO — đo ngày 2026-09-18: `bg-purple-50/30/20` ở `buttons-doc` khai
 * opacity HAI LẦN. Tailwind bỏ qua, không sinh luật nào, nên hai khối "ghi chú
 * Figma" **mất hẳn nền**. Quét rộng ra thì không phải 2 mà **36 lượt / 7 class
 * / 8 file** — cùng dấu vết một lượt chuyển token đã nối `/opacity` vào class
 * vốn đã có `/opacity`.
 *
 * Không guard nào bắt được: build xanh, `classList` có class, không cảnh báo.
 * Chỉ khi ĐỌC CSS ĐÃ BUILD mới thấy luật không tồn tại.
 *
 * KHÁC với `check:tokens` — guard đó gác *chọn sai màu* (dùng bậc số thay
 * token). Guard này gác *viết sai cú pháp*, kể cả khi màu đã đúng.
 *
 * HAI PHÉP KIỂM:
 *   1. Cú pháp sai không cần build — opacity khai hai lần. Chạy được mọi lúc.
 *   2. Đối chiếu CSS đã build — class dùng trong mã nhưng không có luật nào.
 *      Cần `npm run build` trước; CHƯA BUILD thì nói rõ đã bỏ qua, KHÔNG báo
 *      "ĐẠT" giả.
 */
const fs = require('fs');
const path = require('path');

const GOC = path.join(__dirname, '..');
const QUET = [path.join(GOC, 'src'), path.join(GOC, 'projects/olkit/src/lib')];
const DIST = path.join(GOC, 'dist/olkit-source/browser');

/**
 * Opacity khai hai lần: `bg-x-50/30/20`.
 *
 * Neo `(?:^|[\s"'\`])` để không cắt giữa một class dài, và đòi phần đầu có
 * `-` để không khớp đường dẫn hay phân số trong văn xuôi.
 */
const OPACITY_KEP = /(?:^|[\s"'`])((?:[a-z-]+:)*[a-z][a-z0-9-]*-[a-z0-9]+\/\d+\/\d+)/g;

// ── mẫu thử nhúng: kiểm CƠ CHẾ ───────────────────────────────────────
{
  const hong = [];
  const bat = (s) => [...s.matchAll(OPACITY_KEP)].map((m) => m[1]);

  if (bat('class="bg-purple-50/30/20 p-4"')[0] !== 'bg-purple-50/30/20')
    hong.push('bỏ sót opacity kép cơ bản');
  if (bat('class="border-default/80/50"')[0] !== 'border-default/80/50')
    hong.push('bỏ sót opacity kép trên token ngữ nghĩa');
  if (bat('class="hover:bg-danger-soft/40/60"')[0] !== 'hover:bg-danger-soft/40/60')
    hong.push('bỏ sót khi có biến thể hover:');
  if (bat('class="dark:hover:bg-x-50/30/20"')[0] !== 'dark:hover:bg-x-50/30/20')
    hong.push('bỏ sót khi có hai biến thể');

  if (bat('class="bg-purple-50/30 p-4"').length) hong.push('báo nhầm opacity MỘT lớp');
  if (bat('class="grid-cols-1 md:grid-cols-2"').length) hong.push('báo nhầm class thường');
  if (bat('đường dẫn a/b/c trong văn xuôi').length) hong.push('báo nhầm đường dẫn');
  if (bat('tỉ lệ 16/9/4 là vô nghĩa').length) hong.push('báo nhầm phân số trong văn xuôi');

  if (hong.length) {
    console.error('SCRIPT HỎNG — mẫu thử nhúng không đạt:');
    for (const h of hong) console.error('  ' + h);
    process.exit(2);
  }
}

// ── phép 1: cú pháp sai, không cần build ─────────────────────────────
const loiCuPhap = [];
let soTepQuet = 0;
let soClassThay = 0;

/** Đếm class hợp lệ để biết phép quét còn sống (đối chứng dương). */
const CLASS_THUONG =
  /(?:^|[\s"'`])((?:[a-z-]+:)*(?:bg|text|border|p|m|w|h|flex|grid)-[a-z0-9/[\]-]+)/g;

for (const goc of QUET) {
  (function duyet(d) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) {
        duyet(p);
        continue;
      }
      if (!/\.(ts|html)$/.test(p) || p.includes('.spec.')) continue;
      soTepQuet++;
      const s = fs.readFileSync(p, 'utf8');
      soClassThay += (s.match(CLASS_THUONG) || []).length;
      s.split('\n').forEach((dong, i) => {
        for (const m of dong.matchAll(OPACITY_KEP))
          loiCuPhap.push({ f: path.relative(GOC, p), dong: i + 1, cls: m[1] });
      });
    }
  })(goc);
}

if (soTepQuet < 100 || soClassThay < 1000) {
  console.error(
    `SCRIPT HỎNG — đối chứng dương: ${soTepQuet} tệp, ${soClassThay} class` +
      ` (chờ >100 tệp, >1000 class)`,
  );
  process.exit(2);
}

// ── phép 2: đối chiếu CSS đã build ───────────────────────────────────
/**
 * Chỉ soi các class có ký hiệu opacity `/\d+` — đó là nhóm đã chứng minh có
 * lỗi, và là nhóm Tailwind dễ im lặng bỏ qua nhất. Soi MỌI class sẽ vướng
 * class ghép lúc chạy (`grid-cols-${n}`) mà `check:tokens` đã gác riêng.
 */
const CO_OPACITY =
  /(?:^|[\s"'`])((?:[a-z-]+:)*(?:bg|text|border|ring|outline|from|to|via|divide|placeholder|shadow|decoration|accent|caret|fill|stroke)-[a-z][a-z0-9-]*\/\d+)(?=[\s"'`]|$)/g;

let cssText = null;
let tenCss = null;
if (fs.existsSync(DIST)) {
  tenCss = fs.readdirSync(DIST).find((f) => /^styles.*\.css$/.test(f));
  if (tenCss) cssText = fs.readFileSync(path.join(DIST, tenCss), 'utf8');
}

const loiKhongSinh = [];
let soDoiChieu = 0;

if (cssText) {
  // Tailwind escape `/` thành `\/` và `.` thành `\.` trong selector.
  const coLuat = (cls) => cssText.includes('.' + cls.replace(/[/.:]/g, (c) => '\\' + c));

  // ĐỐI CHỨNG DƯƠNG cho phép 2: một class chắc chắn có và một chắc chắn không.
  if (!cssText.includes('.flex')) {
    console.error('SCRIPT HỎNG — CSS đã build không chứa cả `.flex`, đọc sai tệp?');
    process.exit(2);
  }
  if (coLuat('bg-zzz-khong-ton-tai/99')) {
    console.error('SCRIPT HỎNG — phép tra báo CÓ cho class bịa ra');
    process.exit(2);
  }

  const daBao = new Set();
  for (const goc of QUET) {
    (function duyet(d) {
      for (const e of fs.readdirSync(d, { withFileTypes: true })) {
        const p = path.join(d, e.name);
        if (e.isDirectory()) {
          duyet(p);
          continue;
        }
        if (!/\.(ts|html)$/.test(p) || p.includes('.spec.')) continue;
        const s = fs.readFileSync(p, 'utf8');
        s.split('\n').forEach((dong, i) => {
          for (const m of dong.matchAll(CO_OPACITY)) {
            const cls = m[1];
            soDoiChieu++;
            if (coLuat(cls)) continue;
            const khoa = cls + '@' + p;
            if (daBao.has(khoa)) continue;
            daBao.add(khoa);
            loiKhongSinh.push({ f: path.relative(GOC, p), dong: i + 1, cls });
          }
        });
      }
    })(goc);
  }

  if (soDoiChieu < 100) {
    console.error(`SCRIPT HỎNG — chỉ đối chiếu được ${soDoiChieu} class opacity (chờ >100)`);
    process.exit(2);
  }
}

// ── báo cáo ──────────────────────────────────────────────────────────
console.log(
  `Quét ${soTepQuet} tệp · ${soClassThay} class` +
    (cssText ? ` · đối chiếu ${soDoiChieu} class opacity với ${tenCss}` : ''),
);

let rc = 0;

if (loiCuPhap.length) {
  rc = 1;
  const nhom = {};
  for (const l of loiCuPhap) (nhom[l.cls] = nhom[l.cls] || []).push(`${l.f}:${l.dong}`);
  console.error(
    `\nKHÔNG ĐẠT: ${loiCuPhap.length} lượt class khai OPACITY HAI LẦN` +
      ` (${Object.keys(nhom).length} class)\n`,
  );
  for (const [cls, ds] of Object.entries(nhom).sort((a, b) => b[1].length - a[1].length)) {
    console.error(`  ${ds.length}x  ${cls}   -> giữ một lớp: ${cls.replace(/\/\d+$/, '')}`);
    for (const d of ds.slice(0, 3)) console.error(`        ${d}`);
    if (ds.length > 3) console.error(`        … và ${ds.length - 3} chỗ nữa`);
  }
  console.error(
    '\n  Tailwind KHÔNG sinh CSS cho class khai opacity hai lần. Class vẫn nằm\n' +
      '  trong classList nên build xanh và DOM trông bình thường — nhưng nó\n' +
      '  không làm gì cả. Bỏ ký hiệu opacity thứ hai.',
  );
}

if (loiKhongSinh.length) {
  rc = 1;
  console.error(`\nKHÔNG ĐẠT: ${loiKhongSinh.length} class opacity KHÔNG SINH CSS\n`);
  for (const l of loiKhongSinh) console.error(`  ${l.f}:${l.dong}\n    ${l.cls}`);
  console.error(
    '\n  Class có mặt trong mã nhưng CSS đã build không có luật nào cho nó.\n' +
      '  Thường do: bậc màu không tồn tại, token chưa được @theme emit, hoặc\n' +
      '  cú pháp sai. Tra `projects/olkit/src/styles/theme.css`.',
  );
}

if (!cssText) {
  console.log(
    '\nBỎ QUA phép 2 (đối chiếu CSS đã build): chưa có dist/olkit-source/browser.\n' +
      '  Chạy `npm run build` rồi chạy lại để bật phép này.\n' +
      '  ĐÂY KHÔNG PHẢI "ĐẠT" — phép 2 chưa chạy.',
  );
}

if (rc === 0 && cssText) console.log('ĐẠT: không có class Tailwind vô hiệu.');
process.exit(rc);
