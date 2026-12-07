#!/usr/bin/env node
/**
 * Chặn "icon ma": tên icon được gọi trong mã nhưng KHÔNG có trong registry nào.
 *
 * Vì sao cần: gọi sai tên icon không báo lỗi gì cả — không cảnh báo biên dịch,
 * không lỗi lúc chạy, chỉ là một ô trống. Đã bắt được ba lần theo cách thủ công
 * (`close` ở ol-helper, `newspaper` ở docs toggle, `gift`/`cookie` ở banner).
 *
 * Tra bằng `scripts/icon-tra-cuu.cjs` — chép đúng thuật toán của
 * `OlIconService` và loader JSON của app docs. Từ đợt tách `@edmicro/olkit-icons`
 * (137de3eb, a600fe18) không còn `registries/*.registry.ts` để đọc khoá; bản cũ
 * đọc đường `projects/olkit/src/lib/icon/` nên chết ENOENT từ đó mà không ai thấy.
 */
const fs = require('fs');
const path = require('path');
const { dangKy, tapKhoaDocs, traDuoc } = require('./icon-tra-cuu.cjs');

const GOC = path.join(__dirname, '..');

/**
 * Khoanh vùng nơi một tên icon có thể nằm. Quét `name:` trần là SAI: mảng
 * `DocApiProperty` của docs đầy `{ name: 'variant' }` — bản đầu báo 160 tên ma
 * mà gần hết là tên thuộc tính API.
 *
 * Với HTML phải cắt theo thẻ chứ không regex thẳng `<ol-icon[^>]*>`: chuỗi
 * binding có thể chứa dấu `>` làm mẫu đứt giữa chừng.
 */
const THE_ICON = ['ol-icon', 'ol-icon-shape'];
/**
 * `name` chỉ là tên icon khi nằm trên `<ol-icon>` — chỗ khác nó là tên trường
 * biểu mẫu. Còn `icon` thì ở thẻ nào cũng là tên icon: `ol-banner`,
 * `ol-toggle-input`, `ol-alert`… đều chuyển thẳng xuống `ol-icon`.
 */
const TEN_TRONG_THE_ICON = /\bname="([a-z0-9][a-z0-9:-]*)"/g;
const TEN_TRONG_THE_ICON_BINDING = /\[name\]="'([a-z0-9][a-z0-9:-]*)'"/g;
/**
 * `icon=` trên thẻ nào cũng là tên icon, và **các biến thể có tiền tố cũng vậy**:
 * `leftIcon=`/`rightIcon=` của `ol-badge`, `actionIcon=`, `labelIconName=`…
 * Bản trước chỉ khớp `icon=` trần nên ba icon ma trong `badge-doc`
 * (`alert-circle`, `angle-right`, `layers`) lọt lưới — guard in ĐẠT trong khi
 * đo DOM ra 70/72. `[a-zA-Z]*` ở đầu phủ mọi tiền tố; `[A-Z]?` sau đó để bắt cả
 * `icon` thường lẫn `leftIcon` viết hoa chữ I.
 */
const ICON_MOI_THE = /\b[a-zA-Z]*[iI]con(?:Name)?="([a-z0-9][a-z0-9:-]*)"/g;
const ICON_MOI_THE_BINDING = /\[[a-zA-Z]*[iI]con(?:Name)?\]="'([a-z0-9][a-z0-9:-]*)'"/g;
/** Khoá đối tượng: chỉ những khoá CHẮC CHẮN là icon, không lấy `name`. */
const KHOA_TS =
  /\b(?:icon|iconName|labelIconName|actionIcon|leftIcon|rightIcon)\s*:\s*'([a-z0-9][a-z0-9:-]*)'/g;
/**
 * Giá trị của `icon:` có thể là KÍCH THƯỚC icon chứ không phải tên: bảng
 * `BREADCRUMB_SIZES` khai `{ icon: 'xs', separatorIcon: 'xs' }`. Không lọc thì
 * guard báo ma `xs`/`sm`/`base`/`lg` trên mã đúng (đo 2026-12-07).
 */
const KICH_THUOC_ICON = new Set(['2xs', 'xs', 'sm', 'md', 'base', 'lg', 'xl', '2xl']);
/**
 * **Bảng tra icon**: `const DEFAULT_ICONS: Record<AlertType, string> = { warning:
 * 'exclamation-circle', … }`. Ở đây KHOÁ là tên trạng thái, GIÁ TRỊ mới là tên
 * icon — ngược với `KHOA_TS`, nên nhánh này lọt lưới hoàn toàn.
 *
 * Lọt thật: `ol-alert` dùng `exclamation-circle` và `exclamation-triangle`, cả
 * hai đều KHÔNG có trong registry. Mọi cảnh báo `warning`/`danger` render không
 * icon; đo DOM trang /alerts ra 95/116. Guard vẫn in ĐẠT.
 *
 * Nhận diện bằng TÊN BIẾN chứa `ICON`/`Icon`, rồi lấy mọi chuỗi trong khối.
 *
 * Có bảng cùng tên mà giá trị là **class CSS**, không phải icon:
 * `ICON_COLORS: Record<AlertType, string> = { info: 'text-fg-brand', … }`.
 * Bản đầu báo cả 5 tên `text-*` là icon ma. Lọc bằng `BO_QUA_CLASS_CSS` —
 * tiền tố tiện ích Tailwind chắc chắn không phải tên icon.
 */
const BANG_TRA_ICON = /\b\w*[iI][cC][oO][nN]\w*\s*:\s*Record<[^>]*>\s*=\s*\{([^}]*)\}/g;
// `p*-`/`m*-`/`gap-`: bảng chỗ dành cho icon (`FIELD_ICON_RESERVE_*`) chứa class đệm.
const BO_QUA_CLASS_CSS =
  /^(?:text|bg|border|ring|fill|stroke|shadow|outline|divide|from|to|via|p[xytrblse]?|m[xytrblse]?|gap)-/;
/**
 * Chỉ lấy chuỗi ở vị trí GIÁ TRỊ của bảng tra, không lấy khoá có nháy
 * (`'share-zalo': …`) hay khoá tra bảng khác (`NAMES['list-details']`).
 * Bản trước lấy mọi chuỗi trong khối nên báo ma `share-zalo`, `exam-bank`,
 * `list-details`… ở onluyenv4 (đo 2026-12-07).
 */
function giaTriBangTra(khoi) {
  const sach = khoi.replace(/\[\s*'[^']*'\s*\]/g, '[]');
  return [...sach.matchAll(/:\s*'([a-z0-9][a-z0-9:-]*)'/g)]
    .map((c) => c[1])
    .filter((t) => !BO_QUA_CLASS_CSS.test(t));
}
/**
 * Giá trị MẶC ĐỊNH của một input tên icon. Nhánh này lọt lưới ở bản trước:
 * `ol-alert-dialog` khai `icon = input<string>('danger-triangle')` mà guard vẫn
 * in ĐẠT, vì tên icon nằm trong lời khai input chứ không ở thẻ hay khoá.
 */
const MAC_DINH_INPUT =
  /\b[a-zA-Z]*[iI]con[a-zA-Z]*\s*=\s*input(?:\.required)?<string>\(\s*'([a-z0-9][a-z0-9:-]*)'\s*\)/g;
/**
 * Giá trị KHỞI TẠO của một signal tên icon — cùng họ với `MAC_DINH_INPUT`
 * nhưng nhánh riêng, và cũng lọt lưới: `icon-shape-doc` khai
 * Tham số kiểu `<string>` là TUỲ CHỌN — `iconName = signal('bullhorn')` không
 * khai kiểu (TS tự suy) và đã lọt lưới đúng vì mẫu cũ bắt buộc có nó; đo DOM
 * /banner mới lộ ra 73/74.
 *
 * `selectedIcon = signal<string>('fire')` trong khi mảng chọn đã đổi sang
 * `lucide:flame`. Ô preview trống ngay khi tải trang, guard vẫn in ĐẠT.
 *
 * Tên biến phải KẾT THÚC bằng `icon`/`Icon` (hoặc `IconName`). Mẫu rộng hơn
 * (`[a-zA-Z]*` ở cả hai đầu) nhặt phải `iconLockVal = signal('123456')` của
 * floating-label-doc — đó là giá trị ô nhập demo, không phải tên icon.
 */
const MAC_DINH_SIGNAL =
  /\b[a-zA-Z]*[iI]con(?:Name)?\s*=\s*signal(?:<string>)?\(\s*'([a-z0-9][a-z0-9:-]*)'\s*\)/g;

/**
 * Tên icon nằm trong BIỂU THỨC, không phải một chuỗi đơn. Hai nhánh này lọt
 * lưới suốt và chỉ lộ ra khi đo DOM:
 *
 *   [name]="isPlaying() ? 'pause' : 'play'"     bottom-nav-doc, 'pause' là ma
 *   @for (ic of ['fire', 'check', ...])          icon-shape-doc, 'fire' là ma
 *
 * Cả hai đều hỏng im lặng: build xanh, guard xanh, chỉ là một ô trống trên
 * giao diện. Nên quét MỌI chuỗi nằm trong giá trị của `[name]`/`[icon]` và
 * trong mảng chữ của `@for`, thay vì chỉ nhận chuỗi đơn.
 *
 * Đánh đổi: mẫu này rộng hơn nên có thể nhặt phải chuỗi không phải tên icon.
 * Chấp nhận được — dương tính giả thì người đọc loại ngay, còn bỏ sót thì
 * không ai biết. Chuỗi nào chắc chắn không phải icon thì lọc bằng BO_QUA.
 */
const TEN_TRONG_BIEU_THUC = /\[(?:name|icon)\]="([^"]*)"/g;
const VONG_FOR_MANG = /@for\s*\(\s*\w+\s+of\s+\[([^\]]*)\]/g;
const CHUOI_DON = /'([a-z0-9][a-z0-9:-]*)'/g;

/**
 * Chuỗi nằm trong biểu thức nhưng chắc chắn không phải tên icon.
 *
 * `chevron`/`plus-minus` là giá trị của `ol-tree.toggleIcon`, một trục CHỌN KIỂU
 * mũi tên (`input<'chevron' | 'plus-minus'>`) chứ không phải tên icon — build
 * chặn ngay nếu truyền tên registry vào đó. Mẫu `[a-zA-Z]*[iI]con` mới bắt được
 * cả `[toggleIcon]` nên phải miễn trừ, nếu không guard báo ma trên mã đúng.
 */
const BO_QUA_TRONG_BIEU_THUC = new Set([
  '',
  'true',
  'false',
  'null',
  'undefined',
  'chevron',
  'plus-minus',
]);

function quetBieuThuc(noiDung, file, ketQua) {
  for (const mau of [TEN_TRONG_BIEU_THUC, VONG_FOR_MANG]) {
    for (const m of noiDung.matchAll(mau)) {
      // Bỏ chuỗi dùng làm KHOÁ TRA BẢN ĐỒ: `pgState()['icon']` là khoá của
      // đối tượng trạng thái, không phải tên icon. Nhận ra bằng dấu ngoặc
      // vuông kẹp hai bên.
      const bieuThuc = m[1]
        .replace(/\[\s*'[^']*'\s*\]/g, '[]')
        // Bỏ chuỗi làm VẾ SO SÁNH: `sortColumn() !== 'title' ? 'sort' : …`
        // — `'title'` là tên CỘT đem so, chỉ `'sort'` mới là tên icon. Không
        // lọc thì guard báo ma đúng trên mã viết chuẩn, và người đọc quen
        // bỏ qua báo động sẽ bỏ sót luôn tên icon hỏng thật.
        .replace(/[!=]==?\s*'[^']*'/g, '');
      // chuỗi đơn đã có mẫu riêng bắt; ở đây lấy mọi chuỗi trong biểu thức
      for (const c of bieuThuc.matchAll(CHUOI_DON)) {
        if (BO_QUA_TRONG_BIEU_THUC.has(c[1])) continue;
        ketQua.push({
          ten: c[1],
          file,
          dong: noiDung.slice(0, m.index).split('\n').length,
        });
      }
    }
  }
}

function quetTheIcon(noiDung, file, ketQua) {
  // cắt theo '<' rồi tự dò tới '>' đầu tiên — không dùng [^>]* xuyên chuỗi
  for (const manh of noiDung.split('<')) {
    const ten = manh.match(/^([a-z-]+)/);
    if (!ten || !THE_ICON.includes(ten[1])) continue;
    const het = manh.indexOf('>');
    const thuocTinh = het === -1 ? manh : manh.slice(0, het);
    for (const mau of [TEN_TRONG_THE_ICON, TEN_TRONG_THE_ICON_BINDING]) {
      for (const m of thuocTinh.matchAll(mau)) ketQua.push({ ten: m[1], file, dong: null });
    }
  }
}

function quet(thuMuc, ketQua) {
  for (const muc of fs.readdirSync(thuMuc, { withFileTypes: true })) {
    const duongDan = path.join(thuMuc, muc.name);
    if (muc.isDirectory()) {
      if (['node_modules', 'dist', '.git', 'collections', 'registries'].includes(muc.name))
        continue;
      quet(duongDan, ketQua);
      continue;
    }
    if (!/\.(ts|html)$/.test(muc.name)) continue;
    if (/\.(registry|icons)\.ts$/.test(muc.name)) continue;
    // spec cố tình dùng tên giả (`custom-icon`) để kiểm nhánh icon tuỳ chọn
    if (/\.spec\.ts$/.test(muc.name)) continue;
    const noiDung = fs.readFileSync(duongDan, 'utf8');
    const file = path.relative(GOC, duongDan);
    quetTheIcon(noiDung, file, ketQua);
    for (const mau of [ICON_MOI_THE, ICON_MOI_THE_BINDING]) {
      for (const m of noiDung.matchAll(mau)) {
        ketQua.push({ ten: m[1], file, dong: noiDung.slice(0, m.index).split('\n').length });
      }
    }
    for (const mau of [KHOA_TS, MAC_DINH_INPUT, MAC_DINH_SIGNAL]) {
      for (const m of noiDung.matchAll(mau)) {
        if (mau === KHOA_TS && KICH_THUOC_ICON.has(m[1])) continue;
        ketQua.push({ ten: m[1], file, dong: noiDung.slice(0, m.index).split('\n').length });
      }
    }
    for (const m of noiDung.matchAll(BANG_TRA_ICON)) {
      const dong = noiDung.slice(0, m.index).split('\n').length;
      for (const ten of giaTriBangTra(m[1])) ketQua.push({ ten, file, dong });
    }
    quetBieuThuc(noiDung, file, ketQua);
  }
}

const tapKhoa = tapKhoaDocs();
/**
 * Icon app TỰ đăng ký (`inject(OlIconService).register(X)` / `provideOlIcons(X)`)
 * khai trong bảng `export const X: Record<string, string> = { 'report:book': … }`
 * ở các file `*.icons.ts` của `src/app` — vd `report:*` chép SVG từ Figma ở
 * onluyenv4. Tên đó tra được lúc chạy, guard phải tính là hợp lệ.
 */
function docBangIconCuaApp(thuMuc, ra) {
  for (const muc of fs.readdirSync(thuMuc, { withFileTypes: true })) {
    const p = path.join(thuMuc, muc.name);
    if (muc.isDirectory()) docBangIconCuaApp(p, ra);
    else if (muc.name.endsWith('.icons.ts')) {
      const nd = fs.readFileSync(p, 'utf8');
      for (const b of nd.matchAll(
        /export const \w+\s*:\s*Record<string,\s*string>\s*=\s*\{([^}]*)\}/g,
      )) {
        for (const k of b[1].matchAll(/^\s*(?:'([^']+)'|([A-Za-z_$][\w$]*))\s*:/gm))
          ra.push(k[1] ?? k[2]);
      }
    }
  }
  return ra;
}
const tenAppDangKy = docBangIconCuaApp(path.join(GOC, 'src/app'), []);
if (!tenAppDangKy.includes('report:book')) {
  console.error('SCRIPT HỎNG — không đọc được bảng icon app tự đăng ký (thiếu `report:book`).');
  process.exit(2);
}
dangKy(tapKhoa, tenAppDangKy);
const hopLe = { has: (ten) => traDuoc(ten, tapKhoa), size: tapKhoa.size };

/**
 * ĐỐI CHỨNG DƯƠNG. Không có nó thì registry đọc hỏng (0 khoá) và script sẽ
 * báo "mọi icon đều ma" — hoặc tệ hơn, mẫu quét hỏng và script báo "sạch".
 */
const DOI_CHUNG_CO = ['star', 'check', 'close-circle', 'document-text'];
const thieu = DOI_CHUNG_CO.filter((t) => !hopLe.has(t));
if (thieu.length) {
  console.error(`SCRIPT HỎNG — đối chứng dương thất bại, registry đọc được ${hopLe.size} khoá.`);
  console.error(`  không tra được: ${thieu.join(', ')}`);
  process.exit(2);
}

/**
 * Đối chứng dương thứ hai, cho ĐƯỜNG PHÁT HIỆN. Đọc registry đúng mà mẫu quét
 * hỏng thì script vẫn in "ĐẠT" — hai lỗi khác nhau, phải chặn riêng.
 */
const MAU_THU = `
  <ol-icon name="ten-icon-khong-co-that-a" />
  <ol-banner icon="ten-icon-khong-co-that-b">x</ol-banner>
  const x = { icon: 'ten-icon-khong-co-that-c' };
  readonly icon = input<string>('ten-icon-khong-co-that-d');
  <ol-icon [name]="co() ? 'ten-icon-khong-co-that-e' : 'ten-icon-khong-co-that-f'" />
  <ol-icon [name]="cot() === 'ten-cot-khong-phai-icon' ? 'sort' : 'ten-icon-khong-co-that-g'" />
  @for (ic of ['ten-icon-khong-co-that-g', 'star']; track ic) {}
  <ol-icon-shape [icon]="$any(pgState()['icon'])" />
  readonly selectedIcon = signal<string>('ten-icon-khong-co-that-h');
  iconName = signal('ten-icon-khong-co-that-m');
  <ol-badge leftIcon="ten-icon-khong-co-that-i" rightIcon="ten-icon-khong-co-that-j">x</ol-badge>
  const DEFAULT_ICONS: Record<AlertType, string> = {
    warning: 'ten-icon-khong-co-that-k',
    danger: 'ten-icon-khong-co-that-l',
  };
  const FIELD_ICON_RESERVE_START: Record<FieldSize, string> = { sm: 'ps-8.5', base: 'ps-9' };
  const MENU_ICONS: Record<Action, string> = {
    'khoa-bang-khong-phai-icon': NAMES['khoa-tra-khong-phai-icon'],
  };
`;
const thuKetQua = [];
{
  quetTheIcon(MAU_THU, '(mẫu thử)', thuKetQua);
  quetBieuThuc(MAU_THU, '(mẫu thử)', thuKetQua);
  for (const mau of [
    ICON_MOI_THE,
    ICON_MOI_THE_BINDING,
    KHOA_TS,
    MAC_DINH_INPUT,
    MAC_DINH_SIGNAL,
  ]) {
    for (const m of MAU_THU.matchAll(mau)) thuKetQua.push({ ten: m[1], file: '(mẫu thử)' });
  }
  for (const m of MAU_THU.matchAll(BANG_TRA_ICON)) {
    for (const ten of giaTriBangTra(m[1])) thuKetQua.push({ ten, file: '(mẫu thử)' });
  }
}
const batDuoc = new Set(thuKetQua.map((g) => g.ten));
const sotMauThu = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l', 'm'].filter(
  (h) => !batDuoc.has(`ten-icon-khong-co-that-${h}`),
);
if (sotMauThu.length) {
  console.error(`SCRIPT HỎNG — mẫu quét bỏ sót nhánh: ${sotMauThu.join(', ')}`);
  process.exit(2);
}

/**
 * ĐỐI CHỨNG ÂM cho nhánh lọc vế so sánh.
 *
 * `[name]="cot() === 'ten-cot' ? 'sort' : …"` — `'ten-cot'` là tên CỘT đem
 * so, không phải tên icon. Gỡ bộ lọc thì mục này đỏ ngay, thay vì guard âm
 * thầm báo ma trên mã viết chuẩn (đã xảy ra: 5 tên ma / 8 lượt ở table-doc).
 */
/**
 * ĐỐI CHỨNG ÂM cho bảng tên có `ICON` mà giá trị là class ĐỆM: bảng chỗ dành
 * cho icon (`FIELD_ICON_RESERVE_START = { sm: 'ps-8.5' }`) chứa class, không
 * chứa tên icon. Bản trước báo 8 "icon ma" `ps-9`, `pe-10`… ở field-tokens.
 */
if (batDuoc.has('ps-9')) {
  console.error('SCRIPT HỎNG — nhặt class đệm trong bảng *ICON* làm tên icon.');
  process.exit(2);
}

if (batDuoc.has('khoa-bang-khong-phai-icon') || batDuoc.has('khoa-tra-khong-phai-icon')) {
  console.error('SCRIPT HỎNG — nhặt khoá của bảng tra icon làm tên icon.');
  process.exit(2);
}

if (batDuoc.has('ten-cot-khong-phai-icon')) {
  console.error('SCRIPT HỎNG — nhặt cả chuỗi làm vế so sánh, sẽ báo ma trên mã đúng.');
  process.exit(2);
}

const luotGoi = [];
// Thư viện tách secondary entry (f8dbd35a): component ở `projects/olkit/<entry>/`;
// component icon ở gói riêng `projects/olkit-icons/src/`.
quet(path.join(GOC, 'projects/olkit'), luotGoi);
quet(path.join(GOC, 'projects/olkit-icons/src'), luotGoi);

/**
 * `--lib-names`: in tên icon mà CHÍNH THƯ VIỆN dùng (đã qua mẫu thử ở trên),
 * cho `scripts/gen-core-icons.mjs` đóng gói sẵn — component tự vẽ icon mà không
 * phải tải cả bộ 10 MB. Chỉ lấy tên có thật trong registry.
 */
if (process.argv.includes('--lib-calls')) {
  // Như `--lib-names` nhưng giữ FILE từng lượt gọi — gen-core-icons cần biết
  // component nào tự cấp icon bằng `provideOlIcons({...})` cục bộ.
  process.stdout.write(JSON.stringify(luotGoi.filter((g) => hopLe.has(g.ten))));
  process.exit(0);
}
if (process.argv.includes('--lib-names')) {
  const ten = [...new Set(luotGoi.map((g) => g.ten))].filter((t) => hopLe.has(t)).sort();
  if (ten.length < 20) {
    console.error(`SCRIPT HỎNG — chỉ ra ${ten.length} tên icon của thư viện, quá ít.`);
    process.exit(2);
  }
  process.stdout.write(JSON.stringify(ten));
  process.exit(0);
}

quet(path.join(GOC, 'src/app'), luotGoi);

if (!luotGoi.length) {
  console.error('SCRIPT HỎNG — quét không ra lượt gọi icon nào, mẫu quét sai.');
  process.exit(2);
}

// Lọc ở ĐIỂM GOM, không lọc trong từng nhánh — `[toggleIcon]="'chevron'"` bị
// `ICON_MOI_THE_BINDING` bắt trước khi tới `quetBieuThuc`, nên miễn trừ đặt
// trong nhánh đó không có tác dụng.
/**
 * NỢ ĐÃ GHI NHẬN — hai icon ma trong `projects/olkit/`, nằm ngoài phạm vi lô
 * docs app hiện tại nên chưa sửa. Chép nguyên vào `documents/docs-layout-plan.md`.
 *
 * ĐÃ SỬA `ol-alert` (2026-09-13): `DEFAULT_ICONS.warning/.danger` nay là
 * `danger-circle`/`danger-triangle`, cả hai có thật trong registry. Đo DOM
 * trang `/alerts` xác nhận **21/54 `ol-icon` rỗng -> 0/54**.
 *
 * MIỄN TRỪ ĐÃ GỠ (2026-09-16) — căn cứ của nó KHÔNG CÒN ĐÚNG.
 *
 * Chú thích cũ nói `ol-toast` dựng svg nội tuyến bằng `@switch (iconName())`
 * nên không tra registry. Đọc template hôm nay thì không có `@switch` nào cho
 * icon: nó khoá cứng `<ol-icon name="check-circle">`, còn `iconName()` và
 * `iconClasses()` là MÃ CHẾT (html tham chiếu 0 lần). Hệ quả: mọi toast — kể
 * cả lỗi và cảnh báo — đều hiện DẤU TÍCH.
 *
 * Đã sửa template dùng `[name]="iconName()"`, và `AUTO_ICONS` đổi sang
 * `danger-circle`/`danger-triangle` (có thật trong registry, cùng cặp
 * `ol-alert` dùng). Guard nay gác được cả bảng tra của toast.
 *
 * Danh sách này chỉ được RÚT NGẮN, và mỗi mục phải kèm lý do đo được.
 */
const BO_QUA_TOAST_NHAN_SWITCH = new Set();

const ma = luotGoi.filter(
  (g) =>
    !hopLe.has(g.ten) &&
    !BO_QUA_TRONG_BIEU_THUC.has(g.ten) &&
    !(BO_QUA_TOAST_NHAN_SWITCH.has(g.ten) && g.file.includes('/toast/')),
);
const tenMa = [...new Set(ma.map((g) => g.ten))].sort();

console.log(`Registry ${hopLe.size} khoá · quét ${luotGoi.length} lượt gọi icon`);

if (!tenMa.length) {
  console.log('ĐẠT: không có icon ma.');
  process.exit(0);
}

console.error(`HỎNG: ${tenMa.length} tên icon không tra được (${ma.length} lượt gọi).`);
for (const ten of tenMa) {
  console.error(`  ${ten}`);
  for (const g of ma.filter((x) => x.ten === ten)) console.error(`      ${g.file}:${g.dong}`);
}
process.exit(1);
