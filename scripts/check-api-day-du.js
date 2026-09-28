#!/usr/bin/env node
/**
 * Bảng API trong docs phải liệt kê ĐỦ giá trị của một trục.
 *
 * `check-docs-api.js` kiểm chiều "docs truyền thuộc tính component chưa khai" —
 * bắt được lỗi bịa thuộc tính. Chiều NGƯỢC LẠI là khoảng trống: docs khai
 * `type: "'sm' | 'lg'"` trong khi thư viện có `'sm' | 'md' | 'lg'`. Không có
 * gì báo lỗi; người đọc chỉ đơn giản không biết `md` tồn tại.
 *
 * Đã bắt được thật: `ol-input.state` thiếu `warning` · `ol-toggle.size` thiếu
 * `base` · `ol-tabs.variant` thiếu 4/11 giá trị · `ol-avatar.size` thiếu `2xs`
 * (đo DOM xác nhận 2xs chạy thật, ra 14px).
 *
 * Ngưỡng chỉ được HẠ. Ca nào là bí danh cố ý thì ghi vào BO_QUA kèm lý do.
 *
 *   node scripts/check-api-day-du.js
 *   node scripts/check-api-day-du.js --chi-tiet
 */

const fs = require('fs');
const path = require('path');
const { BANG_INTERFACE } = require('./ban-do-trang-docs');

const GOC = path.join(__dirname, '..');
const LIB = path.join(GOC, 'projects/olkit/src/lib');
const DOCS = path.join(GOC, 'src/app/modules/docs');

/**
 * Ca bỏ qua có lý do — KHÔNG phải nợ.
 *
 * Khoá dạng `<selector>.<input>`; giá trị là những tên được phép vắng mặt.
 */
const BO_QUA = {
  // `normalizedTheme()` gộp năm tên này về sáu màu thật. Bảng API của
  // badge-doc đã mô tả bằng chữ; liệt kê đủ 11 sẽ gợi ý sai rằng có 11 màu.
  'ol-badge.theme': ['red', 'green', 'yellow', 'default', 'dark'],
  // `color` là bí danh của `theme`, cùng kiểu BadgeTheme.
  'ol-badge.color': ['red', 'green', 'yellow', 'default', 'dark'],
  // `ol-button.color` giữ tên cũ cho tương thích ngược.
  'ol-button.color': ['primary', 'default', 'red', 'green', 'yellow', 'alternative'],
  // `ol-download-app-button.store` nhận cả tên ngắn lẫn tên đầy đủ.
  'ol-download-app-button.store': ['apple', 'google', 'google-play'],
  // Sáu component form nhận `'md'` làm BÍ DANH của `'base'` — thang cỡ đồng
  // bộ với Figma (`sm | base | lg | xl`), bí danh giữ cho mã cũ chạy tiếp và
  // sẽ bỏ ở bản sau. Bảng API chỉ công bố cỡ CHUẨN; liệt kê cả `md` là quảng
  // cáo một tên sắp bỏ. Xem BUG-011.
  'ol-select.size': ['md'],
  'ol-file-input.size': ['md'],
  'ol-autocomplete.size': ['md'],
  'ol-input-counter.size': ['md'],
  'ol-checkbox.size': ['md'],
  'ol-radio.size': ['md'],
  // `grouped` ≡ `default` và `separated` ≡ `text-buttons` — BÍ DANH bố cục
  // giữ cho người dùng chuyển từ `variant` (@deprecated) sang `type` không
  // mất giá trị nào. Xem `effectiveType` trong pagination.component.ts. Bảng
  // API công bố 9 bố cục THẬT; liệt kê 11 là dạy rằng có 11 bố cục khác nhau.
  'ol-pagination.type': ['grouped', 'separated'],
};

/**
 * Số ca còn được phép sót, theo trang. **Rỗng** — mọi bảng API nay liệt kê đủ.
 * Thêm một mục vào đây là thừa nhận nợ, nên chỉ làm khi có lý do ghi rõ.
 */
const NGUONG = {};

/** Đọc mọi trục union của thư viện: selector -> { input: Set(giá trị) }. */
function docThuVien() {
  const ra = {};
  const duyet = (thuMuc) => {
    for (const m of fs.readdirSync(thuMuc, { withFileTypes: true })) {
      const p = path.join(thuMuc, m.name);
      if (m.isDirectory()) duyet(p);
      else if (m.name.endsWith('.component.ts') && !m.name.endsWith('.spec.ts')) {
        const s = fs.readFileSync(p, 'utf8');
        const sel = s.match(/selector:\s*'(ol-[\w-]+)'/);
        if (!sel) continue;
        const truc = {};
        // `readonly` là TUỲ CHỌN: `ol-speed-dial` khai `direction = input<...>` không
        // có nó, nên mẫu cũ đọc ra 0 trục cho component đó -> `thuVien['ol-speed-dial']`
        // rỗng -> guard rơi về dò tần suất và gán bảng API sang `ol-icon`, rồi báo
        // `ol-icon.color` thiếu 5 giá trị. Dương tính giả mất công truy.
        const re = /(?:readonly )?(\w+)\s*=\s*(?:input|model)(?:\.required)?<([^>]+)>/g;
        for (const t of s.matchAll(re)) {
          const [, ten, kieu] = t;
          let gt = [...kieu.matchAll(/'([^']+)'/g)].map((x) => x[1]);
          if (!gt.length) {
            // Tên kiểu có thể chứa ký tự đặc biệt của regex (`Record<...>`,
            // `string[]`), phải thoát — không thì `new RegExp` ném hoặc khớp bậy.
            const ten2 = kieu.replace(' | null', '').trim();
            if (/^[A-Za-z][\w]*$/.test(ten2)) {
              // Tra alias trong CẢ THƯ MỤC, không chỉ file component: `ol-speed-dial`
              // khai `SpeedDialDirection` ở `ol-speed-dial.interface.ts`. Chỉ tra
              // cùng file thì 14 input đều ra rỗng -> selector không vào bảng tra ->
              // guard gán nhầm bảng API sang `ol-icon`.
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
          if (gt.length >= 2) truc[ten] = new Set(gt);
        }
        if (Object.keys(truc).length) ra[sel[1]] = truc;
      }
    }
  };
  duyet(LIB);
  return ra;
}

const thuVien = docThuVien();

// ĐỐI CHỨNG DƯƠNG — đọc registry hỏng và thư viện sạch cho kết quả giống nhau.
if (Object.keys(thuVien).length < 40 || !thuVien['ol-tabs'] || !thuVien['ol-tabs'].variant) {
  console.error('SCRIPT HỎNG — đối chứng dương thất bại:');
  console.error(`  đọc được ${Object.keys(thuVien).length} selector (phải > 40)`);
  console.error(`  ol-tabs.variant: ${thuVien['ol-tabs'] ? 'có' : 'KHÔNG THẤY'}`);
  process.exit(2);
}

const chiTiet = process.argv.includes('--chi-tiet');
const thieu = [];
let soNhan = 0;

for (const d of fs.readdirSync(DOCS, { withFileTypes: true })) {
  if (!d.isDirectory()) continue;
  const thuMuc = path.join(DOCS, d.name);
  const tsFile = fs.readdirSync(thuMuc).find((f) => f.endsWith('.component.ts'));
  if (!tsFile) continue;
  const ts = fs.readFileSync(path.join(thuMuc, tsFile), 'utf8');
  const htmlFile = fs.readdirSync(thuMuc).find((f) => f.endsWith('.component.html'));
  const noiDung = ts + (htmlFile ? fs.readFileSync(path.join(thuMuc, htmlFile), 'utf8') : '');

  // Selector trang này THỰC SỰ dựng, xếp theo số lần dùng. Khớp theo tên input
  // không thôi là sai: `size` có ở hàng chục component.
  const dung = Object.keys(thuVien)
    .map((sel) => [(noiDung.match(new RegExp(`<${sel}[\\s>]`, 'g')) || []).length, sel])
    .filter(([n]) => n > 0)
    .sort((a, b) => b[0] - a[0])
    .map(([, sel]) => sel);
  if (!dung.length) continue;

  // Đuôi `Properties`/`Props` là TUỲ CHỌN: /drawer đặt tên bảng là
  // `drawerApi`, không khớp thì `selCuaBang` trả null và guard rơi về danh
  // sách "selector trang này dựng" — vớ phải `ol-button` của khối ví dụ rồi
  // đòi /drawer liệt kê đủ ButtonSize.
  // Mỗi bảng API mang tên biến gợi ra component của nó —
  // `helperApiProperties` là của `ol-helper`, không phải `ol-input` dù trang
  // dựng `ol-input` nhiều hơn. Khớp theo TÊN BẢNG trước, tần suất chỉ là dự phòng.
  const bang = [];
  // `(\w+)` tham lam nuốt luôn chữ `Api` -> `inputApi` -> `ol-input-api`, không
  // khớp selector nào nên rơi về dò tần suất và gán nhầm. Phải chặn hậu tố.
  const reBang =
    /readonly ([a-z]\w*?)(?:Api)?(?:Properties|Props)?\s*:\s*DocApiProperty\[\]\s*=\s*\[/g;
  for (const b of ts.matchAll(reBang)) bang.push({ ten: b[1], tu: b.index });
  // NHÃN THẺ là nguồn chuẩn, đứng TRƯỚC phép suy từ tên biến.
  //
  // Suy từ tên biến thất bại lặng lẽ khi tên không trùng selector:
  // `barTopApiProperties` -> `bar-top`, không khớp `ol-progress-bar-top`, nên
  // guard rơi về dò tần suất, vớ `ol-progress` và đòi bảng của
  // `ol-progress-bar-top` (union 4 màu) liệt đủ 8 màu của `ol-progress`.
  // Nhãn thẻ ghi thẳng selector nên không có chỗ cho suy đoán.
  //
  // Nhãn viết hai kiểu — `componentName="OlX (ol-x)"` và
  // `title="Đặc Tả API OlX (ol-x)"`; đọc một kiểu là bỏ sót phân nửa.
  const nhanBang = new Map();
  for (const m of noiDung.matchAll(/<app-doc-api-table\b[\s\S]*?>/g)) {
    const the = m[0];
    const bien = the.match(/\[properties\]="(\w+)"/)?.[1];
    if (!bien) continue;
    const nhan = the.match(/componentName="([^"]*)"/)?.[1] ?? the.match(/title="([^"]*)"/)?.[1];
    const sel = nhan?.match(/\((ol-[\w-]+)\)/)?.[1] ?? nhan?.match(/^(ol-[\w-]+)$/)?.[1];
    if (sel) nhanBang.set(bien, sel);
  }
  soNhan += nhanBang.size;

  const selCuaBang = (viTri) => {
    let chon = null;
    for (const b of bang) if (b.tu < viTri) chon = b;
    if (!chon) return null;
    // Nhãn thẻ trước: `bang` đã cắt hậu tố `Api…` nên dò cả bốn dạng tên gốc.
    for (const hau of ['ApiProperties', 'Properties', 'ApiProps', 'Api', 'Props', '']) {
      const sel = nhanBang.get(chon.ten + hau);
      if (sel) return sel;
    }
    // `helper` -> ol-helper · `avatarGroup` -> ol-avatar-group
    const kebab = chon.ten.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase();
    return dung.find((sel) => sel === `ol-${kebab}`) || null;
  };

  // KHÔNG đòi chuỗi phải chứa `|`: bảng bị rút còn MỘT giá trị thì mất dấu gạch
  // và lọt lưới — đúng ca thử phá đã bắt được. Lọc bằng "có ít nhất một chuỗi
  // nháy đơn", rồi so tập hợp.
  const re = /\{\s*name:\s*'(\w+)',\s*type:\s*"([^"]*'[^"]*)"/g;
  // Bảng mô tả TRƯỜNG CỦA INTERFACE (khai ở BANG_INTERFACE) không phải input
  // của component nào. Không bỏ qua thì dòng `color` của `SegmentedOption` bị
  // so với `ol-toggle.color` cùng trang và bị đòi liệt kê orange/green/red.
  const laBangInterface = (viTri) => {
    let chon = null;
    for (const b of bang) if (b.tu < viTri) chon = b;
    if (!chon) return false;
    return ['ApiProperties', 'Properties', 'ApiProps', 'Api', 'Props', ''].some((hau) =>
      BANG_INTERFACE.has(chon.ten + hau),
    );
  };
  for (const m of ts.matchAll(re)) {
    const [, ten, kieu] = m;
    const docs = new Set([...kieu.matchAll(/'([^']+)'/g)].map((x) => x[1]));
    if (!docs.size) continue;
    if (laBangInterface(m.index)) continue;
    const theoTen = selCuaBang(m.index);
    const thuTu = theoTen ? [theoTen] : dung;
    for (const sel of thuTu) {
      if (!thuVien[sel] || !thuVien[sel][ten]) continue;
      const co = thuVien[sel][ten];
      // chỉ so khi docs đang mô tả ĐÚNG trục đó (có giao nhau)
      if (![...co].some((x) => docs.has(x))) break;
      const boQua = new Set(BO_QUA[`${sel}.${ten}`] || []);
      const sot = [...co].filter((x) => !docs.has(x) && !boQua.has(x));
      if (sot.length) thieu.push({ trang: d.name, sel, ten, sot });
      break;
    }
  }
}

const demTrang = {};
for (const t of thieu) demTrang[t.trang] = (demTrang[t.trang] || 0) + 1;

console.log(`Bảng API bỏ sót giá trị: ${thieu.length} chỗ / ${Object.keys(demTrang).length} trang`);
console.log(
  `Đối chứng dương 2/2 · đọc ${Object.keys(thuVien).length} selector · ${soNhan} bảng gắn nhãn`,
);

// Nhánh nhãn thẻ: 0 nhãn và "docs sạch" cho ra CÙNG kết quả đạt. Không có mục
// này thì đổi tên thẻ `app-doc-api-table` là guard lặng lẽ quay về dò tần suất.
if (soNhan < 40) {
  console.error(`SCRIPT HỎNG: chỉ đọc được nhãn của ${soNhan} bảng (chờ ≥40)`);
  process.exit(2);
}

if (chiTiet) {
  for (const t of thieu) {
    console.log(`  ${t.trang}: ${t.sel}.${t.ten} thiếu ${JSON.stringify(t.sot)}`);
  }
}

const loi = [];
for (const [trang, so] of Object.entries(demTrang).sort((a, b) => b[1] - a[1])) {
  const nguong = NGUONG[trang];
  if (nguong === undefined) {
    loi.push(`  ${trang}: ${so} chỗ — trang này phải đủ, không có trong bảng ngưỡng`);
  } else if (so > nguong) {
    loi.push(`  ${trang}: ${so} chỗ — vượt ngưỡng ${nguong}`);
  }
}

if (loi.length) {
  console.error('\nKHÔNG ĐẠT:');
  for (const d of loi) console.error(d);
  console.error('\nLiệt kê đủ giá trị trong bảng API, hoặc ghi vào BO_QUA nếu là bí danh.');
  console.error('Chạy với --chi-tiet để xem thiếu những giá trị nào.');
  process.exit(1);
}

console.log('ĐẠT: không trang nào vượt ngưỡng.');
