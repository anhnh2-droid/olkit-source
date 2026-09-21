#!/usr/bin/env node
/**
 * Gác LỚP TOKEN khớp Figma Variables — ba tầng, ba loại lỗi khác nhau:
 *
 *   A. primitives.css   `--color-<họ>-<bậc>` phải đúng hex Figma Primitives
 *   B. tokens.css       token ngữ nghĩa phải trỏ đúng primitive Figma Themes,
 *                       CẢ hai mode sáng/tối
 *   C. theme.css        giá trị DỰ PHÒNG `var(--token, #hex)` phải bằng hex
 *                       thật của primitive mà token đó trỏ tới
 *
 * Chạy lần đầu (2026-09-15) bắt:
 *   1 hex lệch  (rose-50 giữ #fff1f2 của Tailwind, Figma là #fef0f2)
 *  32 token ngữ nghĩa trỏ sai bảng — mọi `success` trỏ `green`, mọi `danger`
 *     trỏ `red`, trong khi Figma dùng `emerald`/`rose`. Hex GIỐNG HỆT nhau nên
 *     giao diện không sai màu; cái sai là TỒN TẠI HAI TÊN cho một bảng, và tên
 *     dùng lại là tên Figma không có.
 *  16 giá trị dự phòng sai, 6 trong đó là nhóm `warning` còn giữ màu orange cũ.
 *
 * Ba bảng bí danh trùng hex hoàn toàn (red≡rose, amber≡yellow, green≡emerald)
 * đã xoá khỏi primitives.css. Năm bảng Tailwind mặc định (slate, zinc,
 * neutral, stone, violet) CỐ Ý giữ: hex khác thật, dùng cho hình minh hoạ.
 *
 * SAI DƯƠNG phải loại: token trỏ thẳng `#hex` (overlay, gradient) không so
 * alias được; `white` và `#ffffff` là một.
 *
 * Dữ liệu Figma đóng băng dưới đây đọc ngày 2026-09-15 qua Plugin API, file
 * `lip4g3PkcupVurtCxXCkEz`, collection `Primitives` (257 biến) và `Themes`
 * (176 biến, mode `Modern (light)` / `Modern (dark)`). Figma đổi thì cập nhật
 * lại bảng này — đừng sửa CSS cho guard hết đỏ.
 */
const fs = require('fs');

const FIGMA_PRIMITIVE = {
  'brand-100': '#e3eaff',
  'brand-200': '#d2dcfa',
  'brand-300': '#a3baff',
  'brand-400': '#8c9ed4',
  'brand-50': '#f5f8ff',
  'brand-500': '#6d7fb3',
  'brand-600': '#5168ac',
  'brand-700': '#2b4182',
  'brand-800': '#203165',
  'brand-850': '#1c274c',
  'brand-900': '#152147',
  'brand-950': '#0d142b',
  'cyan-100': '#cefafe',
  'cyan-200': '#a2f4fd',
  'cyan-300': '#53eafd',
  'cyan-400': '#00d3f2',
  'cyan-50': '#ecfeff',
  'cyan-500': '#00b8db',
  'cyan-600': '#0092b8',
  'cyan-700': '#007595',
  'cyan-800': '#005f78',
  'cyan-900': '#104e64',
  'cyan-950': '#053345',
  'emerald-100': '#d0fae5',
  'emerald-200': '#a4f4cf',
  'emerald-300': '#5ee9b5',
  'emerald-400': '#00d492',
  'emerald-50': '#ecfdf5',
  'emerald-500': '#00bc7d',
  'emerald-600': '#009966',
  'emerald-700': '#007a55',
  'emerald-800': '#006045',
  'emerald-900': '#004f3b',
  'emerald-950': '#002c22',
  'fuchsia-100': '#fae8ff',
  'fuchsia-200': '#f6cfff',
  'fuchsia-300': '#f4a8ff',
  'fuchsia-400': '#ed6aff',
  'fuchsia-50': '#fdf4ff',
  'fuchsia-500': '#e12afb',
  'fuchsia-600': '#c800de',
  'fuchsia-700': '#a800b7',
  'fuchsia-800': '#8a0194',
  'fuchsia-900': '#721378',
  'fuchsia-950': '#4b004f',
  'gray-100': '#f3f4f6',
  'gray-200': '#e5e7eb',
  'gray-300': '#d1d5db',
  'gray-400': '#99a1af',
  'gray-50': '#f9fafb',
  'gray-500': '#6b7280',
  'gray-600': '#4a5565',
  'gray-700': '#364153',
  'gray-800': '#1e2939',
  'gray-900': '#101828',
  'gray-950': '#030712',
  'indigo-100': '#e2e0fd',
  'indigo-200': '#c7c3fa',
  'indigo-300': '#a9a3f6',
  'indigo-400': '#8b83f3',
  'indigo-50': '#f1f0fe',
  'indigo-500': '#6c63f0',
  'indigo-600': '#544bd4',
  'indigo-700': '#413aa8',
  'indigo-800': '#312c80',
  'indigo-900': '#241f5c',
  'indigo-950': '#151238',
  'lime-100': '#ecfcca',
  'lime-200': '#d8f999',
  'lime-300': '#bbf451',
  'lime-400': '#9ae600',
  'lime-50': '#f7fee7',
  'lime-500': '#7ccf00',
  'lime-600': '#5ea500',
  'lime-700': '#497d00',
  'lime-800': '#3c6300',
  'lime-900': '#35530e',
  'lime-950': '#192e03',
  'orange-100': '#feecdc',
  'orange-200': '#fcd9bd',
  'orange-300': '#fdba8c',
  'orange-400': '#ff8a4c',
  'orange-50': '#fff8f1',
  'orange-500': '#ff5a1f',
  'orange-600': '#d03801',
  'orange-700': '#b43403',
  'orange-800': '#8a2c0d',
  'orange-900': '#771d1d',
  'orange-950': '#441306',
  'pink-100': '#fcdceb',
  'pink-200': '#f9bbd8',
  'pink-300': '#f492bf',
  'pink-400': '#f075ae',
  'pink-50': '#fef1f7',
  'pink-500': '#ed589d',
  'pink-600': '#d93b84',
  'pink-700': '#b32a6a',
  'pink-800': '#8c2153',
  'pink-900': '#661840',
  'pink-950': '#3d0e26',
  'purple-100': '#f3e8ff',
  'purple-200': '#e9d4ff',
  'purple-300': '#dab2ff',
  'purple-400': '#c27aff',
  'purple-50': '#faf5ff',
  'purple-500': '#ad46ff',
  'purple-600': '#9810fa',
  'purple-700': '#8200db',
  'purple-800': '#6e11b0',
  'purple-900': '#59168b',
  'purple-950': '#3c0366',
  'rose-100': '#ffe4e6',
  'rose-200': '#ffccd3',
  'rose-300': '#ffa1ad',
  'rose-400': '#ff637e',
  'rose-50': '#fef0f2',
  'rose-500': '#ff2056',
  'rose-600': '#ec003f',
  'rose-700': '#c70036',
  'rose-800': '#a50036',
  'rose-900': '#8b0836',
  'rose-950': '#4d0218',
  'sky-100': '#dbebff',
  'sky-200': '#bedbff',
  'sky-300': '#3aacff',
  'sky-400': '#5fa5fd',
  'sky-50': '#eef6ff',
  'sky-500': '#2684fc',
  'sky-600': '#1447e6',
  'sky-700': '#1c398e',
  'sky-800': '#17306f',
  'sky-900': '#132754',
  'sky-950': '#0c1734',
  'teal-100': '#cbfbf1',
  'teal-200': '#96f7e4',
  'teal-300': '#46ecd5',
  'teal-400': '#00d5be',
  'teal-50': '#f0fdfa',
  'teal-500': '#00bba7',
  'teal-600': '#009689',
  'teal-700': '#00786f',
  'teal-800': '#005f59',
  'teal-900': '#0d4e4a',
  'teal-950': '#032f2e',
  'yellow-100': '#fff3c4',
  'yellow-200': '#ffe79a',
  'yellow-300': '#ffd666',
  'yellow-400': '#ffc022',
  'yellow-50': '#fffbeb',
  'yellow-500': '#ffb000',
  'yellow-600': '#ffa000',
  'yellow-700': '#b87a00',
  'yellow-800': '#8f5f00',
  'yellow-900': '#6b4700',
  'yellow-950': '#3d2900',
};

const FIGMA_NGU_NGHIA = {
  'bg-white': ['white', 'white'],
  'bg-neutral-primary-soft': ['white', 'gray-900'],
  'bg-neutral-primary': ['white', 'gray-950'],
  'bg-neutral-primary-medium': ['white', 'gray-800'],
  'bg-neutral-primary-strong': ['white', 'gray-700'],
  'bg-neutral-secondary-soft': ['gray-50', 'gray-900'],
  'bg-neutral-secondary': ['gray-50', 'gray-950'],
  'bg-neutral-secondary-medium': ['gray-50', 'gray-800'],
  'bg-neutral-secondary-strong': ['gray-50', 'gray-700'],
  'bg-neutral-tertiary-soft': ['gray-100', 'gray-900'],
  'bg-neutral-tertiary': ['gray-100', 'gray-800'],
  'bg-neutral-tertiary-medium': ['gray-100', 'gray-700'],
  'bg-neutral-quaternary': ['gray-200', 'gray-700'],
  'bg-quaternary-medium': ['gray-200', 'gray-600'],
  'bg-gray': ['gray-300', 'gray-600'],
  'text-white': ['white', 'white'],
  'text-black': ['gray-900', 'gray-900'],
  'text-heading': ['gray-900', 'white'],
  /**
   * LỆCH FIGMA CÓ CHỦ Ý — nhánh TỐI dùng `gray-300`, Figma khai `gray-400`.
   *
   * `gray-400` (#99a1af) trên nền `tertiary`/`quaternary` (cả hai là
   * `gray-700` #364153 ở chế độ tối) chỉ cho **3,96** — dưới chuẩn WCAG AA
   * 4,5 cho chữ 12px. Đo `/banner` mục Accessibility: bốn chip
   * `role="banner"` 110×24px, sáng 6,10 đạt mà tối 3,96 hỏng (BUG-032 §5).
   *
   * `gray-300` (#d1d5dc) đưa hai nền đó lên **7,00** và KHÔNG kéo nền nào
   * xuống: primary 12,05 · secondary 9,96 (trước là 6,82 · 5,64). Đo lại
   * trên Chrome sau khi sửa: chế độ tối 0 lỗi tương phản trên `/banner`,
   * `/table`, `/forms`, `/select`, `/dashboard`.
   *
   * Người dùng chốt 2026-09-21: "dùng code đi figma làm sau". Khi Figma cập
   * nhật `gray-300` thì xoá chú thích này và trả hai dòng về dạng thường.
   *
   * KHÔNG nới thành bỏ qua cả token: chiều SÁNG vẫn gác đúng theo Figma.
   */
  'text-body': ['gray-600', 'gray-300'],
  'text-body-subtle': ['gray-500', 'gray-300'],
  'text-fg-brand-subtle': ['brand-300', 'brand-300'],
  'text-fg-brand': ['brand-700', 'brand-400'],
  'text-fg-brand-strong': ['brand-900', 'brand-300'],
  'text-fg-brand-medium': ['brand-800', 'brand-300'],
  'text-fg-brand-soft': ['brand-100', 'brand-900'],
  'text-fg-success': ['emerald-700', 'emerald-600'],
  'text-fg-success-strong': ['emerald-900', 'emerald-300'],
  'bg-brand-softer': ['brand-50', 'brand-950'],
  'bg-brand-soft': ['brand-100', 'brand-900'],
  'bg-brand': ['brand-700', 'brand-600'],
  'bg-brand-medium': ['brand-200', 'brand-800'],
  'bg-brand-strong': ['brand-800', 'brand-700'],
  'bg-success-soft': ['emerald-50', 'emerald-950'],
  'bg-success': ['emerald-700', 'emerald-600'],
  'bg-success-medium': ['emerald-100', 'emerald-900'],
  'bg-success-strong': ['emerald-800', 'emerald-700'],
  'bg-danger-soft': ['rose-50', 'rose-950'],
  'bg-danger': ['rose-600', 'rose-700'],
  'bg-danger-medium': ['rose-100', 'rose-900'],
  'bg-danger-strong': ['rose-800', 'rose-800'],
  'bg-warning-soft': ['yellow-50', 'yellow-950'],
  'bg-warning': ['yellow-400', 'yellow-500'],
  'bg-warning-medium': ['yellow-100', 'yellow-900'],
  'bg-warning-strong': ['yellow-500', 'yellow-600'],
  'bg-warning-strongest': ['yellow-600', 'yellow-700'],
  'bg-dark': ['gray-800', 'gray-800'],
  'bg-dark-strong': ['gray-900', 'gray-700'],
  'bg-disabled': ['gray-100', 'gray-800'],
  'bg-purple': ['purple-500', 'purple-500'],
  'bg-sky': ['sky-500', 'sky-500'],
  'bg-teal': ['teal-600', 'teal-500'],
  'bg-pink': ['pink-600', 'pink-500'],
  'bg-cyan': ['cyan-500', 'cyan-500'],
  'bg-fuchsia': ['fuchsia-600', 'fuchsia-500'],
  'bg-indigo': ['indigo-600', 'indigo-500'],
  'bg-orange': ['orange-400', 'orange-400'],
  'bg-focus-ring': ['brand-200', 'brand-800'],
  'border-dark': ['gray-800', 'gray-600'],
  'border-buffer': ['white', 'gray-950'],
  'border-buffer-medium': ['white', 'gray-900'],
  'border-buffer-strong': ['white', 'gray-800'],
  'border-muted': ['gray-50', 'gray-900'],
  'border-light-subtle': ['gray-100', 'gray-900'],
  'border-light': ['gray-100', 'gray-800'],
  'border-light-medium': ['gray-100', 'gray-700'],
  'border-default-subtle': ['gray-200', 'gray-900'],
  'border-default': ['gray-200', 'gray-800'],
  'border-default-medium': ['gray-200', 'gray-700'],
  'border-default-strong': ['gray-200', 'gray-600'],
  'border-success-subtle': ['emerald-200', 'emerald-900'],
  'border-success': ['emerald-700', 'emerald-600'],
  'border-danger-subtle': ['rose-200', 'rose-900'],
  'border-danger': ['rose-600', 'rose-600'],
  'border-warning-subtle': ['yellow-200', 'yellow-900'],
  'border-warning': ['yellow-400', 'yellow-500'],
  'border-brand-subtle': ['brand-200', 'brand-800'],
  'border-brand-light': ['brand-500', 'brand-500'],
  'border-brand': ['brand-700', 'brand-600'],
  'border-dark-subtle': ['gray-800', 'gray-700'],
  'border-purple': ['purple-500', 'purple-500'],
  'border-orange': ['orange-400', 'orange-400'],
  'border-focus': ['brand-700', 'brand-300'],
  'border-info': ['brand-300', 'brand-600'],
  'text-fg-danger': ['rose-600', 'rose-500'],
  'text-fg-danger-strong': ['rose-900', 'rose-300'],
  'text-fg-warning-subtle': ['yellow-700', 'yellow-400'],
  'text-fg-warning': ['yellow-800', 'yellow-300'],
  'text-fg-warning-strong': ['yellow-950', 'yellow-200'],
  'text-fg-yellow': ['yellow-400', 'yellow-400'],
  'text-fg-info': ['brand-900', 'brand-300'],
  'text-fg-info-strong': ['brand-900', 'brand-300'],
  'text-fg-disabled': ['gray-400', 'gray-600'],
  'text-fg-purple': ['purple-600', 'purple-500'],
  'text-fg-cyan': ['cyan-600', 'cyan-500'],
  'text-fg-indigo': ['indigo-600', 'indigo-500'],
  'text-fg-pink': ['pink-600', 'pink-500'],
  'text-fg-lime': ['lime-600', 'lime-500'],
};
/**
 * Bảng màu CỐ Ý giữ dù Figma không có: đây là màu Tailwind mặc định, hex khác
 * thật (0/11 bậc trùng bảng Figma nào), dùng cho hình minh hoạ và trang /colors.
 * Ba bảng bí danh trùng hex đã xoá — thêm lại vào đây là giấu nợ.
 */
const NGOAI_FIGMA = new Set(['slate', 'zinc', 'neutral', 'stone', 'violet']);

/**
 * Tên Figma -> tên biến CSS. Hai bên cùng nghĩa, khác cách đặt tên:
 * Figma `text/text-fg-brand` -> CSS `--text-brand`;
 * Figma `bg-neutral-primary`  -> CSS `--bg-primary`.
 */
const doiTen = (t) => t.replace(/^text-fg-/, 'text-').replace(/^bg-neutral-/, 'bg-');

const DUONG_DAN = {
  prim: 'projects/olkit/src/styles/primitives.css',
  tokens: 'projects/olkit/src/styles/tokens.css',
  theme: 'projects/olkit/src/styles/theme.css',
};

/** Cắt thân một khối CSS theo selector (cân ngoặc, không nuốt khối kế). */
function khoi(src, sel) {
  const i = src.indexOf(sel + ' {');
  if (i < 0) return null;
  let d = 0;
  let j = src.indexOf('{', i);
  const bd = j;
  for (; j < src.length; j++) {
    if (src[j] === '{') d++;
    else if (src[j] === '}') {
      d--;
      if (!d) break;
    }
  }
  return src.slice(bd + 1, j);
}

/** `--color-<họ>-<bậc>: #hex` -> Map. Khai nhiều lần thì LẦN CUỐI thắng. */
function docHex(src) {
  const ra = new Map();
  for (const m of src.matchAll(/--color-([a-z]+-\d{2,3})\s*:\s*(#[0-9a-fA-F]{3,8})\s*;/g)) {
    ra.set(m[1], m[2].toLowerCase());
  }
  return ra;
}

/** `--<token>: var(--color-<primitive>)` -> Map; token trỏ hex ghi dấu HEX:. */
function docTro(than) {
  const ra = new Map();
  for (const m of than.matchAll(
    /--([a-z0-9-]+)\s*:\s*var\(--color-([a-z]+-\d{2,3}|white|black)\)/g,
  )) {
    ra.set(m[1], m[2]);
  }
  for (const m of than.matchAll(/--([a-z0-9-]+)\s*:\s*(#[0-9a-fA-F]{3,8}|rgba?\([^)]*\))\s*;/g)) {
    ra.set(m[1], 'HEX:' + m[2].toLowerCase());
  }
  return ra;
}

/**
 * Token khai thẳng `#hex` (`.dark` ghi `--text-white: #ffffff` trong khi
 * `:root` ghi `var(--color-white)`) vẫn so được: tra ngược hex về tên
 * primitive. Không tra ra thì mới bỏ qua — overlay và gradient nằm nhóm đó.
 */
function giaiHex(v, nguoc) {
  if (!String(v).startsWith('HEX:')) return v;
  return nguoc.get(String(v).slice(4)) ?? v;
}

const prim = fs.readFileSync(DUONG_DAN.prim, 'utf8');
const tokensSrc = fs.readFileSync(DUONG_DAN.tokens, 'utf8');
const themeSrc = fs.readFileSync(DUONG_DAN.theme, 'utf8');

const hexCua = docHex(prim);
hexCua.set('white', '#ffffff');
const sang = docTro(khoi(tokensSrc, ':root') ?? '');
const toi = docTro(khoi(tokensSrc, '.dark') ?? '');

/** hex -> tên primitive, để giải các token khai thẳng #hex. */
const nguoc = new Map();
for (const [ten, hex] of hexCua) if (!nguoc.has(hex)) nguoc.set(hex, ten);

// ── Mẫu thử nhúng ─────────────────────────────────────────────────────────
const hong = [];
// Mẫu thử kiểm CƠ CHẾ ĐỌC, không kiểm GIÁ TRỊ. Neo vào chính giá trị đang
// được gác thì tiêm lỗi vào file làm script exit 2 ở đây, che mất lỗi tầng A
// mà nó đáng ra phải báo — đã mắc thật khi kiểm nhạy lần đầu.
if (docHex('  --color-x-700: #AaBbCc;\n').get('x-700') !== '#aabbcc') {
  hong.push('không đọc được --color-*: #hex (hoặc không hạ chữ thường)');
}
if (hexCua.size < 150) hong.push('đọc được quá ít primitive: ' + hexCua.size);
if (docTro('--bg-x: var(--color-brand-700);').get('bg-x') !== 'brand-700') {
  hong.push('không đọc được token trỏ var(--color-*)');
}
if (sang.size < 80) hong.push('đọc được quá ít token :root: ' + sang.size);
if (!toi.size) hong.push('không cắt được khối .dark');
// Khối `:root` KHÔNG được nuốt sang `[data-theme='minimal']` phía dưới.
if ((khoi(tokensSrc, ':root') ?? '').includes("data-theme='minimal'")) {
  hong.push(':root nuốt sang khối theme thay thế');
}
if (doiTen('text-fg-brand') !== 'text-brand') hong.push('ánh xạ text-fg-* hỏng');
{
  // Token khai thẳng #ffffff phải giải ngược về `white`, nếu không `.dark`
  // ghi `--text-white: #ffffff` bị báo oan là lệch.
  const n = new Map([['#ffffff', 'white']]);
  if (giaiHex('HEX:#ffffff', n) !== 'white') hong.push('không giải ngược được hex về primitive');
  if (giaiHex('brand-700', n) !== 'brand-700') hong.push('giaiHex đụng vào giá trị không phải hex');
  if (giaiHex('HEX:#00000080', n) !== 'HEX:#00000080') hong.push('giaiHex bịa ra tên cho hex lạ');
}
if (doiTen('bg-neutral-primary') !== 'bg-primary') hong.push('ánh xạ bg-neutral-* hỏng');
if (doiTen('bg-brand') !== 'bg-brand') hong.push('ánh xạ đổi nhầm tên không cần đổi');
{
  const t = docTro('--bg-x: var(--color-brand-700);\n--bg-x: var(--color-brand-800);');
  if (t.get('bg-x') !== 'brand-800') hong.push('không lấy lần khai cuối');
}
if (hong.length) {
  console.error('SCRIPT HỎNG — mẫu thử nhúng không đạt:');
  for (const h of hong) console.error('  ' + h);
  process.exit(2);
}

// ── A. primitives.css khớp hex Figma ──────────────────────────────────────
const loiA = [];
for (const [ten, hex] of Object.entries(FIGMA_PRIMITIVE)) {
  if (!hexCua.has(ten)) loiA.push(`THIẾU  --color-${ten}  (Figma ${hex})`);
  else if (hexCua.get(ten) !== hex) {
    loiA.push(`LỆCH   --color-${ten}  figma=${hex}  css=${hexCua.get(ten)}`);
  }
}
for (const ten of hexCua.keys()) {
  if (ten === 'white' || ten in FIGMA_PRIMITIVE) continue;
  const ho = ten.split('-')[0];
  if (!NGOAI_FIGMA.has(ho)) loiA.push(`THỪA   --color-${ten}  (Figma không có bảng "${ho}")`);
}

// ── B. tokens.css trỏ đúng primitive, cả hai mode ─────────────────────────
const loiB = [];
for (const [tenFigma, [fS, fT]] of Object.entries(FIGMA_NGU_NGHIA)) {
  const k = doiTen(tenFigma);
  const cS = giaiHex(sang.get(k), nguoc);
  if (cS === undefined) {
    loiB.push(`THIẾU  --${k}  (Figma ${tenFigma})`);
    continue;
  }
  if (String(cS).startsWith('HEX:')) continue; // overlay/gradient: không so alias
  // `.dark` chỉ ghi đè token nào đổi; không có thì kế thừa `:root`.
  const cT = toi.has(k) ? giaiHex(toi.get(k), nguoc) : cS;
  if (cS !== fS) loiB.push(`sáng   --${k}  figma=${fS}  css=${cS}`);
  if (cT !== fT) loiB.push(`tối    --${k}  figma=${fT}  css=${cT}`);
}

// ── C. giá trị dự phòng trong theme.css ───────────────────────────────────
const loiC = [];
for (const m of themeSrc.matchAll(
  /--color-([a-z0-9-]+)\s*:\s*var\(--([a-z0-9-]+)\s*,\s*(#[0-9a-fA-F]{3,8})\s*\)/g,
)) {
  const [, ten, token, duPhong] = m;
  const p = sang.get(token);
  if (!p || String(p).startsWith('HEX:')) continue;
  const that = hexCua.get(p);
  if (!that) continue;
  if (that !== duPhong.toLowerCase()) {
    loiC.push(
      `--color-${ten}  var(--${token}) -> ${p}  thật=${that}  dự phòng=${duPhong.toLowerCase()}`,
    );
  }
}

console.log(
  `Đối chiếu ${Object.keys(FIGMA_PRIMITIVE).length} primitive · ` +
    `${Object.keys(FIGMA_NGU_NGHIA).length} token ngữ nghĩa × 2 mode · ` +
    `${hexCua.size - 1} màu trong primitives.css`,
);

const tong = loiA.length + loiB.length + loiC.length;
if (tong) {
  console.error(`\nKHÔNG ĐẠT: ${tong} chỗ lệch Figma\n`);
  if (loiA.length) {
    console.error(`  A. primitives.css (${loiA.length}):`);
    for (const l of loiA) console.error('     ' + l);
  }
  if (loiB.length) {
    console.error(`  B. tokens.css (${loiB.length}):`);
    for (const l of loiB) console.error('     ' + l);
  }
  if (loiC.length) {
    console.error(`  C. theme.css — giá trị dự phòng (${loiC.length}):`);
    for (const l of loiC) console.error('     ' + l);
  }
  console.error('\n  Figma là nguồn chuẩn: sửa CSS cho khớp bảng trên.');
  console.error('  Figma đổi thật thì đọc lại Plugin API và cập nhật bảng, ghi ngày.');
  process.exit(1);
}
console.log('ĐẠT: ba tầng token đều khớp Figma Variables.');
