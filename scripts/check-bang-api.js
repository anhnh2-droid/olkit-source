#!/usr/bin/env node
/**
 * Gác bảng API trong docs: mỗi dòng `DocApiProperty` phải ứng với một
 * `input()`/`model()`/`output()` có thật của họ component tương ứng.
 *
 * Bảng hứa thứ không có là lỗi âm thầm nhất trong docs: người đọc viết theo,
 * Angular coi thuộc tính lạ là attribute HTML và **build vẫn xanh**, nhưng
 * không có hiệu lực gì. Đã xảy ra hai lần:
 *
 *   /table       `bordered`, `compact`  — chưa bao giờ tồn tại, Figma cũng không có
 *   /list-group  `bordered`, `flush`, `interactive` — cùng bệnh (2026-09-15)
 *
 * HỌ COMPONENT nhóm theo THƯ MỤC, không theo tiền tố tên: `ol-chat-container`
 * nằm trong `chat-bubble/`, `ol-step-item` nằm trong `stepper/`. Nhóm bằng
 * tiền tố `ol-<tên>-` bỏ sót đúng những ca đó và báo oan 8 dòng.
 *
 * Trang -> component chính suy từ TÊN THƯ MỤC docs, không phải "thẻ ol-* nhiều
 * nhất trong template": /drawer có nhiều `<ol-button>` hơn `<ol-drawer>`.
 */
const fs = require('fs');
const path = require('path');

function duyet(thuMuc, re, ra = []) {
  for (const e of fs.readdirSync(thuMuc, { withFileTypes: true })) {
    const f = path.join(thuMuc, e.name);
    if (e.isDirectory()) duyet(f, re, ra);
    else if (re.test(f) && !f.endsWith('.spec.ts')) ra.push(f);
  }
  return ra;
}

/** selector -> {thuMuc, tên input/model/output} */
function traLib() {
  const bang = new Map();
  for (const f of duyet('projects/olkit/src/lib', /\.ts$/)) {
    const src = fs.readFileSync(f, 'utf8');
    const m = src.match(/selector:\s*'(ol-[a-z-]+)'/);
    if (!m) continue;
    const ten = new Set();
    for (const x of src.matchAll(
      /(?:readonly\s+)?([a-zA-Z0-9_]+)\s*=\s*(?:input|model|output)(?:\.required)?\s*[<(]/g,
    )) {
      ten.add(x[1]);
    }
    for (const x of src.matchAll(/alias:\s*'([a-zA-Z0-9_]+)'/g)) ten.add(x[1]);
    for (const x of src.matchAll(/@Input\([^)]*\)\s*(?:set\s+)?([a-zA-Z0-9_]+)/g)) ten.add(x[1]);
    bang.set(m[1], { thuMuc: path.dirname(f), ten });
  }
  return bang;
}

/** Các mảng `…ApiProperties: DocApiProperty[]` và tên thuộc tính trong đó. */
function bangApiCua(src) {
  const ra = new Map();
  for (const m of src.matchAll(/readonly\s+(\w*[Aa]pi\w*)\s*:\s*DocApiProperty\[\]\s*=\s*\[/g)) {
    let i = src.indexOf('[', m.index + m[0].length - 1);
    let d = 0;
    let j = i;
    for (; j < src.length; j++) {
      if (src[j] === '[') d++;
      else if (src[j] === ']') {
        d--;
        if (!d) break;
      }
    }
    ra.set(
      m[1],
      [...src.slice(i, j).matchAll(/name:\s*'([^']+)'/g)].map((x) => x[1]),
    );
  }
  return ra;
}

const bang = traLib();

// ── Mẫu thử nhúng ─────────────────────────────────────────────────────────
const hong = [];
if (!bang.get('ol-button')?.ten.has('size')) hong.push('không tra được input của ol-button');
if (!bang.get('ol-chat-container')?.ten.has('title')) hong.push('không tra được ol-chat-container');
// hai selector khác tiền tố nhưng CÙNG thư mục — đây là điểm bản nháp sai
if (bang.get('ol-chat-container')?.thuMuc !== bang.get('ol-chat-bubble')?.thuMuc) {
  hong.push('ol-chat-container và ol-chat-bubble phải chung thư mục');
}
const mauBang = bangApiCua(
  `readonly xApiProperties: DocApiProperty[] = [{ name: 'a' }, { name: 'b' }];`,
);
if (mauBang.get('xApiProperties')?.join(',') !== 'a,b')
  hong.push('không cắt được mảng DocApiProperty');

/** Gom tên của cả họ (mọi selector cùng thư mục) — chính vòng lặp dùng ở dưới. */
function hoCua(selChinh) {
  const thuMuc = bang.get(selChinh)?.thuMuc;
  const ra = new Set();
  for (const [, v] of bang) if (v.thuMuc === thuMuc) for (const x of v.ten) ra.add(x);
  return ra;
}
// Gác chính vòng gom họ: `title` chỉ có ở `ol-chat-container` và `subtitle`
// chỉ có ở `ol-step-item` — hai selector KHÁC tiền tố với component chính của
// trang. Vòng gom hỏng (nhóm theo tiền tố, hoặc không nhóm) là hai mẫu này
// trượt ngay. Bản nháp thiếu mục này: gãy vòng gom vẫn "chạy được", chỉ khác
// là báo 256 dòng sai dương — người đọc tưởng docs hỏng chứ không phải script.
if (!hoCua('ol-chat-bubble').has('title')) {
  hong.push('vòng gom họ không lấy được input của ol-chat-container');
}
if (!hoCua('ol-stepper').has('subtitle')) {
  hong.push('vòng gom họ không lấy được input của ol-step-item');
}
if (hong.length) {
  console.error('SCRIPT HỎNG — mẫu thử nhúng không đạt:');
  for (const h of hong) console.error('  ' + h);
  process.exit(2);
}

// ── Quét thật ─────────────────────────────────────────────────────────────
const loi = [];
let soTrang = 0;
for (const f of duyet('src/app/modules/docs', /-doc\.component\.ts$/)) {
  const src = fs.readFileSync(f, 'utf8');
  const trang = f.replace('src/app/modules/docs/', '').split('/')[0];
  const ten = trang.replace(/-doc$/, '');
  const chinh = ['ol-' + ten, 'ol-' + ten.replace(/s$/, '')].find((x) => bang.has(x));
  if (!chinh) continue;
  soTrang++;
  // họ = mọi selector CÙNG THƯ MỤC với component chính
  const tatCa = hoCua(chinh);

  for (const [tenBang, ds] of bangApiCua(src)) {
    for (const n of ds) {
      if (/[()[\]"]/.test(n) || /^ng-/.test(n)) continue; // phương thức, [(hai chiều)], ng-content
      const phan = n
        .split('/')
        .map((x) => x.trim())
        .filter(Boolean);
      if (phan.every((x) => !tatCa.has(x))) loi.push(`${trang}  ${tenBang}  "${n}"  (họ ${chinh})`);
    }
  }
}

console.log(`Quét ${soTrang} trang docs có component tương ứng · ${bang.size} selector lib`);
if (loi.length) {
  console.error(`\nKHÔNG ĐẠT: ${loi.length} dòng bảng API không ứng với input/output nào\n`);
  for (const l of loi) console.error('  ' + l);
  console.error('\n  Bỏ dòng khỏi bảng, hoặc bổ sung input vào component nếu Figma có.');
  console.error('  Đừng thêm input chỉ để bảng hết báo lỗi — Figma là nguồn chuẩn.');
  process.exit(1);
}
console.log('ĐẠT: mọi dòng bảng API đều ứng với input/output có thật.');
