#!/usr/bin/env node
/**
 * Gác HOST ĐÈ TEMPLATE: `host: { class: '… max-w-md' }` áp VÔ ĐIỀU KIỆN, trong
 * khi template khai đúng lớp đó CÓ ĐIỀU KIỆN (`[class.max-w-md]="!inline()"`).
 * Hai nguồn ràng buộc đánh nhau, host luôn thắng nên ý định của template mất.
 *
 * Lỗi thật đã bắt (2026-09-16): `ol-date-range-picker` khai
 * `[class.max-w-xl]="!inline()"` — chế độ inline dựng lịch thật, rộng hơn ô
 * nhập nhiều — nhưng host lại ghim `max-w-md`. Kết quả: host giới hạn 448px
 * trong khi popup dải ngày cần 716px, popup phá khung cha và ở khung 768px có
 * **54 nút ngày nằm ngoài màn, không bấm được**. `ol-datepicker` cùng lỗi với
 * `max-w-sm`.
 *
 * Vì sao guard tĩnh khác không bắt: `check:binding` chỉ soi `[class.X]` TRÙNG
 * TÊN trong cùng một thẻ, còn đây là xung đột giữa `host` và template — hai
 * chỗ khác nhau, mỗi chỗ đọc riêng đều hợp lệ.
 *
 * Chỉ gác lớp KÍCH THƯỚC (`w-*`, `max-w-*`, `h-*`, `max-h-*`). Lớp màu hay
 * khoảng cách trùng nhau thường là cố ý và vô hại.
 */
const fs = require('fs');
const path = require('path');

const GOC = path.join(__dirname, '..');
const LIB = path.join(GOC, 'projects/olkit/src/lib');

/** Lớp kích thước — trùng ở hai nguồn là đánh nhau thật. */
const LOP_KICH_THUOC = /^(?:max-)?[wh]-[\w.[\]/-]+$/;

/** Bóc chú thích: chú thích giải thích lỗi thường nhắc chính tên lớp. */
function bocChuThich(s, laHtml) {
  if (laHtml) return s.replace(/<!--[\s\S]*?-->/g, '');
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

/**
 * Thẻ MỞ đầu tiên của template — chỉ nó mới cạnh tranh với `host`.
 * Dừng ở `>` NGOÀI chuỗi nháy kép: `description="a <b />"` làm `[^>]*` cắt sớm.
 */
function theGoc(tpl) {
  const i = tpl.search(/<[a-zA-Z]/);
  if (i < 0) return '';
  let j = i,
    nhay = false;
  while (j < tpl.length) {
    const c = tpl[j];
    if (c === '"') nhay = !nhay;
    else if (c === '>' && !nhay) return tpl.slice(i, j + 1);
    j++;
  }
  return tpl.slice(i);
}

/** Lớp kích thước trong `host: { class: '…' }`, đã bóc chú thích. */
function lopHost(ts) {
  const khoi = bocChuThich(ts, false).match(/host:\s*\{[\s\S]*?\n {2}\}/);
  if (!khoi) return [];
  const cls = khoi[0].match(/class:\s*'([^']*)'/);
  if (!cls) return [];
  return cls[1].split(/\s+/).filter((c) => LOP_KICH_THUOC.test(c));
}

// ── mẫu thử nhúng: kiểm CƠ CHẾ ───────────────────────────────────────
{
  const hong = [];
  const tsMau = `@Component({\n  host: {\n    class: 'block w-full max-w-md',\n  },\n})`;
  const ra = lopHost(tsMau);
  if (ra.join(' ') !== 'w-full max-w-md') hong.push('đọc sai lớp host: ' + ra.join(' '));

  // chú thích nhắc tên lớp KHÔNG được tính
  const tsChuThich = `@Component({\n  host: {\n    /** đừng đặt max-w-md ở đây */\n    class: 'block',\n  },\n})`;
  if (lopHost(tsChuThich).length) hong.push('không bóc được chú thích trong host');

  if (!LOP_KICH_THUOC.test('max-w-xl')) hong.push('không nhận max-w-xl');
  if (!LOP_KICH_THUOC.test('h-full')) hong.push('không nhận h-full');
  if (LOP_KICH_THUOC.test('bg-brand')) hong.push('nhận nhầm bg-brand');
  if (LOP_KICH_THUOC.test('whitespace-nowrap')) hong.push('nhận nhầm whitespace-nowrap');

  // theGoc chỉ lấy thẻ mở ĐẦU TIÊN, và không cắt sớm ở `>` trong chuỗi
  const g1 = theGoc(
    '<div class="a" [class.w-full]="x">\n  <span [class.w-full]="y"></span>\n</div>',
  );
  if (!/\[class\.w-full\]/.test(g1)) hong.push('theGoc mất binding của thẻ gốc');
  if ((g1.match(/class\.w-full/g) || []).length !== 1) hong.push('theGoc lấy cả thẻ con');
  const g2 = theGoc('<ol-x title="a <b />" [class.max-w-md]="z">');
  if (!/\[class\.max-w-md\]/.test(g2)) hong.push('theGoc cắt sớm ở > trong chuỗi');

  if (hong.length) {
    console.error('SCRIPT HỎNG — mẫu thử nhúng không đạt:');
    for (const h of hong) console.error('  ' + h);
    process.exit(2);
  }
}

// ── quét thật ────────────────────────────────────────────────────────
const loi = [];
let soComponent = 0;
(function duyet(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) {
      duyet(p);
      continue;
    }
    if (!p.endsWith('.component.ts') || p.includes('.spec.')) continue;
    const ts = fs.readFileSync(p, 'utf8');
    const host = lopHost(ts);
    if (!host.length) continue;
    const tpl = bocChuThich(docTemplate(p, ts), true);
    if (!tpl) continue;
    soComponent++;

    // CHỈ so với THẺ GỐC của template. Lớp trùng ở phần tử sâu bên trong là
    // chuyện khác hẳn: `ol-stepper` có `[class.w-full]` cho thanh nối tiến
    // trình ở dòng 334 — không dính gì tới `w-full` của host. Quét cả file
    // thì mọi component có thanh tiến trình đều thành sai dương.
    const goc = theGoc(tpl);
    for (const c of host) {
      const thoat = c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      if (new RegExp('\\[class\\.' + thoat + '\\]').test(goc)) {
        loi.push({ f: path.relative(GOC, p), lop: c });
      }
    }
  }
})(LIB);

console.log(`Quét ${soComponent} component có lớp kích thước ở host · mẫu thử 9/9`);
if (loi.length) {
  console.error(`\nKHÔNG ĐẠT: ${loi.length} lớp vừa ở host vừa khai CÓ ĐIỀU KIỆN trong template\n`);
  for (const l of loi)
    console.error(`  ${l.f}\n    ${l.lop} — host áp vô điều kiện, đè mất [class.${l.lop}]`);
  console.error(
    '\n  Gỡ lớp đó khỏi `host`, để template lo. Host chỉ giữ lớp KHÔNG đổi theo trạng thái.',
  );
  process.exit(1);
}
console.log('ĐẠT: không lớp kích thước nào ở host đè binding có điều kiện.');
