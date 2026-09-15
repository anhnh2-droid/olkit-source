#!/usr/bin/env node
/**
 * Gác ĐỘ ĐỒNG BỘ giữa thư viện và các quy ước đã chốt — bốn nhóm lỗi tĩnh
 * mà build xanh, test xanh, chỉ đọc mã hoặc đo DOM mới lộ.
 *
 * Sinh ra từ đợt rà 2026-09-15 (BUG-012). CÒN HAI NHÓM đang gác:
 *
 *   B. nút đóng trùng      `ol-drawer` và `ol-drawer-header` mỗi cái tự vẽ một
 *                          nút đóng -> dùng chung hiện HAI chữ X. Đo DOM
 *                          /drawer 2026-09-16: hai nút cùng hiện ở `277,10` và
 *                          `271,16`. Đã sửa bằng `contentChild(OlDrawerHeader)`;
 *                          guard nhận biết cách nhường đó, không báo lại.
 *   D. binding nửa cặp     `[class.top-0]` cho 'top-right' mà KHÔNG có
 *                          `[class.right-0]` -> chấm trạng thái dính mép trái.
 *                          Đã sửa ở `ol-avatar` bằng class tĩnh `right-0`.
 *
 * HAI NHÓM ĐÃ GỠ vì luật sai từ gốc — chi tiết ở chỗ khai từng nhóm bên dưới.
 * Đừng dựng lại mà chưa đọc: A đòi một icon KHÔNG TỒN TẠI trong registry,
 * C hiểu sai đường đi của icon qua `ng-content`.
 *
 * Cả B và D đều đã kiểm hai chiều bằng mẫu thử: dựng lại lỗi thì guard báo,
 * trả nguyên trạng thì im. Giữ nếp đó khi thêm nhóm mới.
 *
 *   node scripts/check-dong-bo-lib.js
 */
const fs = require('fs');
const path = require('path');

const GOC = path.join(__dirname, '..');
const LIB = path.join(GOC, 'projects/olkit/src/lib');

/** Đọc mọi file template: .html rời và chuỗi `template:` trong .ts. */
function docTemplate() {
  const ra = [];
  (function walk(d) {
    for (const f of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, f.name);
      if (f.isDirectory()) {
        walk(p);
        continue;
      }
      if (/\.spec\.ts$/.test(f.name)) continue;
      if (f.name.endsWith('.html')) {
        ra.push({ file: p, ma: fs.readFileSync(p, 'utf8'), tsKem: p.replace(/\.html$/, '.ts') });
      } else if (f.name.endsWith('.ts')) {
        const s = fs.readFileSync(p, 'utf8');
        const m = [...s.matchAll(/template:\s*`([\s\S]*?)`\s*[,}]/g)];
        if (m.length) ra.push({ file: p, ma: m.map((x) => x[1]).join('\n'), tsKem: p });
      }
    }
  })(LIB);
  return ra;
}

const templates = docTemplate();
const loi = { B: [], D: [] };

for (const t of templates) {
  const ten = path.relative(GOC, t.file);

  // ---- A. ĐÃ GỠ ------------------------------------------------------------
  // Nhóm này từng đòi nút đóng dùng icon `close` trần thay vì `close-circle`.
  // Tra registry (2026-09-16): KHÔNG có khoá `close` trong cả bốn bộ icon, và
  // `aliasMap` cũng không ánh xạ. Đổi theo là tạo icon ma — đúng thứ
  // `check:icons` đang gác. `close-circle` render bình thường (đo /datepicker:
  // 10 lượt, 135/135 icon có SVG).

  // ---- C. ĐÃ GỠ ------------------------------------------------------------
  // Nhóm này từng đòi icon trong component có `input size` phải to theo cỡ.
  // Đọc Figma `ol-input` (2026-09-16): icon CHÍNH đúng là 16px ở sm/base và
  // 20px ở lg/xl — nhưng trong mã nó đi qua `<ng-content select="[leftIcon]">`,
  // nơi GỌI tự đặt cỡ. Ba icon còn cỡ hằng số (`question-circle` cạnh nhãn,
  // `info-circle`/`check-circle` cờ trạng thái) là biểu tượng phụ trợ, Figma
  // cũng vẽ `close` cố định 16px ở mọi cỡ. Không phải lỗi.

  // ---- D. binding nửa cặp vị trí --------------------------------------------
  // Chỉ soi điều kiện TỰ NÓ nêu đủ hai trục — `'top-right'`, `'bottom-left'`…
  // Điều kiện một trục (`alignRight()`) căn theo một cạnh là đúng, không tính:
  // đó là sai dương đã gặp ở nav-dropdown.
  // Trục cạnh khai TĨNH trong `class="… right-0 …"` của cùng thẻ đã neo sẵn —
  // không phải thiếu. `ol-avatar` neo `right-0` tĩnh vì cả hai vị trí đều bám
  // mép phải; chỉ trục dọc mới cần binding. Không lọc chỗ này là báo sai dương.
  const canhTinh = new Set();
  for (const m of t.ma.matchAll(/\bclass="([^"]*)"/g)) {
    for (const c of m[1].split(/\s+/)) {
      const g = c.match(/^(top|bottom|left|right|start|end)-0$/);
      if (g) canhTinh.add(g[1]);
    }
  }
  const coTrucTinh = (truc) =>
    truc === 'doc'
      ? canhTinh.has('top') || canhTinh.has('bottom')
      : ['left', 'right', 'start', 'end'].some((x) => canhTinh.has(x));

  const viTri = {};
  for (const m of t.ma.matchAll(/\[class\.(top|bottom|left|right|start|end)-0\]="([^"]+)"/g)) {
    const dk = m[2].trim();
    if (!/(top|bottom)-(right|left|start|end)/.test(dk)) continue;
    const truc = /top|bottom/.test(m[1]) ? 'doc' : 'ngang';
    (viTri[dk] ||= { doc: [], ngang: [] })[truc].push(m[1]);
  }
  for (const [dk, v] of Object.entries(viTri)) {
    if (v.doc.length && !v.ngang.length && !coTrucTinh('ngang')) {
      loi.D.push(
        `${ten}: điều kiện ${dk} chỉ khai trục dọc (${v.doc.join(',')}) — thiếu trục ngang`,
      );
    } else if (v.ngang.length && !v.doc.length && !coTrucTinh('doc')) {
      loi.D.push(
        `${ten}: điều kiện ${dk} chỉ khai trục ngang (${v.ngang.join(',')}) — thiếu trục dọc`,
      );
    }
  }
}

// ---- B. nút đóng trùng ------------------------------------------------------
// Component cha và component header con cùng tự vẽ nút đóng.
const CAP = [
  ['drawer/drawer.component.html', 'drawer/drawer-header.component.ts'],
  ['modal/modal.component.html', 'modal/modal-header.component.ts'],
];
for (const [cha, con] of CAP) {
  const pCha = path.join(LIB, cha);
  const pCon = path.join(LIB, con);
  if (!fs.existsSync(pCha) || !fs.existsSync(pCon)) continue;
  const veNut = (p) => /aria-label="Đóng"|aria-label="Close"/.test(fs.readFileSync(p, 'utf8'));
  if (!veNut(pCha) || !veNut(pCon)) continue;

  // Cả hai cùng vẽ nút, NHƯNG cha có thể đã nhường: `contentChild(<Header>)` +
  // một computed chặn nút của mình khi phát hiện header trong nội dung chiếu.
  // `ol-drawer` làm đúng cách này (2026-09-16) — không nhận biết là báo sai
  // dương ngay sau khi lỗi vừa được sửa.
  const tsCha = fs.existsSync(pCha.replace(/\.html$/, '.ts'))
    ? fs.readFileSync(pCha.replace(/\.html$/, '.ts'), 'utf8')
    : '';
  const tenHeader = (con.match(/([a-z-]+)-header\.component\.ts$/) || [])[0] || '';
  const daNhuong =
    /contentChild\s*\(/.test(tsCha) &&
    new RegExp(`contentChild\\s*\\(\\s*Ol\\w*Header`, 'i').test(tsCha);
  if (daNhuong) continue;

  loi.B.push(
    `${cha} và ${con} cùng tự vẽ nút đóng — dùng chung sẽ hiện HAI chữ X` +
      (tenHeader ? ` (cha chưa dò ${tenHeader} bằng contentChild)` : ''),
  );
}

// ---- Báo cáo ----------------------------------------------------------------
const NHAN = {
  B: 'Hai nút đóng chồng nhau',
  D: 'Binding vị trí thiếu một trục',
};

// Đối chứng dương: quét 0 template nghĩa là guard hỏng, KHÔNG phải mã sạch.
if (templates.length === 0) {
  console.error('LỖI GUARD: không đọc được template nào — kiểm lại đường dẫn LIB.');
  process.exit(2);
}

let tong = 0;
for (const k of ['B', 'D']) {
  const ds = loi[k];
  tong += ds.length;
  if (!ds.length) continue;
  console.log(`\n${k}. ${NHAN[k]} — ${ds.length} chỗ`);
  ds.forEach((x) => console.log(`   ${x}`));
}

console.log(`\nĐã quét ${templates.length} template trong projects/olkit/src/lib`);
if (tong === 0) {
  console.log('ĐẠT: không còn chỗ nào lệch quy ước.');
  process.exit(0);
}
console.log(`TỔNG: ${tong} chỗ cần sửa.`);
process.exit(1);
