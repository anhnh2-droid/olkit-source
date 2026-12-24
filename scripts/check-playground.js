#!/usr/bin/env node
/**
 * Playground phải đủ control và control phải được NỐI vào markup.
 *
 * Mục 3.2 bản rà soát. Hai lỗi khác nhau, guard bắt cả hai:
 *
 *   1. Component có `input()` mà playground không có control  -> người đọc
 *      không biết thuộc tính đó tồn tại.
 *   2. Có control nhưng KHÔNG nối `pgState()['ten']` vào thẻ  -> ô điều khiển
 *      hiện ra mà kéo thả không đổi gì. Đợt 2026-09-14 thêm 30 control thì
 *      **33/33 chưa nối** — không có guard thì không ai biết.
 *
 * Ngưỡng chỉ được HẠ. Ca bỏ qua phải ghi lý do.
 *
 *   node scripts/check-playground.js
 *   node scripts/check-playground.js --chi-tiet
 */
const fs = require('fs');
const path = require('path');

const GOC = path.join(__dirname, '..');
const DOCS = path.join(GOC, 'src/app/modules/docs');
// Thư viện tách secondary entry (f8dbd35a, 2026-10-28): component nằm ở
// projects/olkit/<entry>/, không còn src/lib — đường cũ làm guard chết ENOENT.
const LIB = path.join(GOC, 'projects/olkit');

/** Input kỹ thuật, không cần control. */
const BO_QUA_INPUT = new Set([
  'id',
  'ariaLabel',
  'inputId',
  'itemId',
  // Cùng loại với `id`/`inputId`: `ol-collapse.contentId` TỰ SINH
  // (`ol-collapse-<n>`) để nút điều khiển trỏ vào bằng `aria-controls`. Ô
  // điều khiển cho nó không cho thấy gì và gợi ý sai rằng phải truyền tay.
  'contentId',
  // Nhận HÀM (`() => boolean | Promise<boolean>`): không có ô điều khiển nào nhập được hàm.
  'beforeClose',
  'class',
  'customClass',
  'routerLink',
  'routerLinkActive',
  'routerLinkActiveOptions',
]);

/**
 * Trang có `tag` trỏ component nhưng control nhắm thứ khác — hợp lệ, không phải
 * thiếu. Ghi rõ lý do từng ca.
 */
const BO_QUA_TRANG = {
  'tooltip-doc': 'control nhắm directive [olTooltip], không phải input của ol-button',
  'toast-doc': 'toast hiện qua service; control ánh xạ sang ToastConfig',
  'icons-doc': 'trang tra cứu icon, control là bộ lọc chứ không phải input',
  // Nhãn nổi là CHẾ ĐỘ của tám ô nhập, không phải component riêng. Playground
  // dựng trên ol-input nhưng chỉ bày các input liên quan nhãn nổi — đủ control
  // của ol-input nằm ở playground /forms.
  'floating-label-doc': 'trang tổng nhãn nổi, control chỉ các input liên quan nhãn nổi',
};

/** Số input còn được phép thiếu control, theo trang. Chỉ được HẠ. */
const NGUONG = {
  'autocomplete-doc': 3, // `options` là mảng dữ liệu, không dựng được bằng ô điều khiển
  'forms-doc': 3, // leftIcon/rightIcon/addOnIcon đi qua ng-content, đã có ví dụ riêng
  'pagination-doc': 5, // text/totalItems/itemsPerPage là dữ liệu, không phải kiểu tô
  'timepicker-doc': 2, // addonIcon + value: dữ liệu ngoài
  'avatar-doc': 3, // src/status/helper cần dữ liệu thật để thấy khác biệt
  'alert-doc': 1, // headingLevel là ngữ nghĩa trợ năng, không đổi hình
  // Bốn trang dưới cùng lý do với alert-doc: `headingLevel` đổi THẺ h1–h6 chứ
  // không đổi hình, ô điều khiển không cho thấy gì. Bảng API có công bố.
  'jumbotron-doc': 1,
  'modal-doc': 1,
  'popover-doc': 1,
  'timeline-doc': 1,
  // `value`/`options` là DỮ LIỆU, không phải kiểu tô. Bảy cái còn lại cần ngữ
  // cảnh riêng mới thấy được tác dụng, nên đã có doc-example riêng cho từng
  // cái thay vì nhét vào playground:
  //   appendTo    -> ví dụ 6, phải đặt trong modal mới thấy khác biệt
  //   virtualScroll · itemHeight · bufferAmount -> ví dụ 4, cần 1.000 mục
  //   allowCreate · createText -> ví dụ 9, cần gõ tên CHƯA CÓ mới hiện nút
  //   groupSeparator -> ví dụ 10, chỉ có nghĩa khi `groupBy` đang bật
  'select-doc': 9,
  // Ba mảng dữ liệu: không dựng được bằng ô điều khiển, playground dùng dữ
  // liệu tĩnh CÓ SẴN trong trang (pgOptions · standardActions · mathCurriculum).
  'tree-doc': 1, // nodes
  // `value`/`pageIndex` đi qua ràng buộc HAI CHIỀU `[(x)]` — guard chỉ nhận
  // `pgState()['x']` nên không thấy, nhưng chúng CÓ nối và đổi được thật.
  'rating-doc': 1, // value là dữ liệu hai chiều
  'chat-bubble-doc': 1, // avatar là URL ảnh
  'list-group-doc': 1, // href là dữ liệu
  'speed-dial-doc': 1, // tooltip trùng nghĩa với label
  'tabs-doc': 1, // activeTab điều khiển bằng cách bấm vào tab
  'carousel-doc': 1, // slideCount suy từ số phần tử con
  // Hai ca dưới đây control từng CÓ rồi bị gỡ sau khi đo — không phải sót:
  'badge-doc': 2, // `color` là bí danh của `theme` (theme luôn thắng, đo ra DOM
  //                 chỉ một dạng); `avatar` là URL ảnh
  'rating-doc': 2, // `name` chỉ là thuộc tính form của radio, mà radio chỉ có ở
  //                 type="radio-input"; `value` là dữ liệu hai chiều
  // Bảy nguồn dữ liệu của biểu đồ: mỗi KIỂU ăn một nguồn khác nhau (bar đọc
  // `series`, pie đọc `dataPoints`, radar đọc `indicators`…). Không dựng được
  // bằng ô điều khiển. Playground dùng dữ liệu tĩnh có sẵn trong trang và TỰ
  // ĐỔI nguồn theo kiểu đang chọn — xem `pgSeries`/`pgDataPoints`… ở chart-doc.
  'chart-doc': 7,
  // Sáu thứ đều là ngày tháng / mảng ngày: `value` là `Date | null` hai chiều,
  // còn minDate · maxDate · daysDisabled · datesDisabled · datesEnabled là dữ
  // liệu miền hợp lệ. Trang đã có ví dụ riêng cho từng cái.
  'datepicker-doc': 6,
  // Hai mảng dữ liệu (cha · con, nối bằng `parentKey`) và `value` là model hai
  // chiều — không dựng được bằng ô điều khiển. Playground dùng dữ liệu tĩnh có
  // sẵn trong trang; ví dụ cơ bản bên dưới nối `[(value)]` (thêm 2026-12-07).
  'cascade-select-doc': 3,
};

const doc = (p) => fs.readFileSync(p, 'utf8');

// selector -> nội dung .ts của component thư viện
const comp = {};
(function duyet(d) {
  for (const m of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, m.name);
    if (m.isDirectory()) duyet(p);
    else if (m.name.endsWith('.component.ts') && !m.name.endsWith('.spec.ts')) {
      const s = doc(p);
      const sel = s.match(/selector:\s*'(ol-[\w-]+)'/);
      if (sel) comp[sel[1]] = s;
    }
  }
})(LIB);

function inputCua(ts) {
  const ra = [];
  for (const m of ts.matchAll(/(?:readonly )?(\w+)\s*=\s*(?:input|model)(?:\.required)?</g)) {
    if (!BO_QUA_INPUT.has(m[1])) ra.push(m[1]);
  }
  /**
   * Alias THAY THẾ tên biến: `inputIdInput` khai `alias: 'inputId'` thì tên
   * công bố ra ngoài chỉ có `inputId`. Quét theo tên biến là đòi docs dựng
   * control cho một tên KHÔNG tồn tại với người dùng — `ol-checkbox-radio-form`
   * dính đúng ca này.
   *
   * Cùng cách xử lý với `check-bang-api.js`.
   */
  for (const m of ts.matchAll(
    /(?:readonly )?(\w+)\s*=\s*(?:input|model)(?:\.required)?\s*<[^;]*?alias:\s*'(\w+)'/gs,
  )) {
    const i = ra.indexOf(m[1]);
    if (i >= 0) ra.splice(i, 1);
    if (!BO_QUA_INPUT.has(m[2])) ra.push(m[2]);
  }
  return [...new Set(ra)];
}

const chiTiet = process.argv.includes('--chi-tiet');
const thieuControl = [];
const chuaNoi = [];
let soPlayground = 0;

for (const d of fs.readdirSync(DOCS, { withFileTypes: true })) {
  if (!d.isDirectory()) continue;
  const thuMuc = path.join(DOCS, d.name);
  const files = fs.readdirSync(thuMuc).filter((f) => /\.component\.(ts|html)$/.test(f));
  const noiDung = files.map((f) => doc(path.join(thuMuc, f))).join('\n');
  if (!noiDung.includes('<app-doc-playground')) continue;
  soPlayground++;
  if (BO_QUA_TRANG[d.name]) continue;

  const tag = noiDung.match(/<app-doc-playground[\s\S]*?tag="([^"]+)"/);
  if (!tag || !comp[tag[1]]) continue;

  /**
   * Lấy tên control CHỈ trong khối `playgroundControls`, không quét cả file:
   * bảng API (`DocApiProperty[]`) cũng dùng khoá `name:`, nên quét toàn file
   * là gộp cả hai — guard báo "control chưa nối vào thẻ" cho những mục vốn
   * chỉ là dòng tài liệu. Đã báo nhầm 5 ca.
   */
  const iKhoi = noiDung.indexOf('playgroundControls: PlaygroundControl[] = [');
  let khoiControl = '';
  if (iKhoi >= 0) {
    let i = noiDung.indexOf('[', iKhoi + 'playgroundControls: PlaygroundControl[] = '.length);
    let sau = 0;
    let j = i;
    for (; j < noiDung.length; j++) {
      if (noiDung[j] === '[') sau++;
      else if (noiDung[j] === ']' && --sau === 0) break;
    }
    khoiControl = noiDung.slice(i, j + 1);
  }
  const ten = [...khoiControl.matchAll(/name:\s*'(\w+)'/g)].map((m) => m[1]);
  const ctrl = new Set(ten);
  const libIn = inputCua(comp[tag[1]]);

  const thieu = libIn.filter((x) => !ctrl.has(x));
  if (thieu.length > (NGUONG[d.name] ?? 0)) {
    thieuControl.push(`  ${d.name} (${tag[1]}): ${thieu.length} thiếu — ${thieu.join(', ')}`);
  }

  // control có nối vào markup không
  //
  // Nhận CẢ dạng đi qua hàm trung gian: `[ariaExpanded]="pgBool('ariaExpanded')"`.
  // Ba trục ARIA của `ol-button` phân biệt `null` (không đặt thuộc tính) với
  // `false`, nên không bind thẳng `pgState()` được — control `select` giữ `''`
  // rồi hàm quy về `null`. Bind thẳng sẽ sinh `aria-expanded="false"` trên nút
  // không điều khiển gì, tức ARIA hỏng. Chỉ chấp nhận `pgState()['x']` là buộc
  // docs viết sai để guard hết báo lỗi.
  //
  // Vẫn chặn đúng ca gốc: control KHÔNG xuất hiện ở đâu trong markup ngoài
  // chính khối khai báo control.
  const ngoaiKhoiControl = noiDung.split(khoiControl).join('\n');
  for (const c of ten) {
    if (!libIn.includes(c)) continue; // control không tương ứng input thì bỏ qua
    const noiThang = noiDung.includes(`pgState()['${c}']`);
    const noiQuaHam = new RegExp(`\\[\\w+\\]="[^"]*\\('${c}'\\)`).test(ngoaiKhoiControl);
    if (!noiThang && !noiQuaHam) {
      chuaNoi.push(`  ${d.name}: control '${c}' chưa nối vào thẻ`);
    }
  }
}

// ĐỐI CHỨNG trong chính script.
const MAU = `readonly a = input<string>(''); readonly b = model<number>(0);`;
const thu = inputCua(MAU);

// Nhánh alias: tên CÔNG BỐ là alias, tên biến nội bộ phải biến mất.
const thuAlias = inputCua(`readonly xInput = input<string>('', { alias: 'x' });`);

// Nhánh "nối qua hàm trung gian": phải nhận binding có hàm, và phải TỪ CHỐI
// tên control chỉ nằm trong văn xuôi hay chú thích. Mẫu bịa hoàn toàn nên
// tiêm lỗi vào docs không làm mục này đỏ.
const hongDoiChung = [];
{
  if (!thuAlias.includes('x')) hongDoiChung.push('alias: không lấy tên công bố');
  if (thuAlias.includes('xInput')) hongDoiChung.push('alias: vẫn giữ tên biến nội bộ');
  const re = (c, s) => new RegExp(`\\[\\w+\\]="[^"]*\\('${c}'\\)`).test(s);
  if (!re('xx', `<ol-a [ariaExpanded]="pgBool('xx')" />`))
    hongDoiChung.push('không nhận binding nối qua hàm trung gian');
  if (re('xx', `<!-- control 'xx' để sau -->`))
    hongDoiChung.push('nhận cả tên control chỉ nằm trong chú thích');
  if (re('xx', `ariaExpanded="pgBool('xx')"`))
    hongDoiChung.push('nhận cả thuộc tính tĩnh (không có ngoặc vuông)');
}

if (hongDoiChung.length || !thu.includes('a') || !thu.includes('b') || soPlayground < 30) {
  console.error('SCRIPT HỎNG — đối chứng thất bại:');
  for (const h of hongDoiChung) console.error('  ' + h);
  console.error(`  đọc input mẫu: ${JSON.stringify(thu)} (phải có a, b)`);
  console.error(`  tìm thấy ${soPlayground} playground (phải > 30)`);
  process.exit(2);
}

console.log(
  `Quét ${soPlayground} playground · ${Object.keys(comp).length} selector · đối chứng 2/2`,
);
if (chiTiet) {
  for (const x of [...thieuControl, ...chuaNoi]) console.log(x);
}

/**
 * Bảng lớp → đường import của mã mẫu (`src/app/common/doc-playground/olkit-entries.ts`)
 * phải khớp `export class Ol…` thật trong từng thư mục có `ng-package.json` của
 * `projects/olkit/` và `projects/olkit-icons/` (thêm 2026-12-07). Lệch thì mã mẫu
 * import sai entry, người copy về sẽ lỗi build.
 */
const bangLech = [];
{
  const quetGoi = (thuMucGoi, tenGoi, ra) => {
    const thuMucEntry = (f) => {
      let d = path.dirname(f);
      while (!fs.existsSync(path.join(d, 'ng-package.json'))) d = path.dirname(d);
      return d;
    };
    const di = (d) => {
      for (const e of fs.readdirSync(d, { withFileTypes: true })) {
        const p = path.join(d, e.name);
        if (e.isDirectory()) {
          if (e.name !== 'node_modules') di(p);
        } else if (e.name.endsWith('.ts') && !e.name.endsWith('.spec.ts')) {
          const entry = path.relative(thuMucGoi, thuMucEntry(p));
          const mod = entry ? `${tenGoi}/${entry}` : tenGoi;
          for (const m of fs.readFileSync(p, 'utf8').matchAll(/export class (Ol\w+)/g)) {
            ra.set(m[1], mod);
          }
        }
      }
    };
    di(thuMucGoi);
  };
  const that = new Map();
  quetGoi(path.join(GOC, 'projects/olkit'), '@edmicro/olkit', that);
  quetGoi(path.join(GOC, 'projects/olkit-icons'), '@edmicro/olkit-icons', that);
  const bang = new Map(
    [
      ...fs
        .readFileSync(path.join(GOC, 'src/app/common/doc-playground/olkit-entries.ts'), 'utf8')
        .matchAll(/^\s+(Ol\w+): '([^']+)',$/gm),
    ].map((m) => [m[1], m[2]]),
  );
  if (that.size < 100 || bang.size < 100) {
    console.error(
      `SCRIPT HỎNG — quét được ${that.size} lớp thư viện, ${bang.size} dòng bảng (phải > 100)`,
    );
    process.exit(2);
  }
  for (const [c, mod] of that) {
    if (bang.get(c) !== mod)
      bangLech.push(`  olkit-entries.ts: ${c} phải là '${mod}' (đang: ${bang.get(c) ?? 'thiếu'})`);
  }
  for (const c of bang.keys()) {
    if (!that.has(c)) bangLech.push(`  olkit-entries.ts: ${c} không còn trong thư viện — xoá dòng`);
  }
  console.log(`Bảng import mã mẫu: ${bang.size} dòng · thư viện ${that.size} lớp`);
}

const loi = [...thieuControl, ...chuaNoi, ...bangLech];
if (loi.length) {
  console.error(`\nKHÔNG ĐẠT — ${loi.length} vấn đề:`);
  for (const x of loi) console.error(x);
  console.error('\nThêm control cho input còn thiếu, và NỐI nó vào thẻ bằng pgState().');
  console.error('Control không nối thì chỉ là ô điều khiển không làm gì.');
  process.exit(1);
}
console.log('ĐẠT: mọi playground đủ control và control đều được nối.');
