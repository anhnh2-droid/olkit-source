#!/usr/bin/env node
/**
 * Chặn ba lỗi cùng một họ: **thứ được công bố không khớp thứ mã làm**.
 * Build xanh, test xanh, sáu guard kia xanh — không ai gác chiều này.
 *
 *   A. `input()` khai ra mà KHÔNG template nào đọc
 *      Đặt vào không có tác dụng. Đã gây 11 ca thật, nặng nhất là
 *      `ol-table.striped`/`.hoverable`: bảng API mô tả đủ tác dụng, playground
 *      có công tắc, mà class chỉ ghi `// Logic to be implemented`.
 *
 *   B. Docs bind `pgState()['x']` vào khoá KHÔNG có trong `playgroundControls`
 *      Giá trị trả `undefined`, chạy qua `$any()` nên TypeScript không bắt.
 *      Đã làm SẬP `/button-group` (`SIZE_CLASSES[undefined] is not iterable`)
 *      và làm vỡ ảnh `/gallery` (`src` là `input.required`, không mặc định).
 *
 *   D. Trang docs dùng thẻ `<ol-*>` mà KHÔNG import component tương ứng
 *      Angular standalone bỏ qua thẻ lạ **không một lời cảnh báo**: build xanh,
 *      thẻ vẫn nằm đó kèm chữ bên trong, chỉ là component không bao giờ dựng.
 *      `/tooltip` từng trưng ra một "nút" cao 24px không có `<button>` nào.
 *
 *   C. Một thẻ mang thuộc tính TRÙNG (bind-vs-bind, hoặc bind-vs-tĩnh)
 *      Angular gộp, cái sau thắng, cái trước mất im lặng. `/gallery` có cả
 *      `[src]` rỗng lẫn `src=` tĩnh nên ra `src=""`.
 *
 *   node scripts/check-input-chet.js
 */
const fs = require('fs');
const path = require('path');

const GOC = path.join(__dirname, '..');
const LIB = path.join(GOC, 'projects/olkit');
const DOCS = path.join(GOC, 'src/app/modules/docs');

/**
 * Miễn trừ, mỗi dòng phải kèm lý do đo được. Đặt ở ĐIỂM GOM để khỏi rải rác.
 */
const BO_QUA = {
  // Chưa có ca nào. Thêm vào đây thì phải ghi rõ đã đo cái gì.
};

function duyet(thuMuc, loc, ra = []) {
  if (!fs.existsSync(thuMuc)) return ra;
  for (const ten of fs.readdirSync(thuMuc)) {
    const p = path.join(thuMuc, ten);
    if (fs.statSync(p).isDirectory()) duyet(p, loc, ra);
    else if (loc(ten)) ra.push(p);
  }
  return ra;
}

/** Thẻ mở nhiều dòng, nhận biết chuỗi nháy — `>` trong `"a > b"` không tính. */
function theMo(s) {
  const ra = [];
  for (let i = 0; i < s.length; i++) {
    if (s[i] !== '<' || !/[a-zA-Z]/.test(s[i + 1] || '')) continue;
    let j = i + 1;
    let nhay = null;
    while (j < s.length) {
      const c = s[j];
      if (nhay) {
        if (c === nhay) nhay = null;
      } else if (c === '"' || c === "'") nhay = c;
      else if (c === '>') break;
      j++;
    }
    if (j < s.length) ra.push(s.slice(i, j + 1));
    i = j;
  }
  return ra;
}

// ───────────────────────── A. input chết ─────────────────────────
const loiA = [];
let soComponent = 0;
for (const ts of duyet(LIB, (n) => n.endsWith('.component.ts') && !n.endsWith('.spec.ts'))) {
  soComponent++;
  const s = fs.readFileSync(ts, 'utf8');
  // Gom mọi file cùng thư mục: template có thể nằm ở .html anh em, và
  // component con trong cùng thư mục cũng có thể đọc input của nhau.
  const than = fs
    .readdirSync(path.dirname(ts))
    .filter((n) => /\.(ts|html)$/.test(n) && !n.endsWith('.spec.ts'))
    .map((n) => fs.readFileSync(path.join(path.dirname(ts), n), 'utf8'))
    .join('\n');

  for (const m of s.matchAll(
    /(?:readonly\s+)?(\w+)\s*=\s*(?:input|model)(?:\.required)?\s*(?:<[\s\S]*?>)?\s*\(/g,
  )) {
    const ten = m[1];
    const khoa = `${path.relative(LIB, ts)}:${ten}`;
    if (BO_QUA[khoa]) continue;
    // Đọc = gọi `ten()`. Hai dương tính giả phải trừ:
    //   `[(ngModel)]="ten"`  — ràng buộc hai chiều, không có dấu ngoặc
    //   `[x]="ten"`          — truyền thẳng signal, cũng không có ngoặc
    const goi = new RegExp(`\\b${ten}\\s*\\(`).test(than);
    const haiChieu = new RegExp(`\\[\\(?\\w+\\)?\\]\\s*=\\s*"${ten}"`).test(than);
    const ngModel = new RegExp(`ngModel\\)\\]\\s*=\\s*"${ten}"`).test(than);
    if (!goi && !haiChieu && !ngModel) loiA.push(khoa);
  }
}

// ─────────────── B. docs bind vào khoá không có control ───────────────
const loiB = [];
let soTrang = 0;
for (const d of fs.existsSync(DOCS) ? fs.readdirSync(DOCS) : []) {
  const thu = path.join(DOCS, d);
  if (!fs.statSync(thu).isDirectory()) continue;
  const tep = fs.readdirSync(thu).filter((n) => /\.component\.(ts|html)$/.test(n));
  const tat = tep.map((n) => fs.readFileSync(path.join(thu, n), 'utf8')).join('\n');
  if (!tat.includes('<app-doc-playground')) continue;
  soTrang++;
  const mKhoi = tat.match(/playgroundControls: PlaygroundControl\[\] = \[([\s\S]*?)\n {2}\];/);
  const control = new Set(mKhoi ? [...mKhoi[1].matchAll(/name:\s*'(\w+)'/g)].map((x) => x[1]) : []);
  for (const m of tat.matchAll(/pgState\(\)\['(\w+)'\]/g)) {
    if (!control.has(m[1])) loiB.push(`${d}: pgState()['${m[1]}'] — không có control`);
  }
}

// ───────────── C. thuộc tính trùng trên cùng một thẻ ─────────────
const loiC = [];
let soThe = 0;
for (const f of [
  ...duyet(LIB, (n) => n.endsWith('.html')),
  ...duyet(DOCS, (n) => n.endsWith('.html')),
]) {
  for (const the of theMo(fs.readFileSync(f, 'utf8'))) {
    // Quét MỌI thẻ, không chỉ `ol-*`: `/gallery` từng có `<a [href] [href]>`
    // và lượt kiểm đầu của guard này bỏ lọt vì chỉ khoanh vùng component.
    if (!/^<[a-zA-Z][\w-]*/.test(the)) continue;
    soThe++;
    // `[class.X]` và `[style.X]` KHÔNG tính: Angular GỘP chúng với thuộc
    // tính tĩnh cùng tên chứ không đè, và `[class.X]` trùng nhau đã có
    // `check:binding` gác riêng. Mẫu `\[(\w+)\]` đọc `[class.flex]` thành
    // `[class]` vì `\w` không ăn dấu chấm — lượt đầu báo 46 dương tính giả,
    // đo DOM `ol-progress` mới lộ (class tĩnh `w-full` vẫn còn nguyên).
    const dem = {};
    // Đếm trên thẻ đã XOÁ GIÁ TRỊ thuộc tính: `label="Ngày thi ([appendTo]=&quot;null&quot;)"`
    // ở modal-doc là CHỮ trong nhãn, bản trước đếm nó thành binding thứ hai (đo 2026-12-07).
    const khung = boGiaTri(the);
    for (const m of khung.matchAll(/\[([\w.-]+)\]\s*=/g)) {
      const k = m[1];
      if (k.includes('.') || k === 'class' || k === 'style') continue;
      dem[k] = (dem[k] || 0) + 1;
    }
    const tinh = new Set([...khung.matchAll(/(?:^|\s)([\w-]+)\s*=/g)].map((m) => m[1]));
    const ten = the.match(/^<([\w-]+)/)[1];
    for (const [k, n] of Object.entries(dem)) {
      if (n > 1) loiC.push(`${path.relative(GOC, f)} <${ten}> [${k}] xuất hiện ${n} lần`);
      else if (tinh.has(k)) loiC.push(`${path.relative(GOC, f)} <${ten}> có cả [${k}] và ${k}=`);
    }
  }
}

// ───────── D. docs dùng thẻ ol-* mà không import ─────────
const loiD = [];
let soTrangD = 0;
for (const d of fs.existsSync(DOCS) ? fs.readdirSync(DOCS) : []) {
  const thu = path.join(DOCS, d);
  if (!fs.statSync(thu).isDirectory()) continue;
  const fHtml = fs.readdirSync(thu).find((n) => n.endsWith('.component.html'));
  const fTs = fs.readdirSync(thu).find((n) => n.endsWith('.component.ts'));
  if (!fHtml || !fTs) continue;
  soTrangD++;
  const html = fs.readFileSync(path.join(thu, fHtml), 'utf8');
  const ts = fs.readFileSync(path.join(thu, fTs), 'utf8');
  const mImp = ts.match(/imports:\s*\[([\s\S]*?)\]/);
  const imp = mImp ? mImp[1] : '';
  // Chỉ lấy thẻ THẬT: `<ol-x` mở đầu một thẻ, không nằm trong giá trị thuộc
  // tính. `description="Thêm <ol-toast-container /> vào app.html"` là CHỮ,
  // không phải thẻ — lượt quét đầu bắt nhầm đúng ca này.
  // Đọc từng ký tự để biết vị trí nào đang nằm TRONG chuỗi thuộc tính. Bản đầu
  // đếm nháy kép trong cửa sổ 400 ký tự trước đó — cửa sổ cắt giữa chừng nên
  // chẵn/lẻ sai ngẫu nhiên, guard bỏ qua đúng cái thẻ cần bắt.
  const trongChuoi = new Array(html.length).fill(false);
  let nhay = null;
  for (let i = 0; i < html.length; i++) {
    const c = html[i];
    if (nhay) {
      trongChuoi[i] = true;
      if (c === nhay) nhay = null;
    } else if (c === '"' || c === "'") {
      nhay = c;
      trongChuoi[i] = true;
    }
  }
  const the = new Set();
  for (const m of html.matchAll(/<(ol-[\w-]+)(?=[\s/>])/g)) {
    if (trongChuoi[m.index]) continue;
    the.add(m[1]);
  }
  for (const sel of [...the].sort()) {
    const cls =
      'Ol' +
      sel
        .slice(3)
        .split('-')
        .map((w) => w[0].toUpperCase() + w.slice(1))
        .join('');
    // tên class có thể lệch (ol-tree-node -> OlTreeNodeItem) nên khớp tiền tố
    if (new RegExp(`\\b${cls}\\w*\\b`).test(imp)) continue;
    loiD.push(`${d}: <${sel}> dùng mà không import (cần ${cls})`);
  }
}

/** Thẻ mở với mọi giá trị thuộc tính `="…"`/`='…'` đã xoá rỗng. */
function boGiaTri(the) {
  return the.replace(/=\s*"[^"]*"/g, '=""').replace(/=\s*'[^']*'/g, "=''");
}

// ───────── ĐỐI CHỨNG trong chính script ─────────
// Mẫu hỏng và cây mã sạch trông giống hệt nhau khi lệnh quét hỏng.
const MAU_A_XAU = `export class X { readonly abc = input<string>(''); }`;
const MAU_A_TOT = `export class X { readonly abc = input<string>(''); }\n<p>{{ abc() }}</p>`;
const doA = (ma, than) =>
  [
    ...ma.matchAll(
      /(?:readonly\s+)?(\w+)\s*=\s*(?:input|model)(?:\.required)?\s*(?:<[\s\S]*?>)?\s*\(/g,
    ),
  ].filter((m) => !new RegExp(`\\b${m[1]}\\s*\\(`).test(than)).length > 0;

const MAU_C_XAU = `<ol-x [a]="1" [b]="2" [a]="3">`;
const MAU_C_NHAN = `<ol-x label="Ngày ([a]=&quot;null&quot;)" [a]="null">`;
const MAU_C_TOT = `<ol-x [a]="p > 1" [b]="2">`;
const doC = (t) => {
  const d = {};
  for (const m of boGiaTri(theMo(t)[0]).matchAll(/\[(\w+)\]\s*=/g)) d[m[1]] = (d[m[1]] || 0) + 1;
  return Object.values(d).some((n) => n > 1);
};

const hong = [];
if (!doA(MAU_A_XAU, MAU_A_XAU)) hong.push('A: không bắt được input chết mẫu');
if (doA(MAU_A_TOT, MAU_A_TOT)) hong.push('A: báo nhầm input đang dùng');
if (!doC(MAU_C_XAU)) hong.push('C: không bắt được thẻ trùng mẫu');
if (doC(MAU_C_TOT)) hong.push('C: báo nhầm thẻ sạch (dấu > trong chuỗi)');
if (doC(MAU_C_NHAN)) hong.push('C: đếm cả chữ `[a]=` nằm trong giá trị thuộc tính');
if (soComponent < 90) hong.push(`A: chỉ quét ${soComponent} component (phải > 90)`);
if (soTrang < 30) hong.push(`B: chỉ quét ${soTrang} trang playground (phải > 30)`);
if (soThe < 2000) hong.push(`C: chỉ quét ${soThe} thẻ (phải > 2000)`);
if (soTrangD < 50) hong.push(`D: chỉ quét ${soTrangD} trang docs (phải > 50)`);
if (hong.length) {
  console.error('SCRIPT HỎNG — đối chứng thất bại:');
  for (const h of hong) console.error(`  ${h}`);
  process.exit(2);
}

console.log(
  `Quét ${soComponent} component · ${soTrang} trang playground · ${soThe} thẻ · ${soTrangD} trang · đối chứng 4/4`,
);

const tong = loiA.length + loiB.length + loiC.length + loiD.length;
if (tong) {
  if (loiA.length) {
    console.error(`\nKHÔNG ĐẠT — ${loiA.length} input khai ra mà không template nào đọc:`);
    for (const x of loiA) console.error(`  ${x}`);
    console.error('  → hiện thực nó, hoặc gỡ khỏi API (đổi public API thì phải hỏi).');
  }
  if (loiB.length) {
    console.error(`\nKHÔNG ĐẠT — ${loiB.length} chỗ bind vào khoá không có control:`);
    for (const x of loiB) console.error(`  ${x}`);
    console.error('  → thêm control, hoặc bỏ binding và dùng giá trị tĩnh.');
  }
  if (loiC.length) {
    console.error(`\nKHÔNG ĐẠT — ${loiC.length} thẻ có thuộc tính trùng:`);
    for (const x of loiC) console.error(`  ${x}`);
    console.error('  → Angular gộp, cái sau thắng. Giữ đúng một.');
  }
  if (loiD.length) {
    console.error(`\nKHÔNG ĐẠT — ${loiD.length} thẻ ol-* dùng mà không import:`);
    for (const x of loiD) console.error(`  ${x}`);
    console.error('  → Angular standalone bỏ qua thẻ lạ KHÔNG cảnh báo; build vẫn xanh.');
  }
  process.exit(1);
}
console.log(
  'ĐẠT: 0 input chết · 0 khoá thiếu control · 0 thẻ trùng thuộc tính · 0 thẻ thiếu import.',
);
