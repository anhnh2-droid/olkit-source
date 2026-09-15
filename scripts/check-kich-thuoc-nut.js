#!/usr/bin/env node
/**
 * Gác KÍCH THƯỚC `ol-button` khớp Figma — đọc class Tailwind trong
 * `button.component.ts`, quy ra px, so với bảng Figma đóng băng dưới đây.
 *
 * Chạy lần đầu (2026-09-15) bắt 7 dòng sai trên HAI bảng khác nhau mà chú
 * thích cũ gộp làm một ("xs=32px, sm=36px, md=40px, lg=48px, xl=52px"):
 *
 *   padX mọi cỡ thừa 2px      code cộng bù viền 1px mỗi bên, nhưng Figma đo
 *                             padX=16 cho MỌI màu và MỌI kiểu viền ở cỡ base
 *                             (Secondary/Tertiary stroke INSIDE, ba màu
 *                             outline stroke OUTSIDE — padding vẫn 16), và
 *                             `box-sizing: border-box` đã tính viền vào rồi
 *   xs cao 32 (Figma 28)      nhầm sang bảng icon-only
 *   icon-only l 48 (Figma 44), xl 52 (Figma 48)    cùng nguyên nhân
 *
 * Trục Size của Figma là `xs|sm|base|l|xl` — chữ `l`, không phải `lg`.
 * `ButtonSize` đã đổi theo (BUG-011 mục 2, 2026-09-15).
 *
 * Bảng Figma đọc qua Plugin API, file `lip4g3PkcupVurtCxXCkEz`, component set
 * `ol-button` (625 biến thể), lọc State=Initial · Logo inside=False. Figma đổi
 * thì đọc lại và cập nhật bảng, ghi ngày — đừng sửa mã cho guard hết đỏ.
 *
 * SAI DƯƠNG phải loại: `p-*` của nút icon-only KHÔNG so với Figma. Figma ghi
 * padding 0 vì nó dùng auto-layout căn giữa; code cố định `w`/`h` rồi dùng
 * `p-*` để canh icon, vô hại với `box-sizing: border-box`.
 */
const fs = require('fs');

/** Figma: nút CÓ CHỮ (Icon only=False) — [cao, padX, padY] px. */
const FIGMA_TEXT = {
  xs: [28, 12, 6],
  sm: [36, 12, 8],
  base: [40, 16, 10],
  l: [48, 20, 12],
  xl: [52, 24, 14],
};

/** Figma: nút ICON-ONLY (Icon only=True) — cạnh hình vuông, px. */
const FIGMA_ICON = { xs: 32, sm: 36, base: 40, l: 44, xl: 48 };

/** Bo góc mọi cỡ, mọi màu (px). `pill` là trục riêng, không tính ở đây. */
const FIGMA_BO_GOC = 12;

const NGUON = 'projects/olkit/src/lib/button/button.component.ts';

/** Class Tailwind -> px. 1 đơn vị = 4px; trả `null` nếu không phải thang số. */
function sangPx(cls) {
  const m = cls.match(/^(?:w|h|p|px|py)-(\d+(?:\.\d+)?)$/);
  return m ? Number(m[1]) * 4 : null;
}

/**
 * Cắt hai khối `switch` kích thước: khối đầu là icon-only, khối sau là có chữ.
 * Trả `{ icon: {size: [class…]}, text: {size: [class…]} }`.
 */
function docBang(src) {
  const i = src.indexOf('if (isIconOnly)');
  if (i < 0) throw new Error('KHÔNG THẤY nhánh isIconOnly');
  const j = src.indexOf('} else {', i);
  if (j < 0) throw new Error('KHÔNG THẤY nhánh else');
  // nhánh else kết thúc ở dòng `    }` cùng mức thụt
  const k = src.indexOf('\n    }\n', j);
  if (k < 0) throw new Error('KHÔNG THẤY cuối nhánh else');

  const cat = (than) => {
    const ra = {};
    for (const m of than.matchAll(
      /case '(\w+)':\s*(?:case '\w+':\s*)*(?:default:\s*)?\n\s*classes\.push\(([^)]*)\)/g,
    )) {
      ra[m[1]] = [...m[2].matchAll(/'([^']+)'/g)].map((x) => x[1]);
    }
    // `case 'base': default:` gộp — bắt riêng
    for (const m of than.matchAll(
      /case 'base':\s*\n\s*default:\s*\n\s*classes\.push\(([^)]*)\)/g,
    )) {
      ra.base = [...m[1].matchAll(/'([^']+)'/g)].map((x) => x[1]);
    }
    return ra;
  };
  return { icon: cat(src.slice(i, j)), text: cat(src.slice(j, k)) };
}

const src = fs.readFileSync(NGUON, 'utf8');
const bang = docBang(src);

// ── Mẫu thử nhúng: kiểm CƠ CHẾ, không kiểm giá trị đang gác ───────────────
const hong = [];
if (sangPx('h-10') !== 40) hong.push('sangPx sai với thang nguyên');
if (sangPx('px-3.5') !== 14) hong.push('sangPx sai với thang lẻ');
if (sangPx('rounded-md') !== null) hong.push('sangPx nhận nhầm class không phải thang số');
{
  const mau = `if (isIconOnly) {
      switch (s) {
        case 'xs':
          classes.push('w-9', 'h-9');
          break;
      }
    } else {
      switch (s) {
        case 'xs':
          classes.push('px-3', 'h-7');
          break;
        case 'base':
        default:
          classes.push('px-4', 'h-10');
          break;
      }
    }
`;
  const b = docBang(mau);
  if (b.icon.xs?.join() !== 'w-9,h-9') hong.push('cắt nhầm khối icon-only: ' + b.icon.xs);
  if (b.text.xs?.join() !== 'px-3,h-7') hong.push('cắt nhầm khối có chữ: ' + b.text.xs);
  if (b.text.base?.join() !== 'px-4,h-10') hong.push('không bắt được nhánh `case base: default:`');
  if (b.icon.base) hong.push('khối icon-only nuốt sang khối có chữ');
}
{
  // Nhánh `isPill` dùng `rounded-full` và đứng TRƯỚC — regex không được vớ nó.
  const mau =
    "if (isPill) {\n      classes.push('rounded-full');\n    } else {\n      classes.push('rounded-md');\n    }";
  const m = mau.match(/else \{\s*classes\.push\('rounded-(\w+)'\)/);
  if (m?.[1] !== 'md') hong.push('lấy nhầm nhánh bo góc: ' + m?.[1]);
}
if (Object.keys(bang.text).length < 5) {
  hong.push('đọc được ' + Object.keys(bang.text).length + ' cỡ có chữ, phải 5');
}
if (Object.keys(bang.icon).length < 5) {
  hong.push('đọc được ' + Object.keys(bang.icon).length + ' cỡ icon-only, phải 5');
}
if (hong.length) {
  console.error('SCRIPT HỎNG — mẫu thử nhúng không đạt:');
  for (const h of hong) console.error('  ' + h);
  process.exit(2);
}

// ── Quét thật ─────────────────────────────────────────────────────────────
const loi = [];
const lay = (ds, tien) => {
  const c = ds.find((x) => x.startsWith(tien + '-'));
  return c ? sangPx(c) : null;
};

for (const [size, [cao, padX, padY]] of Object.entries(FIGMA_TEXT)) {
  const ds = bang.text[size];
  if (!ds) {
    loi.push(`có chữ · ${size}: không có nhánh trong mã`);
    continue;
  }
  const c = lay(ds, 'h');
  const x = lay(ds, 'px');
  const y = lay(ds, 'py');
  if (c !== cao) loi.push(`có chữ · ${size} cao:  figma=${cao}px  code=${c}px`);
  if (x !== padX) loi.push(`có chữ · ${size} padX: figma=${padX}px  code=${x}px`);
  if (y !== padY) loi.push(`có chữ · ${size} padY: figma=${padY}px  code=${y}px`);
}

for (const [size, canh] of Object.entries(FIGMA_ICON)) {
  const ds = bang.icon[size];
  if (!ds) {
    loi.push(`icon-only · ${size}: không có nhánh trong mã`);
    continue;
  }
  const w = lay(ds, 'w');
  const h = lay(ds, 'h');
  if (w !== canh) loi.push(`icon-only · ${size} rộng: figma=${canh}px  code=${w}px`);
  if (h !== canh) loi.push(`icon-only · ${size} cao:  figma=${canh}px  code=${h}px`);
}

// Bo góc: mọi cỡ dùng chung `rounded-base` (12px) trừ nhánh pill.
// Lấy nhánh KHÔNG-pill: `rounded-full` của `isPill` đứng TRƯỚC trong mã nên
// `match` thường vớ phải nó và báo oan.
const bo = src.match(/else \{\s*classes\.push\('rounded-(\w+)'\)/);
if (!bo) {
  loi.push('không tìm thấy lệnh đặt bo góc mặc định');
} else {
  const BANG_BO = { base: 12, md: 12, lg: 16, xl: 24 };
  const px = BANG_BO[bo[1]];
  if (px !== FIGMA_BO_GOC) {
    loi.push(`bo góc: figma=${FIGMA_BO_GOC}px  code=rounded-${bo[1]} (${px ?? '?'}px)`);
  }
}

console.log(
  `Đối chiếu ${Object.keys(FIGMA_TEXT).length} cỡ có chữ × 3 chiều + ` +
    `${Object.keys(FIGMA_ICON).length} cỡ icon-only × 2 chiều + bo góc`,
);
if (loi.length) {
  console.error(`\nKHÔNG ĐẠT: ${loi.length} chỗ lệch Figma\n`);
  for (const l of loi) console.error('  ' + l);
  console.error('\n  Figma là nguồn chuẩn: sửa class trong button.component.ts.');
  console.error('  Đổi số thì cập nhật luật tương ứng trong isolation.css.');
  process.exit(1);
}
console.log('ĐẠT: kích thước ol-button khớp Figma.');
