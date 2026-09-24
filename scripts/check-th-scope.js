#!/usr/bin/env node
/**
 * Mọi `<th>` trong docs app phải có `scope` (BUG-028 mục 1-2).
 *
 * `ol-table` chỉ là KHUNG — `<thead>`/`<th>` do NƠI GỌI viết, nên thiếu
 * `scope` không phải lỗi component mà là lỗi của demo và mã mẫu: người dùng
 * chép đúng cái họ đang thấy. Đo ngày 2026-09-21: 34/64 thẻ `<th>` không có
 * `scope`, riêng `table-doc.component.ts` (nơi để MÃ MẪU) chiếm 12.
 *
 * Đối chứng dương lúc đó: `doc-api-table` của chính docs app làm ĐÚNG — 12/12
 * `<th scope="col">`. Nên không phải "repo không biết scope", mà là bảng API
 * biết còn demo `ol-table` thì không.
 *
 * `scope="col"` cho `<th>` trong `<thead>`, `scope="row"` cho `<th>` mở đầu
 * một hàng trong `<tbody>` — guard kiểm cả hai chiều.
 */
const fs = require('fs');
const path = require('path');

const GOC = path.join(__dirname, '..', 'src', 'app', 'modules', 'docs');

/** Cắt trọn thẻ mở, BỎ QUA `>` nằm trong nháy (chuỗi binding hay chứa). */
function ketThe(src, start) {
  let i = start;
  let quote = null;
  while (i < src.length) {
    const c = src[i];
    if (quote) {
      if (c === quote) quote = null;
    } else if (c === '"' || c === "'") {
      quote = c;
    } else if (c === '>') {
      return i;
    }
    i++;
  }
  return -1;
}

function quet(src) {
  const loi = [];
  let i = 0;
  let tong = 0;
  while (true) {
    const m = /<th\b/.exec(src.slice(i));
    if (!m) break;
    const start = i + m.index;
    const end = ketThe(src, start);
    if (end < 0) break;
    const the = src.slice(start, end);
    tong++;
    const truoc = src.slice(0, start);
    const trongTbody = truoc.lastIndexOf('<tbody') > truoc.lastIndexOf('<thead');
    const canScope = trongTbody ? 'row' : 'col';
    const co = /\bscope\s*=\s*["']?(\w+)/.exec(the);
    if (!co) {
      loi.push({ dong: truoc.split('\n').length, can: canScope, thay: '(không có)' });
    } else if (co[1] !== canScope) {
      loi.push({ dong: truoc.split('\n').length, can: canScope, thay: co[1] });
    }
    i = end + 1;
  }
  return { tong, loi };
}

// ── Mẫu thử nhúng: kiểm CƠ CHẾ bằng mã bịa, không neo vào file thật ─────────
const hong = [];
{
  const mau = `<table><thead><tr><th>A</th><th scope="col">B</th></tr></thead>
<tbody><tr><th scope="row">C</th><th scope="col">D</th></tr></tbody></table>`;
  const r = quet(mau);
  if (r.tong !== 4) hong.push(`đếm sai: ${r.tong} thay vì 4`);
  if (r.loi.length !== 2) hong.push(`phải bắt 2 lỗi, bắt ${r.loi.length}`);
  if (!r.loi.some((x) => x.thay === '(không có)')) hong.push('bỏ sót <th> không scope');
  if (!r.loi.some((x) => x.can === 'row' && x.thay === 'col'))
    hong.push('bỏ sót <th> trong tbody dùng scope=col');
}
{
  // `>` trong chuỗi binding không được làm đứt phép cắt thẻ
  const mau = `<th [attr.title]="a > b ? 'x' : 'y'">Z</th>`;
  const r = quet(mau);
  if (r.tong !== 1) hong.push(`dấu > trong nháy làm đứt: đếm ${r.tong}`);
  if (r.loi.length !== 1) hong.push('không bắt được <th> thiếu scope khi thẻ chứa dấu >');
}
if (hong.length) {
  console.error('SCRIPT HỎNG — mẫu thử nhúng không đạt:');
  for (const h of hong) console.error('  ' + h);
  process.exit(2);
}

// ── Quét thật ──────────────────────────────────────────────────────────────
function duyet(dir, ra = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) duyet(p, ra);
    else if (/\.(html|ts)$/.test(p) && !p.endsWith('.spec.ts')) ra.push(p);
  }
  return ra;
}

const files = duyet(GOC);
let tong = 0;
const bao = [];
for (const f of files) {
  const r = quet(fs.readFileSync(f, 'utf8'));
  tong += r.tong;
  for (const l of r.loi)
    bao.push(`  ${path.relative(GOC, f)}:${l.dong}  cần scope="${l.can}", thấy ${l.thay}`);
}

console.log(`\nQuét ${files.length} file · ${tong} thẻ <th> · mẫu thử 6/6`);
if (bao.length) {
  console.log(`\nKHÔNG ĐẠT: ${bao.length} thẻ <th> sai scope (ngưỡng 0)\n`);
  for (const b of bao) console.log(b);
  console.log(`
  \`ol-table\` chỉ là KHUNG — <thead>/<th> do nơi gọi viết, nên đây là lỗi của
  DEMO và MÃ MẪU, không phải của component. Người dùng chép đúng cái đang thấy.
  scope="col" cho <th> trong <thead>, scope="row" cho <th> mở đầu hàng.`);
  process.exit(1);
}
console.log('ĐẠT: mọi thẻ <th> đều có scope đúng chiều.');
