#!/usr/bin/env node
/**
 * Mỗi `output()`, slot và cờ boolean đáng kể phải có MẪU VẼ RA trên docs.
 *
 * `check-mau-bien-the.js` gác input kiểu union. Ba loại còn lại chưa ai gác,
 * và đều là thứ người đọc cần thấy chạy thật mới hiểu:
 *
 *   · `output()` — bắn lúc nào, mang dữ liệu gì
 *   · slot `<ng-content select="[x]">` — cắm cái gì vào đâu
 *   · cờ boolean đổi hình dạng — trông khác ra sao
 *
 * Đo 2026-09-25 trước khi làm: 31/60 output · 5/15 slot · 7/118 cờ chưa có
 * mẫu. Sau khi bổ sung: còn 3 output, đều của `ol-tree-node` (xem BO_QUA).
 *
 * KHÔNG tính `app-doc-playground` là mẫu: nó chỉ bind `$any(pgState()['x'])`,
 * người lướt qua trang không thấy gì.
 *
 *   node scripts/check-mau-su-kien.js
 *   node scripts/check-mau-su-kien.js --chi-tiet
 */

const fs = require('fs');
const path = require('path');
const { TRANG_GOP, KEO_THEM } = require('./ban-do-trang-docs');

const GOC = path.join(__dirname, '..');
const { fileCongKhai, fileLib } = require('./olkit-duong.cjs');
const DOCS = path.join(GOC, 'src/app/modules/docs');

/** Cờ tầm thường — không đổi hình dạng đáng kể, không cần mẫu riêng. */
const CO_TAM_THUONG = new Set([
  'disabled',
  'required',
  'readonly',
  'checked',
  'isOpen',
  'visible',
  'bordered',
  'rounded',
]);

/**
 * Bỏ qua có lý do — KHÔNG phải nợ.
 *
 * Khoá `<selector>.<tên>`; `'*'` nghĩa là bỏ qua mọi thứ của selector đó.
 */
const BO_QUA = {
  // `ol-tree-node` có export nhưng là thành phần NỘI BỘ của `ol-tree`: template
  // của tree bắt cả ba output này rồi phát lại thành `(nodeSelect)`/`(nodeCheck)`
  // — đó mới là API người dùng chạm tới, và cả hai đã có mẫu.
  'ol-tree-node': '*',
  // Từ đợt tách secondary entry (f8dbd35a) mỗi entry export cả mảnh ghép nội
  // bộ để entry khác dùng lại — "có export" không còn nghĩa là API người dùng.
  // Các mảnh dưới đây chỉ được component cha dựng; người dùng chạm qua cha.
  'ol-backdrop': '*', // lớp phủ của ol-modal / ol-drawer
  'ol-day-view': '*', // lưới ngày bên trong ol-datepicker-popup
  'ol-datepicker-popup': '*', // khung lịch của ol-datepicker / ol-date-range-picker
  'ol-datepicker-footer': '*', // chân lịch; cha phát lại thành sự kiện của mình
  'ol-field-frame': '*', // khung chung của họ ô nhập (forms-shared)
  'ol-field-label': '*', // nhãn chung của họ ô nhập (forms-shared)
  'ol-tooltip-internal': '*', // bong bóng do directive [olTooltip] dựng
  // `(dismiss)` do ol-toast-container bắt để gỡ toast; người dùng gọi
  // OlToastService chứ không đặt <ol-toast> tay.
  'ol-toast.dismiss': true,
};

/** Component công khai: selector -> { outs, slots, bools }. */
function docThuVien() {
  const ra = {};
  // Công khai = có đường export từ `src/index.ts` của entry (sau tách
  // secondary entry, f8dbd35a) — xem scripts/olkit-duong.cjs.
  const congKhai = (file) => fileCongKhai().has(file);
  for (const p of fileLib(/\.component\.ts$/)) {
    {
      if (p.endsWith('.spec.ts')) continue;

      const s = fs.readFileSync(p, 'utf8');
      const sel = s.match(/selector:\s*'(ol-[\w-]+)'/);
      // Chỉ xét component CÔNG KHAI. `ol-datepicker-popup`, `ol-day-view`...
      // không export nên người dùng thư viện không chạm tới; đòi mẫu cho chúng
      // là đòi tài liệu hoá nội thất.
      if (!sel || !congKhai(p)) continue;

      const outs = [...s.matchAll(/(?:readonly )?(\w+)\s*=\s*output</g)].map((x) => x[1]);
      const bools = [...s.matchAll(/(?:readonly )?(\w+)\s*=\s*input<boolean>/g)]
        .map((x) => x[1])
        .filter((b) => !CO_TAM_THUONG.has(b));

      const html = p.replace(/\.ts$/, '.html');
      const slots = fs.existsSync(html)
        ? [...fs.readFileSync(html, 'utf8').matchAll(/ng-content\s+select="\[?([\w=-]+)\]?"/g)].map(
            (x) => x[1],
          )
        : [];

      if (outs.length || slots.length || bools.length) ra[sel[1]] = { outs, slots, bools };
    }
  }
  return ra;
}

const thuVien = docThuVien();

// ĐỐI CHỨNG DƯƠNG — script hỏng và docs sạch cho kết quả giống nhau.
if (Object.keys(thuVien).length < 25 || !thuVien['ol-dropdown']) {
  console.error('SCRIPT HỎNG — đối chứng dương thất bại:');
  console.error(`  đọc được ${Object.keys(thuVien).length} selector công khai (phải > 25)`);
  console.error(`  ol-dropdown: ${thuVien['ol-dropdown'] ? 'có' : 'KHÔNG THẤY'}`);
  process.exit(2);
}

const docHtml = (trang) => {
  const d = path.join(DOCS, trang);
  if (!fs.existsSync(d)) return '';
  let h = '';
  for (const f of fs.readdirSync(d))
    if (f.endsWith('.html')) h += fs.readFileSync(path.join(d, f), 'utf8');
  return h;
};

/**
 * Trang docs phụ trách một selector.
 *
 * Dò BA lối, theo thứ tự: bản đồ `TRANG_GOP`/`KEO_THEM` → tên thư mục (kể cả
 * dạng số nhiều `ol-button` → `buttons-doc`) → chốt chặn tìm nơi selector thật
 * sự xuất hiện. Chỉ dò tên thì `ol-file-input` không ra `forms-doc`.
 */
function trangCua(sel) {
  for (const [t, ss] of Object.entries(TRANG_GOP)) if (ss.includes(sel)) return t;
  for (const [t, ss] of Object.entries(KEO_THEM)) if (ss.includes(sel)) return t;

  const goc = sel.slice(3);
  for (const d of fs.readdirSync(DOCS)) {
    if (!d.endsWith('-doc')) continue;
    const n = d.replace(/-doc$/, '');
    if (goc === n || goc.startsWith(n + '-') || n === goc + 's') return d;
  }
  for (const d of fs.readdirSync(DOCS)) {
    if (!d.endsWith('-doc')) continue;
    if (docHtml(d).includes('<' + sel)) return d;
  }
  return null;
}

const chiTiet = process.argv.includes('--chi-tiet');
const thieu = [];
let soOut = 0;
let soSlot = 0;
let soBool = 0;

for (const [sel, { outs, slots, bools }] of Object.entries(thuVien)) {
  if (BO_QUA[sel] === '*') continue;
  const trang = trangCua(sel);
  if (!trang) {
    thieu.push({ trang: '(không có trang)', sel, loai: '—', ten: sel });
    continue;
  }
  const mau = docHtml(trang);

  for (const o of outs) {
    soOut++;
    // Khoá `<selector>.<tên>` trong BO_QUA — chú thích bảng hứa từ đầu mà
    // vòng quét chưa từng đọc (thêm 2026-12-07).
    if (BO_QUA[`${sel}.${o}`]) continue;
    // Phải là BINDING thật `(x)="..."`, không phải chữ `(x)` trong mô tả.
    // Đo được: xoá binding `(pageChange)` khỏi mẫu mà guard vẫn ĐẠT, vì chữ
    // "(pageChange)" còn nằm trong `description` của khối — guard đếm nhầm
    // lời văn là mẫu.
    if (!new RegExp(`\\(${o}\\)\\s*=\\s*["']`).test(mau))
      thieu.push({ trang, sel, loai: 'output', ten: `(${o})` });
  }
  for (const s of slots) {
    soSlot++;
    // `select="[slot=actions]"` trong thư viện, nhưng docs viết `slot="actions"`
    // — so phần TÊN chứ không so nguyên chuỗi, nếu không mọi slot dạng
    // `slot=x` đều báo thiếu trong khi docs dùng đủ.
    const ten = s.startsWith('slot=') ? s.slice(5) : s;
    const co = s.startsWith('slot=')
      ? new RegExp(`slot=["']${ten}["']`).test(mau)
      : new RegExp(`\\b${ten}\\b`).test(mau);
    if (!co) thieu.push({ trang, sel, loai: 'slot', ten: `[${s}]` });
  }
  for (const b of bools) {
    soBool++;
    if (!new RegExp(`\\b${b}\\b`).test(mau)) thieu.push({ trang, sel, loai: 'cờ', ten: b });
  }
}

console.log(
  `Quét ${Object.keys(thuVien).length} component công khai · ${soOut} output · ${soSlot} slot · ${soBool} cờ`,
);

if (chiTiet) {
  for (const t of thieu) console.log(`  ${t.trang} · ${t.sel} · ${t.loai} · ${t.ten}`);
  console.log('');
}

if (thieu.length) {
  console.error(`\nKHÔNG ĐẠT: ${thieu.length} chỗ chưa có mẫu (ngưỡng 0)`);
  for (const t of thieu.slice(0, 12))
    console.error(`  ${t.trang} · ${t.sel} · ${t.loai} · ${t.ten}`);
  if (thieu.length > 12) console.error(`  … còn ${thieu.length - 12}`);
  console.error('\nThêm mẫu vào `app-doc-example`, hoặc ghi vào BO_QUA nếu là nội bộ.');
  process.exit(1);
}

console.log('ĐẠT: mọi output, slot và cờ đáng kể đều có mẫu vẽ ra.');
