#!/usr/bin/env node
/**
 * Gác COMPUTED CHẾT: component khai `computed()` để chọn giá trị theo trạng
 * thái, nhưng template khoá cứng giá trị đó nên computed không ai đọc.
 *
 * Lỗi thật đã bắt (2026-09-16): `ol-toast` khai `iconName()` đọc
 * `AUTO_ICONS[type]` và `iconClasses()` đọc `ICON_CLASSES[type]`, nhưng
 * template viết thẳng `<ol-icon name="check-circle">`. Hệ quả: MỌI toast — kể
 * cả lỗi và cảnh báo — hiện dấu tích, sai nghĩa hoàn toàn.
 *
 * Vì sao không test bắt được:
 *   · test tầng computed vẫn xanh — `iconName()` trả đúng, chỉ là không ai gọi
 *   · `ng-reflect-*` chỉ có ở chế độ phát triển
 *   · `OlIcon` nạp SVG bất đồng bộ nên trong jsdom `innerHTML` rỗng
 * Cả hai cách đo ở tầng DOM đều cho ĐỐI CHỨNG ÂM THẤT BẠI. Nên phải gác ở
 * tầng nguồn: computed có tên gợi ý giá trị hiển thị thì template phải BIND nó.
 */
const fs = require('fs');
const path = require('path');

const LIB = path.join(__dirname, '..', 'projects/olkit/src/lib');

/** computed tên kiểu `xIcon`/`iconName`/`xClasses` là để template dùng. */
const TEN_HIEN_THI = /^(?:\w*[iI]con\w*|\w*Classes|\w*Name)$/;

/** Chỉ soi computed thật sự CHỌN theo trạng thái (đọc bảng tra hoặc switch). */
const CHON_THEO_TRANG_THAI = /\[\s*(?:this\.)?\w+(?:\(\))?\s*\]|switch\s*\(/;

/** Bóc chú thích khối và chú thích dòng — xem lý do ở chỗ gọi. */
function bocChuThich(s) {
  return s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
}

function docTemplate(tsPath, ts) {
  const url = ts.match(/templateUrl:\s*'([^']+)'/);
  if (url) {
    const p = path.join(path.dirname(tsPath), url[1]);
    return fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : '';
  }
  const inline = ts.match(/template:\s*`([\s\S]*?)`\s*,/);
  return inline ? inline[1] : '';
}

// ── mẫu thử nhúng ────────────────────────────────────────────────────
{
  const hong = [];
  if (!TEN_HIEN_THI.test('iconName')) hong.push('không nhận iconName');
  if (!TEN_HIEN_THI.test('iconClasses')) hong.push('không nhận iconClasses');
  if (TEN_HIEN_THI.test('handleClick')) hong.push('nhận nhầm handleClick');
  if (!CHON_THEO_TRANG_THAI.test('return AUTO_ICONS[type];')) hong.push('không nhận bảng tra');
  if (CHON_THEO_TRANG_THAI.test('return this.size() + 1;')) hong.push('nhận nhầm biểu thức thường');
  // Chú thích nhắc tên computed KHÔNG được tính là lời gọi
  if (bocChuThich('/** co giãn theo `inputSizeClasses()`. */').includes('inputSizeClasses'))
    hong.push('không bóc được chú thích khối');
  if (bocChuThich('  // dùng iconName() ở đây').includes('iconName'))
    hong.push('không bóc được chú thích dòng');
  if (hong.length) {
    console.error('SCRIPT HỎNG — mẫu thử nhúng không đạt:');
    for (const h of hong) console.error('  ' + h);
    process.exit(2);
  }
}

const loi = [];
let soComputed = 0;
(function duyet(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) {
      duyet(p);
      continue;
    }
    if (!p.endsWith('.component.ts') || p.includes('.spec.')) continue;
    const ts = fs.readFileSync(p, 'utf8');
    const tpl = docTemplate(p, ts);
    if (!tpl) continue;

    for (const m of ts.matchAll(/(?:readonly\s+)?(\w+)\s*=\s*computed\([\s\S]*?\n  \}\);/g)) {
      const ten = m[1];
      if (!TEN_HIEN_THI.test(ten)) continue;
      if (!CHON_THEO_TRANG_THAI.test(m[0])) continue;
      soComputed++;
      const RE = new RegExp('\\b' + ten + '\\(\\)');
      // Ba nơi hợp lệ, thiếu chỗ nào cũng thành sai dương:
      //   1. template
      //   2. `host: { '[class]': 'x()' }` — `ol-button-group` dùng lối này
      //   3. một computed KHÁC trong cùng file gọi nó — `ol-icon` gộp
      //      `sizeClasses()` + `colorClasses()` vào `containerClasses()`
      const hostBlock = (ts.match(/host:\s*\{[\s\S]*?\n {2}\}/) || [''])[0];
      // Bóc CHÚ THÍCH trước khi tìm lời gọi gián tiếp. Chú thích giải thích
      // computed thường nhắc chính tên nó (`… co giãn theo `inputSizeClasses()``)
      // — không bóc thì mọi computed chết đều "có người gọi". Đối chứng âm đầu
      // tiên lọt đúng vì lý do này: tiêm lại 2 bug mà guard chỉ bắt 1.
      const conLai = bocChuThich(ts.split(m[0]).join(''));
      if (RE.test(tpl) || RE.test(hostBlock) || RE.test(conLai)) continue;
      loi.push({ f: path.relative(path.join(__dirname, '..'), p), ten });
    }
  }
})(LIB);

console.log(`Quét ${soComputed} computed hiển thị chọn theo trạng thái · mẫu thử 7/7`);
if (loi.length) {
  console.error(`\nKHÔNG ĐẠT: ${loi.length} computed KHÔNG được template nào đọc\n`);
  for (const l of loi) console.error(`  ${l.f}\n    ${l.ten}() — template khoá cứng giá trị?`);
  console.error('\n  Template phải BIND computed đó, hoặc xoá computed nếu thật sự thừa.');
  process.exit(1);
}
console.log('ĐẠT: mọi computed hiển thị đều được template đọc.');
