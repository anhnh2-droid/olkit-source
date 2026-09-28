#!/usr/bin/env node
/**
 * Giá trị TĨNH trong docs phải nằm trong union của component.
 *
 * `check-ma-mau.js` gác TÊN thuộc tính trong mã mẫu — bắt việc docs dạy một
 * thuộc tính không tồn tại. `check-gia-tri-union.js` gác union của THƯ VIỆN —
 * mỗi giá trị phải có nhánh xử lý. Không script nào đối chiếu **giá trị trong
 * docs** với union thật.
 *
 * Đo 2026-09-25: tiêm `<ol-drawer-footer layout="khong-ton-tai">` vào mã mẫu
 * thì cả `check:ma-mau` lẫn `check:gia-tri-union` đều báo ĐẠT. Giá trị sai
 * kiểu này không làm build đỏ (Angular coi thuộc tính tĩnh không khớp input là
 * attribute HTML) và cũng không làm demo vỡ hình — component rơi về nhánh
 * `default` nên vẫn vẽ ra một cái gì đó. Người đọc copy đúng thứ vô nghĩa.
 *
 * Chỉ quét giá trị TĨNH (`x="lg"`). Bỏ qua binding `[x]="bien"` vì giá trị nằm
 * trong biến, và bỏ qua chuỗi có `{{ }}` — trình biên dịch Angular đã chặn
 * binding sai kiểu, đó là chỗ nó làm tốt.
 *
 *   node scripts/check-gia-tri-ma-mau.js
 */

const fs = require('fs');
const path = require('path');

const GOC = path.join(__dirname, '..');
const LIB = path.join(GOC, 'projects/olkit/src/lib');
const DOCS = path.join(GOC, 'src/app/modules/docs');

/**
 * Giá trị được phép dù không có trong union — ghi kèm lý do.
 *
 * Khoá `<selector>.<input>`.
 */
const BO_QUA = {};

/** selector -> { input: Set(giá trị union) }. */
function docThuVien() {
  const ra = {};
  const duyet = (thuMuc) => {
    for (const m of fs.readdirSync(thuMuc, { withFileTypes: true })) {
      const p = path.join(thuMuc, m.name);
      if (m.isDirectory()) {
        duyet(p);
        continue;
      }
      if (!m.name.endsWith('.component.ts') || m.name.endsWith('.spec.ts')) continue;

      const s = fs.readFileSync(p, 'utf8');
      const sel = s.match(/selector:\s*'(ol-[\w-]+)'/);
      if (!sel) continue;

      const truc = {};
      // `readonly` TUỲ CHỌN — `ol-speed-dial` khai không có nó.
      for (const t of s.matchAll(
        /(?:readonly )?(\w+)\s*=\s*(?:input|model)(?:\.required)?<([^>]+)>/g,
      )) {
        const [, ten, kieu] = t;
        let gt = [...kieu.matchAll(/'([^']+)'/g)].map((x) => x[1]);
        if (!gt.length) {
          const ten2 = kieu.replace(' | null', '').trim();
          if (/^[A-Za-z]\w*$/.test(ten2)) {
            // Alias hay nằm ở file khác cùng thư mục (`*.types.ts`).
            const re = new RegExp(`export type ${ten2}\\s*=\\s*([^;]+);`);
            let al = s.match(re);
            if (!al) {
              for (const f of fs.readdirSync(path.dirname(p))) {
                if (!f.endsWith('.ts') || f.endsWith('.spec.ts')) continue;
                al = fs.readFileSync(path.join(path.dirname(p), f), 'utf8').match(re);
                if (al) break;
              }
            }
            if (al && al[1]) gt = [...al[1].matchAll(/'([^']+)'/g)].map((x) => x[1]);
          }
        }
        if (gt.length >= 2) truc[ten] = new Set(gt);
      }
      if (Object.keys(truc).length) ra[sel[1]] = truc;
    }
  };
  duyet(LIB);
  return ra;
}

const thuVien = docThuVien();

// ĐỐI CHỨNG DƯƠNG — script hỏng và docs sạch cho kết quả giống nhau.
if (Object.keys(thuVien).length < 40 || !thuVien['ol-drawer'] || !thuVien['ol-drawer'].placement) {
  console.error('SCRIPT HỎNG — đối chứng dương thất bại:');
  console.error(`  đọc được ${Object.keys(thuVien).length} selector (phải > 40)`);
  console.error(`  ol-drawer.placement: ${thuVien['ol-drawer'] ? 'có' : 'KHÔNG THẤY'}`);
  process.exit(2);
}

const loi = [];
let soThe = 0;

/** Quét mọi thẻ `<ol-*>` trong một văn bản, đối chiếu giá trị tĩnh. */
function quet(vanBan, nguon) {
  for (const m of vanBan.matchAll(/<(ol-[\w-]+)((?:\s+[^<>]*?)?)\/?>/g)) {
    const sel = m[1];
    const truc = thuVien[sel];
    if (!truc) continue;
    soThe++;
    for (const a of (m[2] || '').matchAll(/(?:^|\s)([a-zA-Z]\w*)="([^"{}]*)"/g)) {
      const [, ten, gt] = a;
      if (!truc[ten]) continue;
      const boQua = BO_QUA[`${sel}.${ten}`];
      if (Array.isArray(boQua) && boQua.includes(gt)) continue;
      if (!truc[ten].has(gt)) {
        loi.push(`  ${nguon} · <${sel} ${ten}="${gt}"> — union: ${[...truc[ten]].join(' | ')}`);
      }
    }
  }
}

for (const d of fs.readdirSync(DOCS, { withFileTypes: true })) {
  if (!d.isDirectory()) continue;
  const thuMuc = path.join(DOCS, d.name);
  for (const f of fs.readdirSync(thuMuc)) {
    // `.component.ts` chứa mã mẫu trong template literal — cũng là thứ người
    // dùng copy, phải quét như HTML.
    if (!f.endsWith('.html') && !f.endsWith('.component.ts')) continue;
    quet(fs.readFileSync(path.join(thuMuc, f), 'utf8'), `${d.name}/${f}`);
  }
}

console.log(`Quét ${soThe} thẻ ol-* có union trong docs`);

if (loi.length) {
  console.error('\nKHÔNG ĐẠT — giá trị không có trong union:');
  for (const l of loi) console.error(l);
  console.error('\nSửa giá trị, hoặc ghi vào BO_QUA nếu là bí danh cố ý.');
  process.exit(1);
}

console.log('ĐẠT: mọi giá trị tĩnh trong docs đều nằm trong union thật.');
