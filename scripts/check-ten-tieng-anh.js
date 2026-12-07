#!/usr/bin/env node
/**
 * Gác quy tắc: **TÊN ĐỊNH DANH luôn tiếng Anh**.
 *
 * Biến, hàm, thuộc tính, kiểu, khoá object, và TÊN FILE đều tiếng Anh. Chỉ
 * **chú thích** và **chuỗi hiển thị cho người dùng** mới tiếng Việt — đó là
 * quy ước riêng của repo này, không phải lỗi.
 *
 * Lý do có guard: quét ngày 2026-09-21 ra **517 định danh tiếng Việt / 150
 * file** (392 trong lib, 125 trong docs app), tích từ nhiều phiên. Thư viện
 * publish công khai lên npm nên định danh là thứ người ngoài đọc.
 *
 * ## Ba bẫy đã mắc khi dựng guard này
 *
 * 1. **Chú thích cũng khớp.** `RE_THUOC_TINH` bắt dòng
 *    `* Abstract base class cho các overlay components` và báo `cho` là một
 *    thuộc tính. Phải XOÁ chú thích trước khi quét — thay bằng khoảng trắng
 *    cùng số ký tự để số dòng không lệch.
 *
 * 2. **Tên icon tiếng Anh trùng âm tiếng Việt.** `LUCIDE_BAN` (icon "ban"),
 *    `LUCIDE_HAM` (đùi lợn), `LUCIDE_NUT` (hạt), `LUCIDE_HOP`, `MYNAUI_FILE`
 *    — tất cả là tiếng Anh. Cây `icon/collections` và `icon/registries` sinh
 *    từ Iconify nên miễn trừ trọn.
 *
 * 3. **Từ vừa là tiếng Việt vừa là tiếng Anh.** `file`, `ban`, `can`, `man`,
 *    `nam`, `so`, `ha`, `vi`, `tan`, `hong`, `mang`, `dan`, `bang`, `cat`,
 *    `tin`, `pin`, `sat`, `set` — để trong danh sách chặn là sinh sai dương
 *    hàng loạt. Chúng nằm ở `TRUNG_AM` và chỉ tính khi đi CÙNG một từ Việt
 *    khác trong cùng định danh.
 */
const fs = require('fs');
const path = require('path');

const GOC = path.join(__dirname, '..');

/**
 * Từ tiếng Việt không dấu hay gặp trong định danh. Có dấu thì TypeScript
 * không cho đặt tên nên không cần quét.
 */
const TU_VIET = [
  'cua',
  'khong',
  'duoc',
  'nguoi',
  'dung',
  'nhan',
  'chon',
  'dong',
  'xoa',
  'them',
  'sua',
  'tim',
  'kiem',
  'doi',
  'dem',
  'ten',
  'mau',
  'kich',
  'thuoc',
  'chieu',
  'rong',
  'cao',
  'hang',
  'cot',
  'nut',
  'the',
  'trang',
  'muc',
  'danh',
  'sach',
  'gia',
  'tri',
  'mac',
  'dinh',
  'hien',
  'bat',
  'tat',
  'moi',
  'truoc',
  'sau',
  'tren',
  'duoi',
  'trai',
  'phai',
  'giua',
  'dau',
  'cuoi',
  'tong',
  'phan',
  'loai',
  'kieu',
  'thai',
  'loi',
  'canh',
  'bao',
  'thanh',
  'cong',
  'that',
  'bai',
  'cho',
  'khi',
  'neu',
  'thi',
  'hoac',
  'voi',
  'den',
  'trong',
  'ngoai',
  'luc',
  'chay',
  'ket',
  'qua',
  'doc',
  'truc',
  'ghi',
  'luu',
  'tai',
  'tao',
  'huy',
  'quay',
  'lai',
  'tiep',
  'tuc',
  'lay',
  'dat',
  'tra',
  'goi',
  'ham',
  'bien',
  'khoi',
  'cap',
  'nhat',
  'cai',
  'tuy',
  'vung',
  'mien',
  'buoc',
  'lan',
  'luot',
  'lap',
  'vong',
  'dieu',
  'kien',
  'truong',
  'hop',
  'quy',
  'tac',
  'luat',
  'chu',
  'thich',
  'xuat',
  'phien',
  'tien',
  'khoa',
  'cuon',
  'nha',
  'vien',
  'goc',
  'thu',
  'ngon',
  'ngu',
  'kho',
  'vet',
  'sot',
  'trung',
  'lech',
  'phu',
  'nen',
  'tam',
  'lop',
  'net',
  'cuc',
  'diem',
  'duong',
  'dan',
  'tep',
  'nhom',
  'nghia',
  'rieng',
  'chung',
  'phep',
  'dai',
  'ngan',
  'nho',
  'lon',
  'luong',
  'bac',
  'tieu',
  'de',
  'noi',
  'ngoai',
  'khung',
  'hop',
  'anh',
  'chuoi',
  'mang',
  'chua',
  'du',
  'thua',
  'thieu',
  'dinh',
  'danh',
  'giam',
  'tang',
  'cham',
  'nhanh',
  'ro',
  'mo',
  'sang',
  'toi',
  'nang',
  'nhe',
  'theo',
  'huong',
  'muon',
  'nhieu',
  // Bổ sung 2026-09-24 — bảy định danh thật đã lọt vì thiếu các từ này:
  // `phatThayDoi` ×2, `coIconPhai`, `coIconTrai`, `boDau`, `donDepPanel`,
  // `hienNutDong`. `co`/`bo`/`don` là từ NGẮN, dễ trùng âm tiếng Anh
  // (`color`, `bold`, `done`) — nhưng `tachTu` cắt theo camelCase nên
  // `colorMode` ra ['color','mode'], không ra 'co'. Đã đo: 0 sai dương mới.
  'phat',
  'thay',
  'bo',
  'dep',
  'co',
  'don',
];

/**
 * Từ VỪA là tiếng Việt VỪA là tiếng Anh. Một mình chúng không đủ kết luận —
 * chỉ tính khi định danh còn chứa một từ ở `TU_VIET`.
 *
 * Bỏ bước này là báo oan `fileName`, `bannerColor`, `canScroll`, `setValue`,
 * `pinIcon`, `tabIndex`… Đã đo: `LUCIDE_BAN`, `MYNAUI_FILE` đều lọt.
 */
const TRUNG_AM = [
  'file',
  'ban',
  'can',
  'man',
  'nam',
  'so',
  'ha',
  'vi',
  'tan',
  'hong',
  'mang',
  'dan',
  'bang',
  'cat',
  'tin',
  'pin',
  'sat',
  'set',
  'ma',
  'an',
  'am',
  'at',
  'bo',
  'to',
  'do',
  'go',
  'no',
  'in',
  'on',
  'it',
  'is',
  'as',
  'at',
  'by',
  'con',
  'cu',
  'la',
  'may',
  'me',
  'my',
  'ta',
  'te',
  'to',
  'tu',
  'us',
  'va',
  'don',
  'pan',
  'ram',
  'ten',
  'tap',
  'hat',
  'mat',
  'net',
  'not',
  'sam',
  // Tiếng Anh thường gặp, trùng âm Việt: `dayCell`/`firstDay` (day), `gap`,
  // `sameDay`, `rowGap`. Để ở TU_VIET là báo oan 9 định danh của datepicker.
  'day',
  'gap',
];

/** Định danh bỏ qua, kèm lý do. */
const BO_QUA = new Set([
  // `li` là tên thẻ HTML.
  'li',
  // Tiếng Anh một âm tiết, trùng âm Việt. Định danh MỘT từ đi vào nhánh
  // `tu.length <= 2` nên `TRUNG_AM` không cứu được — phải liệt ở đây.
  'gap',
  'day',
  'set',
  'not',
  'net',
  'ban',
  'can',
  'man',
  'nam',
  'tan',
  'cat',
  'tin',
  'pin',
  'sat',
  'hat',
  'mat',
  'tap',
  'ram',
  'pan',
  'don',
  // BÍ DANH `@deprecated` của API ĐÃ PUBLISH. Kiểm bằng
  // `npm pack @edmicro/olkit@1.1.1` rồi đọc `types/*.d.ts`: cả năm có trong
  // danh sách export. Bỏ là breaking change cho consumer mà repo không đo
  // được. `deprecated-public-api.spec.ts` gác chúng khỏi bị dọn nhầm.
  'boDau',
  'gan',
  'capZIndex',
  'mo',
  'dong',
  // LƯU Ý: `BO_QUA` so khớp TRỌN định danh (`BO_QUA.has(id)`), không phải
  // từng từ — nên `mo` ở đây chỉ tha đúng `OlSelect.mo`, KHÔNG tha
  // `moTheoHuong` hay `moAlertDialog`. Đã kiểm bằng mẫu thử bên dưới.
  // Hai tên dưới đây TOÀN tiếng Anh, `Doc` = document (như
  // `DocExampleComponent`, `DocApiTableComponent`). Chúng lọt lưới vì:
  //   `DocAlternative`        -> 2 từ, rơi vào nhánh `tu.length <= 2`
  //   `DocWhenToUseComponent` -> `to` nằm trong TRUNG_AM, nâng 1 hit thành lỗi
  // Cả hai là dương tính giả, không phải tên Việt cần đổi.
  'DocAlternative',
  'DocWhenToUseComponent',
]);

/**
 * Đường dẫn miễn trừ.
 *
 * `icon/collections` và `icon/registries` do `scripts/gen-registry-metadata.js`
 * sinh từ Iconify — tên hằng là TÊN ICON tiếng Anh (`LUCIDE_BAN`,
 * `MYNAUI_FILE`), không phải định danh do người viết đặt.
 */
// `olkit/icons/<bộ>/src`: bản sao y hệt `icon/collections` (scripts/sync-icon-entries.mjs),
// tên hằng theo tên icon gốc của từng bộ (LUCIDE_HAM là icon "ham" của Lucide).
// Sau tách gói (137de3eb): entry `olkit-icons/<bộ>/collections/` và bảng bí
// danh `icon-aliases.ts` — khoá là TÊN ICON của bộ gốc (`academic_cap` của Heroicons).
const MIEN_TRU =
  /node_modules|[/\\]dist[/\\]|[/\\]icon[/\\](collections|registries)[/\\]|[/\\]olkit[/\\]icons[/\\][a-z]+[/\\]src[/\\]|[/\\]olkit-icons[/\\][a-z]+[/\\]collections[/\\]|[/\\]icon-aliases\.ts$/;

/**
 * XOÁ chú thích và chuỗi, giữ nguyên số dòng.
 *
 * Chú thích: `RE_THUOC_TINH` khớp cả dòng văn xuôi có dấu hai chấm.
 * Chuỗi: tên test tiếng Việt (`it('nút đóng hiện đúng')`) và mã mẫu trong
 * template literal đều là chuỗi hiển thị — đúng quy ước, không phải lỗi.
 */
function locNguon(src) {
  // Quét từng ký tự, không regex: template literal lồng `${ … `…` … }` làm
  // regex cũ lệch cặp dấu huyền — chuỗi mã mẫu `export class ViDuComponent`
  // trong doc-playground bị coi là mã (đo 2026-12-07). Biểu thức trong `${}`
  // là MÃ thật nên giữ lại.
  const ra = src.split('');
  const xoa = (a, b) => {
    for (let k = a; k < b; k++) if (ra[k] !== '\n') ra[k] = ' ';
  };
  const ngoac = []; // mỗi mức `${`: số `{` đang mở bên trong
  let i = 0;
  const n = src.length;
  const docTemplate = () => {
    // i đứng sau dấu huyền mở; trả true nếu gặp `${` (đi vào mã)
    const dau = i;
    while (i < n) {
      const c = src[i];
      if (c === '\\') i += 2;
      else if (c === '`') {
        xoa(dau, i);
        i++;
        return false;
      } else if (c === '$' && src[i + 1] === '{') {
        xoa(dau, i);
        i += 2;
        ngoac.push(0);
        return true;
      } else i++;
    }
    xoa(dau, n);
    return false;
  };
  while (i < n) {
    const c = src[i];
    const d = src[i + 1];
    if (c === '/' && d === '/') {
      const j = src.indexOf('\n', i);
      const het = j === -1 ? n : j;
      xoa(i, het);
      i = het;
    } else if (c === '/' && d === '*') {
      const j = src.indexOf('*/', i + 2);
      const het = j === -1 ? n : j + 2;
      xoa(i, het);
      i = het;
    } else if (c === "'" || c === '"') {
      let j = i + 1;
      while (j < n && src[j] !== c && src[j] !== '\n') j += src[j] === '\\' ? 2 : 1;
      xoa(i, Math.min(j + 1, n));
      i = j + 1;
    } else if (c === '`') {
      i++;
      docTemplate();
    } else if (ngoac.length && c === '{') {
      ngoac[ngoac.length - 1]++;
      i++;
    } else if (ngoac.length && c === '}') {
      if (ngoac[ngoac.length - 1] === 0) {
        ngoac.pop();
        i++;
        docTemplate(); // quay lại phần chữ của template
      } else {
        ngoac[ngoac.length - 1]--;
        i++;
      }
    } else i++;
  }
  return ra.join('');
}

const RE_KHAI =
  /\b(?:const|let|var|readonly|function|class|interface|type|enum|private|protected|public)\s+([A-Za-z_$][A-Za-z0-9_$]*)/g;
const RE_THUOC_TINH = /^\s*([a-z][A-Za-z0-9_$]*)\s*[?!]?\s*:/gm;

/**
 * METHOD của class — không có từ khoá đứng trước nên `RE_KHAI` mù hoàn toàn.
 *
 * Bỏ sót `moTheoHuong(huong)` ở `drawer-doc` và `moAlertDialog(tone)` ở
 * `modal-doc`: guard in ĐẠT trong khi hai tên tiếng Việt vẫn còn, và chúng
 * chỉ lộ ra khi đọc template gọi chúng.
 *
 * Loại trừ từ khoá điều khiển (`if (`, `for (`, `switch (`…) và `constructor`.
 */
const RE_METHOD =
  /^\s{2}(?!(?:if|for|while|switch|catch|return|constructor|get|set|function|async)\b)([a-z][A-Za-z0-9_$]*)\s*\(/gm;

/** `soLanBam` -> ['so','lan','bam'] · `TU_VIET` -> ['tu','viet'] */
function tachTu(id) {
  return id
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_$]/g, ' ')
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);
}

/**
 * Hậu tố tên trang docs do CLAUDE.md QUY ĐỊNH: `<Tên>DocComponent` và
 * `<TÊN>_DOC_ROUTES`. `Doc` ở đây là document, không phải "dọc" — nhưng đi cùng
 * một từ trùng âm (`FileUploadDocComponent`: `file` + `doc`) thì bị nâng thành
 * lỗi. Bỏ hậu tố rồi mới xét PHẦN TÊN: `BaoCaoDocComponent` vẫn bị bắt.
 */
const HAU_TO_TRANG_DOCS = /(?:DocComponent|_DOC_ROUTES)$/;

/** Trả về mảng từ Việt nếu định danh là tiếng Việt, `null` nếu không. */
function laTiengViet(id) {
  if (BO_QUA.has(id)) return null;
  if (HAU_TO_TRANG_DOCS.test(id)) return laTiengViet(id.replace(HAU_TO_TRANG_DOCS, '') || 'x');
  const tu = tachTu(id);
  if (!tu.length) return null;

  const chacChan = tu.filter((t) => TU_VIET.includes(t));
  if (!chacChan.length) return null;

  // Một từ Việt duy nhất trong định danh NHIỀU từ có thể là trùng âm tiếng
  // Anh (`canScroll`, `setValue`). Chỉ kết luận khi có ≥2 từ Việt, hoặc khi
  // định danh ngắn (1-2 từ) nên không còn chỗ cho nghĩa tiếng Anh.
  const themTrungAm = tu.filter((t) => TRUNG_AM.includes(t));
  if (chacChan.length >= 2) return chacChan;
  if (tu.length <= 2) return chacChan;
  if (chacChan.length === 1 && themTrungAm.length >= 1) return chacChan;
  return null;
}

/** Tên FILE cũng phải tiếng Anh — `bac-tieu-de.spec.ts` là lỗi. */
function tenFileViet(ten) {
  const tu = ten
    .replace(/\.(spec|component|service|directive|class|registry|icons)?\.?[jt]s$/, '')
    .split('-')
    .filter(Boolean);
  const hit = tu.filter((t) => TU_VIET.includes(t));
  return hit.length >= 2 ? hit : null;
}

function duyet(thuMuc, ra = []) {
  for (const e of fs.readdirSync(thuMuc, { withFileTypes: true })) {
    const p = path.join(thuMuc, e.name);
    if (MIEN_TRU.test(p)) continue;
    if (e.isDirectory()) duyet(p, ra);
    else if (/\.ts$/.test(p)) ra.push(p);
  }
  return ra;
}

// ── Mẫu thử nhúng ─────────────────────────────────────────────────────────
// Kiểm CƠ CHẾ bằng tên bịa, không neo vào định danh thật nào: tiêm lỗi vào mã
// không làm mục này đỏ, nên nó không che được lỗi thật.
const hong = [];
for (const viet of [
  'soLuong',
  'danhSach',
  'khoaCuon',
  'tenFile',
  'dongMuc',
  'chiSoMuc',
  // Từ Việt bổ sung 2026-09-24. Trước đó 7 định danh thật lọt qua vì từ điển
  // thiếu `hien`, `nut`, `phat`, `thay`, `bo`, `dau`, `dep`, `phai`, `trai` —
  // guard in ĐẠT trong khi `hienNutDong`, `phatThayDoi`, `coIconPhai`,
  // `boDau`, `donDepPanel` vẫn còn trong thư viện.
  'hienNut',
  'phatThayDoi',
  'boDauCach',
  'donDepKhung',
  'canhPhaiTrai',
  'anMucChon',
]) {
  if (!laTiengViet(viet)) hong.push(`bỏ sót tên Việt: ${viet}`);
}
// `RE_METHOD` phải bắt method của class (không có từ khoá đứng trước) nhưng
// KHÔNG bắt từ khoá điều khiển. Thiếu nhánh này thì `moTheoHuong` /
// `moAlertDialog` lọt hoàn toàn — guard in ĐẠT mà tên Việt vẫn còn.
{
  const mau = `class X {\n  moTheoHuong(h) {}\n  if (a) {}\n  for (const x of y) {}\n  constructor() {}\n}`;
  const hit = [...mau.matchAll(new RegExp(RE_METHOD.source, 'gm'))].map((m) => m[1]);
  if (!hit.includes('moTheoHuong')) hong.push('RE_METHOD: không bắt method của class');
  for (const tu of ['if', 'for', 'constructor']) {
    if (hit.includes(tu)) hong.push(`RE_METHOD: bắt nhầm từ khoá \`${tu}\``);
  }
}

for (const anh of [
  'handleClick',
  'maxWidth',
  'isOpen',
  'selectedIndex',
  'ariaLabel',
  'fileName',
  'canScroll',
  'setValue',
  'bannerColor',
  'tabIndex',
  'LUCIDE_BAN',
  'MYNAUI_FILE',
  // Ca datepicker: `day`/`gap` là tiếng Anh. Để chúng ở `TU_VIET` thì guard
  // báo oan 9 định danh (`dayCell`, `dayNumber`, `daySelect`, `DayCell`,
  // `dayMatrix`, `isSameDay`, `firstDay`, `gap`, `rowGap`) — đã đo.
  // `it` là hàm test của Vitest, KHÔNG phải "ít" — để nó trong `TU_VIET` thì
  // mọi file spec đều bị báo, đã đo: 150 sai dương trên 141 file.
  'it',
  'dayCell',
  'dayNumber',
  'daySelect',
  'DayCell',
  'dayMatrix',
  'isSameDay',
  'firstDay',
  'gap',
  'rowGap',
  // Hậu tố trang docs theo quy ước — `file` trùng âm + `doc` từng bị báo oan.
  'FileUploadDocComponent',
  'FILE_UPLOAD_DOC_ROUTES',
]) {
  if (laTiengViet(anh)) hong.push(`sai dương với tên Anh: ${anh} (${laTiengViet(anh)})`);
}
// Chiều ngược: bỏ hậu tố KHÔNG được thành lỗ tha cho tên trang tiếng Việt.
for (const viet of ['BaoCaoDocComponent', 'BAO_CAO_DOC_ROUTES']) {
  if (!laTiengViet(viet)) hong.push(`bỏ sót tên trang docs tiếng Việt: ${viet}`);
}
{
  const mau = locNguon(`
    /** Abstract base class cho các overlay components */
    const a = 1;
    // ghi chú: dùng cho mọi trường hợp
    it('nút đóng hiện đúng', () => {});
    const html = \`<ol-x cho="1" />\`;
  `);
  if (/cho|dong|nut/.test(mau)) hong.push('locNguon để lọt chữ Việt trong chú thích/chuỗi');
  if (!/const a = 1;/.test(mau)) hong.push('locNguon xoá nhầm mã thật');
  if (mau.split('\n').length !== 7) hong.push('locNguon làm lệch số dòng');
}
if (!tenFileViet('bac-tieu-de.spec.ts')) hong.push('bỏ sót tên file Việt');
if (tenFileViet('form-family-a11y-name.spec.ts')) hong.push('sai dương với tên file Anh');

if (hong.length) {
  console.error('SCRIPT HỎNG — mẫu thử nhúng không đạt:');
  for (const h of hong) console.error('  ' + h);
  process.exit(2);
}

// ── Quét thật ─────────────────────────────────────────────────────────────
const files = [...duyet(path.join(GOC, 'projects')), ...duyet(path.join(GOC, 'src'))];

const loi = [];
const loiTenFile = [];
let soDinhDanh = 0;

for (const f of files) {
  const rel = path.relative(GOC, f);
  const hitTen = tenFileViet(path.basename(f));
  if (hitTen) loiTenFile.push(`${rel}  (${hitTen.join(', ')})`);

  const src = locNguon(fs.readFileSync(f, 'utf8'));
  const thay = new Set();
  for (const re of [RE_KHAI, RE_THUOC_TINH, RE_METHOD]) {
    re.lastIndex = 0;
    for (const m of src.matchAll(re)) {
      soDinhDanh++;
      if (thay.has(m[1])) continue;
      const hit = laTiengViet(m[1]);
      if (!hit) continue;
      thay.add(m[1]);
      const ln = src.slice(0, m.index).split('\n').length;
      loi.push(`${rel}:${ln}  ${m[1]}`);
    }
  }
}

// ĐỐI CHỨNG DƯƠNG: quét hỏng và repo sạch cho ra CÙNG kết quả "0 lỗi".
if (files.length < 300 || soDinhDanh < 10000) {
  console.error(`SCRIPT HỎNG: quét được ${files.length} file, ${soDinhDanh} định danh`);
  console.error('  (chờ ≥300 file, ≥10000 định danh — số thấp nghĩa là bộ quét hỏng)');
  process.exit(2);
}

console.log(`Quét ${files.length} file · ${soDinhDanh} định danh · mẫu thử 30/30`);

/**
 * Ngưỡng nợ còn lại. **Chỉ được HẠ, không được nâng.**
 *
 * Xuất phát 517 lượt / 150 file (2026-09-21). Mỗi lượt chạm vào một file có
 * tên trong danh sách thì đổi luôn rồi hạ số này.
 */
const NGUONG = 0;
const NGUONG_TEN_FILE = 0;

let dat = true;
if (loiTenFile.length > NGUONG_TEN_FILE) {
  dat = false;
  console.error(
    `\nKHÔNG ĐẠT: ${loiTenFile.length} TÊN FILE tiếng Việt (ngưỡng ${NGUONG_TEN_FILE})\n`,
  );
  for (const l of loiTenFile) console.error('  ' + l);
}
if (loi.length > NGUONG) {
  dat = false;
  console.error(`\nKHÔNG ĐẠT: ${loi.length} định danh tiếng Việt (ngưỡng ${NGUONG})\n`);
  for (const l of loi.slice(0, 60)) console.error('  ' + l);
  if (loi.length > 60) console.error(`  … còn ${loi.length - 60} chỗ nữa`);
}

if (!dat) {
  console.error('\n  Đổi sang tiếng Anh, tên phải MÔ TẢ ĐÚNG việc nó làm.');
  console.error('  Chú thích và chuỗi hiển thị vẫn tiếng Việt — guard đã bỏ qua chúng.');
  console.error('  ĐỪNG regex `\\b<từ>\\b` toàn file với tên ngắn (`cho`, `mo`, `ten`):');
  console.error('  nó ăn vào chữ trong chú thích. Thay theo nguyên văn từng dòng.');
  process.exit(1);
}

console.log('ĐẠT: mọi định danh và tên file đều tiếng Anh.');
