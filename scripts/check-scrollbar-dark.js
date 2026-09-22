#!/usr/bin/env node
/**
 * Gác THANH CUỘN PHẢI ĐỔI MÀU THEO CHẾ ĐỘ SÁNG/TỐI.
 *
 * `color-scheme` là thứ DUY NHẤT nói cho trình duyệt biết trang đang sáng hay
 * tối. Nó đổi màu những phần do TRÌNH DUYỆT vẽ, không phải CSS của ta: thanh
 * cuộn, mũi tên `<select>`, nút tăng giảm `<input type=number>`, lịch của
 * `<input type=date>`, nền ô nhập tự điền.
 *
 * ĐO TRÊN CHROME ngày 2026-09-22, trang `/select` ở chế độ tối, TRƯỚC khi sửa:
 *
 *   getComputedStyle(html).colorScheme  →  "normal"
 *
 * Nên trình duyệt vẽ thanh cuộn SÁNG trên nền tối — ba vệt trắng chói ở mép
 * phải trang, cạnh sidebar và trong cột thuộc tính playground.
 *
 * SAU khi sửa:
 *
 *   sáng  color-scheme: light  ·  tay cuộn rgb(229,231,235) = gray-200
 *   tối   color-scheme: dark   ·  tay cuộn rgb(74,85,101)   = gray-600
 *
 * Guard này kiểm BỐN chiều, vì mỗi chiều hỏng một kiểu khác nhau:
 *
 *   1. `color-scheme` có mặt ở CẢ `:root` lẫn `.dark`
 *   2. hai khối khai GIÁ TRỊ KHÁC NHAU — khai cùng `light` cũng qua được
 *      chiều 1 nhưng thanh cuộn không bao giờ đổi màu
 *   3. kiểu dáng khai đủ hai cú pháp (`scrollbar-*` chuẩn và `::-webkit-*`),
 *      vì không trình duyệt nào hiểu đủ cả hai
 *   4. token dùng phải TỒN TẠI — suýt dùng `--border-strong`, quét ra 0 lượt
 *      khai, tức token ma: `var()` rơi về giá trị dự phòng và không đổi theo
 *      chế độ
 *
 * Mẫu thử nhúng kiểm CƠ CHẾ cắt khối, không neo vào giá trị đang gác — neo
 * vào đó thì tiêm lỗi làm `exit 2` và che mất lỗi thật.
 */

const { readFileSync, existsSync } = require('node:fs');
const { join } = require('node:path');

const STYLE_DIR = join(process.cwd(), 'projects/olkit/src/styles');
const TOKENS = join(STYLE_DIR, 'tokens.css');
const ISOLATION = join(STYLE_DIR, 'isolation.css');
const LAYOUT = join(STYLE_DIR, 'layout.css');

/**
 * Xoá chú thích CSS, giữ nguyên số dòng.
 *
 * Bắt buộc: chú thích trong `tokens.css` có nhắc `color-scheme: normal` để tả
 * lỗi cũ, nên regex quét thô bắt trúng chữ trong văn xuôi và báo sai. Guard
 * đầu tiên tôi viết đã dính đúng bẫy này.
 */
function stripComments(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '));
}

/** Cắt lấy nội dung một khối CSS theo selector mở đầu, đếm ngoặc lồng nhau. */
function blockOf(css, selector) {
  const start = css.indexOf(selector + ' {');
  if (start < 0) return '';
  let depth = 0;
  for (let i = css.indexOf('{', start); i < css.length; i++) {
    if (css[i] === '{') depth++;
    else if (css[i] === '}') {
      depth--;
      if (depth === 0) return css.slice(start, i);
    }
  }
  return '';
}

/* --------------------------------------------------------------------------
   MẪU THỬ: kiểm chính hàm cắt khối, trên chuỗi tự dựng.

   Không dùng nội dung file thật: neo vào đó thì mọi thay đổi hợp lệ trong
   tokens.css đều làm guard `exit 2`, che mất lỗi thật.
   -------------------------------------------------------------------------- */
function selfTest() {
  const mau = `:root { --a: 1; }\n.dark { --a: 2; .con { --b: 3; } }\n`;
  const loi = [];
  if (!blockOf(mau, ':root').includes('--a: 1')) loi.push('cắt :root sai');
  if (!blockOf(mau, '.dark').includes('--b: 3')) loi.push('cắt khối lồng nhau sai');
  if (blockOf(mau, '.khong-co') !== '') loi.push('selector không có phải trả rỗng');

  // Chú thích phải bị xoá, và số dòng phải giữ nguyên.
  const coChuThich = ':root {\n  /* color-scheme: normal trong văn xuôi */\n  --a: 1;\n}';
  const daLoc = stripComments(coChuThich);
  if (/normal/.test(daLoc)) loi.push('stripComments không xoá được chữ trong chú thích');
  if (daLoc.split('\n').length !== coChuThich.split('\n').length)
    loi.push('stripComments làm lệch số dòng');
  return loi;
}

const loiMauThu = selfTest();
if (loiMauThu.length) {
  console.error('MẪU THỬ HỎNG — guard không đáng tin:\n  ' + loiMauThu.join('\n  '));
  process.exit(2);
}

for (const f of [TOKENS, ISOLATION, LAYOUT]) {
  if (!existsSync(f)) {
    console.error(`KHÔNG ĐỌC ĐƯỢC ${f} — guard không chạy được.`);
    process.exit(2);
  }
}

const tokens = stripComments(readFileSync(TOKENS, 'utf8'));
const isolationRaw = readFileSync(ISOLATION, 'utf8');
const isolation = stripComments(isolationRaw);
const layout = stripComments(readFileSync(LAYOUT, 'utf8'));

const rootBlock = blockOf(tokens, ':root');
const darkBlock = blockOf(tokens, '.dark');

// Đối chứng dương: cắt được khối thật, nếu không mọi phép kiểm dưới sai âm.
if (rootBlock.length < 200 || darkBlock.length < 200) {
  console.error('CẮT KHỐI HỎNG: :root hoặc .dark quá ngắn — guard không đáng tin.');
  process.exit(2);
}

const errors = [];

// 1 + 2. color-scheme ở cả hai khối, và khác giá trị
const schemeLight = rootBlock.match(/color-scheme:\s*([\w-]+)/)?.[1];
const schemeDark = darkBlock.match(/color-scheme:\s*([\w-]+)/)?.[1];

if (!schemeLight) errors.push('`:root` thiếu `color-scheme` — thanh cuộn không biết trang sáng');
if (!schemeDark) errors.push('`.dark` thiếu `color-scheme` — thanh cuộn vẫn SÁNG ở chế độ tối');
if (schemeLight && schemeDark && schemeLight === schemeDark) {
  errors.push(
    `hai khối cùng khai \`color-scheme: ${schemeLight}\` — thanh cuộn không bao giờ đổi màu`,
  );
}
if (schemeLight && schemeLight !== 'light')
  errors.push(`\`:root\` khai \`color-scheme: ${schemeLight}\`, phải là \`light\``);
if (schemeDark && schemeDark !== 'dark')
  errors.push(`\`.dark\` khai \`color-scheme: ${schemeDark}\`, phải là \`dark\``);

// 3. kiểu dáng đủ hai cú pháp
const CAN_CO = [
  ['scrollbar-color:', 'cú pháp chuẩn — Firefox và Chrome 121+'],
  ['scrollbar-width:', 'bề rộng chuẩn'],
  ['::-webkit-scrollbar-thumb', 'tay cuộn — Safari và Chrome cũ'],
  ['::-webkit-scrollbar-track', 'rãnh cuộn'],
  ['::-webkit-scrollbar-corner', 'góc giao hai thanh — bỏ qua thì Safari vẽ ô TRẮNG'],
];
for (const [chuoi, nghia] of CAN_CO) {
  if (!isolation.includes(chuoi)) errors.push(`isolation.css thiếu \`${chuoi}\` (${nghia})`);
}

// 4. token dùng phải tồn tại
const allDeclared = tokens + layout;
const usedTokens = [
  ...new Set(
    [...isolation.matchAll(/var\((--[\w-]+)/g)]
      .map((m) => m[1])
      .filter((t) => /border|text|radius|bg/.test(t)),
  ),
];
const ghost = usedTokens.filter((t) => !new RegExp(`^\\s*${t}:`, 'm').test(allDeclared));
for (const t of ghost) {
  errors.push(`token ma \`${t}\`: dùng trong isolation.css nhưng KHÔNG khai ở đâu`);
}

// Token của thanh cuộn phải có ở CẢ hai khối, nếu không chỉ đúng một chế độ.
const scrollbarTokens = [
  ...new Set(
    [...isolation.slice(isolationRaw.indexOf('THANH CUỘN')).matchAll(/var\((--[\w-]+)/g)].map(
      (m) => m[1],
    ),
  ),
].filter((t) => /border|text/.test(t));
for (const t of scrollbarTokens) {
  const coSang = new RegExp(`^\\s*${t}:`, 'm').test(rootBlock);
  const coToi = new RegExp(`^\\s*${t}:`, 'm').test(darkBlock);
  if (!coSang || !coToi) {
    errors.push(
      `\`${t}\` chỉ khai ở ${coSang ? ':root' : '.dark'} — thanh cuộn chỉ đúng một chế độ`,
    );
  }
}

console.log(
  `Quét ${[TOKENS, ISOLATION, LAYOUT].length} file CSS · ` +
    `${usedTokens.length} token dùng · ${scrollbarTokens.length} token của thanh cuộn`,
);

if (errors.length) {
  console.error(`\nKHÔNG ĐẠT: ${errors.length} lỗi\n`);
  for (const e of errors) console.error('  ' + e);
  console.error(
    '\n  `color-scheme` phải có ở CẢ `:root` lẫn `.dark`, và khai hai giá trị khác nhau.',
  );
  console.error(
    '  Token dùng cho thanh cuộn phải khai ở cả hai khối, nếu không nó chỉ đúng một chế độ.',
  );
  process.exit(1);
}

console.log('ĐẠT: thanh cuộn đổi màu theo chế độ, token đều có thật.');
