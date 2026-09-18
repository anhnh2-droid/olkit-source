#!/usr/bin/env node
/**
 * Gác MÃ MẪU trong docs — thứ người dùng bấm "Copy" rồi dán vào dự án họ.
 *
 * VÌ SAO CẦN GUARD RIÊNG — `check:bang-api`, `check:gia-tri-union`,
 * `check:mac-dinh` đều chỉ đọc **bảng API** hoặc **`projects/olkit/src/lib`**.
 * KHÔNG script nào đọc nội dung template literal trong docs. Hệ quả đo được
 * ngày 2026-09-18: commit `08a5e2a` đổi `variant="outline"` sang
 * `[outline]="true"` bằng regex, ăn luôn tên thẻ, để lại **13 khối** chỉ còn
 *
 *     ="true" (click)="prev()" [disabled]="currentStep() === 0">
 *
 * Demo bên cạnh vẫn render đẹp vì nó ở file `.html` riêng — chỉ mã COPY bị vỡ.
 * Không test nào, không guard nào thấy. Đây là loại lỗi âm thầm nhất: người
 * dùng chỉ phát hiện khi đã dán vào dự án của họ và Angular báo lỗi.
 *
 * BA PHÉP KIỂM, cố ý độc lập nhau để một phép hỏng thì phép kia vẫn bắt:
 *
 *   1. dòng bắt đầu bằng `="` — dấu vết trực tiếp của tên thẻ bị ăn mất.
 *      Rẻ nhất, bắt trọn 13 lượt.
 *   2. cân bằng thẻ mở/đóng `<ol-x>` … `</ol-x>` trong từng khối. Bắt CÙNG
 *      tập bằng cơ chế khác hẳn — hai phép cùng ra một tập là bằng chứng
 *      chéo, không phải trùng lặp.
 *   3. thuộc tính lạ: `<ol-*>` nhận thuộc tính không phải input/output thật.
 *
 * SAI DƯƠNG phải miễn trừ (mỗi cái đều đã tự mắc trong lượt đo 2026-09-18):
 *   · `input.required<>` — regex chỉ bắt `input<` sẽ coi `label` của
 *     speed-dial là "không tồn tại". Phải bắt đủ 4 dạng khai.
 *   · directive attribute selector — `olTooltip`, `tooltipPosition`,
 *     `[formField]` không nằm trong inputs của `ol-button`.
 *   · slot hai dạng — `<ng-content select="[actions]">` và
 *     `select="[slot=header-actions]">`.
 *   · sự kiện DOM gốc — `(click)`, `(input)`, `(change)`…
 */
const fs = require('fs');
const path = require('path');

const GOC = path.join(__dirname, '..');
const LIB = path.join(GOC, 'projects/olkit/src/lib');
const DOCS = path.join(GOC, 'src/app/modules/docs');

// ── đọc API thật của lib ─────────────────────────────────────────────
/**
 * Bốn dạng khai input/output, kèm `alias:`. Thiếu dạng nào là sinh sai dương
 * — `input.required` chính là dạng đã làm tôi báo oan 3 thuộc tính.
 */
const KHAI_API =
  /(?:readonly\s+)?(\w+)\s*=\s*(model|input|output)(?:\.required)?\s*[<(]([\s\S]{0,200}?)(?:\)|;)/g;
const ALIAS = /alias:\s*'([^']+)'/;

/** Sự kiện DOM gốc — Angular gắn thẳng vào phần tử, không cần output. */
const DOM_EVENT = new Set([
  'click',
  'dblclick',
  'input',
  'change',
  'blur',
  'focus',
  'submit',
  'keydown',
  'keyup',
  'keypress',
  'mouseenter',
  'mouseleave',
  'mousedown',
  'mouseup',
  'scroll',
  'wheel',
  'touchstart',
  'touchend',
  'touchmove',
  'contextmenu',
  'dragstart',
  'dragover',
  'drop',
]);

/** Thuộc tính HTML/Angular chuẩn, hợp lệ trên mọi thẻ. */
const CHUNG = new Set([
  'class',
  'style',
  'id',
  'title',
  'hidden',
  'slot',
  'role',
  'tabindex',
  'ngClass',
  'ngStyle',
  'ngModel',
  'ngModelOptions',
  'formControl',
  'formControlName',
  'formGroup',
  'formGroupName',
  'formArrayName',
  'ngIf',
  'ngFor',
  'ngSwitch',
  'aria',
  // Directive của Angular, KHÔNG phải của olkit — guard chỉ đọc lib olkit nên
  // không tự biết. `[formField]` là `FormField` của `@angular/forms/signals`,
  // các trang forms-doc đã import thật.
  'formField',
]);

/**
 * Tiền tố cú pháp Angular gốc: `[class.x]`, `[style.x]`, `[attr.x]`,
 * `[animate.x]`. Angular xử lý trực tiếp, không đi qua input nào — nên không
 * được đối chiếu với API. Thiếu luật này là báo oan `[class.rotate-180]`.
 */
const TIEN_TO_ANGULAR = /^(?:class|style|attr|animate)\./;

function docApi() {
  /** @type {Map<string, Set<string>>} selector -> tập thuộc tính nhận được */
  const api = new Map();
  /** Tên thuộc tính của DIRECTIVE — hợp lệ trên BẤT KỲ thẻ nào. */
  const directive = new Set();
  /** Tên slot khai bằng `<ng-content select="[x]">` — cũng dùng trên mọi thẻ. */
  const slot = new Set();

  (function duyet(d) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) {
        duyet(p);
        continue;
      }
      if (p.includes('.spec.')) continue;

      if (p.endsWith('.html')) {
        const s = fs.readFileSync(p, 'utf8');
        for (const m of s.matchAll(/<ng-content[^>]*select="\[(?:slot=)?([\w-]+)\]"/g))
          slot.add(m[1]);
        continue;
      }
      if (!p.endsWith('.ts')) continue;
      const s = fs.readFileSync(p, 'utf8');

      // slot cũng khai được trong template inline
      for (const m of s.matchAll(/<ng-content[^>]*select="\[(?:slot=)?([\w-]+)\]"/g))
        slot.add(m[1]);

      const laDirective = /@Directive\s*\(/.test(s);
      const sels = [...s.matchAll(/selector:\s*'([^']+)'/g)].map((m) => m[1]);
      const ten = new Set();
      for (const m of s.matchAll(KHAI_API)) {
        ten.add(m[1]);
        // `model()` tự sinh output `<tên>Change` — Angular lo, không khai tay.
        // Thiếu luật này là báo oan `(checkedChange)` trên `ol-checkbox`.
        if (m[2] === 'model') ten.add(m[1] + 'Change');
        const a = m[3].match(ALIAS);
        if (a) {
          ten.add(a[1]);
          if (m[2] === 'model') ten.add(a[1] + 'Change');
        }
      }
      if (!ten.size) continue;

      if (laDirective) {
        for (const t of ten) directive.add(t);
        // `[olTooltip]` vừa là selector vừa là input
        for (const sel of sels) for (const m of sel.matchAll(/\[([\w-]+)\]/g)) directive.add(m[1]);
        continue;
      }
      for (const sel of sels) {
        if (!sel.startsWith('ol-')) continue;
        const cu = api.get(sel) ?? new Set();
        for (const t of ten) cu.add(t);
        api.set(sel, cu);
      }
    }
  })(LIB);

  return { api, directive, slot };
}

// ── cắt template literal khỏi file .ts ───────────────────────────────
/**
 * Lấy các khối `readonly xHtml = \`…\`;`.
 *
 * Chỉ nhận khối có `<ol-` — khối `xTs` chứa mã TypeScript, không phải template,
 * đưa vào là sinh sai dương hàng loạt.
 */
function layKhoiMau(s) {
  const ra = [];
  for (const m of s.matchAll(/=\s*`([\s\S]*?)`;/g)) {
    if (!m[1].includes('<ol-')) continue;
    ra.push({ noiDung: m[1], batDau: s.slice(0, m.index).split('\n').length });
  }
  return ra;
}

/**
 * Cắt thuộc tính trong một thẻ mở. Dừng ở `>` NGOÀI chuỗi nháy — không thì URL
 * `?w=300&fit=crop` bị tính thành thuộc tính (đã mắc: 442 -> 136 -> 68 -> 1
 * sau ba lần lọc).
 */
function catThe(html, tuViTri) {
  let i = tuViTri;
  let nhay = null;
  for (; i < html.length; i++) {
    const c = html[i];
    if (nhay) {
      if (c === nhay) nhay = null;
      continue;
    }
    if (c === '"' || c === "'") nhay = c;
    else if (c === '>') break;
  }
  return html.slice(tuViTri, i);
}

/**
 * Tên thuộc tính trần, bỏ `[]`, `()`, `[()]`.
 *
 * GIỮ tiền tố `class.` / `style.` / `attr.` — chúng là cú pháp Angular gốc và
 * `TIEN_TO_ANGULAR` cần thấy tiền tố để miễn trừ. Cắt sớm thì `[class.rotate-180]`
 * thành `rotate-180` rồi bị đối chiếu với API như một input thật.
 */
function tenThuocTinh(tho) {
  return tho.replace(/^\[\(?|\)?\]$|^\(|\)$/g, '');
}

// ── mẫu thử nhúng: kiểm CƠ CHẾ, không kiểm giá trị đang gác ──────────
{
  const hong = [];

  // phép 1 — dòng mất tên thẻ
  const MAT_THE = /^[ \t]*="/m;
  if (!MAT_THE.test('  ="true" (click)="prev()">')) hong.push('bỏ sót dòng mất tên thẻ');
  if (MAT_THE.test('  <ol-button [outline]="true">')) hong.push('báo nhầm dòng lành');

  // phép 2 — cân bằng thẻ
  // Gom tên thẻ từ CẢ thẻ mở VÀ thẻ đóng. Chỉ quét thẻ mở thì khối vỡ kiểu
  // `="true">A</ol-button>` không có thẻ mở nào để so — lọt hết.
  const tenThe = (k) =>
    new Set([
      ...[...k.matchAll(/<(ol-[\w-]+)[\s/>]/g)].map((m) => m[1]),
      ...[...k.matchAll(/<\/(ol-[\w-]+)>/g)].map((m) => m[1]),
    ]);
  const canBang = (k) => {
    const lech = [];
    for (const t of tenThe(k)) {
      const mo = (k.match(new RegExp('<' + t + '[\\s/>]', 'g')) || []).length;
      const tuDong = (k.match(new RegExp('<' + t + '(?=[\\s/>])[^>]*/>', 'g')) || []).length;
      const dong = (k.match(new RegExp('</' + t + '>', 'g')) || []).length;
      if (mo - tuDong !== dong) lech.push(t);
    }
    return lech;
  };
  if (canBang('<ol-button>A</ol-button>').length) hong.push('báo nhầm khối cân bằng');
  if (canBang('<ol-icon name="x" />').length) hong.push('không hiểu thẻ tự đóng');
  if (!canBang('="true">A</ol-button>').length) hong.push('bỏ sót khối lệch');
  if (!canBang('<ol-button>A').length) hong.push('bỏ sót thẻ thiếu đóng');

  // phép 3 — cắt thẻ dừng đúng chỗ
  if (catThe('<ol-img src="a.png?w=300&fit=crop" alt="x">rest', 0).includes('rest'))
    hong.push('cắt thẻ vượt qua dấu >');
  if (!catThe('<ol-img src="a>b" alt="x">rest', 0).includes('alt'))
    hong.push('cắt thẻ dừng sớm ở > trong nháy');

  // tên thuộc tính
  if (tenThuocTinh('[(value)]') !== 'value') hong.push('không bóc banana box');
  if (tenThuocTinh('(btnClick)') !== 'btnClick') hong.push('không bóc ngoặc sự kiện');
  if (tenThuocTinh('[disabled]') !== 'disabled') hong.push('không bóc ngoặc vuông');
  if (tenThuocTinh('[class.rotate-180]') !== 'class.rotate-180')
    hong.push('cắt mất tiền tố class. (sẽ báo oan cú pháp Angular gốc)');
  if (!TIEN_TO_ANGULAR.test('class.rotate-180')) hong.push('không miễn trừ [class.x]');
  if (!TIEN_TO_ANGULAR.test('style.width')) hong.push('không miễn trừ [style.x]');
  if (TIEN_TO_ANGULAR.test('className')) hong.push('miễn trừ quá rộng: khớp cả className');

  // đọc API: phải bắt ĐỦ 4 dạng khai
  const thu = `
  readonly a = input<string>();
  readonly b = input.required<string>();
  readonly c = model(0);
  readonly d = output<void>();
  readonly e = input<number>(0, { alias: 'eAlias' });
`;
  const got = new Set();
  for (const m of thu.matchAll(KHAI_API)) {
    got.add(m[1]);
    if (m[2] === 'model') got.add(m[1] + 'Change');
    const al = m[3].match(ALIAS);
    if (al) {
      got.add(al[1]);
      if (m[2] === 'model') got.add(al[1] + 'Change');
    }
  }
  for (const c of ['a', 'b', 'c', 'd', 'e', 'eAlias'])
    if (!got.has(c)) hong.push(`đọc API bỏ sót dạng: ${c}`);
  // `model()` sinh output `<tên>Change`; `input()` thì KHÔNG.
  if (!got.has('cChange')) hong.push('bỏ sót output ngầm <tên>Change của model()');
  if (got.has('aChange')) hong.push('bịa output Change cho input()');

  if (hong.length) {
    console.error('SCRIPT HỎNG — mẫu thử nhúng không đạt:');
    for (const h of hong) console.error('  ' + h);
    process.exit(2);
  }
}

// ── quét thật ────────────────────────────────────────────────────────
const { api, directive, slot } = docApi();

const loi = { matThe: [], lechThe: [], laThuocTinh: [] };
let soKhoi = 0;
let soThe = 0;
let soThuocTinh = 0;

(function duyet(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) {
      duyet(p);
      continue;
    }
    if (!p.endsWith('.ts') || p.includes('.spec.')) continue;
    const s = fs.readFileSync(p, 'utf8');
    const rel = path.relative(GOC, p);

    for (const khoi of layKhoiMau(s)) {
      soKhoi++;
      const { noiDung, batDau } = khoi;

      // ── phép 1: dòng mất tên thẻ ──
      noiDung.split('\n').forEach((dong, i) => {
        if (/^[ \t]*="/.test(dong))
          loi.matThe.push({ f: rel, dong: batDau + i, ma: dong.trim().slice(0, 70) });
      });

      // ── phép 2: cân bằng thẻ ── (gom tên từ cả thẻ mở và thẻ đóng)
      const tenThe = new Set([
        ...[...noiDung.matchAll(/<(ol-[\w-]+)[\s/>]/g)].map((m) => m[1]),
        ...[...noiDung.matchAll(/<\/(ol-[\w-]+)>/g)].map((m) => m[1]),
      ]);
      for (const t of tenThe) {
        const mo = (noiDung.match(new RegExp('<' + t + '[\\s/>]', 'g')) || []).length;
        const tuDong = (noiDung.match(new RegExp('<' + t + '(?=[\\s/>])[^>]*/>', 'g')) || [])
          .length;
        const dong = (noiDung.match(new RegExp('</' + t + '>', 'g')) || []).length;
        if (mo - tuDong !== dong)
          loi.lechThe.push({ f: rel, dong: batDau, the: t, mo: mo - tuDong, dong2: dong });
      }

      // ── phép 3: thuộc tính lạ ──
      for (const m of noiDung.matchAll(/<(ol-[\w-]+)(?=[\s/>])/g)) {
        const sel = m[1];
        const nhan = api.get(sel);
        if (!nhan) continue; // selector không có trong lib: để guard khác lo
        soThe++;
        const than = catThe(noiDung, m.index + m[0].length);
        for (const a of than.matchAll(/(?:^|\s)((?:\[\(?|\()?[\w.@-]+(?:\)?\])?\)?)\s*=/g)) {
          const tho = a[1];
          const ten = tenThuocTinh(tho);
          soThuocTinh++;
          const laSuKien = tho.startsWith('(');
          if (
            nhan.has(ten) ||
            CHUNG.has(ten) ||
            directive.has(ten) ||
            slot.has(ten) ||
            ten.startsWith('aria-') ||
            ten.startsWith('data-') ||
            ten.startsWith('#') ||
            TIEN_TO_ANGULAR.test(ten) ||
            (laSuKien && DOM_EVENT.has(ten))
          )
            continue;
          const sodong = batDau + noiDung.slice(0, a.index).split('\n').length - 1;
          loi.laThuocTinh.push({ f: rel, dong: sodong, sel, ten: tho });
        }
      }
    }
  }
})(DOCS);

// ── ĐỐI CHỨNG DƯƠNG bắt buộc ─────────────────────────────────────────
// "0 lỗi" chỉ có nghĩa khi phép quét thật sự đọc được mã. Ngưỡng đặt DƯỚI số
// đo thật (2026-09-18: 109 selector · 562 khối · 1439 thẻ · 2501 thuộc tính)
// để không phải sửa guard mỗi lần thêm trang docs.
{
  const hong = [];
  if (api.size < 100) hong.push(`chỉ đọc được ${api.size} selector của lib (chờ >100)`);
  if (soKhoi < 300) hong.push(`chỉ thấy ${soKhoi} khối mã mẫu (chờ >300)`);
  if (soThe < 800) hong.push(`chỉ thấy ${soThe} thẻ ol-* trong mã mẫu (chờ >800)`);
  if (soThuocTinh < 1500) hong.push(`chỉ thấy ${soThuocTinh} lượt thuộc tính (chờ >1500)`);
  if (directive.size < 3) hong.push(`chỉ đọc được ${directive.size} thuộc tính directive (chờ >3)`);
  if (slot.size < 3) hong.push(`chỉ đọc được ${slot.size} tên slot (chờ >3)`);
  if (hong.length) {
    console.error('SCRIPT HỎNG — đối chứng dương không đạt:');
    for (const h of hong) console.error('  ' + h);
    process.exit(2);
  }
}

console.log(
  `Quét ${soKhoi} khối mã mẫu · ${soThe} thẻ ol-* · ${soThuocTinh} lượt thuộc tính` +
    ` · đối chiếu ${api.size} selector, ${directive.size} thuộc tính directive, ${slot.size} slot`,
);

let rc = 0;

if (loi.matThe.length) {
  rc = 1;
  console.error(`\nKHÔNG ĐẠT: ${loi.matThe.length} dòng mã mẫu MẤT TÊN THẺ\n`);
  for (const l of loi.matThe) console.error(`  ${l.f}:${l.dong}\n    ${l.ma}`);
  console.error(
    '\n  Dòng bắt đầu bằng `="` là dấu vết regex đã ăn mất `<ol-…`.\n' +
      '  Mã này dán vào dự án là Angular parse lỗi ngay. Đối chiếu file demo\n' +
      '  `.html` bên cạnh để phục hồi — demo là nguồn chuẩn, nó đang chạy đúng.',
  );
}

if (loi.lechThe.length) {
  rc = 1;
  console.error(`\nKHÔNG ĐẠT: ${loi.lechThe.length} khối mã mẫu LỆCH thẻ mở/đóng\n`);
  for (const l of loi.lechThe)
    console.error(`  ${l.f}:${l.dong}  <${l.the}> mở ${l.mo} · đóng ${l.dong2}`);
  console.error('\n  Số thẻ mở phải bằng số thẻ đóng, trừ thẻ tự đóng `/>`.');
}

if (loi.laThuocTinh.length) {
  rc = 1;
  console.error(`\nKHÔNG ĐẠT: ${loi.laThuocTinh.length} thuộc tính KHÔNG CÓ trong API thật\n`);
  for (const l of loi.laThuocTinh) console.error(`  ${l.f}:${l.dong}\n    <${l.sel} ${l.ten}=…`);
  console.error(
    '\n  Thuộc tính tĩnh không khớp input thì Angular coi là attribute HTML —\n' +
      '  build vẫn xanh nhưng component không nhận. Sự kiện không khớp output\n' +
      '  thì không bao giờ bắn. Tra `public-api.ts` để lấy tên đúng.',
  );
}

if (rc === 0) console.log('ĐẠT: mã mẫu khớp API thật và không khối nào bị vỡ.');
process.exit(rc);
