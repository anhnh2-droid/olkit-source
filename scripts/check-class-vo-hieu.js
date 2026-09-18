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

  // `layChuoiClass` phải lấy ĐÚNG nội dung class, bỏ chú thích và giá trị input.
  const lay = (d) => layChuoiClass(d).join(' ');
  if (lay('<div class="bg-dark text-white">') !== 'bg-dark text-white')
    hong.push('không lấy được class="…"');
  if (lay("<div [class]=\"a ? 'bg-dark' : ''\">").indexOf('bg-dark') < 0)
    hong.push('không lấy được [class]="…"');
  if (lay('<ol-alert layout="border-top" />')) hong.push('lấy nhầm GIÁ TRỊ của input');
  if (lay('// mặc định `border-box` khiến viền 1px')) hong.push('lấy nhầm chữ trong chú thích');
  if (lay('<ol-pagination type="text-buttons" />')) hong.push('lấy nhầm giá trị type=');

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
/** Các tiền tố thuộc tính MÀU — nhóm duy nhất soi được an toàn (xem dưới). */
const HO_MAU =
  'bg|text|border|ring|outline|from|to|via|divide|placeholder|shadow|decoration|accent|caret|fill|stroke';

/**
 * Class MÀU, có hoặc không có ký hiệu opacity.
 *
 * Mở rộng ngày 2026-09-18: bản đầu chỉ soi class CÓ `/\d+`, nên bỏ lọt
 * `bg-neutral-inverse` (BUG-013 mục 3) — token đó không tồn tại nên Tailwind
 * không sinh CSS, chữ trắng nằm trên nền TRONG SUỐT. Một trong hai chỗ nằm
 * trong mã mẫu người dùng copy về.
 *
 * Chỉ soi họ MÀU chứ không soi mọi class: `grid-cols-${n}` và các class ghép
 * lúc chạy khác không nằm trong họ này, nên không sinh sai dương —
 * `check:tokens` đã gác nhóm đó riêng.
 */
const CLASS_MAU = new RegExp(
  String.raw`(?:^|[\s"'\`])((?:[a-z-]+:)*(?:${HO_MAU})-[a-z][a-z0-9-]*(?:\/\d+)?)(?=[\s"'\`]|$)`,
  'g',
);

/**
 * Class màu KHÔNG được soi vì Tailwind sinh chúng theo cách khác, hoặc chúng
 * là tiền tố của một thang khác. Mỗi mục phải có lý do.
 */
const BO_QUA_MAU = new Set([
  'text-xs',
  'text-sm',
  'text-base',
  'text-lg',
  'text-xl',
  'text-2xl',
  'text-3xl',
  'text-4xl',
  'text-5xl',
  'text-6xl',
  'text-7xl',
  'text-8xl',
  'text-9xl',
  'text-2xs',
  // `text-*` còn là thang CỠ CHỮ và thang CĂN LỀ, không chỉ màu.
  'text-left',
  'text-center',
  'text-right',
  'text-justify',
  'text-start',
  'text-end',
  'text-wrap',
  'text-nowrap',
  'text-balance',
  'text-pretty',
  'text-clip',
  'text-ellipsis',
  // `border-*` còn là thang ĐỘ DÀY và KIỂU nét.
  'border-solid',
  'border-dashed',
  'border-dotted',
  'border-double',
  'border-hidden',
  'border-none',
  'border-collapse',
  'border-separate',
  'border-spacing',
  // `shadow-*` là thang ĐỘ ĐỔ BÓNG.
  'shadow-xs',
  'shadow-sm',
  'shadow-md',
  'shadow-lg',
  'shadow-xl',
  'shadow-2xl',
  'shadow-2xs',
  'shadow-inner',
  'shadow-none',
  // `ring-*` / `outline-*` là thang ĐỘ DÀY.
  'ring-inset',
  'ring-offset',
  'outline-none',
  'outline-hidden',
  'outline-dashed',
  'outline-dotted',
  'outline-double',
  'outline-offset',
  // `from-*`/`to-*`/`via-*` còn nhận vị trí phần trăm trong gradient.
  'to-transparent',
  'from-transparent',
  'via-transparent',
  // `divide-*` là thang hướng và độ dày.
  'divide-x',
  'divide-y',
  'divide-solid',
  'divide-dashed',
  'divide-none',
  // `decoration-*` là thang kiểu gạch chân và độ dày.
  'decoration-solid',
  'decoration-dashed',
  'decoration-dotted',
  'decoration-wavy',
  'decoration-none',
  'decoration-auto',
  'decoration-from-font',
  // `fill-none`/`stroke-none` là giá trị SVG hợp lệ.
  'fill-none',
  'stroke-none',
]);

/**
 * Chỉ lấy nội dung BÊN TRONG `class="…"` / `[class]="…"` / `:class="…"`.
 *
 * Quét cả dòng sinh ba loại sai dương, đo được 303 báo trong đó ~0 là lỗi thật:
 *   · chữ trong CHÚ THÍCH — "mặc định `border-box` khiến viền 1px…"
 *   · GIÁ TRỊ của input   — `layout="border-top"`, `type="text-buttons"`
 *   · tên biến, chuỗi mã mẫu
 * Cả ba đều không phải class, và cả ba đều KHÔNG có trong CSS nên bị báo hết.
 */
function layChuoiClass(dong) {
  const ra = [];
  const re = /(?:\[class[.\]]?[^=]*\]|:?class)\s*=\s*(["'`])([\s\S]*?)\1/g;
  for (const m of dong.matchAll(re)) ra.push(m[2]);
  return ra;
}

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
          for (const chuoi of layChuoiClass(dong))
            for (const m of chuoi.matchAll(CLASS_MAU)) {
              const cls = m[1];
              // Bỏ biến thể (`dark:`, `hover:`…) khi tra bảng miễn trừ: thang cỡ
              // chữ và thang độ dày viết kèm biến thể vẫn là thang đó.
              const tran = cls.replace(/^(?:[a-z-]+:)*/, '');
              if (BO_QUA_MAU.has(tran)) continue;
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
    console.error(`SCRIPT HỎNG — chỉ đối chiếu được ${soDoiChieu} class màu (chờ >100)`);
    process.exit(2);
  }
}

// ── báo cáo ──────────────────────────────────────────────────────────
console.log(
  `Quét ${soTepQuet} tệp · ${soClassThay} class` +
    (cssText ? ` · đối chiếu ${soDoiChieu} class màu với ${tenCss}` : ''),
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
  console.error(`\nKHÔNG ĐẠT: ${loiKhongSinh.length} class màu KHÔNG SINH CSS\n`);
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
