#!/usr/bin/env node
/**
 * Mỗi biến thể phải có MẪU VẼ RA, không chỉ được liệt kê trong bảng API.
 *
 * `check-api-day-du.js` gác bảng API — nó bắt việc bảng khai thiếu giá trị.
 * Nhưng bảng khai đủ mà trang không VẼ giá trị đó ra thì người đọc vẫn không
 * biết nó trông thế nào, và phải tự đoán. Khoảng trống này chưa ai gác.
 *
 * Phân biệt ba thứ trong docs:
 *   · `app-doc-api-table`   — LIỆT KÊ thuộc tính. Guard kia lo.
 *   · `app-doc-playground`  — người đọc tự bấm đổi. KHÔNG tính là mẫu: nó chỉ
 *     bind `[x]="$any(pgState()['x'])"`, không vẽ sẵn giá trị nào, nên người
 *     lướt qua trang không thấy gì.
 *   · `app-doc-example` / `app-doc-variant-matrix` — VẼ RA. Chỉ cái này tính.
 *
 * Đã bắt được thật (đo 2026-09-25): `ol-alert.rounded` 0/5 — chỉ có trong
 * playground · `ol-bottom-nav-item.badgeColor` 0/12 · `ol-tabs.size` 0/3.
 *
 * Ngưỡng chỉ được HẠ. Ca nào cố ý thì ghi vào BO_QUA kèm lý do.
 *
 *   node scripts/check-mau-bien-the.js
 *   node scripts/check-mau-bien-the.js --chi-tiet
 */

const fs = require('fs');
const path = require('path');

const GOC = path.join(__dirname, '..');
const LIB = path.join(GOC, 'projects/olkit/src/lib');
const DOCS = path.join(GOC, 'src/app/modules/docs');

/**
 * Ca bỏ qua có lý do — KHÔNG phải nợ.
 *
 * Khoá `<selector>.<input>`; giá trị là những tên được phép vắng mặt khỏi mẫu.
 */
const BO_QUA = {
  // Bí danh `@deprecated` của `type`. Vẽ mẫu cho API sắp bỏ là dạy sai.
  'ol-pagination.variant': '*',
  // `color` là bí danh của `theme`; `theme` đã có ma trận đủ màu.
  'ol-badge.color': '*',
  // Tên cũ giữ cho tương thích ngược, `normalizedColor()` gộp về màu thật.
  'ol-button.color': [
    'primary',
    'default',
    'red',
    'green',
    'yellow',
    'alternative',
    'light',
    'tertiary',
  ],
  // Nhận cả tên ngắn lẫn tên đầy đủ của cùng một cửa hàng.
  'ol-download-app-button.store': ['google', 'apple', 'google-play'],
  // `type` của thẻ `<button>` — thuộc tính HTML, không đổi hình dạng gì.
  'ol-button.type': '*',
  'ol-download-app-button.type': '*',
  // `'md'` là bí danh `@deprecated` của `'base'` ở ba component này (chú thích
  // ghi rõ trong từng file). Vẽ mẫu cho nó là dạy người đọc dùng API sắp bỏ,
  // và hai mẫu `md`/`base` sẽ trông y hệt nhau — người đọc tưởng mình nhìn
  // nhầm.
  'ol-select.size': ['md'],
  'ol-autocomplete.size': ['md'],
  'ol-input-counter.size': ['md'],
};

/** Đọc mọi component thư viện: selector -> { input: Set(giá trị union) }. */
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
      // `readonly` là TUỲ CHỌN — `ol-speed-dial` khai `direction = input<...>`
      // không có nó. Bỏ qua thì component đó ra 0 trục và lặng lẽ khỏi vòng gác.
      const re = /(?:readonly )?(\w+)\s*=\s*(?:input|model)(?:\.required)?<([^>]+)>/g;
      for (const t of s.matchAll(re)) {
        const [, ten, kieu] = t;
        let gt = [...kieu.matchAll(/'([^']+)'/g)].map((x) => x[1]);
        if (!gt.length) {
          const ten2 = kieu.replace(' | null', '').trim();
          if (/^[A-Za-z][\w]*$/.test(ten2)) {
            // Alias hay nằm ở FILE KHÁC trong cùng thư mục (`*.interface.ts`,
            // `*.types.ts`) — chỉ tra cùng file thì sót cả component.
            const reAl = new RegExp(`export type ${ten2}\\s*=\\s*([^;]+);`);
            let al = s.match(reAl);
            if (!al) {
              for (const f of fs.readdirSync(path.dirname(p))) {
                if (!f.endsWith('.ts') || f.endsWith('.spec.ts')) continue;
                al = fs.readFileSync(path.join(path.dirname(p), f), 'utf8').match(reAl);
                if (al) break;
              }
            }
            if (al && al[1]) gt = [...al[1].matchAll(/'([^']+)'/g)].map((x) => x[1]);
          }
        }
        // Chỉ gác union thật. Hai giá trị trở lên mới có "biến thể" để vẽ.
        if (gt.length >= 2) truc[ten] = new Set(gt);
      }
      if (Object.keys(truc).length) ra[sel[1]] = truc;
    }
  };
  duyet(LIB);
  return ra;
}

/**
 * Cắt khối `playgroundControls = [...]` bằng cách ĐẾM NGOẶC.
 *
 * Regex `[\s\S]*?\n  \];` trông có vẻ không tham lam nhưng vẫn nuốt tới `];`
 * cuối cùng khớp được — đo `spinner-doc`: cắt mất 5113/6475 ký tự, ăn luôn
 * `matrixVariants` khai bên dưới và guard báo sai `variant 0/3` cho trang vẽ
 * đủ ba. Đếm ngoặc thì dừng đúng chỗ bất kể trong khối có bao nhiêu mảng con.
 */
function catKhoiPlayground(s) {
  const i = s.indexOf('playgroundControls');
  if (i === -1) return s;
  const mo = s.indexOf('[', i);
  if (mo === -1) return s;
  let sau = 0;
  for (let j = mo; j < s.length; j++) {
    if (s[j] === '[') sau++;
    else if (s[j] === ']') {
      sau--;
      if (sau === 0) return s.slice(0, i) + s.slice(j + 1);
    }
  }
  return s.slice(0, i);
}

/**
 * Cắt bỏ vùng playground và bảng API khỏi HTML trang docs.
 *
 * Playground bind `[x]="$any(pgState()['x'])"` nên không chứa giá trị nào; còn
 * bảng API nằm trong `.ts`. Nhưng phần `controls` của playground khai giá trị
 * dạng chuỗi trong `.ts` — nếu quét cả `.ts` mà không loại, mọi trục đều "đủ"
 * và guard thành vô dụng.
 */
function docMauTrang(thuMuc) {
  let html = '';
  for (const f of fs.readdirSync(thuMuc)) {
    if (f.endsWith('.component.html')) html += fs.readFileSync(path.join(thuMuc, f), 'utf8');
  }
  // Mảng lặp trong `.ts` (`matrixTypes`, `btnSizes`...) là nguồn giá trị thật
  // của `@for`, phải tính.
  //
  // Cắt ĐÚNG khối `playgroundControls` chứ không cắt từ đó tới hết file: khối
  // `controls` khai `options: ['circle','dots','pulse']` nên tính nó vào là mọi
  // trục đều "đủ" và guard thành vô dụng. Nhưng cắt tới cuối file thì mất luôn
  // các mảng ma trận khai SAU nó — `spinner-doc` để `matrixVariants` ở dòng 72,
  // dưới `playgroundControls`, và guard báo sai `variant 0/3` trong khi trang
  // vẽ đủ ba.
  let ts = '';
  for (const f of fs.readdirSync(thuMuc)) {
    if (!f.endsWith('.component.ts')) continue;
    const s = fs.readFileSync(path.join(thuMuc, f), 'utf8');
    ts += catKhoiPlayground(s);
  }
  return html + '\n' + ts;
}

const thuVien = docThuVien();

// ĐỐI CHỨNG DƯƠNG — script hỏng và thư viện sạch cho kết quả giống nhau.
if (Object.keys(thuVien).length < 40 || !thuVien['ol-tabs'] || !thuVien['ol-tabs'].variant) {
  console.error('SCRIPT HỎNG — đối chứng dương thất bại:');
  console.error(`  đọc được ${Object.keys(thuVien).length} selector (phải > 40)`);
  console.error(`  ol-tabs.variant: ${thuVien['ol-tabs'] ? 'có' : 'KHÔNG THẤY'}`);
  process.exit(2);
}

const { TRANG_GOP, KEO_THEM } = require('./ban-do-trang-docs');
const chiTiet = process.argv.includes('--chi-tiet');

/**
 * Selector đã được giao cho một trang gộp cụ thể — không ai khác nhận nữa.
 *
 * Không loại thì dò-theo-tiền-tố vơ nhầm: `ol-toggle-input` thuộc `forms-doc`
 * (khai rõ trong bản đồ) nhưng tên bắt đầu bằng `ol-toggle` nên `toggle-doc`
 * cũng nhận, rồi guard báo `toggle-doc` thiếu 4 giá trị của một component
 * không nằm trên trang đó.
 *
 * Phải gộp CẢ HAI bảng của bản đồ. `TRANG_GOP` là trang gộp nhiều component;
 * `KEO_THEM` là trang tài liệu hoá thêm component ở thư mục khác. Chỉ đọc một
 * thì `ol-alert-dialog` (thuộc `modal-doc` qua `KEO_THEM`) vẫn bị `alert-doc`
 * nhận theo tiền tố, và guard đòi vẽ `tone="brand"` trên trang không hề chứa
 * component đó.
 */
const DA_GIAO = new Set([...Object.values(TRANG_GOP).flat(), ...Object.values(KEO_THEM).flat()]);

/** Trang docs -> danh sách selector nó phụ trách. */
function selectorCuaTrang(tenThuMuc) {
  const keoThem = KEO_THEM[tenThuMuc] ?? [];
  if (TRANG_GOP[tenThuMuc]) return [...TRANG_GOP[tenThuMuc], ...keoThem];
  const goc = 'ol-' + tenThuMuc.replace(/-doc$/, '');
  const theoTen = Object.keys(thuVien).filter(
    (s) => s === goc || (s.startsWith(goc + '-') && !DA_GIAO.has(s)),
  );
  return [...theoTen, ...keoThem];
}

const thieu = [];
for (const d of fs.readdirSync(DOCS, { withFileTypes: true })) {
  if (!d.isDirectory()) continue;
  const thuMuc = path.join(DOCS, d.name);
  const noiDung = docMauTrang(thuMuc);
  if (!noiDung.trim()) continue;

  for (const sel of selectorCuaTrang(d.name)) {
    const truc = thuVien[sel];
    if (!truc) continue;
    for (const [ten, giaTri] of Object.entries(truc)) {
      const boQua = BO_QUA[`${sel}.${ten}`];
      if (boQua === '*') continue;
      const vang = [];
      for (const v of giaTri) {
        if (Array.isArray(boQua) && boQua.includes(v)) continue;
        // Khớp giá trị trong nháy: `size="lg"`, `[size]="'lg'"`, `'lg',` trong mảng.
        if (!new RegExp(`'${v}'|"${v}"`).test(noiDung)) vang.push(v);
      }
      if (vang.length)
        thieu.push({
          trang: d.name,
          sel,
          ten,
          co: giaTri.size - vang.length,
          tong: giaTri.size,
          vang,
        });
    }
  }
}

const demTrang = {};
for (const t of thieu) demTrang[t.trang] = (demTrang[t.trang] ?? 0) + t.vang.length;

const NGUONG = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'nguong-mau-bien-the.json'), 'utf8'),
);

const loi = [];
for (const [trang, so] of Object.entries(demTrang).sort((a, b) => b[1] - a[1])) {
  const nguong = NGUONG[trang];
  if (nguong === undefined) loi.push(`  ${trang}: ${so} giá trị chưa có mẫu — trang này phải đủ`);
  else if (so > nguong) loi.push(`  ${trang}: ${so} giá trị chưa có mẫu — vượt ngưỡng ${nguong}`);
}

if (chiTiet) {
  for (const t of thieu.sort((a, b) => b.vang.length - a.vang.length)) {
    console.log(`${t.trang} · ${t.sel}.${t.ten} · ${t.co}/${t.tong} · thiếu: ${t.vang.join(', ')}`);
  }
  console.log('');
}

if (loi.length) {
  console.error('KHÔNG ĐẠT:');
  for (const d of loi) console.error(d);
  console.error('\nThêm mẫu vào `app-doc-example`/`app-doc-variant-matrix`, hoặc ghi vào BO_QUA.');
  console.error('Chạy với --chi-tiet để xem thiếu giá trị nào.');
  process.exit(1);
}

console.log('ĐẠT: không trang nào vượt ngưỡng mẫu biến thể.');
