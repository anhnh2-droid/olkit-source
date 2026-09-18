#!/usr/bin/env node
/**
 * Tìm thẻ vừa có class TĨNH vừa có `[class.X]` ĐÈ CÙNG NHÓM thuộc tính.
 * Thắng thua theo thứ tự luật CSS, không theo thứ tự viết — đã ra lỗi thật:
 * nút lọc /icons chữ trắng trên nền sáng, tương phản 1,05.
 */
const fs = require('fs');
const path = require('path');

/** Tiền tố nào coi là "cùng nhóm" — đè nhau thì hỏng. */
const NHOM = [
  ['bg-', /^bg-/],
  // `text-[11px]` là CỠ CHỮ tuỳ chỉnh, không phải màu.
  [
    'text-mau',
    /^text-(?!(\d?xs|sm|base|lg|\dxl|xl|left|right|center|justify|start|end|wrap|nowrap|ellipsis|clip|balance|pretty|top|bottom|middle)(?:$|-))(?!\[)/,
  ],
  ['border-mau', /^border-(?!\d|t|r|b|l|x|y|solid|dashed|dotted|none|collapse|separate)/],
];

// ── Mẫu thử nhúng: kiểm CƠ CHẾ ────────────────────────────────────────
const hong = [];
{
  const mau = `<button [class.bg-brand]="x" class="bg-neutral-secondary text-body">`;
  const r = quetChuoi(mau, 'mau.html');
  if (r.length !== 1) hong.push('không bắt được ca bg- đè nhau: ' + r.length);
}
{
  // KHÔNG được báo: class tĩnh và binding khác nhóm
  const mau = `<button [class.hidden]="x" class="bg-neutral-secondary">`;
  const r = quetChuoi(mau, 'mau2.html');
  if (r.length !== 0) hong.push('sai dương với class khác nhóm: ' + r.length);
}
{
  // KHÔNG được báo: chỉ có binding, không có tĩnh cùng nhóm
  const mau = `<button [class.bg-brand]="x" class="rounded-full px-3">`;
  const r = quetChuoi(mau, 'mau3.html');
  if (r.length !== 0) hong.push('sai dương khi không có tĩnh cùng nhóm: ' + r.length);
}
{
  // text-xs KHÔNG phải màu -> không được coi là cùng nhóm với text-white
  const mau = `<button [class.text-white]="x" class="text-xs">`;
  const r = quetChuoi(mau, 'mau4.html');
  if (r.length !== 0) hong.push('nhầm text-xs là màu chữ: ' + r.length);
}
{
  // text-2xs là CỠ CHỮ, không phải màu
  const r = quetChuoi('<b [class.text-2xs]="x" class="text-body">', 'mau5.html');
  if (r.length !== 0) hong.push('nham text-2xs la mau chu: ' + r.length);
}
{
  // biến thể có điều kiện không đè trạng thái thường
  const r = quetChuoi(
    '<b [class.peer-checked:bg-brand]="x" class="bg-neutral-tertiary">',
    'mau6.html',
  );
  if (r.length !== 0) hong.push('nham peer-checked: la de: ' + r.length);
}
{
  const r = quetChuoi('<b [class.text-body]="x" class="text-[11px]">', 'mau7.html');
  if (r.length !== 0) hong.push('nham text-[11px] la mau chu: ' + r.length);
}
if (hong.length) {
  console.error('SCRIPT HỎNG — mẫu thử nhúng không đạt:');
  for (const h of hong) console.error('  ' + h);
  process.exit(2);
}

function quetChuoi(s, ten) {
  const loi = [];
  // bắt trọn thẻ mở, kể cả nhiều dòng
  for (const m of s.matchAll(/<[a-zA-Z][\w-]*((?:\s+[^<>]*?)?)>/g)) {
    const attr = m[1];
    if (!attr) continue;
    const bind = [...attr.matchAll(/\[class\.([\w:-]+)\]/g)].map((x) => x[1]);
    if (!bind.length) continue;
    const tinhM = attr.match(/(?:^|\s)class="([^"]*)"/);
    if (!tinhM) continue;
    const tinh = tinhM[1].split(/\s+/).filter(Boolean);
    for (const [tenNhom, re] of NHOM) {
      // Biến thể CÓ ĐIỀU KIỆN (hover:, peer-checked:, group-*) chỉ áp khi điều
      // kiện xảy ra, nên không đè class tĩnh của trạng thái thường.
      const b = bind.filter((x) => !x.includes(':') && re.test(x));
      const t = tinh.filter((x) => re.test(x.replace(/^[\w-]+:/, '')) && !x.includes(':'));
      if (b.length && t.length) {
        loi.push({ ten, nhom: tenNhom, bind: b.join(' '), tinh: t.join(' ') });
      }
    }
  }
  return loi;
}

// ── Quét thật ─────────────────────────────────────────────────────────
const GOC = ['projects/olkit/src/lib', 'src/app'];
const ra = [];
let soTep = 0;
(function duyet(ds) {
  for (const d of ds) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) {
        duyet([p]);
        continue;
      }
      if (!/\.(ts|html)$/.test(p) || p.includes('.spec.')) continue;
      soTep++;
      ra.push(...quetChuoi(fs.readFileSync(p, 'utf8'), p));
    }
  }
})(GOC);

console.log(`Quét ${soTep} tệp · mẫu thử 7/7`);
if (ra.length) {
  console.error(`\nKHÔNG ĐẠT: ${ra.length} thẻ có class tĩnh và [class.X] ĐÈ cùng nhóm\n`);
  for (const l of ra)
    console.error(`  ${l.ten}\n    nhóm ${l.nhom}: tĩnh "${l.tinh}" vs binding "${l.bind}"`);
  console.error(
    '\n  Gộp vào MỘT chuỗi (computed hoặc hàm trả class), đừng trộn tĩnh với [class.X].',
  );
  process.exit(1);
}
console.log('ĐẠT: không thẻ nào trộn class tĩnh với binding cùng nhóm.');
