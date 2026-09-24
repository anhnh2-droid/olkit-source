#!/usr/bin/env node
/**
 * Gác spec BẤM vào `<a routerLink>` trong khi khai `provideRouter([])`.
 *
 * Cú bấm kích hoạt điều hướng THẬT. Với mảng route rỗng thì không route nào
 * khớp, phép điều hướng thất bại BẤT ĐỒNG BỘ, và lỗi tới nơi SAU khi Vitest
 * đã huỷ TestBed — nên nó nổi lên thành `NG0205: Injector has already been
 * destroyed`, không quy được về test nào.
 *
 * Vì sao cần guard: test vẫn XANH. `app-shell.component.spec.ts` báo 34/34
 * xanh suốt trong khi Vitest kèm dòng "Errors 1" và cảnh báo
 * "This might cause false positive tests". Không ai đọc dòng đó.
 *
 * Điều kiện phải hỏi ĐỦ BA VẾ, và vế thứ ba mới là vế quyết định:
 *   1. spec khai `provideRouter([])`
 *   2. có `[routerLink]` được dựng
 *   3. spec **BẤM** vào một thẻ `<a>` — `.click()`
 *
 * Chỉ DỰNG `[routerLink]` thì vô hại, đã đo: route gốc `/` lẫn route nhiều
 * đoạn `/onluyenv4/lop-hoc-so` đều sạch khi không bấm. Bấm mới kích hoạt
 * điều hướng thật, và điều hướng thất bại BẤT ĐỒNG BỘ.
 *
 * Bản nháp đầu chỉ hỏi hai vế đầu: bắt 15 ca trong khi chỉ 1 ca vỡ thật —
 * 14 ca báo oan, đúng loại guard tệ hơn không có. Đã kiểm chéo: lib
 * 2033/2033 và docs 204/204 đều sạch với 14 ca đó.
 *
 * Cách sửa khi guard bắt: đổi sang route bắt hết.
 *   providers: [provideRouter([{ path: '**', children: [] }])]
 */
const fs = require('fs');
const path = require('path');

const CAY = ['projects/olkit/src/lib', 'src/app'];

function duyet(thuMuc, ra = []) {
  if (!fs.existsSync(thuMuc)) return ra;
  for (const e of fs.readdirSync(thuMuc, { withFileTypes: true })) {
    const f = path.join(thuMuc, e.name);
    if (e.isDirectory()) duyet(f, ra);
    else if (f.endsWith('.spec.ts')) ra.push(f);
  }
  return ra;
}

/**
 * Bỏ chú thích trước khi quét.
 *
 * Chú thích của chính guard này, và chú thích giải thích cách sửa trong các
 * spec đã sửa, đều nhắc `provideRouter([])` nguyên văn — quét thô thì spec
 * vừa sửa xong lại bị bắt lại. Thay bằng khoảng trắng CÙNG ĐỘ DÀI để số dòng
 * báo lỗi không lệch.
 */
function boChuThich(s) {
  return s
    .replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '))
    .replace(/\/\/[^\n]*/g, (m) => m.replace(/[^\n]/g, ' '));
}

/** Route rỗng: `provideRouter([])`, kể cả có khoảng trắng bên trong. */
function routerRong(s) {
  return /provideRouter\(\s*\[\s*\]\s*\)/.test(s);
}

/**
 * Spec có BẤM vào thẻ `<a>` không.
 *
 * Đây là vế quyết định, và cũng là vế dễ làm ẩu nhất. Quét cả file rồi ghép
 * "có `.click()`" với "có chữ `a` trong một `querySelector` nào đó" là SAI:
 * `app-nav.component.spec.ts` có `querySelectorAll('li a, li button')` ở dòng
 * 55 và `.click()` lên `button[aria-expanded]` ở dòng 209 — hai thứ chẳng
 * liên quan, guard vẫn ghép lại và báo oan.
 *
 * Nên phải truy CHÍNH biến được bấm: lấy tên biến trước `.click()`, rồi tìm
 * nơi khai nó và hỏi nguồn của nó có phải thẻ neo không.
 */
function coBamThe(s) {
  // Dạng 1: bấm THẲNG trên phép truy vấn — `el.querySelector('a.row').click()`.
  for (const m of s.matchAll(
    /querySelector(?:All)?\(\s*['"`]([^'"`]*)['"`][^)]*\)[^;\n]*?\.click\(\)/g,
  )) {
    if (/(^|[\s,>+~])a([\s.#[:,]|$)/.test(m[1])) return true;
  }
  // Dạng 2: bấm qua BIẾN — phải truy về nơi khai biến đó.
  for (const m of s.matchAll(
    /(?:\(([A-Za-z_$][\w$]*)[^)]*\)|([A-Za-z_$][\w$]*))\s*(?:!|\s+as\s+[\w<>]+)?\s*\.click\(\)/g,
  )) {
    const bien = m[1] || m[2];
    if (!bien) continue;
    // Kiểu ép sang HTMLAnchorElement ngay tại chỗ bấm là đủ chắc.
    if (/HTMLAnchorElement/.test(m[0])) return true;
    // Tìm nơi khai biến đó, lấy dòng khai gần nhất.
    const khai = [...s.matchAll(new RegExp('\\b(?:const|let|var)\\s+' + bien + '\\b[^\\n]*', 'g'))];
    for (const k of khai) {
      const dong = k[0];
      if (/HTMLAnchorElement/.test(dong)) return true;
      // querySelector('a'), querySelectorAll('... a ...'), locator('a')
      const q = /querySelector(?:All)?\(\s*['"`]([^'"`]*)['"`]/.exec(dong);
      if (q && /(^|[\s,>+~])a([\s.#[:,]|$)/.test(q[1])) return true;
    }
  }
  return false;
}

/**
 * Spec có dựng `[routerLink]` không.
 *
 * Kiểm CẢ HAI nguồn, vì template nằm ở hai chỗ khác nhau:
 *  - template nội tuyến ngay trong spec (component mẫu thử)
 *  - component thật mà spec `import` — đọc file `.html` anh em của nó
 *
 * Bỏ vế thứ hai thì sót đúng ca đã vỡ: `app-shell.component.spec.ts` không
 * chứa chữ `routerLink` nào, nó nằm trong `app-shell.component.html`.
 */
function coRouterLink(fileSpec, s) {
  if (/\[routerLink\]|routerLink\s*=/.test(s)) return true;
  const thuMuc = path.dirname(fileSpec);
  for (const m of s.matchAll(/from\s+'\.\/([^']+)'/g)) {
    const html = path.join(thuMuc, m[1] + '.html');
    if (
      fs.existsSync(html) &&
      /\[routerLink\]|routerLink\s*=/.test(fs.readFileSync(html, 'utf8'))
    ) {
      return true;
    }
  }
  return false;
}

// ── Mẫu thử nhúng: guard phải tự biết mình hỏng ────────────────────────────
const MAU = [
  [
    'rỗng + routerLink + BẤM thẻ a',
    'providers: [provideRouter([])] <a [routerLink]="x"> ' +
      "const row = el.querySelectorAll('#m a'); row.click()",
    true,
  ],
  // Ca then chốt: DỰNG routerLink mà KHÔNG bấm thì vô hại — đã đo.
  ['rỗng + routerLink, KHÔNG bấm', 'providers: [provideRouter([])] <a [routerLink]="x">', false],
  [
    'rỗng + bấm BUTTON (không phải thẻ a)',
    'providers: [provideRouter([])] <a [routerLink]="x"> ' +
      "const b = el.querySelector('button'); b.click()",
    false,
  ],
  ['rỗng, KHÔNG routerLink', 'providers: [provideRouter([])] el.querySelector("a").click()', false],
  [
    'có route + routerLink + bấm',
    'provideRouter([{ path: \'**\', children: [] }]) <a [routerLink]="x"> ' +
      "el.querySelector('a').click()",
    false,
  ],
  [
    'rỗng có khoảng trắng + bấm',
    'provideRouter( [ ] ) <a routerLink="/x"> el.querySelector("a.row").click()',
    true,
  ],
  // Chú thích nhắc `provideRouter([])` KHÔNG phải mã thật.
  [
    'chú thích nhắc rỗng',
    '// đừng dùng provideRouter([]) ở đây\n<a [routerLink]="x">\nel.querySelector("a").click()',
    false,
  ],
  [
    'chú thích khối nhắc rỗng',
    '/* provideRouter([]) hỏng */\n<a [routerLink]="x">\nel.querySelector("a").click()',
    false,
  ],
];
const hong = MAU.filter(([, mau, mong]) => {
  const s = boChuThich(mau);
  const dung = routerRong(s) && /\[routerLink\]|routerLink\s*=/.test(s) && coBamThe(s);
  return dung !== mong;
});
if (hong.length) {
  console.error('SCRIPT HỎNG — mẫu thử nhúng không ra kết quả mong đợi:');
  for (const [ten] of hong) console.error(`  ${ten}`);
  console.error('\nPhép quét sai, không phải mã sạch. Sửa routerRong()/boChuThich() rồi chạy lại.');
  process.exit(2);
}

let tongSpec = 0;
let coRouter = 0;
const loi = [];
for (const goc of CAY) {
  for (const f of duyet(goc)) {
    const goc0 = fs.readFileSync(f, 'utf8');
    const s = boChuThich(goc0);
    tongSpec++;
    if (!routerRong(s)) continue;
    coRouter++;
    if (!coRouterLink(f, s)) continue;
    if (!coBamThe(s)) continue;
    const dong = s.slice(0, s.search(/provideRouter\(\s*\[\s*\]\s*\)/)).split('\n').length;
    loi.push(`${f}:${dong}`);
  }
}

console.log(`Spec quét được: ${tongSpec} · dùng provideRouter([]): ${coRouter}`);
if (loi.length) {
  console.error(`\nKHÔNG ĐẠT: ${loi.length} spec BẤM vào <a routerLink> với mảng route RỖNG\n`);
  for (const l of loi) console.error('  ' + l);
  console.error('\nBấm <a routerLink> kích hoạt điều hướng THẬT; mảng route rỗng làm nó');
  console.error('thất bại bất đồng bộ, tới nơi SAU khi TestBed bị huỷ ->');
  console.error('"NG0205: Injector has already been destroyed".');
  console.error('Test vẫn XANH nên không ai thấy. Đổi sang route bắt hết:');
  console.error("  providers: [provideRouter([{ path: '**', children: [] }])]");
  process.exit(1);
}
console.log('ĐẠT: không spec nào bấm <a routerLink> với mảng route rỗng.');
