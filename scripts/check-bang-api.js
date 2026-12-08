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
 *
 * Gác HAI CHIỀU (2026-09-15):
 *   A. bảng hứa thứ không có  -> người đọc viết theo, build xanh, vô hiệu lực
 *   B. mã có mà bảng không nói -> thuộc tính tồn tại nhưng không ai biết dùng
 *
 * Chiều B từng để sót 45 dòng trên 16 trang, trong đó `ol-sidebar-group`,
 * `ol-sidebar-submenu`, `ol-nav-dropdown`, `ol-dropdown-header`,
 * `ol-modal-header`, `ol-modal-footer` và `ol-tree-node` KHÔNG HỀ có bảng
 * nào — cả component biến mất khỏi tài liệu.
 *
 * Input có `alias` thì tên công bố là ALIAS, không phải tên biến nội bộ:
 * `slideCountInput` alias `slideCount`, `totalPagesInput` alias `totalPages`.
 * Quét theo tên biến báo oan đúng hai ca này.
 */
const fs = require('fs');
const { fileLib } = require('./olkit-duong.cjs');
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
/**
 * Output SINH NGẦM từ `model()` (`selectedIndex` -> `selectedIndexChange`).
 * Chiều A chấp nhận chúng — docs công bố là đúng, Angular tạo thật.
 * Chiều B KHÔNG đòi — bắt liệt kê đủ 28 cái `…Change` chỉ làm bảng dài ra mà
 * người đọc đã biết qua cú pháp `[(x)]`.
 */
const ngam = new Set();

function traLib() {
  const bang = new Map();
  for (const f of fileLib(/\.ts$/)) {
    const ts = fs.readFileSync(f, 'utf8');
    // Nhận cả DIRECTIVE attribute selector `[olTooltip]` — `ol-tooltip` không
    // phải component nào, nên chỉ khớp `selector: 'ol-…'` là bỏ trọn trang
    // /tooltip ra ngoài vùng quét. Chuẩn hoá `[olTooltip]` -> `ol-tooltip`.
    const m =
      ts.match(/selector:\s*'(ol-[a-z-]+)'/) ??
      (() => {
        const d = ts.match(/selector:\s*'\[ol([A-Z][a-zA-Z0-9]*)\]'/);
        return d ? [d[0], 'ol-' + d[1].replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()] : null;
      })();
    if (!m) continue;
    // Quét CẢ template ngoài: slot `<ng-content select="[x]">` thường nằm ở
    // `.html`, không phải template nội tuyến trong `.ts`. Chỉ đọc `.ts` thì
    // `logo` của ol-toggle-input và `avatar` của ol-label bị báo oan.
    const tpl = ts.match(/templateUrl:\s*'([^']+)'/);
    const duongDanTpl = tpl ? path.join(path.dirname(f), tpl[1]) : null;
    const src =
      duongDanTpl && fs.existsSync(duongDanTpl)
        ? ts + '\n' + fs.readFileSync(duongDanTpl, 'utf8')
        : ts;
    const ten = new Set();
    for (const x of src.matchAll(
      /(?:readonly\s+)?([a-zA-Z0-9_]+)\s*=\s*(?:input|model|output)(?:\.required)?\s*[<(]/g,
    )) {
      ten.add(x[1]);
    }
    // SLOT `<ng-content select="[x]">` là API template thật — docs công bố
    // `logo`, `actions`, `avatar` là đúng, chỉ khác là chúng không đi qua
    // `input()`. Không nhận thì chiều A báo oan (đã xảy ra 4 dòng).
    for (const x of src.matchAll(/<ng-content\s+select="\[([a-zA-Z0-9_-]+)\]"/g)) {
      ten.add(x[1]);
      ngam.add(x[1]);
    }
    // GETTER công khai (`get viewportElement()`) cũng là API người dùng gọi
    // qua template ref. Loại trừ `private`/`protected`.
    for (const x of src.matchAll(/^\s*(?!private|protected)get\s+([a-zA-Z0-9_]+)\s*\(\s*\)/gm)) {
      ten.add(x[1]);
      ngam.add(x[1]);
    }

    // `model()` sinh NGẦM một output `<tên>Change` — docs công bố nó là đúng,
    // Angular tạo thật. Không cộng vào thì chiều A báo oan `selectedIndexChange`.
    for (const x of src.matchAll(
      /(?:readonly\s+)?([a-zA-Z0-9_]+)\s*=\s*model(?:\.required)?\s*[<(]/g,
    )) {
      ten.add(x[1] + 'Change');
      ngam.add(x[1] + 'Change');
    }

    // Alias THAY THẾ tên biến: `slideCountInput` alias `slideCount` thì tên
    // công bố ra ngoài chỉ có `slideCount`. Giữ cả hai làm chiều B bỏ sót.
    for (const x of src.matchAll(
      /(?:readonly\s+)?([a-zA-Z0-9_]+)\s*=\s*(?:input|model|output)(?:\.required)?\s*[<(][^;]*?alias:\s*'([a-zA-Z0-9_]+)'/gs,
    )) {
      ten.delete(x[1]);
      ten.add(x[2]);
    }
    for (const x of src.matchAll(/@Input\([^)]*\)\s*(?:set\s+)?([a-zA-Z0-9_]+)/g)) ten.add(x[1]);
    // `@ContentChild('x')` là API TEMPLATE thật: `<ng-template #nodeTemplate>`
    // do nơi gọi khai, component nhận qua đây. Không thu thì chiều C báo oan
    // đúng một ca — `nodeTemplate` có ở CẢ `ol-tree` (@ContentChild) và
    // `ol-tree-node` (input), guard tưởng bảng `ol-tree` đặt sai chỗ.
    for (const x of src.matchAll(/@ContentChild\(\s*'([a-zA-Z0-9_-]+)'/g)) {
      ten.add(x[1]);
      ngam.add(x[1]);
    }
    bang.set(m[1], { thuMuc: path.dirname(f), ten });
  }
  return bang;
}

/** Các mảng `…ApiProperties: DocApiProperty[]` và tên thuộc tính trong đó. */
function bangApiCua(src) {
  const ra = new Map();
  // Tên mảng KHÔNG bắt buộc chứa "Api": /tabs dùng `tabsProperties` và
  // `itemProperties`, /buttons dùng `buttonProperties`. Lọc theo "Api" bỏ qua
  // trọn cả hai bảng — chiều A hết soi được chúng, chiều B báo oan mọi thuộc
  // tính chúng công bố (159 dòng sai dương trên 18 trang).
  // Đọc CẢ HAI kiểu bảng: `output()` được công bố ở bảng `DocApiEvent[]`
  // riêng, không nằm chung `DocApiProperty[]`. Chỉ đọc Property thì chiều B
  // báo oan mọi output (36/51 dòng sai dương).
  for (const m of src.matchAll(/readonly\s+(\w+)\s*:\s*DocApi(?:Property|Event)\[\]\s*=\s*\[/g)) {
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
    // Tên viết HOA đầu là KIỂU TypeScript (`CascadeOption`, `CascadeSide`) —
    // bảng "Kiểu xuất ra" của cascade-select-doc, không phải input/output.
    // Input/output của Angular luôn camelCase (đo 2026-12-07: 4 dòng báo oan).
    ra.set(
      m[1],
      [...src.slice(i, j).matchAll(/name:\s*'([^']+)'/g)]
        .map((x) => x[1])
        .filter((ten) => !/^[A-Z]/.test(ten)),
    );
  }
  return ra;
}

/**
 * Nhãn của từng bảng API, đọc từ thẻ `<app-doc-api-table>` trong template.
 *
 * Chiều C dựa vào đây: bảng nào nhãn chỉ đúng MỘT selector thì mọi dòng của
 * nó phải thuộc selector ĐÓ, không chỉ thuộc họ. Chiều A nhóm theo THƯ MỤC
 * nên nó mù với ca này, và để lọt đúng ba lỗi (2026-09-21):
 *
 *   drawer-doc   `headingLevel` ở bảng `ol-drawer`      — thuộc `ol-drawer-header`
 *   modal-doc    `headingLevel` ở bảng `ol-alert-dialog` — component KHÔNG có
 *   timeline-doc `headingLevel` ở bảng `ol-timeline`     — thuộc `ol-timeline-item`
 *
 * Nhãn viết hai kiểu: `componentName="OlX (ol-x)"` và `title="Đặc Tả API OlX
 * (ol-x)"`. Đọc một kiểu là bỏ trọn 3 trang ra ngoài vùng quét.
 *
 * Phải cắt TRỌN thẻ (nhiều dòng) — `<app-doc-api-table` và `[properties]` hay
 * nằm khác dòng nhau, regex một dòng trượt hết.
 */
function nhanBangCua(nguon) {
  const ra = new Map();
  for (const m of nguon.matchAll(/<app-doc-api-table\b[\s\S]*?>/g)) {
    const the = m[0];
    const bien = the.match(/\[properties\]="(\w+)"/)?.[1];
    if (!bien) continue;
    const nhan = the.match(/componentName="([^"]*)"/)?.[1] ?? the.match(/title="([^"]*)"/)?.[1];
    if (!nhan) continue;
    // selector trong ngoặc, hoặc nhãn chính là selector trần
    const sel = nhan.match(/\((ol-[\w-]+)\)/)?.[1] ?? nhan.match(/^(ol-[\w-]+)$/)?.[1];
    if (sel) ra.set(bien, sel);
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
// Alias THAY THẾ tên biến, không cộng dồn: quét theo `slideCountInput` thì
// chiều B báo oan `slideCount` là thiếu, còn chiều A báo oan dòng đã có.
if (bang.get('ol-carousel')?.ten.has('slideCountInput')) {
  hong.push('alias không thay thế được tên biến slideCountInput');
}
if (!bang.get('ol-carousel')?.ten.has('slideCount')) {
  hong.push('không tra được alias slideCount của ol-carousel');
}

const mauBang = bangApiCua(
  `readonly xApiProperties: DocApiProperty[] = [{ name: 'a' }, { name: 'b' }];`,
);
if (mauBang.get('xApiProperties')?.join(',') !== 'a,b')
  hong.push('không cắt được mảng DocApiProperty');
// Tên mảng KHÔNG chứa "Api" — đây là dạng /tabs và /buttons đang dùng thật.
const mauTran = bangApiCua(`readonly itemProperties: DocApiProperty[] = [{ name: 'c' }];`);
if (mauTran.get('itemProperties')?.join(',') !== 'c')
  hong.push('bỏ sót mảng DocApiProperty có tên không chứa "Api"');
// Bảng sự kiện dùng kiểu KHÁC — `output()` chỉ xuất hiện ở đây.
// Slot và getter công khai: chiều A phải nhận, chiều B không đòi.
// Directive attribute selector: `[olTooltip]` phải tra được dưới `ol-tooltip`.
if (!bang.has('ol-tooltip')) {
  hong.push('không nhận directive attribute selector [olTooltip]');
}

// Slot khai trong templateUrl NGOÀI file .ts — chỉ quét .ts là báo oan.
if (!bang.get('ol-label')?.ten.has('avatar')) {
  hong.push('không đọc được slot [avatar] trong template ngoài của ol-label');
}

if (!bang.get('ol-empty')?.ten.has('actions')) {
  hong.push('không nhận slot <ng-content select="[actions]"> của ol-empty');
}
if (!bang.get('ol-scroll-area')?.ten.has('viewportElement')) {
  hong.push('không nhận getter công khai viewportElement của ol-scroll-area');
}
if (!ngam.has('actions') || !ngam.has('viewportElement')) {
  hong.push('slot/getter phải được đánh dấu ngầm để chiều B không đòi');
}

// `model()` sinh ngầm `<tên>Change`: chiều A phải nhận, chiều B phải bỏ qua.
// Nhánh `@ContentChild`: đối chứng theo CƠ CHẾ, không neo một component cụ
// thể. Đếm trên lib phải khớp số tên thu được — lệch là regex trượt.
{
  const tenCC = new Set();
  for (const f of fileLib(/\.ts$/)) {
    for (const x of fs.readFileSync(f, 'utf8').matchAll(/@ContentChild\(\s*'([a-zA-Z0-9_-]+)'/g))
      tenCC.add(x[1]);
  }
  if (!tenCC.size) hong.push('@ContentChild: không thu được tên nào trên toàn lib');
  for (const n of tenCC) {
    if (!ngam.has(n)) hong.push(`@ContentChild '${n}' thu được nhưng không đánh dấu là ngầm`);
  }
}

if (!bang.get('ol-tabs')?.ten.has('selectedIndexChange')) {
  hong.push('không sinh được output ngầm selectedIndexChange từ model()');
}
if (!ngam.has('selectedIndexChange')) {
  hong.push('không đánh dấu được selectedIndexChange là output ngầm');
}
if (ngam.has('tabChange')) {
  hong.push('đánh dấu nhầm output khai tường minh là ngầm');
}

const mauSuKien = bangApiCua(`readonly xEvents: DocApiEvent[] = [{ name: 'e' }];`);
if (mauSuKien.get('xEvents')?.join(',') !== 'e')
  hong.push('bỏ sót mảng DocApiEvent — output sẽ bị báo oan là thiếu');

// Chiều C: ba kiểu viết nhãn đều phải đọc được, kể cả thẻ NHIỀU DÒNG.
// Mẫu bịa hoàn toàn, không neo vào bảng thật nào — tiêm lỗi vào docs không
// làm mục này đỏ, nên nó không che được lỗi thật.
{
  const mau = nhanBangCua(`
    <app-doc-api-table componentName="OlAa (ol-aa)" [properties]="aApi" />
    <app-doc-api-table
      title="Đặc Tả API OlBb (ol-bb)"
      [properties]="bApi"
    ></app-doc-api-table>
    <app-doc-api-table componentName="ol-cc" [properties]="cApi" />
    <app-doc-api-table componentName="Bảng không nêu selector" [properties]="dApi" />
  `);
  if (mau.get('aApi') !== 'ol-aa') hong.push('chiều C: không đọc được componentName có ngoặc');
  if (mau.get('bApi') !== 'ol-bb') hong.push('chiều C: không đọc được title= trên thẻ nhiều dòng');
  if (mau.get('cApi') !== 'ol-cc') hong.push('chiều C: không đọc được nhãn là selector trần');
  if (mau.has('dApi')) hong.push('chiều C: suy selector từ nhãn không nêu selector');
}

/**
 * Selector NỘI BỘ: component con chỉ do component chính tự dựng, entry không
 * export, app không viết thẻ đó bao giờ — input của chúng không thuộc API
 * công bố. Thêm vào đây phải đúng là KHÔNG export ở `index.ts` của entry.
 */
const SELECTOR_NOI_BO = new Set([
  'ol-data-table-row-menu', // menu dòng do ol-data-table mở (chuột phải, nút ⋯)
  'ol-data-table-header-filter', // ô lọc ở đầu cột do ol-data-table dựng
]);

/** Gom tên của cả họ (mọi selector cùng thư mục) — chính vòng lặp dùng ở dưới. */
function hoCua(selChinh) {
  const thuMuc = bang.get(selChinh)?.thuMuc;
  const ra = new Set();
  for (const [sel, v] of bang)
    if (v.thuMuc === thuMuc && !SELECTOR_NOI_BO.has(sel)) for (const x of v.ten) ra.add(x);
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

/**
 * Miễn trừ chiều B: thuộc tính CÓ THẬT nhưng cố ý không công bố.
 * Thêm vào đây phải kèm lý do — danh sách này là chỗ dễ nhất để giấu nợ.
 */
const BO_QUA_B = new Set([
  // API NỘI BỘ giữa `ol-tree` và `ol-tree-node` — cây tự truyền xuống để
  // dựng roving tabindex (WAI-ARIA Tree View). Người dùng KHÔNG truyền tay,
  // công bố ra bảng API là dạy sai cách dùng.
  'tabbableId',
  'focusedId',
  'nodeFocus',
]);

// Ba bảng dưới dùng CHUNG với check-mac-dinh.js — xem ban-do-trang-docs.js.
const { KEO_THEM, TRANG_GOP, BANG_INTERFACE } = require('./ban-do-trang-docs');

// ── Quét thật ─────────────────────────────────────────────────────────────
const loi = [];
const thieu = [];
const lechBang = [];
let soNhan = 0;
let soTrang = 0;
for (const f of duyet('src/app/modules/docs', /-doc\.component\.ts$/)) {
  const src = fs.readFileSync(f, 'utf8');
  const trang = f.replace('src/app/modules/docs/', '').split('/')[0];
  const ten = trang.replace(/-doc$/, '');
  const gop = TRANG_GOP[trang];
  const chinh = gop
    ? gop[0]
    : ['ol-' + ten, 'ol-' + ten.replace(/s$/, '')].find((x) => bang.has(x));
  if (!chinh) continue;
  for (const sel of gop ?? []) {
    if (!bang.has(sel)) {
      console.error(`SCRIPT HỎNG: TRANG_GOP nhắc selector không tồn tại: ${sel}`);
      process.exit(2);
    }
  }
  soTrang++;
  // Họ = mọi selector CÙNG THƯ MỤC với component chính, CỘNG các họ mà trang
  // cố ý tài liệu hoá thêm: /modal có hẳn bảng cho `ol-alert-dialog`, nằm ở
  // thư mục `alert-dialog/`. Gom cứng theo một thư mục thì 5 dòng đó bị báo
  // oan là "không ứng với input nào".
  const tatCa = hoCua(chinh);
  for (const sel of [...(gop ?? []), ...(KEO_THEM[trang] ?? [])]) {
    if (!bang.has(sel)) {
      console.error(`SCRIPT HỎNG: KEO_THEM nhắc selector không tồn tại: ${sel}`);
      process.exit(2);
    }
    for (const x of hoCua(sel)) tatCa.add(x);
  }

  for (const [tenBang, ds] of bangApiCua(src)) {
    if (BANG_INTERFACE.has(tenBang)) continue;
    for (const n of ds) {
      if (/[()[\]"]/.test(n) || /^ng-/.test(n)) continue; // phương thức, [(hai chiều)], ng-content
      const phan = n
        .split('/')
        .map((x) => x.trim())
        .filter(Boolean);
      if (phan.every((x) => !tatCa.has(x))) loi.push(`${trang}  ${tenBang}  "${n}"  (họ ${chinh})`);
    }
  }

  // Chiều B: mọi tên trong họ phải xuất hiện ở ÍT NHẤT MỘT bảng của trang.
  // Gom tên trên cả trang chứ không theo từng bảng — một component con có
  // bảng riêng thì tên của nó nằm ở bảng đó, không phải bảng component chính.
  const daNoi = new Set();
  for (const [tenBang, ds] of bangApiCua(src)) {
    if (BANG_INTERFACE.has(tenBang)) continue;
    for (const n of ds) for (const x of n.split('/')) daNoi.add(x.trim());
  }
  for (const n of tatCa) {
    if (BO_QUA_B.has(n) || ngam.has(n)) continue;
    if (!daNoi.has(n)) thieu.push(`${trang}  ${chinh}  "${n}"`);
  }

  // ── Chiều C: bảng gắn nhãn MỘT selector thì dòng phải thuộc selector đó ──
  // Chiều A chỉ đòi "thuộc họ" (cùng thư mục), nên `headingLevel` của
  // `ol-drawer-header` đặt trong bảng `ol-drawer` vẫn đạt. Người đọc bảng
  // `ol-drawer` viết `<ol-drawer [headingLevel]="2">` — vô hiệu lực, build xanh.
  const html = (() => {
    try {
      return fs.readFileSync(f.replace(/\.ts$/, '.html'), 'utf8');
    } catch {
      return '';
    }
  })();
  const nhanBang = nhanBangCua(src + '\n' + html);
  soNhan += nhanBang.size;
  for (const [tenBang, sel] of nhanBang) {
    if (BANG_INTERFACE.has(tenBang)) continue;
    const cua = bang.get(sel)?.ten;
    if (!cua) continue; // nhãn trỏ selector không tra được — chiều A đã lo
    for (const n of bangApiCua(src).get(tenBang) ?? []) {
      if (/[()[\]"]/.test(n) || /^ng-/.test(n)) continue;
      const phan = n
        .split('/')
        .map((x) => x.trim())
        .filter(Boolean);
      if (phan.some((x) => cua.has(x) || ngam.has(x))) continue;
      // Chỉ báo khi thuộc tính CÓ ở một selector khác của họ, hoặc không ở đâu
      // cả. Trường hợp sau chiều A đã bắt — bỏ để không báo trùng.
      const chuNha = [...bang]
        .filter(([, v]) => v.ten.has(phan[0]))
        .map(([s]) => s)
        .sort();
      if (chuNha.length)
        lechBang.push(`${trang}  bảng "${sel}"  "${n}"  → thật ra của ${chuNha.join(', ')}`);
    }
  }
}

console.log(
  `Quét ${soTrang} trang docs có component tương ứng · ${bang.size} selector lib · ${soNhan} bảng gắn nhãn selector`,
);

// Đối chứng dương cho chiều C: phải đọc được nhãn của kha khá bảng. Số 0 ở
// đây và "docs sạch" cho ra CÙNG một kết quả đạt — không có mục này thì đổi
// tên thẻ `app-doc-api-table` là guard im lặng ngừng gác.
if (soNhan < 40) {
  console.error(`SCRIPT HỎNG: chỉ đọc được nhãn của ${soNhan} bảng (chờ ≥40)`);
  process.exit(2);
}

// ── Chiều C ───────────────────────────────────────────────────────────────
if (lechBang.length) {
  console.error(`\nKHÔNG ĐẠT: ${lechBang.length} dòng nằm ở bảng của component KHÁC\n`);
  for (const l of lechBang) console.error('  ' + l);
  console.error('\n  Chuyển dòng sang bảng của component thật sự có thuộc tính đó.');
  console.error('  Component đó chưa có bảng thì thêm bảng mới, đừng nhét vào bảng gần nhất.');
  process.exit(1);
}

// ── Chiều B: mã có input mà bảng không nói ────────────────────────────────
if (thieu.length) {
  console.error(`\nKHÔNG ĐẠT: ${thieu.length} thuộc tính có thật nhưng không bảng nào công bố\n`);
  for (const l of thieu) console.error('  ' + l);
  console.error('\n  Bổ sung dòng vào bảng API của trang tương ứng.');
  console.error('  Component con chưa có bảng nào thì thêm hẳn một bảng mới cho nó.');
  process.exit(1);
}
if (loi.length) {
  console.error(`\nKHÔNG ĐẠT: ${loi.length} dòng bảng API không ứng với input/output nào\n`);
  for (const l of loi) console.error('  ' + l);
  console.error('\n  Bỏ dòng khỏi bảng, hoặc bổ sung input vào component nếu Figma có.');
  console.error('  Đừng thêm input chỉ để bảng hết báo lỗi — Figma là nguồn chuẩn.');
  process.exit(1);
}
console.log('ĐẠT: mọi dòng bảng API đều ứng với input/output có thật.');
